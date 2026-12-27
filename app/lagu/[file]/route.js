import { open } from 'node:fs/promises';
import path from 'node:path';
import { cekAkses } from '../../../lib/auth';

const JENIS = { mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav' };
const POTONG = 1024 * 1024; // dikirim per 1 MB: Vercel membatasi ukuran satu jawaban, dan Safari memang meminta per potong

export async function GET(req, { params }) {
  if ((await cekAkses()) !== 'boleh') return new Response('Perlu login', { status: 401 });
  const { file } = await params; const jenis = JENIS[/^[\w-]+\.(mp3|m4a|ogg|wav)$/.exec(file)?.[1]];
  if (!jenis) return new Response('Tidak ditemukan', { status: 404 });
  let f;
  try { f = await open(path.join(process.cwd(), 'data', 'lagu', file)); } catch { return new Response('Tidak ditemukan', { status: 404 }); }
  try {
    const { size } = await f.stat(); const minta = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
    let awal = 0; let akhir = size - 1;
    if (minta && (minta[1] || minta[2])) { if (minta[1]) { awal = +minta[1]; if (minta[2]) akhir = Math.min(akhir, +minta[2]); } else awal = Math.max(0, size - minta[2]); }
    if (awal >= size || akhir < awal) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    akhir = Math.min(akhir, awal + POTONG - 1);
    const isi = Buffer.alloc(akhir - awal + 1); await f.read(isi, 0, isi.length, awal);
    const utuh = !minta && isi.length === size;
    return new Response(isi, { status: utuh ? 200 : 206, headers: { 'Content-Type': jenis, 'Accept-Ranges': 'bytes', 'Content-Length': String(isi.length), 'Cache-Control': 'private, max-age=86400', ...(!utuh && { 'Content-Range': `bytes ${awal}-${akhir}/${size}` }) } });
  } finally { await f.close(); }
}
