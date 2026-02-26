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

    const fields: string[] = [];
    const values: (string | number)[] = [];

    if (body.name !== undefined) {
      fields.push('name = ?');
      values.push(body.name);
    }
    if (body.sortOrder !== undefined) {
      fields.push('sort_order = ?');
      values.push(body.sortOrder);
    }

    if (fields.length > 0) {
      values.push(id);
      db.prepare(`UPDATE sections SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PUT /api/sections/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update section' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    db.prepare('DELETE FROM sections WHERE id = ?').run(id);

    // Move orphaned habits to sec_anytime or first available
    const remaining = db.prepare('SELECT id FROM sections LIMIT 1').get() as { id: string } | undefined;
    const fallbackId = remaining?.id || 'sec_anytime';
    db.prepare('UPDATE habits SET section_id = ? WHERE section_id = ?').run(fallbackId, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/sections/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete section' }, { status: 500 });
  }
}
