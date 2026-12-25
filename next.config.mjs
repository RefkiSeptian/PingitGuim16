/** @type {import('next').NextConfig} */
export default {
  // Foto disimpan di data/, bukan public/, supaya hanya bisa dibuka setelah login.
  outputFileTracingIncludes: { '/': ['./data/**/*'], '/foto/[file]': ['./data/foto/**/*'] },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ] }];
  },
};
