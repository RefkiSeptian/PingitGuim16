import { readFile } from 'node:fs/promises';
import path from 'node:path';

const baca = async (nama) => JSON.parse(await readFile(path.join(process.cwd(), 'data', nama), 'utf8'));

// Selama belum pernah sinkron, yang tampil adalah data contoh.
export async function ambilKenangan() {
  try {
    return { musik: [], ...(await baca('kenangan.json')), contoh: false };
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    return { ...(await baca('contoh.json')), musik: await baca('musik-contoh.json'), contoh: true };
  }
}
