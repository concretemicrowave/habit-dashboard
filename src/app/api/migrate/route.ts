import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const db = getDb();

    const { habits, dailyLogs, settings, sections } = body;

    if (habits && Array.isArray(habits)) {
      const insert = db.prepare(
        `INSERT OR REPLACE INTO habits (id, name, xp_value, is_active, active_days, created_at, section_id, sort_order, subtasks)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const h of habits) {
        insert.run(
          h.id, h.name, h.xpValue, h.isActive ? 1 : 0,
          JSON.stringify(h.activeDays || []), h.createdAt || new Date().toISOString(),
          h.sectionId || 'sec_anytime', h.sortOrder || 0,
          JSON.stringify(h.subtasks || [])
        );
      }
    }

    if (dailyLogs && typeof dailyLogs === 'object') {
      const insert = db.prepare(
        `INSERT OR REPLACE INTO daily_logs (date, habits, total_xp, completed, overrides, subtasks)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      for (const [date, log] of Object.entries(dailyLogs)) {
        const l = log as Record<string, unknown>;
        insert.run(
          date,
          JSON.stringify(l.habits || {}),
          (l.totalXP as number) || 0,
          l.completed ? 1 : 0,
          JSON.stringify(l.overrides || {}),
          JSON.stringify(l.subtasks || {})
        );
      }
    }

    if (settings && typeof settings === 'object') {
      db.prepare(
        'UPDATE settings SET theme = ?, current_streak = ?, best_streak = ?, last_completed_date = ? WHERE id = 1'
      ).run(
        settings.theme || 'light',
        settings.currentStreak || 0,
        settings.bestStreak || 0,
        settings.lastCompletedDate || null
      );
    }

    if (sections && Array.isArray(sections)) {
      const insert = db.prepare(
        'INSERT OR REPLACE INTO sections (id, name, sort_order, created_at) VALUES (?, ?, ?, ?)'
      );
      for (const s of sections) {
        insert.run(s.id, s.name, s.sortOrder || 0, s.createdAt || new Date().toISOString());
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('POST /api/migrate error:', error);
    return NextResponse.json({ error: 'Migration failed' }, { status: 500 });
  }
}
