import { json, errorResponse } from '../_shared/utils';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const db = context.env.DB;
    const rows = (await db.prepare('SELECT * FROM sections ORDER BY sort_order').all<{
      id: string; name: string; sort_order: number; created_at: string;
    }>()).results;

    const sections = rows.map((s) => ({
      id: s.id,
      name: s.name,
      sortOrder: s.sort_order,
      createdAt: s.created_at,
    }));

    return json(sections);
  } catch (error) {
    console.error('GET /api/sections error:', error);
    return errorResponse('Failed to load sections');
  }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const body = await context.request.json() as Record<string, unknown>;
    const db = context.env.DB;

    await db.prepare(
      'INSERT INTO sections (id, name, sort_order, created_at) VALUES (?, ?, ?, ?)'
    ).bind(body.id, body.name, body.sortOrder, body.createdAt).run();

    return json({ success: true });
  } catch (error) {
    console.error('POST /api/sections error:', error);
    return errorResponse('Failed to create section');
  }
};
