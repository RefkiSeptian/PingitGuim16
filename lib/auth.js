import GoogleProvider from 'next-auth/providers/google';
import { getServerSession } from 'next-auth';

const boleh = () => (process.env.ALLOWED_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
const emailBoleh = (email) => !!email && boleh().includes(email.toLowerCase());

export const loginSiap = () =>
  !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.NEXTAUTH_SECRET && boleh().length);

export const authOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID || '', clientSecret: process.env.GOOGLE_CLIENT_SECRET || '' })],
  session: { strategy: 'jwt' },
  callbacks: { signIn: ({ user, profile }) => profile?.email_verified !== false && emailBoleh(user?.email) },
};

// 'boleh' | 'login' | 'belum-diatur'
// Tanpa pengaturan login, web hanya terbuka di komputer sendiri (npm run dev), tidak pernah saat online.
export async function cekAkses() {
  if (!loginSiap()) return process.env.NODE_ENV === 'development' ? 'boleh' : 'belum-diatur';
  const sesi = await getServerSession(authOptions);
  return emailBoleh(sesi?.user?.email) ? 'boleh' : 'login';
}
