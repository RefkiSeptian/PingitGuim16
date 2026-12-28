'use client';

import { useEffect } from 'react';

const NS = 'http://www.w3.org/2000/svg';
const acak = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Menaruh foto asli di bingkai dinding dan layar komputer, lalu menggantinya bergiliran.
// Bingkai yang fotonya gagal dimuat tetap memakai gambar bawaannya.
export default function FotoAsli({ foto, gambar }) {
  useEffect(() => {
    if (!gambar || !foto.length) return undefined;
    const lukisan = document.querySelector('.lukisan'); if (!lukisan) return undefined;
    let hidup = true; const jam = [];
    const muat = (f) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = f.kecil || f.src; });
    const pasang = async (slot, f) => {
      if (!(await muat(f)) || !hidup) return false;
      const el = document.createElementNS(NS, 'image'); const d = slot.dataset;
      for (const [k, v] of Object.entries({ x: d.x, y: d.y, width: d.w, height: d.h, href: f.kecil || f.src, preserveAspectRatio: 'xMidYMid slice', class: 'foto-asli' })) el.setAttribute(k, v);
      slot.append(el); slot.dataset.foto = f.id; const g = slot.closest('.gantung'); if (g) g.dataset.foto = f.id;
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('tampak')));
      setTimeout(() => slot.querySelectorAll('.foto-asli').forEach((x) => { if (x !== el) x.remove(); }), 1300);
      return true;
    };
    const dinding = [...lukisan.querySelectorAll('.bingkai')]; const layar = lukisan.querySelector('.bingkai-layar');
    let antre = acak(foto); const berikut = (hindari) => { for (let i = 0; i < foto.length; i++) { if (!antre.length) antre = acak(foto); const f = antre.shift(); if (!hindari.has(f.id)) return f; } return null; };
    const terpasang = () => new Set(dinding.map((s) => s.dataset.foto).filter(Boolean));
    // Kalau fotonya lebih sedikit dari bingkainya, sisanya dibiarkan bergambar.
    acak(dinding).slice(0, foto.length).forEach((s, i) => { const f = antre[i]; jam.push(setTimeout(() => pasang(s, f), 120 * i)); });
    antre = antre.slice(dinding.length);
    let ke = 0; const film = acak(foto); const putar = async () => { if (await pasang(layar, film[ke++ % film.length])) lukisan.querySelector('.layar-asli').classList.add('ada'); };
    if (layar) putar();
    const sibuk = () => document.hidden || document.querySelector('dialog[open]');
    const a = setInterval(() => { if (sibuk() || foto.length <= dinding.length) return; const f = berikut(terpasang()); if (f) pasang(dinding[Math.floor(Math.random() * dinding.length)], f); }, 6500);
    const b = setInterval(() => { if (layar && !sibuk() && film.length > 1) putar(); }, 5200);
    return () => { hidup = false; jam.forEach(clearTimeout); clearInterval(a); clearInterval(b); };
  }, [foto, gambar]);
  return null;
}
