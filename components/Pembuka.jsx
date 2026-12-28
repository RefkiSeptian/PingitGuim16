'use client';

// Kunjungan pertama: ruangan gelap, ajak menarik tali lampu, lalu judulnya muncul.
export default function Pembuka({ tahap, onLewati }) {
  if (tahap === 'gelap') {
    return (
      <>
        <p className="ajakan"><svg viewBox="0 0 90 70" aria-hidden="true"><path d="M84 60Q30 66 12 16M4 30L12 14L26 25" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg><span>Tarik tali lampunya</span></p>
        <div className="pembuka"><button type="button" className="lewati" onClick={onLewati}>Lewati</button></div>
      </>
    );
  }
  if (tahap === 'judul') {
    return <div className="pembuka"><p className="judul-besar"><b>Kenangan Pingit</b><span>Sentuh benda apa saja di meja ini. Kucingnya juga.</span></p></div>;
  }
  return null;
}
