import '@fontsource/patrick-hand/latin-400.css';
import './globals.css';

export const metadata = { title: 'Kenangan Pingit', description: 'Meja kenangan tim GUIM 16 titik Pingit', robots: { index: false, follow: false } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#2a1d1f' };

export default function Layout({ children }) {
  return <html lang="id"><body>{children}</body></html>;
}
