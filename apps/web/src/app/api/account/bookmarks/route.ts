import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getUserBookmarks, toggleUserBookmark } from '@/db/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const posts = await getUserBookmarks(user.id);
    return NextResponse.json({ success: true, posts });
  } catch (error: any) {
    console.error('GET /api/account/bookmarks error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch saved articles' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const { postId, action } = body;

    if (!postId) {
      return NextResponse.json({ error: 'postId is required' }, { status: 400 });
    }

    const result = await toggleUserBookmark(user.id, postId, action);
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    console.error('POST /api/account/bookmarks error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update saved articles' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const postId = searchParams.get('postId');

    if (postId) {
      const result = await toggleUserBookmark(user.id, postId, 'remove');
      return NextResponse.json({ success: true, ...result });
    }

    return NextResponse.json({ error: 'postId is required' }, { status: 400 });
  } catch (error: any) {
    console.error('DELETE /api/account/bookmarks error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to remove saved article' },
      { status: 500 }
    );
  }
}
