import NextAuth from 'next-auth';
import { authOptions } from '../../../../lib/auth';

const handler = NextAuth({ ...authOptions, pages: { error: '/' } });
export { handler as GET, handler as POST };
