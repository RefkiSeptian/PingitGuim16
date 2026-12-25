import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { cekAkses } from '../../../lib/auth';

export async function GET(_req, { params }) {
  if ((await cekAkses()) !== 'boleh') return new Response('Perlu login', { status: 401 });
  const { file } = await params;
  if (!/^[\w-]+\.webp$/.test(file)) return new Response('Tidak ditemukan', { status: 404 });
  try {
    const isi = await readFile(path.join(process.cwd(), 'data', 'foto', file));
    return new Response(isi, { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'private, max-age=86400' } });
  } catch {
    return new Response('Tidak ditemukan', { status: 404 });
  }
}
