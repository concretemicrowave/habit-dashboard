import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const db = getDb();

    db.prepare(
      'INSERT INTO habits (id, name, xp_value, is_active, active_days, created_at, section_id, sort_order, subtasks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      body.id,
      body.name,
      body.xpValue,
      body.isActive ? 1 : 0,
      JSON.stringify(body.activeDays),
      body.createdAt,
      body.sectionId || 'sec_anytime',
      body.sortOrder || 0,
      JSON.stringify(body.subtasks || [])
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('POST /api/habits error:', error);
    return NextResponse.json({ error: 'Failed to create habit' }, { status: 500 });
  }
}
