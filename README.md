# Web Kenangan Pingit

Meja kenangan tim GUIM 16 titik Pingit. Dibuat dengan Next.js (React).

## Menjalankan di komputer

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Selama belum sinkron, yang tampil adalah data contoh. Web terbuka tanpa login, jadi siapa pun yang punya link bisa melihat isinya.

## Alur data

1. Tim mengunggah foto ke folder tanggal di Drive. Untuk praaksi dan pascaaksi, nama foldernya diawali tanggal, misalnya `2026-11-14 Pelatihan pengajar`.
2. `npm run sync` menambahkan foto baru ke tab **Foto** di Sheet.
3. Baris yang kolom `tampilkan`-nya berisi `ya` disalin ke web. Kalau diganti `tidak`, fotonya hilang dari web di sinkronisasi berikutnya.

Lagu untuk tape compo diunggah ke folder **Musik** (MP3 atau M4A, paling besar 15 MB). Barisnya muncul di tab **Musik** dengan kolom `file`, `judul`, `artis`, `tampilkan`. Pakai rekaman sendiri atau musik yang memang boleh dipasang, karena web ini bisa dibuka umum.

Fase ditentukan dari tanggal. Khusus tab **Surat**, tambahkan kolom `fase` berisi `praaksi`, `aksi`, atau `pascaaksi`. Kalau kosong, surat masuk ke aksi.

## Mengatur sinkronisasi

1. Di [Google Cloud Console](https://console.cloud.google.com), buat project, lalu aktifkan **Google Drive API** dan **Google Sheets API**.
2. Buat **service account**, lalu buat kunci berformat JSON.
3. Bagikan folder Drive "Kenangan Pingit" ke email service account itu sebagai **Editor**.
4. Salin `.env.example` menjadi `.env.local`. Isi `GOOGLE_SERVICE_ACCOUNT_JSON` dengan isi file JSON dalam satu baris, diapit tanda kutip tunggal.
5. Jalankan `npm run sync`.

## Mengatur login (opsional)

Pakai ini kalau web mau dibatasi untuk email tertentu saja.

1. Di project Google Cloud yang sama, buat **OAuth client ID** jenis Web application.
2. Isi Authorized redirect URI: `http://localhost:3000/api/auth/callback/google` dan `https://ALAMAT-WEB/api/auth/callback/google`.
3. Isi `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ALLOWED_EMAILS`, dan `NEXTAUTH_SECRET` (teks acak panjang, misalnya dari `openssl rand -base64 32`).

## Menaruh online

1. Unggah ke repo GitHub. Foto yang tampil di web ikut tersimpan di repo, dan yang sudah dihapus masih ada di riwayatnya. Jadi isi `ya` hanya untuk foto yang memang boleh dilihat umum.
2. Import repo itu di Vercel, lalu Deploy. Kalau memakai login, isi variabelnya di Environment Variables, dan `NEXTAUTH_URL` diisi alamat web.
3. Di GitHub, isi Settings > Secrets and variables > Actions: `SHEET_ID`, `DRIVE_FOLDER_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON`. Sinkronisasi lalu berjalan tiap jam.

## Isi folder

| Folder | Isi |
|---|---|
| `app/` | Halaman, login, dan pengirim foto |
| `components/` | Meja, kalender, dan isi tiap benda |
| `lib/fase.js` | Batas fase, agenda, dan tim tiap kelas |
| `public/meja/` | Gambar meja tiap fase |
| `data/` | Hasil sinkronisasi |
| `scripts/sync.mjs` | Skrip sinkronisasi |
