import { NextResponse } from 'next/server';
import { getFrontendUrl } from '@/lib/urls';

export const dynamic = 'force-dynamic';

export async function POST() {
  return NextResponse.json(
    { success: false, error: 'Demo login is disabled in production.' },
    { status: 403 }
  );
}

export async function GET() {
  return NextResponse.redirect(new URL(getFrontendUrl('/login')));
}
