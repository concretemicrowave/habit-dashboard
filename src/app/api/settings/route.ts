import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const db = getDb();

    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (body.theme !== undefined) {
      fields.push('theme = ?');
      values.push(body.theme);
    }
    if (body.currentStreak !== undefined) {
      fields.push('current_streak = ?');
      values.push(body.currentStreak);
    }
    if (body.bestStreak !== undefined) {
      fields.push('best_streak = ?');
      values.push(body.bestStreak);
    }
    if (body.lastCompletedDate !== undefined) {
      fields.push('last_completed_date = ?');
      values.push(body.lastCompletedDate);
    }

    if (fields.length > 0) {
      db.prepare(`UPDATE settings SET ${fields.join(', ')} WHERE id = 1`).run(...values);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PUT /api/settings error:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
