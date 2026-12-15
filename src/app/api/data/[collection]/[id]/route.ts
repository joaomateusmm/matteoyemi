import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db, ensureTables } from '@/db';
import { records } from '@/db/schema';

const ALLOWED_COLLECTIONS = new Set([
  'profile',
  'vaccines',
  'appointments',
  'meds',
  'medlog',
  'daylog',
  'growth',
]);

function deepMerge(target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...target };
  for (const key of Object.keys(source)) {
    const val = source[key];
    if (
      val &&
      typeof val === 'object' &&
      !Array.isArray(val) &&
      out[key] &&
      typeof out[key] === 'object' &&
      !Array.isArray(out[key])
    ) {
      out[key] = deepMerge(out[key] as Record<string, unknown>, val as Record<string, unknown>);
    } else {
      out[key] = val;
    }
  }
  return out;
}

type Params = { params: Promise<{ collection: string; id: string }> };

export async function PUT(req: NextRequest, context: Params) {
  const { collection, id } = await context.params;
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    return NextResponse.json({ error: 'Coleção inválida.' }, { status: 400 });
  }
  try {
    await ensureTables();
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const pk = `${collection}:${id}`;
    const now = Date.now();
    await db
      .insert(records)
      .values({ pk, collection, id, data: body, updatedAt: now })
      .onConflictDoUpdate({
        target: records.pk,
        set: { data: body, updatedAt: now },
      });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('PUT /api/data error:', err);
    return NextResponse.json({ error: 'Erro ao salvar registro.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, context: Params) {
  const { collection, id } = await context.params;
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    return NextResponse.json({ error: 'Coleção inválida.' }, { status: 400 });
  }
  try {
    await ensureTables();
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const pk = `${collection}:${id}`;
    const existing = await db.select().from(records).where(eq(records.pk, pk)).limit(1);
    const merged = existing.length ? deepMerge(existing[0].data, body) : body;
    const now = Date.now();
    await db
      .insert(records)
      .values({ pk, collection, id, data: merged, updatedAt: now })
      .onConflictDoUpdate({
        target: records.pk,
        set: { data: merged, updatedAt: now },
      });
    return NextResponse.json({ ok: true, data: merged });
  } catch (err) {
    console.error('PATCH /api/data error:', err);
    return NextResponse.json({ error: 'Erro ao atualizar registro.' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, context: Params) {
  const { collection, id } = await context.params;
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    return NextResponse.json({ error: 'Coleção inválida.' }, { status: 400 });
  }
  try {
    await ensureTables();
    await db.delete(records).where(eq(records.pk, `${collection}:${id}`));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/data error:', err);
    return NextResponse.json({ error: 'Erro ao excluir registro.' }, { status: 500 });
  }
}
