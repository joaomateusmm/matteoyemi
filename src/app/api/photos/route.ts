import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';

const IMAGES_DIR = path.join(process.cwd(), 'public', 'images');

async function ensureDir() {
  await fs.mkdir(IMAGES_DIR, { recursive: true });
}

export async function GET() {
  try {
    await ensureDir();
    const files = await fs.readdir(IMAGES_DIR);
    const photos = files
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((f) => `/images/${f}`);
    return NextResponse.json({ photos });
  } catch (err) {
    console.error('GET /api/photos error:', err);
    return NextResponse.json({ photos: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDir();
    const { dataUrl } = (await req.json()) as { dataUrl?: string };
    if (!dataUrl || !dataUrl.startsWith('data:image/')) {
      return NextResponse.json({ error: 'Imagem inválida.' }, { status: 400 });
    }

    const base64 = dataUrl.split(',')[1];
    if (!base64) {
      return NextResponse.json({ error: 'Imagem inválida.' }, { status: 400 });
    }

    const files = await fs.readdir(IMAGES_DIR);
    let maxNum = 0;
    for (const f of files) {
      const m = f.match(/^foto-(\d+)\./i);
      if (m) maxNum = Math.max(maxNum, Number(m[1]));
    }
    const filename = `foto-${maxNum + 1}.jpg`;
    await fs.writeFile(path.join(IMAGES_DIR, filename), Buffer.from(base64, 'base64'));

    return NextResponse.json({ url: `/images/${filename}` });
  } catch (err) {
    console.error('POST /api/photos error:', err);
    return NextResponse.json({ error: 'Erro ao salvar foto.' }, { status: 500 });
  }
}
