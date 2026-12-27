import GoogleProvider from 'next-auth/providers/google';
import { getServerSession } from 'next-auth';

const boleh = () => (process.env.ALLOWED_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
const emailBoleh = (email) => !!email && boleh().includes(email.toLowerCase());

export const loginSiap = () =>
  !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.NEXTAUTH_SECRET && boleh().length);

// Ada variabel login yang diisi, walaupun belum lengkap.
const loginDipakai = () =>
  !!(process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_SECRET || boleh().length);

export const authOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID || '', clientSecret: process.env.GOOGLE_CLIENT_SECRET || '' })],
  session: { strategy: 'jwt' },
  callbacks: { signIn: ({ user, profile }) => profile?.email_verified !== false && emailBoleh(user?.email) },
};

// 'boleh' | 'login' | 'belum-diatur'
// Tanpa variabel login, web terbuka untuk siapa pun yang punya link.
// Kalau variabelnya baru terisi sebagian, web dikunci supaya salah atur tidak membukanya.
export async function cekAkses() {
  if (!loginDipakai()) return 'boleh';
  if (!loginSiap()) return 'belum-diatur';
  const sesi = await getServerSession(authOptions);
  return emailBoleh(sesi?.user?.email) ? 'boleh' : 'login';
}
