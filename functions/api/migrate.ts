import { json, errorResponse } from '../_shared/utils';

interface MigrateHabit {
  id: string; name: string; xpValue: number; isActive: boolean;
  activeDays?: number[]; createdAt?: string; sectionId?: string;
  sortOrder?: number; subtasks?: unknown[];
}

interface MigrateLog {
  habits?: Record<string, boolean>; totalXP?: number; completed?: boolean;
  overrides?: Record<string, string>; subtasks?: Record<string, Record<string, boolean>>;
}

interface MigrateSection {
  id: string; name: string; sortOrder?: number; createdAt?: string;
}

interface MigrateBody {
  habits?: MigrateHabit[];
  dailyLogs?: Record<string, MigrateLog>;
  settings?: {
    theme?: string; currentStreak?: number; bestStreak?: number; lastCompletedDate?: string | null;
  };
  sections?: MigrateSection[];
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const body = await context.request.json() as MigrateBody;
    const db = context.env.DB;

    const stmts: D1PreparedStatement[] = [];

    if (body.habits && Array.isArray(body.habits)) {
      for (const h of body.habits) {
        stmts.push(
          db.prepare(
            `INSERT OR REPLACE INTO habits (id, name, xp_value, is_active, active_days, created_at, section_id, sort_order, subtasks)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            h.id, h.name, h.xpValue, h.isActive ? 1 : 0,
            JSON.stringify(h.activeDays || []), h.createdAt || new Date().toISOString(),
            h.sectionId || 'sec_anytime', h.sortOrder || 0,
            JSON.stringify(h.subtasks || [])
          )
        );
      }
    }

    if (body.dailyLogs && typeof body.dailyLogs === 'object') {
      for (const [date, log] of Object.entries(body.dailyLogs)) {
        stmts.push(
          db.prepare(
            `INSERT OR REPLACE INTO daily_logs (date, habits, total_xp, completed, overrides, subtasks)
             VALUES (?, ?, ?, ?, ?, ?)`
          ).bind(
            date,
            JSON.stringify(log.habits || {}),
            log.totalXP || 0,
            log.completed ? 1 : 0,
            JSON.stringify(log.overrides || {}),
            JSON.stringify(log.subtasks || {})
          )
        );
      }
    }

    if (body.settings && typeof body.settings === 'object') {
      stmts.push(
        db.prepare(
          'UPDATE settings SET theme = ?, current_streak = ?, best_streak = ?, last_completed_date = ? WHERE id = 1'
        ).bind(
          body.settings.theme || 'light',
          body.settings.currentStreak || 0,
          body.settings.bestStreak || 0,
          body.settings.lastCompletedDate || null
        )
      );
    }

    if (body.sections && Array.isArray(body.sections)) {
      for (const s of body.sections) {
        stmts.push(
          db.prepare(
            'INSERT OR REPLACE INTO sections (id, name, sort_order, created_at) VALUES (?, ?, ?, ?)'
          ).bind(s.id, s.name, s.sortOrder || 0, s.createdAt || new Date().toISOString())
        );
      }
    }

    if (stmts.length > 0) {
      await db.batch(stmts);
    }

    return json({ success: true });
  } catch (error) {
    console.error('POST /api/migrate error:', error);
    return errorResponse('Migration failed');
  }
};
