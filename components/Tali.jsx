'use client';

import { useEffect, useRef } from 'react';

// Tali saklar lampu, disimulasikan sebagai rantai titik (Verlet) yang tergantung dari dalam corong.
// Kalau ditarik sampai kencang, kepala lampunya ikut terseret turun; lewat AMBANG saklarnya berbunyi klik.
const SIKU = [59, 456]; // poros kepala lampu, sama dengan di public/meja/*.svg
const KAIT = [219, 452]; // tempat tali terikat, di balik bibir corong
const N = 9; const RUAS = 8.6; const PANJANG = (N - 1) * RUAS;
const AMBANG = 13; const MELAR = 34; const G = 2300;

export default function Tali({ nyala, onTarik, goyang }) {
  const svg = useRef(null); const garis = useRef(null); const sentuh = useRef(null); const bandul = useRef(null); const klip = useRef(null);
  const s = useRef({ t: Array.from({ length: N }, (_, i) => ({ x: KAIT[0], y: KAIT[1] + i * RUAS, px: KAIT[0], py: KAIT[1] + i * RUAS })), sudut: 0, putar: 0, tarik: 0, pegang: null, otomatis: 0, raf: 0, lalu: 0, sisa: 0, diam: 0 }).current;
  const saklar = useRef(onTarik); saklar.current = onTarik;

  const kait = () => {
    const c = Math.cos(s.sudut); const n = Math.sin(s.sudut); const x = KAIT[0] - SIKU[0]; const y = KAIT[1] - SIKU[1];
    return { x: SIKU[0] + x * c - y * n, y: SIKU[1] + x * n + y * c };
  };
  const gambar = () => {
    const { t } = s; let d = `M${t[0].x.toFixed(1)} ${t[0].y.toFixed(1)}`;
    for (let i = 1; i < N - 1; i++) d += `Q${t[i].x.toFixed(1)} ${t[i].y.toFixed(1)} ${((t[i].x + t[i + 1].x) / 2).toFixed(1)} ${((t[i].y + t[i + 1].y) / 2).toFixed(1)}`;
    const a = t[N - 1]; const b = t[N - 2]; d += `L${a.x.toFixed(1)} ${a.y.toFixed(1)}`;
    garis.current?.setAttribute('d', d); sentuh.current?.setAttribute('d', d);
    bandul.current?.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${(Math.atan2(b.x - a.x, a.y - b.y) * 57.3).toFixed(1)})`);
    const putar = `rotate(${(s.sudut * 57.3).toFixed(2)} ${SIKU[0]} ${SIKU[1]})`;
    klip.current?.setAttribute('transform', putar);
    svg.current?.closest('.panggung')?.querySelector('.lampu-kepala')?.setAttribute('transform', putar);
  };
  const langkah = (dt) => {
    const { t } = s;
    // kepala lampu: pegas di siku, diseret turun oleh tali yang kencang
    s.putar += ((s.tarik * .0022 - s.sudut) * 260 - s.putar * 13) * dt; s.sudut += s.putar * dt;
    for (let i = 1; i < N; i++) {
      const p = t[i]; const vx = (p.x - p.px) * .991; const vy = (p.y - p.py) * .991;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + G * dt * dt;
    }
    const k = kait(); const u = t[N - 1]; let sasar = s.pegang;
    if (s.otomatis > 0) { s.otomatis -= dt; sasar = { x: k.x + 3, y: k.y + PANJANG + 26 * Math.min(1, (.2 - s.otomatis) / .1) }; }
    s.tarik = 0;
    if (sasar) {
      const dx = sasar.x - k.x; const dy = sasar.y - k.y; const j = Math.hypot(dx, dy) || 1; const m = Math.min(j, PANJANG + MELAR);
      u.x = k.x + (dx / j) * m; u.y = k.y + (dy / j) * m; u.px = u.x; u.py = u.y;
      if (dy > 0) s.tarik = Math.max(0, m - PANJANG);
      if (s.tarik > AMBANG && !s.sudah) { s.sudah = true; saklar.current(); }
    }
    const ruas = RUAS + s.tarik / (N - 1);
    for (let q = 0; q < 14; q++) {
      t[0].x = k.x; t[0].y = k.y;
      for (let i = 1; i < N; i++) {
        const a = t[i - 1]; const b = t[i]; const dx = b.x - a.x; const dy = b.y - a.y; const j = Math.hypot(dx, dy) || .001;
        const beda = (j - ruas) / j; const wa = i === 1 ? 0 : 1; const wb = i === N - 1 ? (sasar ? 0 : .25) : 1; const w = wa + wb || 1;
        a.x += dx * beda * wa / w; a.y += dy * beda * wa / w; b.x -= dx * beda * wb / w; b.y -= dy * beda * wb / w;
      }
    }
    let e = Math.abs(s.putar) + Math.abs(s.sudut); for (const p of t) e += Math.abs(p.x - p.px) + Math.abs(p.x - k.x) * .02;
    s.diam = !sasar && e < .06 ? s.diam + 1 : 0;
  };
  const jalan = () => {
    cancelAnimationFrame(s.raf); s.lalu = performance.now(); s.sisa = 0; s.diam = 0;
    const bingkai = (kini) => {
      s.sisa += Math.min(.05, (kini - s.lalu) / 1000); s.lalu = kini;
      while (s.sisa > 1 / 120) { langkah(1 / 120); s.sisa -= 1 / 120; }
      gambar();
      if (s.diam < 60) s.raf = requestAnimationFrame(bingkai);
    };
    s.raf = requestAnimationFrame(bingkai);
  };
  const pelan = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => { gambar(); return () => cancelAnimationFrame(s.raf); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Badan lampu disentuh: kepalanya bergoyang, talinya ikut berayun.
  useEffect(() => { if (goyang && !pelan()) { s.putar = .5; s.t.forEach((p, i) => { p.px = p.x - i * .16; }); jalan(); } }, [goyang]); // eslint-disable-line react-hooks/exhaustive-deps

  const titik = (e) => { const r = svg.current.getBoundingClientRect(); return { x: (e.clientX - r.x) * 1440 / r.width, y: (e.clientY - r.y) * 1440 / r.width }; };
  const turun = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = titik(e); const u = s.t[N - 1];
    s.geser = { x: u.x - p.x, y: u.y - p.y }; s.awal = p; s.jauh = 0; s.sudah = false; s.otomatis = 0;
    s.pegang = { x: u.x, y: u.y }; jalan();
  };
  const geser = (e) => {
    if (!s.pegang) return;
    const p = titik(e); s.jauh = Math.max(s.jauh, Math.hypot(p.x - s.awal.x, p.y - s.awal.y));
    s.pegang = { x: p.x + s.geser.x, y: p.y + s.geser.y };
  };
  const lepas = (e) => {
    if (!s.pegang) return; s.pegang = null;
    if (e.type === 'pointerup' && !s.sudah && s.jauh < 5) { if (pelan()) saklar.current(); else s.otomatis = .2; }
    jalan();
  };

  return (
    <svg ref={svg} className="tumpuk" viewBox="0 0 1440 900" aria-hidden="true">
      <clipPath id="bawah-corong"><path ref={klip} transform={`rotate(0 ${SIKU[0]} ${SIKU[1]})`} d="M-900 465.700H131.200A67.500 18 -8 0 0 262.800 446.800H2400V1500H-900z" /></clipPath>
      <g clipPath="url(#bawah-corong)">
        <g className="tali" onPointerDown={turun} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
          <title>{nyala ? 'Tarik untuk mematikan lampu' : 'Tarik untuk menyalakan lampu'}</title>
          <path ref={sentuh} fill="none" stroke="transparent" strokeWidth="20" strokeLinecap="round" />
          <path ref={garis} fill="none" stroke="#1d1b26" strokeWidth="3.6" strokeDasharray=".1 4.6" strokeLinecap="round" />
          <g ref={bandul}>
            <circle cy="8" r="18" fill="transparent" />
            <path d="M-4.500 3q4.500-6 9 0l3.500 14q-8 6-16 0z" className="gagang" stroke="#1d1b26" strokeWidth="2" strokeLinejoin="round" />
            <path d="M-6.500 13q6.500 4 13 0" fill="none" stroke="#1d1b26" strokeWidth="1.2" />
            <circle r="3.4" className="gagang" stroke="#1d1b26" strokeWidth="1.6" />
          </g>
        </g>
      </g>
    </svg>
  );
}
