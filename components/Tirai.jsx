'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { bunyi } from './Suara';

const KANAN = 457; // ujung kanan kain, terpasang tetap di rel
const TEPI = { buka: 385, setengah: 262, tutup: -8 }; // letak tepi kiri kain
const N = 9; const KAIT = [466, 262];
const KACA = [[0, 174], [192, 384]]; const BARIS = [[0, 172], [188, 388]];
const jepit = (n, a, b) => Math.max(a, Math.min(b, n));
const pelan = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tirai ditarik dengan tangan dan berhenti di mana saja dilepas. Tiap lipit punya pegas sendiri, jadi kainnya beriak.
// Kalau dibuka sampai mentok, tali di pengait mengikatnya; begitu ditarik lagi, ikatannya lepas dan talinya menggantung.
export default function Tirai({ tujuan, gambar }) {
  const s = useRef({ tepi: TEPI[tujuan], sasar: TEPI[tujuan], v: 0, x: null, vx: Array(N).fill(0), ikat: tujuan === 'buka' ? 1 : 0, vi: 0, pegang: null, raf: 0, lalu: 0, diam: 0, colek: 0, kabar: -1, kain: 0, disentuh: false }).current;
  const letak = (k) => s.tepi + ((KANAN - s.tepi) * k) / N;

  const gambarkan = () => {
    const akar = document.querySelector('.lukisan .g-tirai'); if (!akar) return;
    akar.querySelectorAll('.lipit').forEach((g, k) => {
      const kanan = k < N - 1 ? s.x[k + 1] : KANAN; const lebar = Math.max(16, (kanan - s.x[k]) * 1.24);
      g.setAttribute('transform', `translate(${s.x[k].toFixed(1)} 0) skewX(${jepit(-s.vx[k] * .006, -7, 7).toFixed(2)}) scale(${(lebar / 53).toFixed(3)} 1)`);
    });
    // tali: dari menggantung lurus (0) sampai melingkari kain (1)
    const i = s.ikat; const sudut = 1.66 + (3.09 - 1.66) * i; const r = 62 + 22 * i; const lengkung = 6 + 24 * Math.max(0, i);
    const ex = KAIT[0] + Math.cos(sudut) * r; const ey = KAIT[1] + Math.sin(sudut) * r;
    const d = `M${KAIT[0]} ${KAIT[1]}Q${((KAIT[0] + ex) / 2 + 3).toFixed(1)} ${((KAIT[1] + ey) / 2 + lengkung).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    ['ikat0', 'ikat1', 'ikat2'].forEach((n) => akar.querySelector(`.${n}`)?.setAttribute('d', d));
    // cahaya di meja hanya lewat bagian kaca yang tidak tertutup kain
    document.querySelectorAll('.lukisan .sinar').forEach((g) => {
      const kx = +g.dataset.kx; const ky = +g.dataset.ky; let q = 0;
      for (const [a, b] of KACA) for (const [y0, y1] of BARIS) {
        const b2 = Math.min(b, s.x[0] + 3); const p = g.children[q++]; if (!p) continue;
        p.setAttribute('d', b2 <= a + 2 ? '' : `M${[[a, y0], [b2, y0], [b2, y1], [a, y1]].map(([x, y]) => `${(x + (470 - y) * kx).toFixed(1)} ${(470 + (470 - y) * ky).toFixed(1)}`).join('L')}z`);
      }
    });
    const tutup = jepit((TEPI.buka - s.tepi) / (TEPI.buka - TEPI.tutup), 0, 1);
    if (Math.abs(tutup - s.kabar) > .03) { s.kabar = tutup; window.dispatchEvent(new CustomEvent('tirai-pingit', { detail: tutup })); }
  };
  const langkah = (dt) => {
    // tepi kain: ikut tangan kalau dipegang, kalau tidak meluncur ke tujuannya
    if (s.pegang) { const l = s.tepi; s.tepi += (s.sasar - s.tepi) * Math.min(1, dt * 26); s.v = (s.tepi - l) / dt; }
    else { s.v += ((s.sasar - s.tepi) * 34 - s.v * 11) * dt; s.tepi += s.v * dt; }
    for (let k = 0; k < N; k++) {
      const K = 420 - k * 34; s.vx[k] += ((letak(k) - s.x[k]) * K - s.vx[k] * 17) * dt; s.x[k] += s.vx[k] * dt;
    }
    if (s.colek > 0) { s.colek -= dt; s.vx[0] += Math.sin(s.colek * 38) * 900 * dt; s.vx[1] += Math.sin(s.colek * 38 + 1) * 500 * dt; }
    const mau = !s.pegang && s.tepi > TEPI.buka - 12 && Math.abs(s.v) < 90 ? 1 : 0;
    s.vi += ((mau - s.ikat) * (mau ? 70 : 60) - s.vi * (mau ? 13 : 4.5)) * dt; s.ikat += s.vi * dt; if (s.ikat > 1.03) { s.ikat = 1.03; s.vi *= -.2; }
    const gerak = Math.abs(s.v) + Math.abs(s.vi) * 40 + s.vx.reduce((a, b) => a + Math.abs(b), 0) / N;
    s.diam = !s.pegang && s.colek <= 0 && gerak < 1.5 && Math.abs(mau - s.ikat) < .01 ? s.diam + dt : 0;
    s.kain -= dt; if (Math.abs(s.v) > 60 && s.kain <= 0) { s.kain = .07; bunyi({ kain: Math.min(1, Math.abs(s.v) / 900) }); }
  };
  const jalan = () => {
    cancelAnimationFrame(s.raf); s.diam = 0;
    if (pelan()) { s.tepi = s.sasar; s.v = 0; s.x = Array.from({ length: N }, (_, k) => letak(k)); s.vx.fill(0); s.ikat = s.tepi > TEPI.buka - 12 ? 1 : 0; gambarkan(); return; }
    s.lalu = performance.now();
    const bingkai = (kini) => {
      let sisa = Math.min(.05, (kini - s.lalu) / 1000); s.lalu = kini; while (sisa > 0) { const dt = Math.min(sisa, 1 / 120); langkah(dt); sisa -= dt; }
      gambarkan(); if (s.diam < .3) s.raf = requestAnimationFrame(bingkai);
    };
    s.raf = requestAnimationFrame(bingkai);
  };

  // gambar baru dipasang (ganti fase): letakkan kainnya di posisi terakhir
  useLayoutEffect(() => { if (!gambar) return; if (!s.x) s.x = Array.from({ length: N }, (_, k) => letak(k)); gambarkan(); }, [gambar]); // eslint-disable-line react-hooks/exhaustive-deps
  // waktu berganti: tirai meluncur sendiri, kecuali sudah diatur dengan tangan
  useEffect(() => { if (s.disentuh || !s.x) { if (!s.x) s.x = Array.from({ length: N }, (_, k) => letak(k)); return; } s.sasar = TEPI[tujuan]; jalan(); }, [tujuan]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const titik = (e) => { const b = document.querySelector('.lukisan svg').getBoundingClientRect(); return ((e.clientX - b.x) * 1440) / b.width; };
    const turun = (e) => {
      if (!e.target.closest?.('.lukisan .g-tirai')) return; e.preventDefault();
      const x = titik(e); s.pegang = { x0: x, u: jepit((x - s.tepi) / (KANAN - s.tepi), 0, .55), jauh: 0 }; s.sasar = s.tepi; document.documentElement.classList.add('menarik'); jalan();
    };
    const gerak = (e) => {
      if (!s.pegang) return; const x = titik(e); s.pegang.jauh = Math.max(s.pegang.jauh, Math.abs(x - s.pegang.x0)); if (s.pegang.jauh < 3) return;
      s.disentuh = true; s.sasar = jepit(KANAN - (KANAN - x) / (1 - s.pegang.u), TEPI.tutup, TEPI.buka);
    };
    const lepas = () => {
      if (!s.pegang) return; const { jauh } = s.pegang; s.pegang = null; document.documentElement.classList.remove('menarik');
      if (jauh < 3) { s.sasar = s.tepi; s.colek = .35; } // cuma disentuh: kainnya beriak, tidak menutup
      else s.sasar = jepit(s.tepi + s.v * .12, TEPI.tutup, TEPI.buka);
      if (s.sasar > TEPI.buka - 26) s.sasar = TEPI.buka; jalan();
    };
    const tombol = () => { s.disentuh = true; s.sasar = s.sasar > 190 ? TEPI.tutup : TEPI.buka; jalan(); }; // untuk papan ketik
    window.addEventListener('pointerdown', turun); window.addEventListener('pointermove', gerak); window.addEventListener('pointerup', lepas); window.addEventListener('pointercancel', lepas); window.addEventListener('tirai-tombol', tombol);
    return () => { cancelAnimationFrame(s.raf); window.removeEventListener('pointerdown', turun); window.removeEventListener('pointermove', gerak); window.removeEventListener('pointerup', lepas); window.removeEventListener('pointercancel', lepas); window.removeEventListener('tirai-tombol', tombol); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
