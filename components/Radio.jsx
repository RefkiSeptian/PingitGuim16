'use client';

import { useEffect, useRef, useState } from 'react';
import { sedangBisu } from './Suara';

const KUNCI = 'pingit-musik';
const ingat = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } };
const simpan = (v) => { try { localStorage.setItem(KUNCI, JSON.stringify({ ...ingat(), ...v })); } catch { /* penyimpanan diblokir */ } };
const jepit = (n, a, b) => Math.max(a, Math.min(b, n));
const acakUrutan = (n) => { const l = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// Tape compo di meja. Gambarnya ada di public/meja/*.svg (grup .g-radio); komponen ini yang membunyikan dan menggerakkannya.
export default function Radio({ musik }) {
  const [status, setStatus] = useState({ main: false, lagu: null, tampil: 0 });
  const akar = useRef(null); const aksi = useRef({});

  useEffect(() => {
    const panggung = akar.current.closest('.panggung'); if (!musik.length) { panggung.dataset.musik = 'kosong'; aksi.current = { putar: () => setStatus((s) => ({ ...s, tampil: s.tampil + 1 })) }; }
    const audio = new Audio(); audio.preload = 'none';
    const lama = ingat(); const s = { ctx: null, gain: null, telinga: null, data: null, vol: jepit(lama.vol ?? .5, 0, 1), main: false, mau: !lama.mati, urutan: acakUrutan(musik.length), ke: 0, putar: 0, laju: 0, ngebut: 0, dentum: 0, redam: 1, bisu: sedangBisu(), raf: 0, lalu: 0, gagal: 0, hidup: true };
    // Lagu pertama tidak boleh sama dengan kunjungan sebelumnya.
    if (musik.length > 1 && musik[s.urutan[0]].id === lama.terakhir) s.urutan.push(s.urutan.shift());
    const el = (n) => panggung.querySelectorAll(`.lukisan ${n}`);
    const lapor = (tampil) => {
      const lagu = musik[s.urutan[s.ke]]; panggung.dataset.musik = s.main ? 'main' : 'jeda';
      window.dispatchEvent(new CustomEvent('musik-pingit', { detail: s.main }));
      setStatus((v) => ({ main: s.main, lagu, tampil: v.tampil + (tampil ? 1 : 0) }));
    };
    const siapkan = () => {
      if (s.ctx) return;
      const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
      s.ctx = new Ctx(); s.gain = s.ctx.createGain(); s.gain.gain.value = 0; s.telinga = s.ctx.createAnalyser(); s.telinga.fftSize = 256; s.data = new Uint8Array(s.telinga.frequencyBinCount);
      s.ctx.createMediaElementSource(audio).connect(s.telinga); s.telinga.connect(s.gain); s.gain.connect(s.ctx.destination);
    };
    const volume = (ms = 250) => { if (!s.ctx) return; const g = s.gain.gain; const t = s.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime((s.main && !s.bisu ? s.vol ** 1.6 : 0) * s.redam, t + ms / 1000); };
    // Bunyi "cetek" tombol, dibuat langsung tanpa berkas.
    const cetek = (n = 1) => {
      if (!s.ctx || s.bisu || s.ctx.state !== 'running') return;
      const t = s.ctx.currentTime; const L = Math.floor(s.ctx.sampleRate * .035); const b = s.ctx.createBuffer(1, L, s.ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (L * .14));
      const src = s.ctx.createBufferSource(); src.buffer = b; src.playbackRate.value = n; const f = s.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900 * n; const g = s.ctx.createGain(); g.gain.value = .35 * Math.max(.25, s.vol); src.connect(f); f.connect(g); g.connect(s.ctx.destination); src.start(t);
    };
    const muat = () => { const l = musik[s.urutan[s.ke]]; if (audio.dataset.id !== String(l.id)) { audio.src = l.src; audio.dataset.id = l.id; } };
    const mainkan = async (tampil = true) => {
      if (!musik.length) return false;
      siapkan(); if (s.ctx?.state === 'suspended') s.ctx.resume();
      muat();
      try { await audio.play(); } catch (e) { if (e.name === 'AbortError') return false; s.main = false; lapor(false); return false; }
      if (!s.hidup) { audio.pause(); return false; }
      s.main = true; s.gagal = 0; volume(900); simpan({ terakhir: musik[s.urutan[s.ke]].id }); lapor(tampil); return true;
    };
    const jeda = () => { s.main = false; volume(220); lapor(false); setTimeout(() => { if (!s.main) audio.pause(); }, 240); };
    const pindah = (n) => {
      if (!musik.length) return;
      s.ke += n; if (s.ke < 0) s.ke = musik.length - 1;
      if (s.ke >= musik.length) { const akhir = s.urutan[musik.length - 1]; s.urutan = acakUrutan(musik.length); if (musik.length > 1 && s.urutan[0] === akhir) s.urutan.push(s.urutan.shift()); s.ke = 0; }
      s.ngebut = .45 * n; s.main = false; volume(120); clearTimeout(s.ganti); s.ganti = setTimeout(() => mainkan(), 380);
    };
    audio.addEventListener('ended', () => pindah(1));
    audio.addEventListener('error', () => { if (audio.src && ++s.gagal < musik.length) pindah(1); else if (audio.src) { s.main = false; lapor(false); } });

    const tekan = {
      putar: () => { lepasPancing(); siapkan(); s.ctx?.resume(); cetek(1); if (s.main) { simpan({ mati: true }); jeda(); } else { simpan({ mati: false }); mainkan(); } },
      maju: () => { lepasPancing(); siapkan(); s.ctx?.resume(); cetek(1.25); simpan({ mati: false }); pindah(1); },
      mundur: () => { lepasPancing(); siapkan(); s.ctx?.resume(); cetek(.85); simpan({ mati: false }); if (audio.currentTime > 4) { audio.currentTime = 0; s.ngebut = -.45; if (!s.main) mainkan(); } else pindah(-1); },
      keras: (v) => { s.vol = jepit(Math.round((s.vol + v) * 10) / 10, 0, 1); simpan({ vol: s.vol }); volume(); },
    };
    if (musik.length) aksi.current = tekan;

    // Musik mulai di sentuhan pertama di mana pun; peramban tidak mengizinkan lebih awal.
    const pancing = async (e) => {
      if (e.target.closest?.('.g-radio [data-r], .kendali-radio')) return; // tombol radio mengurus dirinya sendiri
      if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Tab')) return;
      if (await mainkan()) lepasPancing();
    };
    const PANCING = ['pointerup', 'click', 'keydown'];
    function lepasPancing() { PANCING.forEach((n) => window.removeEventListener(n, pancing, true)); }
    if (musik.length && s.mau) {
      PANCING.forEach((n) => window.addEventListener(n, pancing, true));
      // Kalau peramban sudah mengizinkan (sering berkunjung), langsung main.
      siapkan(); setTimeout(() => { if (s.hidup && !s.main && s.ctx?.state === 'running') mainkan().then((ok) => ok && lepasPancing()); }, 900);
    }

    // Tombol dan garis volume di gambar
    const klik = (e) => {
      const g = e.target.closest?.('.lukisan .g-radio'); if (!g || s.baruGeser) { s.baruGeser = false; return; }
      const r = e.target.closest('[data-r]')?.dataset.r; if (r && r !== 'vol') aksi.current[r]?.(); // hanya tombolnya, bodi radio tidak
    };
    const aturVol = (e) => {
      const g = s.geser; const b = g.ownerSVGElement.getBoundingClientRect(); const x = ((e.clientX - b.x) * 1440) / b.width;
      s.vol = jepit((x - g.dataset.kiri) / (g.dataset.kanan - g.dataset.kiri), 0, 1); volume(60);
    };
    const turun = (e) => { const g = e.target.closest?.('.lukisan .r-vol'); if (!g) return; s.geser = g; aturVol(e); };
    const gerak = (e) => { if (s.geser) aturVol(e); };
    const lepas = () => { if (!s.geser) return; s.geser = null; simpan({ vol: s.vol }); s.baruGeser = true; setTimeout(() => { s.baruGeser = false; }, 60); };
    panggung.addEventListener('click', klik); panggung.addEventListener('pointerdown', turun); window.addEventListener('pointermove', gerak); window.addEventListener('pointerup', lepas); window.addEventListener('pointercancel', lepas);

    const diam = (e) => { s.bisu = e.detail; volume(200); }; window.addEventListener('bisu-pingit', diam);

    const tenang = matchMedia('(prefers-reduced-motion: reduce)');
    const bingkai = (kini) => {
      s.raf = requestAnimationFrame(bingkai);
      const dt = Math.min(.05, (kini - s.lalu) / 1000); s.lalu = kini;
      // Mengecil sendiri waktu ada video yang dibuka.
      const redam = document.querySelector('dialog[open] iframe') ? 0 : 1; if (redam !== s.redam) { s.redam = redam; volume(500); }
      const sasar = s.ngebut ? Math.sign(s.ngebut) * 1500 : s.main ? 170 : 0; if (s.ngebut) s.ngebut = Math.abs(s.ngebut) <= dt ? 0 : s.ngebut - Math.sign(s.ngebut) * dt;
      s.laju += (sasar - s.laju) * Math.min(1, dt * 9); if (Math.abs(s.laju) > .5) s.putar = (s.putar + s.laju * dt) % 360;
      let d = 0; if (s.main && s.telinga) { s.telinga.getByteFrequencyData(s.data); for (let i = 1; i < 6; i++) d += s.data[i]; d = Math.max(0, d / 1275 - .45) * 1.8; }
      s.dentum += (d - s.dentum) * Math.min(1, dt * (d > s.dentum ? 40 : 9));
      const jarum = el('.r-jarum')[0]; if (!jarum) return;
      const vol = jarum.parentNode; const x = +vol.dataset.kiri + s.vol * (vol.dataset.kanan - vol.dataset.kiri) - 1.7;
      if (jarum.dataset.x !== x.toFixed(1)) { jarum.setAttribute('x', x.toFixed(1)); jarum.dataset.x = x.toFixed(1); }
      if (tenang.matches || document.querySelector('dialog[open]')) return;
      if (Math.abs(s.laju) > .5) el('.r-pita').forEach((p) => { p.style.transform = `rotate(${s.putar.toFixed(1)}deg)`; });
      if (s.dentum > .004 || s.dentumLama > .004) { el('.r-corong').forEach((p) => { p.style.transform = `scale(${(1 + s.dentum * .13).toFixed(3)})`; }); s.dentumLama = s.dentum; }
    };
    s.raf = requestAnimationFrame(bingkai); if (musik.length) panggung.dataset.musik = 'jeda';

    return () => {
      s.hidup = false; lepasPancing(); clearTimeout(s.ganti); cancelAnimationFrame(s.raf); audio.pause(); audio.removeAttribute('src'); s.ctx?.close();
      window.removeEventListener('bisu-pingit', diam); panggung.removeEventListener('click', klik); panggung.removeEventListener('pointerdown', turun); window.removeEventListener('pointermove', gerak); window.removeEventListener('pointerup', lepas); window.removeEventListener('pointercancel', lepas);
    };
  }, [musik]);

  const { main, lagu, tampil } = status; const t = (n, ...v) => () => aksi.current[n]?.(...v);
  return (
    <div ref={akar} className="kendali-radio">
      <button type="button" className="sembunyi" aria-pressed={main} onClick={t('putar')}>Putar musik</button>
      <button type="button" className="sembunyi" onClick={t('mundur')}>Lagu sebelumnya</button>
      <button type="button" className="sembunyi" onClick={t('maju')}>Lagu berikutnya</button>
      <button type="button" className="sembunyi" onClick={t('keras', -.1)}>Kecilkan musik</button>
      <button type="button" className="sembunyi" onClick={t('keras', .1)}>Besarkan musik</button>
      <p className="judul-lagu" role="status"><span key={tampil} className={tampil ? 'muncul' : ''}>{!musik.length ? 'Belum ada lagu' : lagu ? <>{lagu.judul}{lagu.artis && <small>{lagu.artis}</small>}</> : 'Putar musik'}</span></p>
      {main && <i className="not" aria-hidden="true"><b>♪</b><b>♫</b><b>♪</b></i>}
    </div>
  );
}
