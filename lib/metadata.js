import { project, siteUrl } from './project';

export const socialImage = {
  url: '/images/arbor-grove-social.jpg',
  width: 1200,
  height: 686,
  alt: 'Arbor Grove townhomes in Brampton, artist’s rendering by Royal Pine Homes',
};

export function pageMetadata({ title, description, path, image = socialImage, article, noindex = false }) {
  const canonical = siteUrl && new URL(path, siteUrl).href;
  return {
    title,
    description,
    ...(canonical ? { alternates: { canonical } } : {}),
    robots: { index: Boolean(siteUrl) && !noindex, follow: true },
    openGraph: {
      type: article ? 'article' : 'website',
      siteName: 'Arbor Grove Brampton',
      locale: 'en_CA',
      title,
      description,
      ...(canonical ? { url: canonical, images: [image] } : {}),
      ...(article ? { publishedTime: project.published, modifiedTime: project.published, authors: ['Team Arora'] } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, ...(canonical ? { images: [image.url] } : {}) },
  };
}

export function organization() {
  return {
    '@type': 'Organization',
    '@id': siteUrl + '/#team-arora',
    name: project.operator,
    url: 'https://www.teamarora.com/',
    telephone: '+1-416-910-8923',
  };
}

export function breadcrumbs(...items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [['Arbor Grove', '/'], ...items].map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: new URL(path, siteUrl).href,
    })),
  };
}
