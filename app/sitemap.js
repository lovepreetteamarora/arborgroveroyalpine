import { posts } from '../lib/posts';
import { project, siteUrl } from '../lib/project';

export default function sitemap() {
  if (!siteUrl) return [];
  return [
    { url: siteUrl + '/', lastModified: project.published, images: ['/images/hero.webp', '/images/dual-front.webp', '/images/back-to-back.webp'].map(path => siteUrl + path) },
    { url: siteUrl + '/blog', lastModified: project.published },
    ...posts.map(post => ({
      url: siteUrl + '/blog/' + post.slug,
      lastModified: project.published,
      images: [siteUrl + post.image],
    })),
  ];
}
