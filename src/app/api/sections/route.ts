import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM sections ORDER BY sort_order').all() as Array<{
      id: string; name: string; sort_order: number; created_at: string;
    }>;

    const sections = rows.map(s => ({
      id: s.id,
      name: s.name,
      sortOrder: s.sort_order,
      createdAt: s.created_at,
    }));

    return NextResponse.json(sections);
  } catch (error) {
    console.error('GET /api/sections error:', error);
    return NextResponse.json({ error: 'Failed to load sections' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const db = getDb();

    db.prepare(
      'INSERT INTO sections (id, name, sort_order, created_at) VALUES (?, ?, ?, ?)'
    ).run(body.id, body.name, body.sortOrder, body.createdAt);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('POST /api/sections error:', error);
    return NextResponse.json({ error: 'Failed to create section' }, { status: 500 });
  }
}
