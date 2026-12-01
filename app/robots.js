import { siteUrl } from '../lib/project';

export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    ...(siteUrl ? { sitemap: siteUrl + '/sitemap.xml' } : {}),
  };
}
