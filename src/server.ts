import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { and, eq } from 'drizzle-orm';
import { db, ensureTables } from './db/index.js';
import { records } from './db/schema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const app = express();
app.use(express.json({ limit: '5mb' }));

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
    if (val && typeof val === 'object' && !Array.isArray(val) && out[key] && typeof out[key] === 'object' && !Array.isArray(out[key])) {
      out[key] = deepMerge(out[key] as Record<string, unknown>, val as Record<string, unknown>);
    } else {
      out[key] = val;
    }
  }
  return out;
}

app.get('/', (_req, res) => {
  res.sendFile(path.join(rootDir, 'Diário do Matteo.html'));
});

app.get('/api/data', async (_req, res) => {
  try {
    const rows = await db.select().from(records);
    const result: Record<string, Record<string, unknown>> = {};
    for (const col of ALLOWED_COLLECTIONS) result[col] = {};
    for (const row of rows) {
      if (!result[row.collection]) result[row.collection] = {};
      result[row.collection][row.id] = row.data;
    }
    res.json(result);
  } catch (err) {
    console.error('GET /api/data error:', err);
    res.status(500).json({ error: 'Erro ao carregar dados do banco.' });
  }
});

app.put('/api/data/:collection/:id', async (req, res) => {
  const { collection, id } = req.params;
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    return res.status(400).json({ error: 'Coleção inválida.' });
  }
  try {
    const pk = `${collection}:${id}`;
    const now = Date.now();
    await db
      .insert(records)
      .values({ pk, collection, id, data: req.body ?? {}, updatedAt: now })
      .onConflictDoUpdate({
        target: records.pk,
        set: { data: req.body ?? {}, updatedAt: now },
      });
    res.json({ ok: true });
  } catch (err) {
    console.error('PUT /api/data error:', err);
    res.status(500).json({ error: 'Erro ao salvar registro.' });
  }
});

app.patch('/api/data/:collection/:id', async (req, res) => {
  const { collection, id } = req.params;
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    return res.status(400).json({ error: 'Coleção inválida.' });
  }
  try {
    const pk = `${collection}:${id}`;
    const existing = await db
      .select()
      .from(records)
      .where(eq(records.pk, pk))
      .limit(1);

    const merged = existing.length
      ? deepMerge(existing[0].data, req.body ?? {})
      : (req.body ?? {});

    const now = Date.now();
    await db
      .insert(records)
      .values({ pk, collection, id, data: merged, updatedAt: now })
      .onConflictDoUpdate({
        target: records.pk,
        set: { data: merged, updatedAt: now },
      });
    res.json({ ok: true, data: merged });
  } catch (err) {
    console.error('PATCH /api/data error:', err);
    res.status(500).json({ error: 'Erro ao atualizar registro.' });
  }
});

app.delete('/api/data/:collection/:id', async (req, res) => {
  const { collection, id } = req.params;
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    return res.status(400).json({ error: 'Coleção inválida.' });
  }
  try {
    await db
      .delete(records)
      .where(eq(records.pk, `${collection}:${id}`));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/data error:', err);
    res.status(500).json({ error: 'Erro ao excluir registro.' });
  }
});

const PORT = Number(process.env.PORT || 3000);

ensureTables()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Diário do Matteo rodando em http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Falha ao inicializar banco Drizzle:', err);
    process.exit(1);
  });
