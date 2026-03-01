import { json, errorResponse } from '../_shared/utils';

export const onRequestPut: PagesFunction<Env> = async (context) => {
  try {
    const body = await context.request.json() as Record<string, unknown>;
    const db = context.env.DB;

    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (body.theme !== undefined) {
      fields.push('theme = ?');
      values.push(body.theme as string);
    }
    if (body.currentStreak !== undefined) {
      fields.push('current_streak = ?');
      values.push(body.currentStreak as number);
    }
    if (body.bestStreak !== undefined) {
      fields.push('best_streak = ?');
      values.push(body.bestStreak as number);
    }
    if (body.lastCompletedDate !== undefined) {
      fields.push('last_completed_date = ?');
      values.push(body.lastCompletedDate as string | null);
    }

    if (fields.length > 0) {
      await db.prepare(`UPDATE settings SET ${fields.join(', ')} WHERE id = 1`).bind(...values).run();
    }

    return json({ success: true });
  } catch (error) {
    console.error('PUT /api/settings error:', error);
    return errorResponse('Failed to update settings');
  }
};
