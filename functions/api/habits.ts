import { json, errorResponse } from '../_shared/utils';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const body = await context.request.json() as Record<string, unknown>;
    const db = context.env.DB;

    await db.prepare(
      'INSERT INTO habits (id, name, xp_value, is_active, active_days, created_at, section_id, sort_order, subtasks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(
      body.id,
      body.name,
      body.xpValue,
      body.isActive ? 1 : 0,
      JSON.stringify(body.activeDays),
      body.createdAt,
      body.sectionId || 'sec_anytime',
      body.sortOrder || 0,
      JSON.stringify(body.subtasks || [])
    ).run();

    return json({ success: true });
  } catch (error) {
    console.error('POST /api/habits error:', error);
    return errorResponse('Failed to create habit');
  }
};
