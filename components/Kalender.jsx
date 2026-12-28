'use client';

import { useState } from 'react';
import { AGENDA, FASE, faseDari } from '../lib/fase';
import { Kumpulan } from './Benda';

const dua = (n) => String(n).padStart(2, '0');
const tgl = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const geser = (bulan, n) => { const d = tgl(bulan); d.setMonth(d.getMonth() + n); return `${d.getFullYear()}-${dua(d.getMonth() + 1)}`; };
export const panjang = (k) => tgl(k).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export default function Kalender({ fase, isi, awal: dipilih }) {
  const { mulai, akhir, buka } = FASE[fase];
  const [bulan, setBulan] = useState(buka);
  const [hari, setHari] = useState(dipilih || null);
  const per = (jenis, k) => isi[jenis].filter((x) => x.tanggal === k);
  const jumlah = (k) => per('foto', k).length + per('video', k).length + per('cerita', k).length;

  if (hari) {
    const agenda = AGENDA[hari] || [];
    return (
      <>
        <button type="button" className="kembali" onClick={() => setHari(null)}>Kembali ke kalender</button>
        <h2>{panjang(hari)}</h2>
        {agenda.length > 0 && <p className="agenda">{agenda.join(', ')}</p>}
        <Kumpulan foto={per('foto', hari)} video={per('video', hari)} cerita={per('cerita', hari)} kosong="Belum ada kenangan di hari ini." />
      </>
    );
  }

  const awal = tgl(bulan);
  const kosong = (awal.getDay() + 6) % 7;
  const total = new Date(awal.getFullYear(), awal.getMonth() + 1, 0).getDate();
  return (
    <>
      <div className="bulan">
        <button type="button" disabled={bulan <= mulai} onClick={() => setBulan(geser(bulan, -1))}>Sebelumnya</button>
        <h2>{awal.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</h2>
        <button type="button" disabled={bulan >= akhir} onClick={() => setBulan(geser(bulan, 1))}>Berikutnya</button>
      </div>
      <div className="tanggalan">
        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((h) => <b key={h}>{h}</b>)}
        {Array.from({ length: total }, (_, i) => {
          const k = `${bulan}-${dua(i + 1)}`;
          const n = jumlah(k);
          const luar = faseDari(k) !== fase;
          return (
            <button key={k} type="button" disabled={luar} className={n ? 'isi' : AGENDA[k] ? 'acara' : ''} style={i === 0 ? { gridColumnStart: kosong + 1 } : undefined}
              aria-label={`${panjang(k)}, ${n} kenangan`} onClick={() => setHari(k)}>
              {i + 1}{n > 0 && <i>{n}</i>}
            </button>
          );
        })}
      </div>
      <p className="ket"><span className="isi" /> ada kenangan <span className="acara" /> ada acara</p>
    </>
  );
}
