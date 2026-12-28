'use client';

import { useState } from 'react';
import { KELAS } from '../lib/fase';

const pendek = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); };

// Hanya YouTube dan Google Drive yang diputar di layar. Link lain dibuka di tab baru.
export function pemutar(link) {
  try {
    const u = new URL(link);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.replace(/^(www|m)\./, '');
    const yt = host === 'youtu.be' ? u.pathname.slice(1) : host === 'youtube.com' ? u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|embed)\/([\w-]+)/)?.[1] : null;
    if (yt && /^[\w-]{6,20}$/.test(yt)) return `https://www.youtube-nocookie.com/embed/${yt}`;
    const dr = host === 'drive.google.com' ? u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] || u.searchParams.get('id') : null;
    if (dr && /^[\w-]{10,}$/.test(dr)) return `https://drive.google.com/file/d/${dr}/preview`;
  } catch { /* link tidak valid */ }
  return null;
}

function Layar({ v }) {
  const src = pemutar(v.link);
  return src
    ? <iframe src={src} title={v.judul || 'Video'} allow="fullscreen; encrypted-media" allowFullScreen loading="lazy" />
    : <p className="kosong">{/^https:\/\//.test(v.link) ? <a href={v.link} target="_blank" rel="noreferrer">Buka video di tab baru</a> : 'Link video ini tidak bisa dibuka.'}</p>;
}

function Polaroid({ foto, awal }) {
  const [besar, setBesar] = useState(foto.find((f) => String(f.id) === awal) ?? null);
  if (besar) {
    return (
      <figure className="besar">
        <img src={besar.src} alt={besar.caption || 'Foto kenangan'} />
        <figcaption>{besar.caption}<small>{[pendek(besar.tanggal), besar.kelas, besar.pengunggah].filter(Boolean).join(', ')}</small></figcaption>
        <button type="button" onClick={() => setBesar(null)}>Kembali ke semua foto</button>
      </figure>
    );
  }
  return (
    <div className="polaroid">
      {foto.map((f, i) => (
        <button key={f.id} type="button" style={{ rotate: `${[-2, 1.5, -1, 2][i % 4]}deg` }} onClick={() => setBesar(f)}>
          <img src={f.kecil || f.src} alt={f.caption || `Foto ${pendek(f.tanggal)}`} loading="lazy" /><span>{f.caption || pendek(f.tanggal)}</span>
        </button>
      ))}
    </div>
  );
}

export function Kumpulan({ foto, video, cerita, kosong }) {
  if (!foto.length && !video.length && !cerita.length) return <p className="kosong">{kosong}</p>;
  return (
    <>
      {foto.length > 0 && <Polaroid foto={foto} />}
      {video.map((v) => <section key={v.id} className="tonton"><h3>{v.judul}</h3><Layar v={v} /></section>)}
      {cerita.map((c) => <article key={c.id} className="cerita"><h3>{c.judul}</h3><p>{c.isi}</p><small>{c.penulis}</small></article>)}
    </>
  );
}

export function DindingFoto({ foto, awal }) {
  return <><h2>Dinding foto</h2>{foto.length ? <Polaroid foto={foto} awal={awal} /> : <p className="kosong">Dindingnya masih kosong di fase ini.</p>}</>;
}

export function Komputer({ video }) {
  const [i, setI] = useState(0);
  if (!video.length) return <><h2>Video</h2><p className="kosong">Belum ada video di fase ini.</p></>;
  const v = video[i];
  return (
    <>
      <h2>{v.judul || 'Video'}</h2>
      <div className="tabung"><Layar key={v.id} v={v} /></div>
      <div className="langkah">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)}>Sebelumnya</button>
        <span>{i + 1} dari {video.length}</span>
        <button type="button" disabled={i === video.length - 1} onClick={() => setI(i + 1)}>Berikutnya</button>
      </div>
    </>
  );
}

export function Rak({ fase, isi, awal }) {
  const [k, setK] = useState(KELAS.find((x) => x.nama === awal) ?? null);
  if (fase === 'praaksi') {
    return <><h2>Rak arsip</h2><p>Semua yang terjadi sebelum berangkat.</p><Kumpulan {...isi} kosong="Belum ada arsip praaksi." /></>;
  }
  if (!k) {
    return (
      <>
        <h2>Pilih kelasnya</h2>
        <div className="mainan">{KELAS.map((x) => <button key={x.nama} type="button" onClick={() => setK(x)}><b>{x.nama}</b><span>{x.mainan}</span></button>)}</div>
      </>
    );
  }
  const milik = (l) => l.filter((x) => x.kelas === k.nama);
  return (
    <>
      <button type="button" className="kembali" onClick={() => setK(null)}>Kelas lain</button>
      <h2>{k.nama}</h2>
      <p className="agenda">Pengajar {k.pengajar}, partner observer {k.observer}</p>
      <Kumpulan foto={milik(isi.foto)} video={milik(isi.video)} cerita={milik(isi.cerita)} kosong="Belum ada kenangan untuk kelas ini." />
    </>
  );
}

export function Buku({ cerita, judul }) {
  const urut = [...cerita].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const [i, setI] = useState(0);
  if (!urut.length) return <><h2>{judul}</h2><p className="kosong">Halamannya masih kosong di fase ini.</p></>;
  const c = urut[i];
  return (
    <>
      <p className="agenda">{judul}</p>
      <h2>{c.judul}</h2>
      <p className="tulisan">{c.isi}</p>
      <small>{[c.penulis, pendek(c.tanggal)].filter(Boolean).join(', ')}</small>
      <div className="langkah">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)}>Halaman sebelumnya</button>
        <span>{i + 1} dari {urut.length}</span>
        <button type="button" disabled={i === urut.length - 1} onClick={() => setI(i + 1)}>Halaman berikutnya</button>
      </div>
    </>
  );
}

export function Toples({ surat }) {
  const [i, setI] = useState(0);
  if (!surat.length) return <><h2>Toples surat</h2><p className="kosong">Belum ada surat di fase ini.</p></>;
  const s = surat[i];
  const lain = () => setI((i + 1 + Math.floor(Math.random() * (surat.length - 1))) % surat.length);
  return (
    <>
      <h2>Untuk {s.untuk || 'kalian'}</h2>
      <p className="tulisan">{s.isi}</p>
      {s.dari && <small>Dari {s.dari}</small>}
      {surat.length > 1 && <div className="langkah"><button type="button" onClick={lain}>Ambil surat lain</button></div>}
    </>
  );
}
