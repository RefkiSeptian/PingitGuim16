'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { FASE, KELAS, URUTAN, faseDari, waktuIni } from '../lib/fase';
import Kalender from './Kalender';
import { Buku, DindingFoto, Komputer, Rak, Toples } from './Benda';
import FotoAsli from './FotoAsli';
import Kucing from './Kucing';
import Pembuka from './Pembuka';
import Radio from './Radio';
import Suara, { bunyi } from './Suara';
import Tali from './Tali';
import Tirai from './Tirai';
import Jam from './Jam';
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

const KENAL = 'pingit-kenal';

export default function Meja({ data, faseAwal, waktuAwal }) {
  const [fase, setFase] = useState(faseAwal);
  const [gambar, setGambar] = useState({});
  const [gagal, setGagal] = useState(false);
  const [buka, setBuka] = useState(null);
  const [kedip, setKedip] = useState(false);
  const [kelas, setKelas] = useState(null); // mainan atau foto yang ditekan
  const [saklar, setSaklar] = useState(null); // null = ikut suasana: terang padam, selain itu menyala
  const [waktu, setWaktu] = useState(waktuAwal); // mengikuti jam dinding
  const [layar, setLayar] = useState(true); // komputer menyala
  const [toples, setToples] = useState(false); // tutupnya sedang diangkat
  const [tahap, setTahap] = useState(null); // pembuka: gelap, judul, lalu null
  const [sorot, setSorot] = useState(null);
  const [goyang, setGoyang] = useState(0);
  const tirai = waktu === 'pagi' || waktu === 'malam' ? 'setengah' : 'buka'; // letak awal; selebihnya ditarik sendiri
  const suasana = fase === 'praaksi' || waktu === 'malam' ? 'r-gelap' : waktu === 'sore' ? 'r-senja' : 'r-siang';
  const lampu = tahap === 'gelap' ? false : saklar ?? suasana !== 'r-siang';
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

  // Di HP, menarik tirai, jarum jam, atau volume tidak boleh ikut menggeser meja.
  useEffect(() => {
    const tahan = (e) => { if (e.target.closest?.('.lukisan .g-tirai, .lukisan .jarum, .lukisan .r-vol')) e.preventDefault(); };
    const r = ruang.current; r.addEventListener('touchstart', tahan, { passive: false }); return () => r.removeEventListener('touchstart', tahan);
  }, []);

  // Di HP, mulai dari tengah meja. Sisanya digeser seperti menoleh.
  useEffect(() => { const r = ruang.current; if (r) r.scrollLeft = (r.scrollWidth - r.clientWidth) / 2; }, []);
  useEffect(() => { const d = dialog.current; if (buka && !d.open) d.showModal(); if (!buka && d.open) d.close(); }, [buka]);

  const isi = useMemo(() => {
    const cocok = (x) => (x.fase || faseDari(x.tanggal)) === fase;
    return { foto: data.foto.filter(cocok), video: data.video.filter(cocok), surat: data.surat.filter(cocok), cerita: data.cerita.filter(cocok) };
  }, [data, fase]);

  useEffect(() => { setWaktu(waktuIni()); }, []);

  // Pembuka hanya untuk kunjungan pertama di peramban ini.
  useEffect(() => { try { if (!localStorage.getItem(KENAL)) { setTahap('gelap'); const r = ruang.current; if (r) r.scrollLeft = 0; } } catch { /* penyimpanan diblokir */ } }, []);
  const selesaiPembuka = (judul) => {
    try { localStorage.setItem(KENAL, 'ya'); } catch { /* penyimpanan diblokir */ }
    setTahap(judul ? 'judul' : null);
    const r = ruang.current; if (r) r.scrollTo({ left: (r.scrollWidth - r.clientWidth) / 2, behavior: 'smooth' });
  };
  useEffect(() => { if (tahap !== 'judul') return undefined; const t = setTimeout(() => setTahap(null), 5200); return () => clearTimeout(t); }, [tahap]);
  const gantiLampu = () => { bunyi('lampu'); if (tahap === 'gelap') { setSaklar(true); selesaiPembuka(true); } else setSaklar(!lampu); };
  const gantiWaktu = (w, tangan) => { if (tangan) setSaklar(null); setWaktu(w); };
  const gantiDaya = () => { bunyi(layar ? 'mati' : 'nyala'); setLayar(!layar); };

  const gantiKaset = (f) => {
    if (f === fase || kedip) return;
    setKedip(true);
    setTimeout(() => setFase(f), 280);
    setTimeout(() => setKedip(false), 700);
  };
  // Tiap benda hanya bereaksi di bagian yang memang ada gunanya, ditandai data-bagian di gambar:
  // lembar kalender, layar dan tombol komputer, tutup toples, buku antologi, jarum jam. Bagian lain diam saja.
  const bagian = (e) => {
    const g = e.target.closest?.('.lukisan [data-bagian], .lukisan [data-fase], .lukisan [data-kelas], .lukisan .gantung, .lukisan .g-lampu');
    if (!g) return [];
    if (g.dataset.bagian) return [g.dataset.bagian, g.dataset.tgl];
    if (g.dataset.fase) return ['kaset', g.dataset.fase];
    if (g.dataset.kelas) return ['rak', g.dataset.kelas];
    if (g.classList.contains('gantung')) return g.querySelector('.bingkai') ? ['foto', g.dataset.foto] : [];
    return ['lampu'];
  };
  // Label muncul waktu bendanya didekati, isinya memberi tahu bagian mana yang dipakai.
  const didekati = (e) => {
    const g = e.target.closest?.('.lukisan .gantung, .lukisan [class^="g-"]'); if (!g) return null;
    if (g.classList.contains('gantung')) return g.querySelector('.bingkai') ? 'foto' : null;
    if (e.target.closest('[data-bagian="daya"]')) return 'daya';
    return g.dataset.kelas || g.getAttribute('class').slice(2);
  };
  const bukaBenda = (id, kelas = null) => {
    if (tahap) selesaiPembuka(false);
    if (id === 'komputer' && !layar) { gantiDaya(); return; }
    setKelas(kelas);
    if (id !== 'toples') { setBuka(id); return; }
    bunyi('toples'); setToples(true); setTimeout(() => setBuka('toples'), 480);
  };
  const tekan = (e) => {
    const [id, f] = bagian(e);
    if (id === 'kaset') gantiKaset(f); else if (id === 'lampu') setGoyang((n) => n + 1); else if (id === 'daya') gantiDaya(); else if (id === 'komputer' && !layar) return; else if (id && id !== 'jam') bukaBenda(id, f);
  };
  const label = (id, nama) => ({ rak: 'Kotak arsip', komputer: layar ? 'Tekan layarnya' : 'Layarnya mati', buku: fase === 'praaksi' ? 'Catatan Rapat' : 'Antologi Pingit', toples: 'Buka tutupnya' }[id] || nama);

  return (
    <main className="ruang" ref={ruang}>
      <h1 className="sembunyi">Kenangan Pingit, fase {FASE[fase].nama}</h1>
      <div className={`panggung ${fase} ${suasana} waktu-${waktu} ${tahap === 'gelap' ? 'awal' : ''} ${lampu ? 'terang' : 'padam'} ${layar ? '' : 'layar-padam'} ${toples ? 'toples-buka' : ''}`} data-sorot={sorot} onClick={tekan}
        onPointerOver={(e) => { if (e.pointerType === 'mouse') setSorot(didekati(e)); }} onPointerLeave={() => setSorot(null)}>
        {gambar[fase]
          ? <Lukisan svg={gambar[fase]} />
          : <p className="tunggu">{gagal ? 'Gambar meja gagal dimuat. Muat ulang halaman ini.' : 'Menyiapkan meja...'}</p>}
        <div className="layar-tv" aria-hidden="true" />
        <button type="button" className="benda b-lampu" style={posisi(192, 456, 54, 92)} aria-pressed={lampu} aria-label="Lampu meja" onClick={gantiLampu}><span>Tarik</span></button>
        <button type="button" className="benda b-jam" style={posisi(923, 294, 86, 86)} aria-label={`Jam dinding, sekarang ${waktu}. Putar ke waktu berikutnya`} onClick={() => window.dispatchEvent(new Event('jam-tombol'))}><span>Putar jarumnya</span></button>
        <button type="button" className="benda b-daya" style={posisi(833, 561, 35, 35)} aria-pressed={layar} aria-label="Tombol daya komputer" onClick={gantiDaya}><span>{layar ? 'Matikan' : 'Nyalakan'}</span></button>
        <Jam gambar={gambar[fase]} onWaktu={gantiWaktu} />
        <button type="button" className="benda b-tirai" style={posisi(384, 150, 78, 240)} aria-label="Buka atau tutup tirai" onClick={() => window.dispatchEvent(new Event('tirai-tombol'))}><span>Tarik</span></button>
        <Tirai tujuan={tirai} gambar={gambar[fase]} />
        {fase !== 'praaksi' && KELAS.map((k, i) => (
          <button key={k.nama} type="button" className={`benda b-mainan ${sorot === k.nama ? 'nyala' : ''}`} style={posisi(MAINAN[i] - 41, 158, 82, 86)} onClick={() => bukaBenda('rak', k.nama)}><span>{k.nama}</span></button>
        ))}
        {BENDA.filter(([id]) => id !== 'rak' || fase === 'praaksi').map(([id, nama, ...p]) => (
          <button key={id} type="button" className={`benda b-${id}`} style={posisi(...p)} onClick={() => bukaBenda(id)}><span>{label(id, nama)}</span></button>
        ))}
        {URUTAN.map((f) => (
          <button key={f} type="button" className="benda kaset" style={posisi(KASET[f] - 10, 772, 172, 78)} aria-pressed={f === fase} aria-label={`Putar kaset ${FASE[f].nama}`} onClick={() => gantiKaset(f)} />
        ))}
        <Tali nyala={lampu} goyang={goyang} onTarik={gantiLampu} />
        <Kucing />
        <Radio musik={data.musik} />
        <FotoAsli foto={isi.foto} gambar={gambar[fase]} />
        <Pembuka tahap={tahap} onLewati={() => selesaiPembuka(false)} />
        {kedip && <div className="kedip" aria-hidden="true" />}
      </div>

      <Suara hujan={fase === 'praaksi'} />

      <dialog ref={dialog} className={`kertas ${buka || ''}`} onClose={() => { setBuka(null); setToples(false); }} onClick={(e) => { if (e.target === dialog.current) setBuka(null); }}>
        {buka && (
          <div className="dalam" key={buka + fase}>
            <button type="button" className="tutup" onClick={() => setBuka(null)}>Tutup</button>
            {buka === 'kalender' && <Kalender fase={fase} isi={isi} awal={kelas} />}
            {buka === 'foto' && <DindingFoto foto={isi.foto} awal={kelas} />}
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
