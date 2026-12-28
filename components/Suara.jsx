'use client';

import { useEffect, useRef, useState } from 'react';

const KUNCI = 'pingit-bisu';
const PANCING = ['pointerup', 'click', 'keydown'];
export const bunyi = (nama) => window.dispatchEvent(new CustomEvent('bunyi-pingit', { detail: nama }));
export const sedangBisu = () => { try { return localStorage.getItem(KUNCI) === 'ya'; } catch { return false; } };

// Suara kucing: rekaman asli di public/suara (sumbernya di SUMBER.txt). Diputar sedikit lebih cepat supaya terdengar seperti anak kucing,
// dan temponya diacak tipis supaya tidak ada dua meong yang persis sama.
const REKAMAN = ['tanya1', 'tanya2', 'tanya3', 'tanya4', 'mrrp', 'kesal1', 'kesal2', 'kesal3', 'marah', 'teriak', 'dengkur'];
const pilih = (s, l) => { const sisa = l.filter((n) => n !== s.lama); s.lama = sisa[Math.floor(Math.random() * sisa.length)]; return s.lama; };
const putarRekaman = async (s, n, laju, v) => {
  const awal = performance.now(); if (!s.rekam?.[n]) await s.janji?.[n]; // sentuhan pertama: rekamannya mungkin masih dibuka
  const b = s.rekam?.[n]; if (!b || !s.ctx || performance.now() - awal > 700) return; if (s.meong) { const g = s.meong.gain; g.setTargetAtTime(0, s.ctx.currentTime, .03); }
  const src = s.ctx.createBufferSource(); src.buffer = b; src.playbackRate.value = laju * (.96 + Math.random() * .08); const g = s.ctx.createGain(); g.gain.value = v; src.connect(g); g.connect(s.induk); src.start(); s.meong = g;
};
const KUCING = {
  tanya: (s) => putarRekaman(s, pilih(s, ['tanya1', 'tanya2', 'tanya3', 'tanya4']), 1.24, .42),
  mrrp: (s) => putarRekaman(s, 'mrrp', 1.12, .34),
  kesal: (s) => putarRekaman(s, pilih(s, ['kesal1', 'kesal2', 'kesal3']), 1.14, .5),
  marah: (s) => putarRekaman(s, 'marah', 1.16, .55),
  teriak: (s) => putarRekaman(s, 'teriak', 1.12, .5),
  nguap: (s) => putarRekaman(s, 'mrrp', .8, .1),
  mendarat: (s, letup) => letup(170, .11, .9, 1.1, 'lowpass'),
  ketik: (s, letup) => { for (let i = 0; i < 9; i++) setTimeout(() => s.ctx && letup(1700 + Math.random() * 1300, .035, .28, 1.6), i * 95 + Math.random() * 45); },
};

// Suara ruangan: hujan, tetes air, saklar, dan kain tirai dibuat di peramban. Hanya suara kucing yang memakai rekaman.
export default function Suara({ hujan }) {
  const [bisu, setBisu] = useState(false);
  const s = useRef({ ctx: null, hujan, tirai: 0, bisu: false }).current;

  useEffect(() => { s.hujan = hujan; s.atur?.(); }, [hujan, s]);
  useEffect(() => { s.bisu = sedangBisu(); setBisu(s.bisu); }, [s]);
  useEffect(() => {
    let hidup = true; let tetesan = 0; let denyut = 0;
    s.janji = {}; s.mentah = {}; REKAMAN.forEach((n) => { s.mentah[n] = fetch(`/suara/${n}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null); });
    const derau = (detik, coklat) => {
      const { ctx } = s; const n = Math.floor(ctx.sampleRate * detik); const b = ctx.createBuffer(2, n, ctx.sampleRate); const ekor = Math.floor(ctx.sampleRate * .4);
      for (let c = 0; c < 2; c++) {
        const d = new Float32Array(n + ekor); let y = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (coklat) { y = (y + .02 * w) / 1.02; d[i] = y * 3.5; } else d[i] = w; }
        const o = b.getChannelData(c); for (let i = 0; i < n; i++) o[i] = i < ekor ? d[i] * Math.sqrt(i / ekor) + d[n + i] * Math.sqrt(1 - i / ekor) : d[i]; // sambungan putarannya dihaluskan
      }
      return b;
    };
    const ulang = (buf) => { const n = s.ctx.createBufferSource(); n.buffer = buf; n.loop = true; n.start(); return n; };
    const saring = (jenis, f, q = .7) => { const n = s.ctx.createBiquadFilter(); n.type = jenis; n.frequency.value = f; n.Q.value = q; return n; };
    const keras = (v) => { const n = s.ctx.createGain(); n.gain.value = v; return n; };
    const mulai = () => {
      if (s.ctx) { if (s.ctx.state === 'suspended' && !document.hidden) s.ctx.resume(); return; }
      const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
      s.ctx = new Ctx(); s.ctx.resume(); s.induk = keras(s.bisu ? 0 : 1); s.induk.connect(s.ctx.destination);
      s.jendela = saring('lowpass', 6000); s.gHujan = keras(0); s.jendela.connect(s.gHujan); s.gHujan.connect(s.induk);
      s.putih = derau(5, false); const c = derau(6, true);
      const a = ulang(s.putih); const f1 = saring('highpass', 900); const f2 = saring('lowpass', 5200, .4); const g1 = keras(.05); a.connect(f1); f1.connect(f2); f2.connect(g1); g1.connect(s.jendela);
      const b = ulang(c); const f3 = saring('lowpass', 700); const g2 = keras(.5); b.connect(f3); f3.connect(g2); g2.connect(s.jendela);
      s.gDengkur = keras(0); s.gDengkur.connect(s.induk); s.rekam = {};
      REKAMAN.forEach((n) => { s.janji[n] = s.mentah[n].then((b) => b && s.ctx.decodeAudioData(b)).then((b) => { if (!b || !hidup) return; s.rekam[n] = b; if (n === 'dengkur') { const d = ulang(b); d.loopStart = .06; d.loopEnd = b.duration - .06; d.playbackRate.value = 1.1; d.connect(s.gDengkur); } }).catch(() => {}); });
      s.atur(); tetes();
    };
    s.atur = () => {
      if (!s.ctx) return; const t = s.ctx.currentTime; const tutup = s.tirai; const film = document.querySelector('dialog[open] iframe');
      s.induk.gain.setTargetAtTime(s.bisu || film ? 0 : 1, t, .15); s.gHujan.gain.setTargetAtTime(s.hujan ? .62 - .3 * tutup : 0, t, .3); s.jendela.frequency.setTargetAtTime(6000 * .15 ** tutup, t, .15);
    };
    // Tetes air satu-satu di ambang jendela, jaraknya acak.
    const tetes = () => {
      if (!hidup) return; tetesan = setTimeout(tetes, 90 + Math.random() ** 2 * 900);
      if (!s.hujan || s.bisu || s.ctx.state !== 'running') return;
      const t = s.ctx.currentTime + .02; const o = s.ctx.createOscillator(); const g = s.ctx.createGain(); const f = 700 + Math.random() * 1700; const v = .012 + Math.random() * .035;
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.7, t + .035); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + .07 + Math.random() * .06);
      o.connect(g); if (s.ctx.createStereoPanner) { const p = s.ctx.createStereoPanner(); p.pan.value = -.8 + Math.random() * .9; g.connect(p); p.connect(s.jendela); } else g.connect(s.jendela);
      o.start(t); o.stop(t + .16);
    };
    const letup = (f, lama, v, q = 1, jenis = 'bandpass') => { const t = s.ctx.currentTime; const n = s.ctx.createBufferSource(); n.buffer = s.putih; const fl = saring(jenis, f, q); const g = s.ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + lama); n.connect(fl); fl.connect(g); g.connect(s.induk); n.start(t, Math.random() * 3, lama + .02); };
    const redamDengkur = () => { clearTimeout(denyut); s.gDengkur.gain.cancelScheduledValues(s.ctx.currentTime); s.gDengkur.gain.setTargetAtTime(0, s.ctx.currentTime, .05); };
    const dengar = (e) => {
      if (!s.ctx || s.bisu) return; const t = s.ctx.currentTime;
      if (e.detail === 'lampu') { letup(2600, .03, .5, 2); setTimeout(() => hidup && letup(1300, .05, .35, 2), 55); }
      if (e.detail === 'gigi') letup(3400, .018, .16, 3);
      if (e.detail === 'toples') { letup(900, .09, .3, 1.5); setTimeout(() => hidup && letup(2300, .16, .22, 5), 130); }
      if (e.detail === 'nyala' || e.detail === 'mati') {
        letup(1500, .04, .5, 1.6); const o = s.ctx.createOscillator(); const g = s.ctx.createGain(); const naik = e.detail === 'nyala';
        o.frequency.setValueAtTime(naik ? 90 : 900, t + .04); o.frequency.exponentialRampToValueAtTime(naik ? 700 : 60, t + .32); g.gain.setValueAtTime(.05, t + .04); g.gain.exponentialRampToValueAtTime(.0001, t + .5); o.connect(g); g.connect(s.induk); o.start(t + .04); o.stop(t + .52);
      }
      if (e.detail?.kain) letup(1100 + 1500 * e.detail.kain, .13, .05 + .1 * e.detail.kain, .7);
      if (KUCING[e.detail]) { redamDengkur(); KUCING[e.detail](s, letup); }
      if (e.detail === 'dengkur') { const g = s.gDengkur.gain; clearTimeout(denyut); const napas = (ke) => { if (!hidup) return; const w = s.ctx.currentTime; g.cancelScheduledValues(w); g.setTargetAtTime(ke % 2 ? .5 : .72, w, .25); denyut = ke < 3 ? setTimeout(() => napas(ke + 1), 750) : setTimeout(() => g.setTargetAtTime(0, s.ctx.currentTime, .35), 500); }; napas(0); }
    };
    const kain = (e) => { s.tirai = e.detail; s.atur?.(); }; window.addEventListener('tirai-pingit', kain);
    const sembunyi = () => { if (!s.ctx) return; if (document.hidden) s.ctx.suspend(); else s.ctx.resume(); };
    const cek = setInterval(() => s.atur?.(), 500);
    PANCING.forEach((n) => window.addEventListener(n, mulai, true)); window.addEventListener('bunyi-pingit', dengar); document.addEventListener('visibilitychange', sembunyi);
    return () => { hidup = false; clearTimeout(tetesan); clearTimeout(denyut); clearInterval(cek); PANCING.forEach((n) => window.removeEventListener(n, mulai, true)); window.removeEventListener('bunyi-pingit', dengar); window.removeEventListener('tirai-pingit', kain); document.removeEventListener('visibilitychange', sembunyi); s.ctx?.close(); s.ctx = null; };
  }, [s]);

  const ganti = () => {
    const v = !bisu; s.bisu = v; setBisu(v); s.atur?.();
    try { localStorage.setItem(KUNCI, v ? 'ya' : 'tidak'); } catch { /* penyimpanan diblokir */ }
    window.dispatchEvent(new CustomEvent('bisu-pingit', { detail: v }));
  };
  return (
    <button type="button" className="tombol-suara" aria-pressed={!bisu} aria-label={bisu ? 'Nyalakan semua suara' : 'Matikan semua suara'} title={bisu ? 'Nyalakan suara' : 'Matikan suara'} onClick={ganti}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor" />{bisu ? <path d="M16 9.500l5 5M21 9.500l-5 5" /> : <path d="M15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11" />}</svg>
    </button>
  );
}
