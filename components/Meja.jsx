'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { FASE, KELAS, URUTAN, faseDari } from '../lib/fase';
import Kalender from './Kalender';
import { Buku, DindingFoto, Komputer, Rak, Toples } from './Benda';
import Kucing from './Kucing';
import Radio from './Radio';
import Tali from './Tali';
import './hidup.css';

// Posisi tiap benda di gambar 1440 x 900: kiri, atas, lebar, tinggi
const BENDA = [
  ['kalender', 'Kalender', 256, 410, 240, 222],
  ['komputer', 'Komputer', 512, 262, 382, 350],
  ['foto', 'Dinding foto', 1016, 74, 420, 300],
  ['rak', 'Rak', 486, 146, 506, 92],
  ['buku', 'Buku', 950, 372, 248, 216],
  ['toples', 'Toples surat', 1226, 440, 176, 202],
];
// Titik tengah tiap mainan di rak, urut kelas 1 sampai 6
const MAINAN = [531, 615, 694, 778, 861, 943];
const KASET = { praaksi: 478, aksi: 658, pascaaksi: 838 };
const posisi = (x, y, w, h) => ({ left: `${x / 14.4}%`, top: `${y / 9}%`, width: `${w / 14.4}%`, height: `${h / 9}%` });

// Dibuat memo supaya gambar tidak dipasang ulang (dan animasinya tidak mengulang) tiap ada klik.
const Lukisan = memo(({ svg }) => <div className="lukisan" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />);
Lukisan.displayName = 'Lukisan';

export default function Meja({ data, faseAwal }) {
  const [fase, setFase] = useState(faseAwal);
  const [gambar, setGambar] = useState({});
  const [gagal, setGagal] = useState(false);
  const [buka, setBuka] = useState(null);
  const [kedip, setKedip] = useState(false);
  const [kelas, setKelas] = useState(null); // mainan yang ditekan
  const [saklar, setSaklar] = useState(null); // null = ikut fase: siang padam, selain itu menyala
  const [sorot, setSorot] = useState(null);
  const [goyang, setGoyang] = useState(0);
  const lampu = saklar ?? fase !== 'aksi';
  const dialog = useRef(null);
  const ruang = useRef(null);

  // Gambar disisipkan langsung ke halaman supaya font tulisan tangannya ikut terpakai.
  useEffect(() => {
    let batal = false;
    const urut = [faseAwal, ...URUTAN.filter((f) => f !== faseAwal)];
    (async () => {
      for (const f of urut) {
        try {
          const r = await fetch(`/meja/${f}.svg`);
          if (!r.ok) throw new Error(r.status);
          const teks = await r.text();
          if (batal) return;
          setGambar((g) => ({ ...g, [f]: teks }));
        } catch { if (!batal && f === faseAwal) setGagal(true); }
      }
    })();
    return () => { batal = true; };
  }, [faseAwal]);

  // Di HP, mulai dari tengah meja. Sisanya digeser seperti menoleh.
  useEffect(() => { const r = ruang.current; if (r) r.scrollLeft = (r.scrollWidth - r.clientWidth) / 2; }, []);
  useEffect(() => { const d = dialog.current; if (buka && !d.open) d.showModal(); if (!buka && d.open) d.close(); }, [buka]);

  const isi = useMemo(() => {
    const cocok = (x) => (x.fase || faseDari(x.tanggal)) === fase;
    return { foto: data.foto.filter(cocok), video: data.video.filter(cocok), surat: data.surat.filter(cocok), cerita: data.cerita.filter(cocok) };
  }, [data, fase]);

  const gantiKaset = (f) => {
    if (f === fase || kedip) return;
    setKedip(true);
    setTimeout(() => setFase(f), 280);
    setTimeout(() => setKedip(false), 700);
  };
  // Yang bisa ditekan adalah bentuk bendanya sendiri di gambar, bukan kotak di sekitarnya.
  const benda = (e) => {
    const g = e.target.closest?.('.lukisan .gantung, .lukisan [class^="g-"]');
    if (!g) return null;
    if (g.dataset.fase) return ['kaset', g.dataset.fase];
    if (g.dataset.kelas) return ['rak', g.dataset.kelas];
    return [g.classList.contains('gantung') ? 'foto' : g.getAttribute('class').slice(2)];
  };
  const bukaBenda = (id, kelas = null) => { setKelas(kelas); setBuka(id); };
  const tekan = (e) => {
    const [id, f] = benda(e) || [];
    if (id === 'kaset') gantiKaset(f); else if (id === 'lampu') setGoyang((n) => n + 1); else if (id && id !== 'radio') bukaBenda(id, f);
  };
  const label = (id, nama) => (id === 'rak' ? 'Rak arsip' : nama);

  return (
    <main className="ruang" ref={ruang}>
      <h1 className="sembunyi">Kenangan Pingit, fase {FASE[fase].nama}</h1>
      <div className={`panggung ${fase} ${lampu ? 'terang' : 'padam'}`} data-sorot={sorot} onClick={tekan}
        onPointerOver={(e) => { if (e.pointerType === 'mouse') { const b = benda(e); setSorot(b ? (b[0] === 'rak' && b[1]) || b[0] : null); } }} onPointerLeave={() => setSorot(null)}>
        {gambar[fase]
          ? <Lukisan svg={gambar[fase]} />
          : <p className="tunggu">{gagal ? 'Gambar meja gagal dimuat. Muat ulang halaman ini.' : 'Menyiapkan meja...'}</p>}
        <div className="layar-tv" aria-hidden="true" />
        <button type="button" className="benda b-lampu" style={posisi(192, 456, 54, 92)} aria-pressed={lampu} aria-label="Lampu meja" onClick={() => setSaklar(!lampu)}><span>Tarik</span></button>
        {fase !== 'praaksi' && KELAS.map((k, i) => (
          <button key={k.nama} type="button" className={`benda b-mainan ${sorot === k.nama ? 'nyala' : ''}`} style={posisi(MAINAN[i] - 41, 158, 82, 86)} onClick={() => bukaBenda('rak', k.nama)}><span>{k.nama}</span></button>
        ))}
        {BENDA.filter(([id]) => id !== 'rak' || fase === 'praaksi').map(([id, nama, ...p]) => (
          <button key={id} type="button" className={`benda b-${id}`} style={posisi(...p)} onClick={() => bukaBenda(id)}><span>{label(id, nama)}</span></button>
        ))}
        {URUTAN.map((f) => (
          <button key={f} type="button" className="benda kaset" style={posisi(KASET[f] - 10, 772, 172, 78)} aria-pressed={f === fase} aria-label={`Putar kaset ${FASE[f].nama}`} onClick={() => gantiKaset(f)} />
        ))}
        <Tali nyala={lampu} goyang={goyang} onTarik={() => setSaklar(!lampu)} />
        <Kucing />
        <Radio musik={data.musik} />
        {kedip && <div className="kedip" aria-hidden="true" />}
      </div>

      <dialog ref={dialog} className={`kertas ${buka || ''}`} onClose={() => setBuka(null)} onClick={(e) => { if (e.target === dialog.current) setBuka(null); }}>
        {buka && (
          <div className="dalam" key={buka + fase}>
            <button type="button" className="tutup" onClick={() => setBuka(null)}>Tutup</button>
            {buka === 'kalender' && <Kalender fase={fase} isi={isi} />}
            {buka === 'foto' && <DindingFoto foto={isi.foto} />}
            {buka === 'komputer' && <Komputer video={isi.video} />}
            {buka === 'rak' && <Rak fase={fase} isi={isi} awal={kelas} />}
            {buka === 'buku' && <Buku cerita={isi.cerita} judul={fase === 'praaksi' ? 'Catatan Rapat' : 'Antologi Pingit'} />}
            {buka === 'toples' && <Toples surat={isi.surat} />}
          </div>
        )}
      </dialog>
    </main>
  );
}
