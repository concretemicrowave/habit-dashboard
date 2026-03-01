import { DEFAULT_HABITS, DEFAULT_SECTIONS } from '../_shared/constants';
import { json, errorResponse } from '../_shared/utils';
import type { Habit, DailyLog, Settings, Section } from '../_shared/types';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const db = context.env.DB;

    // Seed defaults if empty
    const habitCount = await db.prepare('SELECT COUNT(*) as count FROM habits').first<{ count: number }>();
    if (habitCount && habitCount.count === 0) {
      const now = new Date().toISOString();
      const stmts = DEFAULT_HABITS.map((h) =>
        db.prepare(
          'INSERT INTO habits (id, name, xp_value, is_active, active_days, created_at, section_id, sort_order, subtasks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(h.id, h.name, h.xpValue, h.isActive ? 1 : 0, JSON.stringify(h.activeDays), now, h.sectionId, h.sortOrder, JSON.stringify(h.subtasks))
      );
      await db.batch(stmts);
    }

    const sectionCount = await db.prepare('SELECT COUNT(*) as count FROM sections').first<{ count: number }>();
    if (sectionCount && sectionCount.count === 0) {
      const now = new Date().toISOString();
      const stmts = DEFAULT_SECTIONS.map((s) =>
        db.prepare('INSERT INTO sections (id, name, sort_order, created_at) VALUES (?, ?, ?, ?)').bind(s.id, s.name, s.sortOrder, now)
      );
      await db.batch(stmts);
    }

    // Fetch all data
    const habitsRaw = (await db.prepare('SELECT * FROM habits').all<{
      id: string; name: string; xp_value: number; is_active: number;
      active_days: string; created_at: string; section_id: string;
      sort_order: number; subtasks: string;
    }>()).results;

    const habits: Habit[] = habitsRaw.map((h) => ({
      id: h.id,
      name: h.name,
      xpValue: h.xp_value,
      isActive: h.is_active === 1,
      activeDays: JSON.parse(h.active_days),
      createdAt: h.created_at,
      sectionId: h.section_id,
      sortOrder: h.sort_order,
      subtasks: JSON.parse(h.subtasks),
    }));

    const logsRaw = (await db.prepare('SELECT * FROM daily_logs').all<{
      date: string; habits: string; total_xp: number; completed: number;
      overrides: string; subtasks: string;
    }>()).results;

    const dailyLogs: Record<string, DailyLog> = {};
    for (const l of logsRaw) {
      dailyLogs[l.date] = {
        habits: JSON.parse(l.habits),
        totalXP: l.total_xp,
        completed: l.completed === 1,
        overrides: JSON.parse(l.overrides),
        subtasks: JSON.parse(l.subtasks),
      };
    }

    const settingsRaw = await db.prepare('SELECT * FROM settings WHERE id = 1').first<{
      theme: string; current_streak: number; best_streak: number; last_completed_date: string | null;
    }>();

    const settings: Settings = {
      theme: (settingsRaw?.theme as 'light' | 'dark') || 'light',
      currentStreak: settingsRaw?.current_streak || 0,
      bestStreak: settingsRaw?.best_streak || 0,
      lastCompletedDate: settingsRaw?.last_completed_date || null,
    };

    const sectionsRaw = (await db.prepare('SELECT * FROM sections ORDER BY sort_order').all<{
      id: string; name: string; sort_order: number; created_at: string;
    }>()).results;

    const sections: Section[] = sectionsRaw.map((s) => ({
      id: s.id,
      name: s.name,
      sortOrder: s.sort_order,
      createdAt: s.created_at,
    }));

    return json({ habits, dailyLogs, settings, sections });
  } catch (error) {
    console.error('GET /api/state error:', error);
    return errorResponse('Failed to load state');
  }
};
