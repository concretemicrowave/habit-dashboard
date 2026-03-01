import { json, errorResponse } from '../../_shared/utils';

export const onRequestPut: PagesFunction<Env> = async (context) => {
  try {
    const id = context.params.id as string;
    const body = await context.request.json() as Record<string, unknown>;
    const db = context.env.DB;

    await db.prepare(
      'UPDATE habits SET name = ?, xp_value = ?, is_active = ?, active_days = ?, section_id = ?, sort_order = ?, subtasks = ? WHERE id = ?'
    ).bind(
      body.name,
      body.xpValue,
      body.isActive ? 1 : 0,
      JSON.stringify(body.activeDays),
      body.sectionId || 'sec_anytime',
      body.sortOrder || 0,
      JSON.stringify(body.subtasks || []),
      id
    ).run();

    return json({ success: true });
  } catch (error) {
    console.error('PUT /api/habits/[id] error:', error);
    return errorResponse('Failed to update habit');
  }
};
