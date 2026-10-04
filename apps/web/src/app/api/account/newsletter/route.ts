import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import {
  getUserNewsletterPreferences,
  updateUserNewsletterPreferences,
} from '@/db/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const preferences = await getUserNewsletterPreferences(user.id, user.email);
    return NextResponse.json({ success: true, preferences });
  } catch (error: any) {
    console.error('GET /api/account/newsletter error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch newsletter preferences' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const preferences = body.preferences || body;

    const updated = await updateUserNewsletterPreferences(
      user.id,
      preferences,
      user.email,
      user.name
    );

    return NextResponse.json({
      success: true,
      message: 'Newsletter preferences saved successfully!',
      preferences: updated,
    });
  } catch (error: any) {
    console.error('PUT /api/account/newsletter error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update newsletter preferences' },
      { status: 500 }
    );
  }
}
