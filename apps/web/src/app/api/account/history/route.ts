import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import {
  getUserReadingHistory,
  addUserReadingHistory,
  removeUserReadingHistory,
} from '@/db/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const history = await getUserReadingHistory(user.id);
    return NextResponse.json({ success: true, history });
  } catch (error: any) {
    console.error('GET /api/account/history error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch reading history' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      // If unauthenticated reader, return ok without saving to user profile
      return NextResponse.json({ success: false, unauthenticated: true });
    }

    const body = await req.json();
    const { postId } = body;

    if (!postId) {
      return NextResponse.json({ error: 'postId is required' }, { status: 400 });
    }

    await addUserReadingHistory(user.id, postId);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('POST /api/account/history error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to record reading history' },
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
    const postId = searchParams.get('postId') || undefined;

    await removeUserReadingHistory(user.id, postId);
    return NextResponse.json({ success: true, message: 'History updated' });
  } catch (error: any) {
    console.error('DELETE /api/account/history error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to remove reading history' },
      { status: 500 }
    );
  }
}
