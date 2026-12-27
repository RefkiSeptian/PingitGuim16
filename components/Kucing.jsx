'use client';

import { useEffect, useRef, useState } from 'react';
import { POSE, gambarRangka, langkahRangka, rangkaBaru } from '../lib/rangka';

// Tempat nongkrong di gambar 1440 x 900. x: rentang jalan, y: lantainya, s: ukuran (makin dekat makin besar).
const TEMPAT = {
  jendela: { x: [306, 322], y: 397, s: 1.02, tepi: true, ke: ['monitor', 'catatan'] },
  monitor: { x: [622, 820], y: 284, s: 1.08, tepi: true, ke: ['jendela', 'ketik', 'buku'] },
  catatan: { x: [150, 300], y: 792, s: 1.42, ke: ['jendela', 'ketik'] },
  ketik: { x: [540, 860], y: 742, s: 1.36, ke: ['catatan', 'monitor', 'buku'] },
  buku: { x: [1040, 1130], y: 626, s: 1.2, ke: ['ketik', 'monitor', 'toples'] },
  toples: { x: [1306, 1328], y: 458, s: 1.06, tepi: true, ke: ['buku'] },
};
const acak = (l) => l[Math.floor(Math.random() * l.length)];
const jepit = (n, a, b) => Math.max(a, Math.min(b, n));
const pelan = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function rute(dari, ke) {
  const antre = [[dari]]; const sudah = new Set([dari]);
  while (antre.length) {
    const j = antre.shift(); const u = j[j.length - 1];
    if (u === ke) return j.slice(1);
    for (const n of TEMPAT[u].ke) if (!sudah.has(n)) { sudah.add(n); antre.push([...j, n]); }
  }
  return [];
}

const T = '#1d1b26'; const PUTIH = '#efe7d4'; const TEDUH = '#bebccb'; const JAUH = '#d6cfc3'; const ORANYE = '#dda067';
// Wajah: mata 0 tertutup sampai 1 terbuka, senang & galak 0..1, mulut 0..1, kuping 1 rebah
const WAJAH = { tidur: { mata: 0 }, kantuk: { mata: .42 }, melek: { mata: 1 }, senang: { mata: 0, senang: 1 }, marah: { mata: .72, galak: 1, kuping: 1 } };
const KEPALA = 'M-20.500-2C-20.500-13-11-18 0-18S20.500-13 20.500-2C21.500 9 12 16.500 0 16.500S-21.500 9-20.500-2z';
// Langkah kaki: urutan jatuhnya kaki kucing waktu berjalan
const FASE_KAKI = { belakang: 0, depan: .25, belakangJ: .5, depanJ: .75 };

export default function Kucing() {
  const [kata, setKata] = useState(null);
  const [hati, setHati] = useState([]);
  const [lelap, setLelap] = useState(true);
  const svg = useRef(null); const tubuh = useRef(null); const balon = useRef(null); const el = useRef({}).current;
  const ref = (n) => (e) => { el[n] = e; };
  // x, y: posisi kaki; arah: 1 kiri, -1 kanan; kesal: naik tiap disenggol
  const k = useRef(null);
  if (!k.current) k.current = { x: 314, y: 397, s: 1.02, arah: 1, hadap: 1, putar: 0, di: 'jendela', pose: 'tidur', wajah: 'tidur', kesal: 0, sibuk: false, elus: 0, kenyang: 0, hidup: true, jam: [], no: 0, raf: 0, t: 0, lalu: 0, laju: 0, putaran: 0, r: rangkaBaru('tidur'), w: { mata: 0, senang: 0, galak: 0, mulut: 0, kuping: 0, bulu: 0, lx: -3, ly: 0, miring: 0 }, mulut: 0, kedip: 2, tikus: null, musik: false, tugas: null, bulu: 0, miring: 0 };
  const m = k.current;

  // ---------- menggambar satu bingkai
  const gambar = () => {
    if (!tubuh.current) return;
    const { r, w } = m; const p = POSE[m.pose]; const tidur = m.pose === 'tidur';
    const g = gambarRangka(r, { t: m.t, napas: Math.sin(m.t * (tidur ? 1.900 : 2.700)) * (tidur ? 1.300 : .7), bulu: w.bulu, gelora: p.gelora, laju: m.wajah === 'marah' ? 3 : m.ribut ? 2 : 1, lantai: !(TEMPAT[m.di].tepi && p.tepi) });
    const d = (n, v) => el[n]?.setAttribute('d', v);
    d('jauh0', g.jauh); d('jauh1', g.jauh); d('jariJ', g.jariJ); d('badan0', g.badan); d('badan1', g.badan); d('klip', g.badan); d('dekat0', g.dekat); d('dekat1', g.dekat); d('jari', g.jari);
    d('teduh', `M-150-150H150V50H-150z${g.badan}`); d('loreng', g.loreng); d('paha', g.paha); d('ekor0', g.ekor); d('ekor1', g.ekor); d('cincin', g.cincin);
    el.pangkal?.setAttribute('cx', g.pangkal[0] - 2); el.pangkal?.setAttribute('cy', g.pangkal[1]);
    const kep = `translate(${r.kepala[0].toFixed(1)} ${r.kepala[1].toFixed(1)}) rotate(${(r.kepala[2] + w.miring).toFixed(1)})`;
    el.kepala0?.setAttribute('transform', kep); el.kepala1?.setAttribute('transform', kep);
    const q = w.kuping; const sen = m.sentak * 3;
    const kiri = `M-18.500-6Q${-19 - 9 * q}${-20 + 7 * q} ${-17.500 - 13 * q - sen} ${-31 + 17 * q}Q${-8 - 6 * q} ${-25 + 9 * q}-3-16.500z`; const kanan = `M3-16.500Q${9 + 7 * q} ${-25 + 9 * q} ${18 + 13 * q} ${-31 + 17 * q}Q${20 + 9 * q} ${-20 + 7 * q} 18.500-6z`;
    d('kuping0', kiri + kanan); d('kuping1', kiri + kanan);
    d('dalam', `M-15.500-11Q${-15.500 - 7 * q} ${-19 + 6 * q} ${-15.500 - 10 * q - sen} ${-26 + 15 * q}Q${-10 - 4 * q} ${-21 + 7 * q}-7-15.500zM8-15.500Q${11 + 5 * q} ${-21 + 7 * q} ${16.500 + 10 * q} ${-26 + 15 * q}Q${17 + 7 * q} ${-19 + 6 * q} 16.500-11z`);
    el.muka?.setAttribute('transform', `translate(${w.lx.toFixed(1)} ${w.ly.toFixed(1)})`);
    // mata
    const o = m.kedip < .13 ? 0 : w.mata; const ry = 4.900 * o; const buka = o > .2;
    for (const [n, x] of [['mataA', -8], ['mataB', 8]]) {
      el[n].style.display = buka ? '' : 'none'; el[n].firstChild.setAttribute('ry', Math.max(.3, ry)); el[n].firstChild.setAttribute('rx', 3.600 - w.galak * .9); el[n].lastChild.setAttribute('cy', 1.500 - ry * .4); el[n].lastChild.style.opacity = o > .6 ? 1 : 0;
      const luar = x < 0 ? -1 : 1; const alis = w.galak * 4;
      d(n === 'mataA' ? 'lidA' : 'lidB', buka ? `M${x - 4.800 * luar * -1} ${2 - ry - alis * .9}L${x + 4.800 * luar * -1} ${2 - ry + alis * .5}` : `M${x - 4.500} ${2 + w.senang * 2}Q${x} ${2 + 4.600 - 10.500 * w.senang} ${x + 4.500} ${2 + w.senang * 2}`);
    }
    const lid = buka && w.galak < .15 && o > .7 ? 0 : 1; el.lidA.style.opacity = lid; el.lidB.style.opacity = lid; el.pipi.style.opacity = w.senang;
    // mulut
    const mu = w.mulut; el.mulut.style.display = mu > .08 ? '' : 'none'; el.senyum.style.display = mu > .08 ? 'none' : '';
    d('rongga', `M-4.500 8.500Q0 6.500 4.500 8.500Q${6 + mu} ${9 + 6 * mu} 0 ${9 + 8.500 * mu}Q${-6 - mu} ${9 + 6 * mu}-4.500 8.500z`); d('taring', mu > .4 ? 'M-3.500 8.500l1.200 3.800 1.300-4.100M1 8.200l1.300 4.100 1.200-3.800' : 'M0 0');
    tubuh.current.setAttribute('transform', `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${(m.s * m.hadap).toFixed(3)} ${m.s.toFixed(3)})`);
    el.putar?.setAttribute('transform', `rotate(${m.putar.toFixed(1)} 0 -38)`);
    el.bayang.style.opacity = m.terbang ? 0 : .3; el.bayang.setAttribute('cx', (r.pinggul[0] + r.dada[0]) / 2 + 3); el.bayang.setAttribute('rx', Math.abs(r.pinggul[0] - r.dada[0]) / 2 + 30);
    if (balon.current) { balon.current.style.left = `${jepit(m.x + r.kepala[0] * m.s * m.hadap, 110, 1330) / 14.4}%`; balon.current.style.top = `${(m.y + (r.kepala[1] - 30) * m.s) / 9}%`; }
  };

  // ---------- satu langkah waktu
  const maju = (dt) => {
    m.t += dt; m.kedip -= dt; if (m.kedip < 0) m.kedip = 2 + Math.random() * 3.500;
    m.sentak = Math.max(0, (m.sentak || 0) - dt * 5); if (Math.random() < dt * .16) m.sentak = 1;
    if (m.tugas) { const g = m.tugas; g.t = Math.min(1, g.t + (dt * 1000) / g.ms); g.fn(g.t, dt); if (g.t >= 1) { m.tugas = null; g.ok(); } }
    const p = POSE[m.pose]; const sasar = { ...p };
    if (m.laju) {
      // Kaki yang menapak bergerak mundur persis secepat badan maju, jadi tidak kelihatan meluncur.
      const L = m.laju > 150 ? 58 : 44; const tapak = .6; m.putaran = (m.putaran + (m.laju * dt) / L) % 1;
      for (const n in FASE_KAKI) {
        const f = (m.putaran + FASE_KAKI[n]) % 1; const dasar = p[n][0] - (n.startsWith('depan') ? 1 : 3); const j = L * tapak;
        if (f < tapak) sasar[n] = [dasar - j / 2 + (f / tapak) * j, -4];
        else { const u = (f - tapak) / (1 - tapak); const e = u * u * (3 - 2 * u); sasar[n] = [dasar + j / 2 - e * j, -4 - Math.sin(u * Math.PI) * (L > 50 ? 13 : 9)]; }
      }
      const a = m.putaran * Math.PI * 4; const b = (v, n, f) => [v[0], v[1] + Math.sin(a + f) * n, v[2]];
      sasar.pinggul = b(p.pinggul, 1.600, 0); sasar.dada = b(p.dada, 1.500, 1.900); sasar.leher = b(p.leher, 1.300, 1.500); sasar.kepala = b(p.kepala, 1.200, 1);
      for (const n in FASE_KAKI) { m.r[n][0] += (sasar[n][0] - m.r[n][0]) * Math.min(1, dt * 30); m.r[n][1] += (sasar[n][1] - m.r[n][1]) * Math.min(1, dt * 30); m.r.v[n][0] = m.r.v[n][1] = 0; }
    }
    if (m.pose === 'marah') sasar.tengah = [p.tengah[0] + Math.sin(m.t * 70) * 1.600, p.tengah[1], p.tengah[2]];
    if (m.goyangPantat) sasar.pinggul = [p.pinggul[0] + Math.sin(m.t * 34) * 3, p.pinggul[1], p.pinggul[2]];
    // ikut mengangguk kalau radionya menyala
    if (m.musik && m.wajah === 'melek' && !m.laju && !m.terbang && (m.pose === 'duduk' || m.pose === 'angkat')) { const a = m.t * 4.900; sasar.kepala = [p.kepala[0] + Math.sin(a) * 4.500, p.kepala[1] + Math.abs(Math.cos(a)) * 3.500, p.kepala[2] + Math.sin(a) * 7]; sasar.leher = [p.leher[0] + Math.sin(a) * 2, p.leher[1] + Math.abs(Math.cos(a)) * 1.500, p.leher[2]]; }
    if (m.wajah === 'senang') sasar.kepala = [p.kepala[0] + Math.sin(m.t * 5) * 2.500, p.kepala[1] + 1, p.kepala[2]];
    langkahRangka(m.r, sasar, TEMPAT[m.di].tepi && p.tepi ? p.tepi : p.ekor, dt);
    // wajah
    const a = { mata: 0, senang: 0, galak: 0, kuping: 0, ...WAJAH[m.wajah] }; const { w } = m; const ke = (n, v, c) => { w[n] += (v - w[n]) * Math.min(1, dt * c); };
    ke('mata', m.mulut >= 1 && m.wajah !== 'marah' ? 0 : a.mata, m.wajah === 'tidur' ? 4 : 13); ke('senang', a.senang, 12); ke('galak', a.galak, 14); ke('kuping', a.kuping, 12); ke('mulut', m.mulut, 13); ke('bulu', m.bulu, 10); ke('miring', m.wajah === 'senang' ? -9 + Math.sin(m.t * 5) * 4 : 0, 7);
    // melirik kursor
    let lx = -3; let ly = 0;
    if (m.tikus && !m.laju && a.mata > .5 && !m.terbang) { const dx = (m.tikus.x - (m.x + m.r.kepala[0] * m.s * m.hadap)) * m.hadap; const dy = m.tikus.y - (m.y + m.r.kepala[1] * m.s); const j = Math.hypot(dx, dy) || 1; const u = Math.min(1, j / 120); lx = (dx / j) * 5 * u; ly = (dy / j) * 3.200 * u; }
    if (m.pose === 'tidur') ly = 1.500; ke('lx', lx, 7); ke('ly', ly, 7);
    m.hadap += jepit(m.arah - m.hadap, -dt * 9, dt * 9); if (Math.abs(m.hadap) < .5) m.hadap = m.arah * .5;
  };
  const putar = () => {
    m.lalu = performance.now(); let lewat = 0;
    const bingkai = (kini) => {
      if (!m.hidup) return;
      m.raf = requestAnimationFrame(bingkai);
      if (m.pose === 'tidur' && m.wajah === 'tidur' && !m.tugas && (lewat = (lewat + 1) % 2)) return; // waktu tidur cukup separuh bingkai
      let sisa = Math.min(.05, (kini - m.lalu) / 1000); m.lalu = kini;
      while (sisa > 0) { const dt = Math.min(sisa, 1 / 120); maju(dt); sisa -= dt; }
      gambar();
    };
    m.raf = requestAnimationFrame(bingkai);
  };
  // Tanpa animasi: langsung ke hasil akhirnya.
  const diamkan = () => { for (let i = 0; i < 240; i++) maju(1 / 60); m.kedip = 3; gambar(); };

  // ---------- kelakuan
  const pose = (n) => { m.pose = n; if (pelan()) diamkan(); };
  const muka = (n) => { m.wajah = n; m.bulu = n === 'marah' ? 1 : 0; setLelap(n === 'tidur'); if (pelan()) diamkan(); };
  const nanti = (ms, fn) => { m.jam.push(setTimeout(() => m.hidup && fn(), ms)); };
  const batal = () => { m.jam.forEach(clearTimeout); m.jam = []; };
  const tunggu = (ms) => new Promise((ok) => { nanti(ms, ok); });
  const tugas = (ms, fn) => new Promise((ok) => { m.tugas = { t: 0, ms, fn, ok }; });
  const mangap = (ms, n = 1) => { m.mulut = n; setTimeout(() => { m.mulut = 0; }, ms); };
  const bilang = (t, ms = 1500) => { const no = ++m.no; m.ribut = true; setKata({ t, no }); setTimeout(() => { if (m.hidup && m.no === no) { m.ribut = false; setKata(null); } }, ms); };

  const jalan = async (x, laju) => {
    const x0 = m.x; const jauh = Math.abs(x - x0) / m.s; if (jauh < 4) return;
    m.arah = x < x0 ? 1 : -1; pose('berdiri'); m.laju = laju;
    await tugas((jauh / laju) * 1000, (u) => { m.x = x0 + (x - x0) * u; });
    m.laju = 0;
  };
  const lompat = async (x, t, n) => {
    const a = { x: m.x, y: m.y, s: m.s }; m.arah = x < a.x ? 1 : -1;
    pose('jongkok'); await tunggu(170); m.goyangPantat = true; await tunggu(230); m.goyangPantat = false;
    pose('lepas'); await tunggu(70);
    m.terbang = true; const jauh = Math.hypot(x - a.x, t.y - a.y); const tinggi = 46 + jauh * .15; const ms = 380 + jauh * .72;
    let y0 = a.y;
    await tugas(ms, (u, dt) => {
      m.x = a.x + (x - a.x) * u; m.s = a.s + (t.s - a.s) * u; m.y = a.y + (t.y - a.y) * u - tinggi * 4 * u * (1 - u);
      const naik = (m.y - y0) / Math.max(dt, .001); y0 = m.y; const datar = (Math.abs(x - a.x) / ms) * 1000 + 120;
      m.putar += (jepit(-Math.atan2(naik, datar) * 38, -26, 34) - m.putar) * Math.min(1, dt * 12);
      if (u > .24 && u < .6 && m.pose !== 'melayang') m.pose = 'melayang'; if (u > .66 && m.pose !== 'turun') m.pose = 'turun';
    });
    m.terbang = false; m.di = n; const p0 = m.putar;
    pose('jongkok'); await tugas(150, (u) => { m.putar = p0 * (1 - u); }); m.putar = 0; await tunggu(90);
    pose('berdiri'); await tunggu(110);
  };

  // Rebah: duduk dulu, menguap, kaki depan maju, badan turun, kepala terakhir.
  const rebah = async () => {
    if (m.pose === 'berdiri' || m.pose === 'jongkok') { pose('bangkit'); await tunggu(260); }
    if (m.pose !== 'angkat') { pose('duduk'); muka('melek'); await tunggu(1700); }
    if (m.di === 'ketik' && m.pose === 'duduk') bilang('asdfghjkl', 1300);
    muka('kantuk'); await tunggu(500); mangap(750); await tunggu(850);
    if (m.pose === 'duduk') { pose('bangkit'); await tunggu(380); pose('angkat'); await tunggu(700); }
    pose('tidur'); await tunggu(350); muka('tidur'); m.kesal = 0; m.kenyang = 0; keluyuran();
  };
  const berdiri = async (santai) => {
    if (m.pose === 'tidur' || m.pose === 'angkat') {
      if (santai) { muka('kantuk'); pose('angkat'); await tunggu(650); muka('melek'); pose('berdiri'); await tunggu(420); pose('ngulet'); mangap(900); await tunggu(1150); }
      else { pose('bangkit'); await tunggu(170); }
    }
    pose('berdiri'); await tunggu(260);
  };
  const pergi = async (tujuan, santai = false) => {
    batal(); m.sibuk = true;
    if (pelan()) {
      const t = TEMPAT[tujuan]; Object.assign(m, { x: (t.x[0] + t.x[1]) / 2, y: t.y, s: t.s, di: tujuan, sibuk: false, kesal: 0, kenyang: 0 }); m.pose = 'tidur'; muka('tidur'); return;
    }
    await berdiri(santai); muka('melek');
    const laju = santai ? 95 : 185;
    for (const n of rute(m.di, tujuan)) {
      const a = TEMPAT[m.di]; const t = TEMPAT[n];
      await jalan(jepit((t.x[0] + t.x[1]) / 2, ...a.x), laju);
      await lompat(jepit(m.x, ...t.x), t, n);
    }
    const t = TEMPAT[tujuan]; await jalan(t.x[0] + (t.x[1] - t.x[0]) * (.2 + Math.random() * .6), 95);
    if (!m.hidup) return;
    m.sibuk = false; rebah();
  };
  const tempatLain = () => acak(Object.keys(TEMPAT).filter((n) => n !== m.di));
  // Kalau lama tidak diganggu, sesekali ngulet lalu pindah sendiri.
  const keluyuran = () => nanti(35000 + Math.random() * 30000, () => {
    if (document.hidden || document.querySelector('dialog[open]') || pelan()) keluyuran(); else pergi(tempatLain(), true);
  });

  const mengamuk = async (t) => {
    batal(); m.sibuk = true;
    if (m.pose === 'tidur' || m.pose === 'angkat') { muka('marah'); pose('bangkit'); await tunggu(120); }
    pose('marah'); muka('marah'); bilang(t, 1200); m.mulut = 1;
    await tunggu(1150); m.mulut = 0; pergi(tempatLain());
  };
  const senggol = async () => {
    if (m.sibuk) return;
    batal(); m.kesal += 1;
    if (m.kesal >= 3) { mengamuk(acak(['HSSSS!', 'MRAAOW!', 'GRRR!'])); return; }
    if (m.kesal === 1) { muka('kantuk'); if (m.pose === 'tidur') pose('angkat'); await tunggu(330); muka('melek'); mangap(330, .55); bilang(acak(['Meong?', 'Hm?', 'Mrrp?'])); nanti(2400, rebah); return; }
    muka('melek'); if (m.pose !== 'duduk') { pose('bangkit'); await tunggu(260); pose('duduk'); }
    mangap(420, .8); bilang(acak(['Meong!', 'Jangan ganggu.', 'Ih!'])); nanti(3000, rebah);
  };
  const dielus = (jauh) => {
    if (m.sibuk) return;
    m.elus += jauh; if (m.elus < 70) return;
    m.elus = 0; m.kenyang += 1; m.kesal = Math.max(0, m.kesal - 1);
    if (m.kenyang > 16) { mengamuk('Cukup!'); return; }
    batal(); muka('senang');
    const id = ++m.no; setHati((h) => [...h.slice(-5), { id, x: Math.random() * 50 - 25 }]);
    if (m.kenyang % 4 === 1) { setKata({ t: acak(['Purr...', 'Prrrr...', 'Mmm...']), no: id }); setTimeout(() => m.hidup && setKata((v) => (v?.no === id ? null : v)), 1500); }
    nanti(1300, () => { setHati([]); if (m.pose === 'tidur') { muka('tidur'); m.kenyang = 0; keluyuran(); } else { muka('melek'); nanti(900, rebah); } });
  };

  // Elus: gerakkan kursor bolak-balik di badannya. Di HP, usap dengan jari.
  const sentuh = useRef({ x: 0, y: 0, jauh: 0, tekan: false }).current;
  const gerak = (e) => {
    const d = Math.hypot(e.clientX - sentuh.x, e.clientY - sentuh.y) * (1440 / svg.current.getBoundingClientRect().width);
    sentuh.x = e.clientX; sentuh.y = e.clientY;
    if (d > 60) return;
    sentuh.jauh += d; dielus(d);
  };
  const mulai = (e) => { sentuh.x = e.clientX; sentuh.y = e.clientY; sentuh.jauh = 0; sentuh.tekan = true; };

  useEffect(() => {
    m.hidup = true; if (pelan()) diamkan(); else putar(); keluyuran();
    const lirik = (e) => { const b = svg.current?.getBoundingClientRect(); if (b) m.tikus = { x: ((e.clientX - b.x) * 1440) / b.width, y: ((e.clientY - b.y) * 1440) / b.width }; };
    window.addEventListener('pointermove', lirik, { passive: true });
    const dengar = (e) => { m.musik = e.detail; }; window.addEventListener('musik-pingit', dengar);
    return () => { m.hidup = false; batal(); cancelAnimationFrame(m.raf); window.removeEventListener('pointermove', lirik); window.removeEventListener('musik-pingit', dengar); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Garis luar semua bagian digambar lebih dulu, baru isinya di atas. Karena itu kepala, leher, badan, dan kaki menyatu tanpa garis sambungan.
  const luar = { fill: T, stroke: T, strokeWidth: 5, strokeLinejoin: 'round' }; const isi = { fill: PUTIH };
  const tipis = { fill: 'none', stroke: T, strokeWidth: 1.700, strokeLinecap: 'round' };
  const mata = (n, x) => <g ref={ref(n)}><ellipse cx={x} cy="2" rx="3.6" ry="4.9" fill={T} /><circle cx={x + 1.200} cy="0" r="1.3" fill="#fff" /></g>;
  return (
    <>
      <svg ref={svg} className="tumpuk" viewBox="0 0 1440 900" aria-hidden="true">
        <clipPath id="badan-kucing"><path ref={ref('klip')} /></clipPath>
        <g ref={tubuh} transform="translate(314 397) scale(1.02)" className="si-kucing"
          onPointerEnter={(e) => { sentuh.x = e.clientX; sentuh.y = e.clientY; m.elus = 0; }} onPointerDown={mulai} onPointerMove={gerak}
          onPointerUp={() => { if (sentuh.tekan && sentuh.jauh < 14) senggol(); sentuh.tekan = false; }} onPointerCancel={() => { sentuh.tekan = false; }}>
          <ellipse ref={ref('bayang')} className="bayang" cy="1" ry="6" />
          <g ref={ref('putar')}>
            <path ref={ref('jauh0')} {...luar} /><path ref={ref('jauh1')} fill={JAUH} /><path ref={ref('jariJ')} {...tipis} strokeWidth="1.3" />
            <path ref={ref('badan0')} {...luar} /><path ref={ref('dekat0')} {...luar} />
            <g ref={ref('kepala0')}><path d={KEPALA} {...luar} /><path ref={ref('kuping0')} {...luar} /></g>
            <path ref={ref('badan1')} {...isi} />
            <g clipPath="url(#badan-kucing)"><path ref={ref('teduh')} fill={TEDUH} fillRule="evenodd" transform="translate(-5 -10)" opacity=".85" /><path ref={ref('loreng')} fill="none" stroke={ORANYE} strokeWidth="6" strokeLinecap="round" /></g>
            <path ref={ref('dekat1')} {...isi} /><path ref={ref('paha')} {...tipis} /><path ref={ref('jari')} {...tipis} strokeWidth="1.3" />
            <path ref={ref('ekor0')} {...luar} /><path ref={ref('ekor1')} {...isi} /><path ref={ref('cincin')} fill="none" stroke={ORANYE} strokeWidth="4.5" strokeLinecap="round" /><circle ref={ref('pangkal')} r="7" fill={PUTIH} />
            <g ref={ref('kepala1')}>
              <path ref={ref('kuping1')} {...isi} /><path ref={ref('dalam')} fill="#e2a596" /><path d={KEPALA} {...isi} />
              <path d="M-15 11.500Q-8 17 2 16.200T12 12.500" {...tipis} />
              <path d="M-4.500-17v8M0-17.500v10M4.500-17v8" fill="none" stroke={ORANYE} strokeWidth="2.6" strokeLinecap="round" />
              <g ref={ref('muka')}>
                {mata('mataA', -8)}{mata('mataB', 8)}<path ref={ref('lidA')} {...tipis} strokeWidth="2.1" /><path ref={ref('lidB')} {...tipis} strokeWidth="2.1" />
                <path ref={ref('pipi')} d="M-14.500 8h3.500M11 8h3.500" stroke="#e2a596" strokeWidth="4.4" strokeLinecap="round" />
                <path d="M-1.800 5.800h3.600L0 8z" fill="#c4736a" stroke={T} strokeWidth="1" strokeLinejoin="round" />
                <path ref={ref('senyum')} {...tipis} strokeWidth="1.5" d="M0 8q-1.500 4-5 2.300M0 8q1.500 4 5 2.300" />
                <g ref={ref('mulut')}><path ref={ref('rongga')} fill="#a4483f" stroke={T} strokeWidth="1.6" strokeLinejoin="round" /><path ref={ref('taring')} fill="#fff" /></g>
                <path {...tipis} strokeWidth="1" d="M-13 7l-12-2.500M-13 9.500l-11.500 1.500M13 7l12-2.500M13 9.500l11.500 1.500" />
              </g>
            </g>
          </g>
        </g>
      </svg>
      <button type="button" className="sembunyi" onClick={senggol}>Senggol kucing</button>
      <div ref={balon} className="balon">
        <p role="status">{kata && <span key={kata.no} className={/^(HSS|MRAA|GRR|Cukup)/.test(kata.t) ? 'galak' : ''}>{kata.t}</span>}</p>
        {hati.map((h) => <svg key={h.id} className="hati" style={{ left: h.x }} viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20Q-4 9 4 3q5-3 8 3q3-6 8-3q8 6-8 17z" fill="#d9685c" stroke="#1d1b26" strokeWidth="2" strokeLinejoin="round" /></svg>)}
        {lelap && <i className="zzz" aria-hidden="true"><b>z</b><b>z</b><b>z</b></i>}
      </div>
    </>
  );
}
