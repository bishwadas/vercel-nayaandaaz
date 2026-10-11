/**
 * Hostinger SMTP Transactional Email Service
 * Powered by Nodemailer with direct SSL/TLS transport (smtp.hostinger.com:465)
 * Handles email delivery for OTP verification, password resets, and account activations.
 */

import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { getBaseSiteUrl } from './urls';

export const getBaseUrl = (): string => {
  return getBaseSiteUrl();
};

interface HostingerSmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  senderName: string;
  isConfigured: boolean;
}

export const getHostingerSmtpConfig = (): HostingerSmtpConfig => {
  const host = process.env.SMTP_HOST?.trim() || 'smtp.hostinger.com';
  const port = parseInt(process.env.SMTP_PORT?.trim() || '465', 10);
  const user = process.env.SMTP_USER?.trim() || 'hello@nayaandaaz.com';
  const pass = process.env.SMTP_PASS?.trim() || '';
  const senderName = process.env.SMTP_SENDER_NAME?.trim() || 'Naya Andaaz';

  const isConfigured = Boolean(pass && pass.length > 0);

  return {
    host,
    port,
    secure: port === 465,
    user,
    pass,
    senderName,
    isConfigured,
  };
};

let cachedTransporter: Transporter | null = null;
let lastConfigHash: string = '';

/**
 * Returns a pooled or cached Nodemailer transporter configured for Hostinger SMTP.
 */
export function getMailTransporter(): Transporter | null {
  const config = getHostingerSmtpConfig();

  if (!config.isConfigured) {
    return null;
  }

  const currentConfigHash = `${config.host}:${config.port}:${config.user}:${config.pass}`;

  if (cachedTransporter && lastConfigHash === currentConfigHash) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure, // true for port 465 (SSL/TLS)
    auth: {
      user: config.user,
      pass: config.pass,
    },
    tls: {
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2',
    },
    pool: true,
    maxConnections: 3,
    maxMessages: 50,
  });

  lastConfigHash = currentConfigHash;
  return cachedTransporter;
}

export interface SendEmailParams {
  to: string;
  name?: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Low-level email dispatcher using Hostinger SMTP through Nodemailer
 */
export async function sendHostingerEmail({
  to,
  name,
  replyTo,
  subject,
  html,
  text,
}: SendEmailParams): Promise<{ success: boolean; id?: string; error?: string }> {
  const config = getHostingerSmtpConfig();

  if (!config.isConfigured) {
    console.warn(
      '[Hostinger SMTP Warning]: SMTP_PASS environment variable is not configured. Email cannot be delivered.'
    );
    return {
      success: false,
      error: 'Email delivery is unavailable because Hostinger SMTP_PASS is not configured.',
    };
  }

  const transporter = getMailTransporter();
  if (!transporter) {
    return {
      success: false,
      error: 'Failed to initialize Hostinger SMTP mail transport.',
    };
  }

  try {
    const fromAddress = `"${config.senderName}" <${config.user}>`;
    const cleanTo = to.trim().toLowerCase();
    const cleanName = name ? name.trim().replace(/[\r\n"\\<>]/g, '') : '';
    const recipientHeader = cleanName ? `"${cleanName}" <${cleanTo}>` : cleanTo;
    const resolvedReplyTo = replyTo?.trim() || config.user;

    const info = await transporter.sendMail({
      from: fromAddress,
      to: recipientHeader,
      replyTo: resolvedReplyTo,
      subject,
      text,
      html,
      priority: 'high',
      headers: {
        'X-Priority': '1 (Highest)',
        'X-MSMail-Priority': 'High',
        'Importance': 'high',
        'Auto-Submitted': 'auto-generated',
        'X-Auto-Response-Suppress': 'OOF, AutoReply',
      },
    });

    return {
      success: true,
      id: info.messageId || `hostinger_${Date.now()}`,
    };
  } catch (err: any) {
    console.error('[Hostinger SMTP Delivery Error]:', {
      message: err?.message,
      code: err?.code,
      command: err?.command,
    });

    let friendlyError = 'Failed to deliver email through Hostinger SMTP. Please check your connection and try again.';
    if (err?.code === 'EAUTH') {
      friendlyError = 'Hostinger SMTP authentication failed. Please verify your mailbox credentials.';
    } else if (err?.code === 'ESOCKET' || err?.code === 'ETIMEDOUT') {
      friendlyError = 'Connection to Hostinger SMTP server timed out. Please try again.';
    }

    return {
      success: false,
      error: friendlyError,
    };
  }
}

export interface OtpEmailOptions {
  to: string;
  name?: string;
  otp: string;
  purpose: 'signup' | 'signin' | 'reset_password';
}

/**
 * Send 6-digit OTP verification code via Hostinger SMTP
 * Clean, minimal layout matching the exact visual reference design
 */
export async function sendOtpEmail({
  to,
  name,
  otp,
  purpose,
}: OtpEmailOptions): Promise<{ success: boolean; id?: string; error?: string }> {
  const brandName = 'Naya Andaaz';
  const baseUrl = getBaseUrl();
  const currentYear = new Date().getFullYear();

  // Dynamic configuration based on purpose
  let subject = `Your 6-Digit Sign-In Code — ${brandName}`;
  let message = `Use the 6-digit sign-in code below to securely access your ${brandName} account.`;

  if (purpose === 'signup') {
    subject = `Your 6-Digit Sign-In Code — ${brandName}`;
    message = `Use the 6-digit sign-in code below to securely access your ${brandName} account.`;
  } else if (purpose === 'reset_password') {
    subject = `Your 6-Digit Password Reset Code — ${brandName}`;
    message = `Use the 6-digit password reset code below to securely reset your ${brandName} account password.`;
  }

  // Clean user display name
  const cleanUserName = name?.trim() ? name.trim() : 'Reader';
  const rawOtp = String(otp || '').trim();

  // Legal URLs
  const privacyPolicyUrl = `${baseUrl}/privacy-policy`;
  const termsOfUseUrl = `${baseUrl}/terms-and-conditions`;

  const html = `
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
  <style type="text/css">
    body, table, td, p, h1, h2, a {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
      margin: 0;
      padding: 0;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
      border-collapse: collapse;
    }
    body {
      margin: 0 !important;
      padding: 0 !important;
      width: 100% !important;
      background-color: #ffffff !important;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #000000;
      -webkit-font-smoothing: antialiased;
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #000000;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #ffffff;">
    <tr>
      <td align="center" style="padding: 56px 24px 48px 24px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 480px; text-align: left;">
          
          <!-- Centered Large Black Brand Name -->
          <tr>
            <td align="center" style="padding-bottom: 52px; text-align: center;">
              <h1 style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 34px; font-weight: 800; color: #000000; letter-spacing: -0.5px; line-height: 1.2; margin: 0; text-align: center;">
                Naya Andaaz
              </h1>
            </td>
          </tr>

          <!-- Simple Greeting -->
          <tr>
            <td style="padding-bottom: 18px;">
              <h2 style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 26px; font-weight: 700; color: #000000; line-height: 1.3; margin: 0;">
                Hello ${cleanUserName},
              </h2>
            </td>
          </tr>

          <!-- Short Message -->
          <tr>
            <td style="padding-bottom: 40px;">
              <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 17px; line-height: 1.45; color: #000000; margin: 0;">
                ${message}
              </p>
            </td>
          </tr>

          <!-- Large Bold Centered 6-Digit OTP -->
          <tr>
            <td align="center" style="padding: 10px 0 44px 0; text-align: center;">
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 56px; font-weight: 800; color: #000000; letter-spacing: 2px; line-height: 1; text-align: center; display: block;">
                ${rawOtp}
              </div>
            </td>
          </tr>

          <!-- Validity Notice -->
          <tr>
            <td style="padding-bottom: 20px;">
              <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16.5px; line-height: 1.45; color: #000000; margin: 0;">
                This code is valid for 5 minutes.
              </p>
            </td>
          </tr>

          <!-- Safety Notice -->
          <tr>
            <td style="padding-bottom: 64px;">
              <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16.5px; line-height: 1.45; color: #000000; margin: 0;">
                If you did not request this email, you can safely ignore it.
              </p>
            </td>
          </tr>

          <!-- Simple Centered Footer -->
          <tr>
            <td align="center" style="text-align: center;">
              <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14.5px; color: #000000; line-height: 1.4; margin: 0 0 8px 0; text-align: center;">
                &copy; ${currentYear} Naya Andaaz. All rights reserved.
              </p>
              <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14.5px; line-height: 1.4; margin: 0; text-align: center;">
                <a href="${privacyPolicyUrl}" target="_blank" style="color: #0066cc; text-decoration: underline;">Privacy Policy</a>
                <span style="color: #000000; margin: 0 6px;">|</span>
                <a href="${termsOfUseUrl}" target="_blank" style="color: #0066cc; text-decoration: underline;">Terms of Use</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const text = `
Naya Andaaz

Hello ${cleanUserName},

${message}

${rawOtp}

This code is valid for 5 minutes.

If you did not request this email, you can safely ignore it.

© ${currentYear} Naya Andaaz. All rights reserved.
Privacy Policy: ${privacyPolicyUrl} | Terms of Use: ${termsOfUseUrl}
  `.trim();

  return sendHostingerEmail({
    to,
    name,
    subject,
    html,
    text,
  });
}

export interface VerificationEmailOptions {
  to: string;
  name: string;
  token: string;
  verifyUrl?: string;
}

/**
 * Send account email verification link via Hostinger SMTP
 */
export async function sendVerificationEmail({
  to,
  name,
  token,
  verifyUrl,
}: VerificationEmailOptions): Promise<{ success: boolean; id?: string; error?: string }> {
  const baseUrl = getBaseUrl();
  const url = verifyUrl || `${baseUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const brandName = 'Naya Andaaz';
  const subject = `Verify your email address — ${brandName}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #ffffff; color: #000000; }
    .container { max-width: 500px; margin: 0 auto; padding: 48px 24px; }
    h1 { font-size: 30px; font-weight: 800; color: #000000; margin: 0 0 40px 0; text-align: center; }
    h2 { font-size: 24px; font-weight: 700; color: #000000; margin: 0 0 16px 0; }
    p { font-size: 16px; line-height: 1.5; color: #000000; margin: 14px 0; }
    .btn-container { text-align: center; margin: 28px 0; }
    .btn { display: inline-block; background-color: #000000; color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none; padding: 12px 28px; border-radius: 6px; }
    .footer { text-align: center; margin-top: 48px; font-size: 14px; color: #000000; line-height: 1.5; }
    a { color: #0066cc; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Naya Andaaz</h1>
    <h2>Hello ${name || 'Reader'},</h2>
    <p>Thank you for creating an account with ${brandName}. To complete your registration and activate your account, please confirm your email address by clicking the button below:</p>
    
    <div class="btn-container">
      <a href="${url}" class="btn" target="_blank" style="color: #ffffff;">Verify Email Address</a>
    </div>

    <p style="font-size: 14px; color: #555555;">This verification link will expire in 24 hours. If you did not create an account, you can safely ignore this email.</p>

    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} Naya Andaaz. All rights reserved.</p>
      <p><a href="${baseUrl}/privacy-policy">Privacy Policy</a> | <a href="${baseUrl}/terms-and-conditions">Terms of Use</a></p>
    </div>
  </div>
</body>
</html>
  `.trim();

  const text = `
Naya Andaaz

Hello ${name || 'Reader'},

Welcome to ${brandName}. Please verify your email address to complete your registration:

${url}

This link is valid for 24 hours.

© ${new Date().getFullYear()} Naya Andaaz. All rights reserved.
  `.trim();

  return sendHostingerEmail({
    to,
    name,
    subject,
    html,
    text,
  });
}

export interface PasswordResetEmailOptions {
  to: string;
  name: string;
  token: string;
  resetUrl?: string;
}

/**
 * Send password reset link via Hostinger SMTP
 */
export async function sendPasswordResetEmail({
  to,
  name,
  token,
  resetUrl,
}: PasswordResetEmailOptions): Promise<{ success: boolean; id?: string; error?: string }> {
  const baseUrl = getBaseUrl();
  const url = resetUrl || `${baseUrl}/reset-password?token=${encodeURIComponent(token)}`;
  const brandName = 'Naya Andaaz';
  const subject = `Reset your password — ${brandName}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #ffffff; color: #000000; }
    .container { max-width: 500px; margin: 0 auto; padding: 48px 24px; }
    h1 { font-size: 30px; font-weight: 800; color: #000000; margin: 0 0 40px 0; text-align: center; }
    h2 { font-size: 24px; font-weight: 700; color: #000000; margin: 0 0 16px 0; }
    p { font-size: 16px; line-height: 1.5; color: #000000; margin: 14px 0; }
    .btn-container { text-align: center; margin: 28px 0; }
    .btn { display: inline-block; background-color: #000000; color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none; padding: 12px 28px; border-radius: 6px; }
    .footer { text-align: center; margin-top: 48px; font-size: 14px; color: #000000; line-height: 1.5; }
    a { color: #0066cc; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Naya Andaaz</h1>
    <h2>Hello ${name || 'Reader'},</h2>
    <p>We received a request to reset the password for your ${brandName} account. Click the button below to establish a new password:</p>
    
    <div class="btn-container">
      <a href="${url}" class="btn" target="_blank" style="color: #ffffff;">Reset Password</a>
    </div>

    <p style="font-size: 14px; color: #555555;">This password reset link will expire in 1 hour and can only be used once. If you did not make this request, you can safely ignore this email.</p>

    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} Naya Andaaz. All rights reserved.</p>
      <p><a href="${baseUrl}/privacy-policy">Privacy Policy</a> | <a href="${baseUrl}/terms-and-conditions">Terms of Use</a></p>
    </div>
  </div>
</body>
</html>
  `.trim();

  const text = `
Naya Andaaz

Hello ${name || 'Reader'},

We received a request to reset your password on ${brandName}. Use the link below to set a new password:

${url}

This link is valid for 1 hour. If you did not request this, you can safely ignore this email.

© ${new Date().getFullYear()} Naya Andaaz. All rights reserved.
  `.trim();

  return sendHostingerEmail({
    to,
    name,
    subject,
    html,
    text,
  });
}
