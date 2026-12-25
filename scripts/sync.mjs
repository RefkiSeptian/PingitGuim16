// Menyalin kenangan dari Google Sheet dan Drive ke folder data/.
// 1. Foto baru di folder tanggal otomatis ditambahkan sebagai baris di tab Foto (kolom tampilkan dikosongkan).
// 2. Hanya baris dengan tampilkan = ya yang disalin ke web.
import { mkdir, readdir, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { GoogleAuth } from 'google-auth-library';

const DATA = path.join(process.cwd(), 'data');
const FOTO = path.join(DATA, 'foto');
const FOLDER = 'application/vnd.google-apps.folder';

export const ya = (x) => String(x ?? '').trim().toLowerCase() === 'ya';
export const tanggalBenar = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(Date.parse(t)) && new Date(t).toISOString().startsWith(t);
const kunci = (tanggal, nama) => `${tanggal}|${String(nama).trim().toLowerCase()}`;

// Baris Sheet menjadi objek, memakai nama kolom di baris pertama. Urutan kolom boleh berubah.
export function keObjek(nilai = []) {
  const [kepala = [], ...baris] = nilai;
  const kolom = kepala.map((k) => String(k).trim().toLowerCase());
  return baris.map((b, i) => ({ ...Object.fromEntries(kolom.map((k, j) => [k, String(b[j] ?? '').trim()])), nomor: i + 2 }))
    .filter((o) => kolom.some((k) => o[k]));
}

export function susun(tab, berkas) {
  const catatan = [];
  const cari = new Map(berkas.map((b) => [kunci(b.tanggal, b.nama), b]));
  const pilih = (nama, perluTanggal) => tab[nama].filter((r) => ya(r.tampilkan)).filter((r) => {
    if (!perluTanggal || tanggalBenar(r.tanggal)) return true;
    catatan.push(`Tab ${nama} baris ${r.nomor}: tanggal "${r.tanggal}" harus berformat 2027-01-06.`);
    return false;
  });
  const foto = pilih('Foto', true).flatMap((r) => {
    const b = cari.get(kunci(r.tanggal, r.file));
    if (!b) { catatan.push(`Tab Foto baris ${r.nomor}: file "${r.file}" tidak ada di folder ${r.tanggal}.`); return []; }
    return [{ id: b.id, tanggal: r.tanggal, src: `/foto/${b.id}.webp`, kelas: r.kelas || 'Umum', caption: r.caption || '', pengunggah: r.pengunggah || '' }];
  });
  const video = pilih('Video', true).filter((r) => {
    if (/^https:\/\//.test(r.link)) return true;
    catatan.push(`Tab Video baris ${r.nomor}: link harus diawali https://.`); return false;
  }).map((r) => ({ id: `v${r.nomor}`, tanggal: r.tanggal, link: r.link, judul: r.judul || '', kelas: r.kelas || 'Umum' }));
  const cerita = pilih('Cerita', true).map((r) => ({ id: `t${r.nomor}`, tanggal: r.tanggal, judul: r.judul || 'Tanpa judul', penulis: r.penulis || '', kelas: r.kelas || 'Umum', isi: r.isi || '' }));
  const surat = pilih('Surat', false).filter((r) => r.isi).map((r) => {
    const f = (r.fase || '').toLowerCase().replace(/[^a-z]/g, '');
    return { id: `s${r.nomor}`, fase: ['praaksi', 'aksi', 'pascaaksi'].includes(f) ? f : 'aksi', dari: r.dari || '', untuk: r.untuk || '', isi: r.isi };
  });
  const urut = (l) => l.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  return { hasil: { foto: urut(foto), video: urut(video), surat, cerita: urut(cerita) }, catatan };
}

export function barisBaru(kepala, fotoSheet, berkas) {
  const ada = new Set(fotoSheet.map((r) => kunci(r.tanggal, r.file)));
  const kolom = kepala.map((k) => String(k).trim().toLowerCase());
  return berkas.filter((b) => !ada.has(kunci(b.tanggal, b.nama))).map((b) => kolom.map((k) => (k === 'tanggal' ? b.tanggal : k === 'file' ? b.nama : '')));
}

async function jalankan() {
  const { SHEET_ID, DRIVE_FOLDER_ID, GOOGLE_SERVICE_ACCOUNT_JSON } = process.env;
  if (!SHEET_ID || !DRIVE_FOLDER_ID || !GOOGLE_SERVICE_ACCOUNT_JSON) throw new Error('SHEET_ID, DRIVE_FOLDER_ID, dan GOOGLE_SERVICE_ACCOUNT_JSON harus diisi. Lihat README.');
  const klien = await new GoogleAuth({
    credentials: JSON.parse(GOOGLE_SERVICE_ACCOUNT_JSON),
    scopes: ['https://www.googleapis.com/auth/drive.readonly', 'https://www.googleapis.com/auth/spreadsheets'],
  }).getClient();
  const ambil = async (url, opsi = {}) => (await klien.request({ url, ...opsi })).data;

  const isiFolder = async (id) => {
    const semua = []; let pageToken;
    do {
      const d = await ambil('https://www.googleapis.com/drive/v3/files', { params: {
        q: `'${id}' in parents and trashed = false`, fields: 'nextPageToken, files(id, name, mimeType, thumbnailLink)', pageSize: 1000,
        supportsAllDrives: true, includeItemsFromAllDrives: true, ...(pageToken && { pageToken }) } });
      semua.push(...d.files); pageToken = d.nextPageToken;
    } while (pageToken);
    return semua;
  };

  // Kenangan Pingit > (Foto per tanggal | Praaksi | Pascaaksi) > "2027-01-06" atau "2026-11-14 Nama kegiatan"
  const berkas = [];
  for (const induk of (await isiFolder(DRIVE_FOLDER_ID)).filter((f) => f.mimeType === FOLDER)) {
    for (const h of (await isiFolder(induk.id)).filter((f) => f.mimeType === FOLDER)) {
      const tanggal = h.name.slice(0, 10);
      if (!tanggalBenar(tanggal)) { console.warn(`Folder "${h.name}" dilewati: namanya harus diawali tanggal, misalnya 2026-11-14.`); continue; }
      for (const f of await isiFolder(h.id)) if (f.mimeType.startsWith('image/')) berkas.push({ id: f.id, nama: f.name, tanggal, kecil: f.thumbnailLink });
    }
  }

  const dasar = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values`;
  const nama = ['Foto', 'Video', 'Surat', 'Cerita'];
  const { valueRanges } = await ambil(`${dasar}:batchGet?${nama.map((n) => `ranges=${n}!A1:Z`).join('&')}`);
  const tab = Object.fromEntries(nama.map((n, i) => [n, keObjek(valueRanges[i].values)]));

  const baru = barisBaru(valueRanges[0].values?.[0] ?? [], tab.Foto, berkas);
  if (baru.length) {
    await ambil(`${dasar}/Foto!A1:append?valueInputOption=USER_ENTERED&insertDataOption=OVERWRITE`, { method: 'POST', data: { values: baru } });
    console.log(`${baru.length} foto baru ditambahkan ke tab Foto, menunggu diisi "ya".`);
  }

  const { hasil, catatan } = susun(tab, berkas);
  await mkdir(FOTO, { recursive: true });
  const kecil = new Map(berkas.map((b) => [b.id, b.kecil]));
  const jadi = [];
  for (const f of hasil.foto) {
    const tujuan = path.join(FOTO, `${f.id}.webp`);
    const ubah = (isi) => sharp(isi).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(tujuan);
    try {
      await access(tujuan);
    } catch {
      try {
        await ubah(Buffer.from(await ambil(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media&supportsAllDrives=true`, { responseType: 'arraybuffer' })));
      } catch (e) {
        // Format yang tidak didukung, misalnya HEIC dari iPhone: pakai versi JPG buatan Drive.
        try {
          if (!kecil.get(f.id)) throw e;
          await ubah(Buffer.from(await ambil(kecil.get(f.id).replace(/=s\d+$/, '=s1600'), { responseType: 'arraybuffer' })));
        } catch { catatan.push(`Foto "${f.caption || f.id}" (${f.tanggal}) gagal disalin: ${e.message}`); continue; }
      }
    }
    jadi.push(f);
  }
  hasil.foto = jadi;

  // Foto yang tidak lagi "ya" ikut dihapus dari web.
  const pakai = new Set(jadi.map((f) => `${f.id}.webp`));
  for (const n of await readdir(FOTO)) if (n.endsWith('.webp') && !pakai.has(n)) await rm(path.join(FOTO, n));
  await writeFile(path.join(DATA, 'kenangan.json'), `${JSON.stringify(hasil, null, 2)}\n`);
  console.log(`Selesai: ${hasil.foto.length} foto, ${hasil.video.length} video, ${hasil.surat.length} surat, ${hasil.cerita.length} cerita.`);
  catatan.forEach((c) => console.warn(`Perlu dicek. ${c}`));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  jalankan().catch((e) => { console.error(`Sinkronisasi gagal: ${e.message}`); process.exit(1); });
}
