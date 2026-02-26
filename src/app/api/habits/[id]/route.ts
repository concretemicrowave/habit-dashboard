import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const db = getDb();

    db.prepare(
      'UPDATE habits SET name = ?, xp_value = ?, is_active = ?, active_days = ?, section_id = ?, sort_order = ?, subtasks = ? WHERE id = ?'
    ).run(
      body.name,
      body.xpValue,
      body.isActive ? 1 : 0,
      JSON.stringify(body.activeDays),
      body.sectionId || 'sec_anytime',
      body.sortOrder || 0,
      JSON.stringify(body.subtasks || []),
      id
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PUT /api/habits/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update habit' }, { status: 500 });
  }
}
