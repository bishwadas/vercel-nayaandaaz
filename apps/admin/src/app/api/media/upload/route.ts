import { NextRequest, NextResponse } from 'next/server';
import { authorizeRequest } from '@/lib/auth';
import { createMediaItem } from '@/db/repository';
import { uploadToCloudinary, isCloudinaryConfigured } from '@/lib/cloudinary';
import path from 'path';

export const dynamic = 'force-dynamic';

const ALLOWED_MIME_TYPES = [
  'image/svg+xml',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

const ALLOWED_EXTENSIONS = [
  '.svg',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.avif',
  '.ico',
  '.mp4',
  '.webm',
  '.mov',
  '.pdf',
  '.doc',
  '.docx',
  '.txt',
];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB to allow videos & PDFs

function isSvgMalicious(svgText: string): boolean {
  const lower = svgText.toLowerCase();

  const forbiddenPatterns = [
    /<script\b/i,
    /javascript\s*:/i,
    /data\s*:\s*text\/html/i,
    /on\w+\s*=/i,
    /<foreignobject\b/i,
    /<embed\b/i,
    /<object\b/i,
    /<iframe\b/i,
    /eval\s*\(/i,
  ];

  return forbiddenPatterns.some((pattern) => pattern.test(lower));
}

export async function POST(req: NextRequest) {
  try {
    const auth = await authorizeRequest('AUTHOR');
    if (!auth.authorized) {
      return NextResponse.json(
        { error: auth.error || 'Authorization required for media upload' },
        { status: auth.statusCode || 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const title = (formData.get('title') as string) || '';
    const altText = (formData.get('altText') as string) || '';
    const caption = (formData.get('caption') as string) || '';
    const description = (formData.get('description') as string) || '';
    const folder = (formData.get('folder') as string) || 'Uncategorized';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // File Size Check (50 MB max)
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File size exceeds maximum limit of 50MB' }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    const mime = (file.type || 'image/jpeg').toLowerCase();

    // File Type & Format Check
    if ((ext && !ALLOWED_EXTENSIONS.includes(ext)) && (mime && !ALLOWED_MIME_TYPES.includes(mime))) {
      return NextResponse.json(
        { error: `Unsupported format or invalid file type (${file.type || ext}). Allowed formats: JPG, PNG, WebP, GIF, SVG, MP4, WEBM, PDF, DOC, TXT.` },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // SVG Security Check
    if (ext === '.svg' || mime === 'image/svg+xml') {
      const svgText = buffer.toString('utf-8');
      if (isSvgMalicious(svgText)) {
        return NextResponse.json(
          { error: 'Security alert: Uploaded SVG contains unsafe scripts or interactive attributes.' },
          { status: 400 }
        );
      }
    }

    const mediaTitle = title.trim() || file.name.replace(/\.[^/.]+$/, '');
    let mediaUrl = '';
    let publicId = file.name;
    let finalFileSize = file.size;

    if (isCloudinaryConfigured()) {
      try {
        const resourceType: 'image' | 'video' | 'raw' | 'auto' = mime.startsWith('video/')
          ? 'video'
          : mime === 'application/pdf' || ext === '.pdf'
          ? 'raw'
          : 'auto';

        const cloudinaryResult = await uploadToCloudinary(buffer, {
          filename: file.name,
          folder: folder === 'Uncategorized' ? 'naya_andaaz' : folder,
          resourceType,
        });
        mediaUrl = cloudinaryResult.optimizedUrl || cloudinaryResult.secureUrl;
        publicId = cloudinaryResult.publicId;
        finalFileSize = cloudinaryResult.bytes || file.size;
      } catch (cErr: any) {
        console.warn('Cloudinary upload warning, falling back to data URL storage:', cErr);
        const base64 = buffer.toString('base64');
        mediaUrl = `data:${mime};base64,${base64}`;
      }
    } else {
      // Local / Development data URI fallback
      const base64 = buffer.toString('base64');
      mediaUrl = `data:${mime};base64,${base64}`;
    }

    // Save media record and metadata in database
    let savedMediaItem: any = null;
    try {
      savedMediaItem = await createMediaItem({
        id: `med_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        title: mediaTitle,
        fileName: file.name,
        url: mediaUrl,
        thumbnailUrl: mime.startsWith('image/') ? mediaUrl : '',
        mimeType: mime,
        fileSize: finalFileSize,
        altText: altText || mediaTitle,
        caption: caption,
        description: description,
        folder: folder,
        uploadedBy: auth.user?.userId || 'usr_admin_01',
        uploadedByName: auth.user?.name || 'Admin',
      });
    } catch (dbErr) {
      console.warn('Media record creation in DB failed:', dbErr);
    }

    const returnedItem = savedMediaItem || {
      id: `med_${Date.now()}`,
      title: mediaTitle,
      fileName: file.name,
      url: mediaUrl,
      thumbnailUrl: mime.startsWith('image/') ? mediaUrl : '',
      mimeType: mime,
      fileSize: finalFileSize,
      altText: altText || mediaTitle,
      caption: caption,
      description: description,
      folder: folder,
      uploadedBy: auth.user?.userId || 'usr_admin_01',
      uploadedByName: auth.user?.name || 'Admin',
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      url: mediaUrl,
      secureUrl: mediaUrl,
      publicId: publicId,
      fileName: file.name,
      fileSize: finalFileSize,
      mimeType: mime,
      media: returnedItem,
    });
  } catch (error: any) {
    console.error('Error in media upload API:', error);
    return NextResponse.json({ error: error.message || 'Upload failed' }, { status: 500 });
  }
}



