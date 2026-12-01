const securityHeaders = [
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
];

export default {
  poweredByHeader: false,
  agentRules: false,
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
  images: { formats: ['image/webp'], qualities: [75, 82] },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};
