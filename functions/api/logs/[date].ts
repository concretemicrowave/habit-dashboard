import { json, errorResponse } from '../../_shared/utils';

export const onRequestPut: PagesFunction<Env> = async (context) => {
  try {
    const date = context.params.date as string;
    const body = await context.request.json() as Record<string, unknown>;
    const db = context.env.DB;

    await db.prepare(
      `INSERT INTO daily_logs (date, habits, total_xp, completed, overrides, subtasks)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(date) DO UPDATE SET
         habits = excluded.habits,
         total_xp = excluded.total_xp,
         completed = excluded.completed,
         overrides = excluded.overrides,
         subtasks = excluded.subtasks`
    ).bind(
      date,
      JSON.stringify(body.habits || {}),
      (body.totalXP as number) || 0,
      body.completed ? 1 : 0,
      JSON.stringify(body.overrides || {}),
      JSON.stringify(body.subtasks || {})
    ).run();

    return json({ success: true });
  } catch (error) {
    console.error('PUT /api/logs/[date] error:', error);
    return errorResponse('Failed to save log');
  }
};
