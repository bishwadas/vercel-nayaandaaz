import { NextResponse } from 'next/server';
import { sendHostingerEmail, getHostingerSmtpConfig } from '@/lib/email';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import crypto from 'crypto';

// In-memory rate limiting to prevent spam flooding (max 5 requests per 10 minutes per IP)
const rateLimitMap = new Map<string, { count: number; firstRequestTime: number }>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;

// Clean up stale rate limit entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of rateLimitMap.entries()) {
    if (now - record.firstRequestTime > RATE_LIMIT_WINDOW_MS) {
      rateLimitMap.delete(ip);
    }
  }
}, 5 * 60 * 1000);

const ALLOWED_INQUIRY_TYPES = [
  'General Inquiry',
  'Editorial & Reader Queries',
  'Advertising & Collaborations',
  'Business & Partnerships',
  'Feedback or Corrections',
  'Other',
];

export async function POST(request: Request) {
  try {
    // 1. IP extraction & Rate limiting
    const forwardedFor = request.headers.get('x-forwarded-for');
    const clientIp = (forwardedFor ? forwardedFor.split(',')[0] : '127.0.0.1').trim();
    const now = Date.now();

    const rateRecord = rateLimitMap.get(clientIp);
    if (rateRecord) {
      if (now - rateRecord.firstRequestTime < RATE_LIMIT_WINDOW_MS) {
        if (rateRecord.count >= RATE_LIMIT_MAX_REQUESTS) {
          return NextResponse.json(
            {
              success: false,
              error: 'Too many messages sent from your IP. Please wait a few minutes before trying again.',
            },
            { status: 429 }
          );
        }
        rateRecord.count += 1;
      } else {
        rateLimitMap.set(clientIp, { count: 1, firstRequestTime: now });
      }
    } else {
      rateLimitMap.set(clientIp, { count: 1, firstRequestTime: now });
    }

    // 2. Parse request body
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid request payload.' },
        { status: 400 }
      );
    }

    const { name, email, subject, inquiryType, message, honeypot, formRenderedAt } = body;

    // 3. Spam Protection: Honeypot check
    // If a bot fills out the hidden honeypot input, reject the request immediately
    if (honeypot && typeof honeypot === 'string' && honeypot.trim().length > 0) {
      console.warn(`[Contact Spam] Honeypot triggered by IP ${clientIp}`);
      return NextResponse.json(
        { success: false, error: 'Spam submission detected.' },
        { status: 400 }
      );
    }

    // 4. Spam Protection: Quick bot detection (< 1.2 seconds from page load)
    if (formRenderedAt && typeof formRenderedAt === 'number') {
      const elapsedMs = now - formRenderedAt;
      if (elapsedMs < 1200) {
        console.warn(`[Contact Spam] Form submitted too quickly (${elapsedMs}ms) by IP ${clientIp}`);
        return NextResponse.json(
          { success: false, error: 'Please take a moment to review your message before submitting.' },
          { status: 400 }
        );
      }
    }

    // 5. Server-Side Validation & Header Injection Prevention
    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json(
        { success: false, error: 'Your name is required.' },
        { status: 400 }
      );
    }
    const cleanName = name.replace(/[\r\n]/g, ' ').trim().slice(0, 100);
    if (cleanName.length < 2) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid name (at least 2 characters).' },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
      return NextResponse.json(
        { success: false, error: 'Your email address is required.' },
        { status: 400 }
      );
    }
    const cleanEmail = email.replace(/[\r\n]/g, '').trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!emailRegex.test(cleanEmail) || cleanEmail.length > 254) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (!subject || typeof subject !== 'string' || !subject.trim()) {
      return NextResponse.json(
        { success: false, error: 'Subject is required.' },
        { status: 400 }
      );
    }
    const cleanSubject = subject.replace(/[\r\n]/g, ' ').trim().slice(0, 200);
    if (cleanSubject.length < 3) {
      return NextResponse.json(
        { success: false, error: 'Subject must be at least 3 characters long.' },
        { status: 400 }
      );
    }

    if (!inquiryType || typeof inquiryType !== 'string' || !inquiryType.trim()) {
      return NextResponse.json(
        { success: false, error: 'Please select an inquiry type.' },
        { status: 400 }
      );
    }
    const cleanInquiryType = inquiryType.trim();
    if (!ALLOWED_INQUIRY_TYPES.includes(cleanInquiryType)) {
      return NextResponse.json(
        { success: false, error: 'Please select a valid inquiry type option.' },
        { status: 400 }
      );
    }

    if (!message || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json(
        { success: false, error: 'Message cannot be empty.' },
        { status: 400 }
      );
    }
    const cleanMessage = message.trim().slice(0, 5000);
    if (cleanMessage.length < 10) {
      return NextResponse.json(
        { success: false, error: 'Please provide a more descriptive message (at least 10 characters).' },
        { status: 400 }
      );
    }

    // 6. Record notification in database
    try {
      await db.insert(notifications).values({
        id: `notif_contact_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
        title: `Contact Inquiry: ${cleanSubject}`,
        message: `From ${cleanName} (${cleanEmail}) [${cleanInquiryType}]: ${cleanMessage.slice(0, 160)}...`,
        type: 'info',
        isRead: false,
        link: '/admin',
        createdAt: new Date(),
      });
    } catch (dbErr) {
      console.warn('[Contact Route] Could not record notification in database:', dbErr);
    }

    // 7. Check SMTP Configuration
    const smtpConfig = getHostingerSmtpConfig();

    if (!smtpConfig.isConfigured) {
      console.warn(
        '[Contact Route Warning]: SMTP_PASS is not configured in process.env. Cannot send email.'
      );
      return NextResponse.json(
        {
          success: false,
          configured: false,
          error:
            'Email delivery is currently not configured on this server. To enable delivery to hello@nayaandaaz.com, the SMTP_PASS environment variable must be set.',
          requiredEnv: {
            SMTP_HOST: smtpConfig.host || 'smtp.hostinger.com',
            SMTP_PORT: smtpConfig.port || 465,
            SMTP_USER: smtpConfig.user || 'hello@nayaandaaz.com',
            SMTP_PASS: '[REQUIRED - Not Configured]',
            SMTP_SENDER_NAME: smtpConfig.senderName || 'Naya Andaaz',
          },
        },
        { status: 503 }
      );
    }

    // 8. Dispatch Email to hello@nayaandaaz.com with Reply-To set to the sender
    const targetRecipient = 'hello@nayaandaaz.com';
    const emailSubject = `[Contact Form: ${cleanInquiryType}] ${cleanSubject}`;
    const submissionDate = new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'full',
      timeStyle: 'long',
    });

    const plainTextBody = `
New Contact Message Received — Naya Andaaz Website

SENDER DETAILS:
------------------------------------------
Name:         ${cleanName}
Email:        ${cleanEmail}
Inquiry Type: ${cleanInquiryType}
Subject:      ${cleanSubject}
Submitted At: ${submissionDate} (IST)
Client IP:    ${clientIp}

MESSAGE:
------------------------------------------
${cleanMessage}

------------------------------------------
Reply directly to this email to respond to ${cleanName} (${cleanEmail}).
Delivered via Naya Andaaz Website Contact Desk
    `.trim();

    const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${emailSubject}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #0f172a;">
  <div style="max-width: 640px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    
    <!-- Header banner -->
    <div style="background-color: #e1127a; padding: 24px 28px; color: #ffffff;">
      <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.3px;">Naya Andaaz</h1>
      <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.9;">New Public Contact Form Submission</p>
    </div>

    <!-- Body content -->
    <div style="padding: 28px;">
      
      <!-- Key Sender Details Card -->
      <div style="background-color: #fdf4f7; border: 1px solid #f8d7e3; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; font-weight: 700; color: #831843; width: 120px;">Sender:</td>
            <td style="padding: 6px 0; color: #1e293b; font-weight: 600;">${cleanName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: 700; color: #831843;">Email Address:</td>
            <td style="padding: 6px 0; color: #e1127a; font-weight: 600;">
              <a href="mailto:${cleanEmail}" style="color: #e1127a; text-decoration: underline;">${cleanEmail}</a>
            </td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: 700; color: #831843;">Inquiry Type:</td>
            <td style="padding: 6px 0; color: #1e293b;">
              <span style="background-color: #fce7f0; color: #9d174d; padding: 2px 8px; border-radius: 6px; font-size: 12px; font-weight: 700; display: inline-block;">
                ${cleanInquiryType}
              </span>
            </td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: 700; color: #831843;">Subject:</td>
            <td style="padding: 6px 0; color: #1e293b; font-weight: 600;">${cleanSubject}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: 700; color: #831843;">Submitted:</td>
            <td style="padding: 6px 0; color: #64748b; font-size: 13px;">${submissionDate} (IST)</td>
          </tr>
        </table>
      </div>

      <!-- Message Content -->
      <h2 style="font-size: 15px; font-weight: 700; color: #334155; margin: 0 0 12px 0; text-transform: uppercase; letter-spacing: 0.5px;">Message Content:</h2>
      <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; font-size: 15px; line-height: 1.65; color: #1e293b; white-space: pre-wrap; word-break: break-word;">
${cleanMessage.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')}
      </div>

      <!-- Reply Action Box -->
      <div style="margin-top: 24px; padding: 16px; background-color: #f8fafc; border-radius: 10px; border: 1px dashed #cbd5e1; text-align: center;">
        <p style="margin: 0; font-size: 13px; color: #475569;">
          <strong>Quick Reply:</strong> Clicking "Reply" in your email client will reply directly to 
          <a href="mailto:${cleanEmail}" style="color: #e1127a; font-weight: 600;">${cleanEmail}</a>.
        </p>
      </div>

    </div>

    <!-- Footer -->
    <div style="padding: 16px 28px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center;">
      This email was delivered to <strong>${targetRecipient}</strong> via the Naya Andaaz contact service.
    </div>

  </div>
</body>
</html>
    `.trim();

    const emailResult = await sendHostingerEmail({
      to: targetRecipient,
      name: 'Naya Andaaz Editorial Desk',
      replyTo: `"${cleanName}" <${cleanEmail}>`,
      subject: emailSubject,
      text: plainTextBody,
      html: htmlBody,
    });

    if (!emailResult.success) {
      console.error('[Contact Route] SMTP Delivery Failed:', emailResult.error);
      return NextResponse.json(
        {
          success: false,
          error:
            emailResult.error ||
            'Failed to deliver message through Hostinger SMTP. Please try again or email hello@nayaandaaz.com directly.',
        },
        { status: 502 }
      );
    }

    // 9. Successfully delivered email!
    return NextResponse.json({
      success: true,
      message: 'Your message has been sent successfully. We will get back to you soon.',
    });
  } catch (err: any) {
    console.error('[Contact Route] Unexpected error:', err);
    return NextResponse.json(
      {
        success: false,
        error:
          'An unexpected error occurred while processing your message. Please write to us directly at hello@nayaandaaz.com.',
      },
      { status: 500 }
    );
  }
}
