import { json, errorResponse } from '../../_shared/utils';

export const onRequestPut: PagesFunction<Env> = async (context) => {
  try {
    const id = context.params.id as string;
    const body = await context.request.json() as Record<string, unknown>;
    const db = context.env.DB;

    const fields: string[] = [];
    const values: (string | number)[] = [];

    if (body.name !== undefined) {
      fields.push('name = ?');
      values.push(body.name as string);
    }
    if (body.sortOrder !== undefined) {
      fields.push('sort_order = ?');
      values.push(body.sortOrder as number);
    }

    if (fields.length > 0) {
      values.push(id);
      await db.prepare(`UPDATE sections SET ${fields.join(', ')} WHERE id = ?`).bind(...values).run();
    }

    return json({ success: true });
  } catch (error) {
    console.error('PUT /api/sections/[id] error:', error);
    return errorResponse('Failed to update section');
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  try {
    const id = context.params.id as string;
    const db = context.env.DB;

    await db.prepare('DELETE FROM sections WHERE id = ?').bind(id).run();

    // Move orphaned habits to sec_anytime or first available
    const remaining = await db.prepare('SELECT id FROM sections LIMIT 1').first<{ id: string }>();
    const fallbackId = remaining?.id || 'sec_anytime';
    await db.prepare('UPDATE habits SET section_id = ? WHERE section_id = ?').bind(fallbackId, id).run();

    return json({ success: true });
  } catch (error) {
    console.error('DELETE /api/sections/[id] error:', error);
    return errorResponse('Failed to delete section');
  }
};
