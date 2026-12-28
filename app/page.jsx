import { cekAkses } from '../lib/auth';
import { ambilKenangan } from '../lib/data';
import { faseDari, hariIni, waktuIni } from '../lib/fase';
import Meja from '../components/Meja';

export const dynamic = 'force-dynamic';

export default async function Halaman({ searchParams }) {
  const akses = await cekAkses();
  if (akses !== 'boleh') {
    const { error } = await searchParams;
    return (
      <main className="gerbang">
        <h1>Kenangan Pingit</h1>
        {akses === 'belum-diatur' ? (
          <p>Pengaturan login belum lengkap, jadi isinya dikunci dulu. Langkahnya ada di README.</p>
        ) : (
          <>
            <p>{error ? 'Akun itu belum terdaftar. Minta admin menambahkan emailmu.' : 'Album ini khusus tim. Masuk dengan akun Google yang sudah didaftarkan.'}</p>
            <a className="tombol" href="/api/auth/signin">Masuk dengan Google</a>
          </>
        )}
      </main>
    );
  }
  return <Meja data={await ambilKenangan()} faseAwal={faseDari(hariIni())} waktuAwal={waktuIni()} />;
}
