import { NextResponse } from 'next/server';
import { db, ensureTables } from '@/db';
import { records } from '@/db/schema';

const ALLOWED_COLLECTIONS = [
  'profile',
  'vaccines',
  'appointments',
  'meds',
  'medlog',
  'daylog',
  'growth',
];

export async function GET() {
  try {
    await ensureTables();
    const rows = await db.select().from(records);
    const result: Record<string, Record<string, unknown>> = {};
    for (const col of ALLOWED_COLLECTIONS) result[col] = {};
    for (const row of rows) {
      if (!result[row.collection]) result[row.collection] = {};
      result[row.collection][row.id] = row.data;
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error('GET /api/data error:', err);
    return NextResponse.json({ error: 'Erro ao carregar dados do banco.' }, { status: 500 });
  }
}
