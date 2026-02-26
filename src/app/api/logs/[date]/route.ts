import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ date: string }> }
) {
  try {
    const { date } = await params;
    const body = await request.json();
    const db = getDb();

    db.prepare(
      `INSERT INTO daily_logs (date, habits, total_xp, completed, overrides, subtasks)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(date) DO UPDATE SET
         habits = excluded.habits,
         total_xp = excluded.total_xp,
         completed = excluded.completed,
         overrides = excluded.overrides,
         subtasks = excluded.subtasks`
    ).run(
      date,
      JSON.stringify(body.habits || {}),
      body.totalXP || 0,
      body.completed ? 1 : 0,
      JSON.stringify(body.overrides || {}),
      JSON.stringify(body.subtasks || {})
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PUT /api/logs/[date] error:', error);
    return NextResponse.json({ error: 'Failed to save log' }, { status: 500 });
  }
}
