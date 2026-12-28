'use client';

import { useEffect, useRef } from 'react';
import { WAKTU, waktuDari, jamWib } from '../lib/fase';
import { bunyi } from './Suara';

const POROS = [966, 337];
const TUJUAN = { pagi: 7, siang: 12, sore: 17, malam: 20 };
const putaran = (n) => ((n % 24) + 24) % 24;

// Jam dinding. Selama tidak disentuh, ia menunjukkan jam WIB sekarang.
// Memutar jarumnya menggeser waktu di ruangan: jarum pendek satu putaran = 12 jam, jarum panjang = 1 jam.
export default function Jam({ gambar, onWaktu }) {
  const s = useRef({ geser: 0, pegang: null, sudut: 0, waktu: null, meluncur: 0, menit: -1 }).current;
  const lapor = useRef(onWaktu); lapor.current = onWaktu;

  const gambarkan = (tangan) => {
    const asli = jamWib(); const t = putaran(asli + s.geser);
    const sudut = { jam: t * 30, menit: t * 360, detik: Math.floor(asli * 3600) * 6 };
    document.querySelectorAll('.lukisan .g-jam .jarum').forEach((g) => g.setAttribute('transform', `rotate(${(sudut[g.dataset.jarum] % 360).toFixed(1)})`));
    const w = waktuDari(t); if (w !== s.waktu) { const awal = s.waktu === null; s.waktu = w; if (!awal || tangan) lapor.current(w, !!tangan); }
    // bunyi roda gigi kecil tiap lima menit yang dilewati
    const m = Math.floor(t * 12); if (tangan && m !== s.menit) bunyi('gigi'); s.menit = m;
  };
  useEffect(() => { if (gambar) gambarkan(); }, [gambar]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const arah = (e) => { const b = document.querySelector('.lukisan svg').getBoundingClientRect(); return (Math.atan2(((e.clientX - b.x) * 1440) / b.width - POROS[0], POROS[1] - ((e.clientY - b.y) * 900) / b.height) * 180) / Math.PI; };
    const jauhnya = (e) => { const b = document.querySelector('.lukisan svg').getBoundingClientRect(); return Math.hypot(((e.clientX - b.x) * 1440) / b.width - POROS[0], ((e.clientY - b.y) * 900) / b.height - POROS[1]); };
    const turun = (e) => { const g = e.target.closest?.('.lukisan .g-jam [data-bagian]'); if (!g) return; e.preventDefault(); cancelAnimationFrame(s.meluncur); s.sudut = arah(e); s.pegang = g.dataset.jarum;
      // kedua jarum bertumpuk: dekat poros = jarum pendek, di ujung = jarum panjang
      const t = putaran(jamWib() + s.geser); const beda = Math.abs((((t * 30 - t * 360) % 360) + 540) % 360 - 180); if (beda < 40) s.pegang = jauhnya(e) < 19 ? 'jam' : 'menit';
      document.documentElement.classList.add('menarik'); };
    const gerak = (e) => {
      if (!s.pegang) return; const a = arah(e); const d = ((a - s.sudut + 540) % 360) - 180; s.sudut = a;
      s.geser += d / (s.pegang === 'jam' ? 30 : 360); gambarkan(true);
    };
    const lepas = () => { if (!s.pegang) return; s.pegang = null; document.documentElement.classList.remove('menarik'); };
    // untuk papan ketik dan label di HP: jarumnya berputar sendiri ke waktu berikutnya
    const maju = () => {
      cancelAnimationFrame(s.meluncur); const kini = putaran(jamWib() + s.geser); const jauh = putaran(TUJUAN[WAKTU[(WAKTU.indexOf(waktuDari(kini)) + 1) % WAKTU.length]] - kini);
      const mulai = performance.now(); const awal = s.geser; const lama = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1300;
      const bingkai = (n) => { const p = Math.min(1, (n - mulai) / lama); s.geser = awal + jauh * (p * p * (3 - 2 * p)); gambarkan(true); if (p < 1) s.meluncur = requestAnimationFrame(bingkai); };
      s.meluncur = requestAnimationFrame(bingkai);
    };
    const detak = setInterval(() => { if (!s.pegang) gambarkan(); }, 1000);
    window.addEventListener('pointerdown', turun); window.addEventListener('pointermove', gerak); window.addEventListener('pointerup', lepas); window.addEventListener('pointercancel', lepas); window.addEventListener('jam-tombol', maju);
    return () => { clearInterval(detak); cancelAnimationFrame(s.meluncur); window.removeEventListener('pointerdown', turun); window.removeEventListener('pointermove', gerak); window.removeEventListener('pointerup', lepas); window.removeEventListener('pointercancel', lepas); window.removeEventListener('jam-tombol', maju); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
