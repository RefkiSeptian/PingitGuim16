import '@fontsource/patrick-hand/latin-400.css';
import './globals.css';

const alamat = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000';
const judul = 'Kenangan Pingit'; const isi = 'Meja kenangan tim GUIM 16 titik Pingit. Tarik lampunya, putar kasetnya, elus kucingnya.';
// Gambar pratinjau waktu link dibagikan, misalnya di WhatsApp
const gambar = [{ url: '/pratinjau.jpg', width: 1200, height: 630, alt: 'Meja belajar bergambar dengan lampu, komputer, dan kucing' }];
export const metadata = {
  metadataBase: new URL(alamat), title: judul, description: isi, robots: { index: false, follow: false },
  openGraph: { title: judul, description: isi, type: 'website', locale: 'id_ID', url: '/', images: gambar },
  twitter: { card: 'summary_large_image', title: judul, description: isi, images: gambar },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#2a1d1f' };

export default function Layout({ children }) {
  return <html lang="id"><body>{children}</body></html>;
}
