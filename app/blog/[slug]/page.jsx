import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Arrow, JsonLd } from '../../../components/site';
import { breadcrumbs, organization, pageMetadata } from '../../../lib/metadata';
import { posts } from '../../../lib/posts';
import { project, siteUrl } from '../../../lib/project';

export const dynamicParams = false;
export function generateStaticParams() { return posts.map(({ slug }) => ({ slug })); }

async function getPost(params) {
  const { slug } = await params;
  const post = posts.find(item => item.slug === slug);
  if (!post) notFound();
  return post;
}

export async function generateMetadata({ params }) {
  const post = await getPost(params);
  return pageMetadata({
    title: post.title + ' | Arbor Grove Buyer Guides', description: post.description,
    path: '/blog/' + post.slug, image: { url: post.image, alt: post.alt }, article: true,
  });
}

export default async function Article({ params }) {
  const post = await getPost(params);
  const path = '/blog/' + post.slug;
  return (
    <>
      {siteUrl && <JsonLd value={{ '@context': 'https://schema.org', '@graph': [
        organization(),
        breadcrumbs(['Buyer guides', '/blog'], [post.title, path]),
        { '@type': 'BlogPosting', headline: post.title, description: post.description, mainEntityOfPage: siteUrl + path,
          image: siteUrl + post.image, datePublished: project.published, dateModified: project.published,
          inLanguage: 'en-CA', author: { '@id': siteUrl + '/#team-arora' }, publisher: { '@id': siteUrl + '/#team-arora' } },
      ] }} />}
      <article>
        <header className="inner-banner">
          <div className="shell">
            <nav className="crumbs" aria-label="Breadcrumb"><a href="/">Arbor Grove</a><span aria-hidden="true">/</span><a href="/blog">Buyer guides</a></nav>
            <p className="eyebrow">{post.category}</p>
            <h1>{post.title}</h1>
            <p>{post.description}</p>
            <div className="byline">Team Arora <span aria-hidden="true">·</span> <time dateTime={project.published}>December 1, 2026</time></div>
          </div>
        </header>
        <div className="shell reading-layout">
          <div>
            <figure className={'article-image ' + (post.category === 'Neighbourhood' ? 'post-map' : '')}>
              <Image src={post.image} alt={post.alt} fill sizes="(max-width: 800px) 100vw, 760px" loading="eager" fetchPriority="high" />
            </figure>
            <p className="caption">Royal Pine Homes · {post.category === 'Neighbourhood' ? 'Builder key map' : 'Artist’s concept'}</p>
            <div className="prose">
              {post.sections.map(([heading, copy]) => <section key={heading}><h2>{heading}</h2><p>{copy}</p></section>)}
              <h2>Sources</h2>
              <ul>{post.references.map(([name, url]) => <li key={url}><a href={url}>{name}</a></li>)}</ul>
            </div>
          </div>
          <aside className="article-aside">
            <p className="eyebrow">Arbor Grove, Brampton</p>
            <h2>Get plans & pricing.</h2>
            <p>Ask Team Arora about current pricing, deposits and available homes.</p>
            <a className="button button-green" href="/#buyer-resources">Request buyer information <Arrow /></a>
            <h3>Read next</h3>
            {posts.filter(item => item.slug !== post.slug).map(item => <a key={item.slug} className="text-link" href={'/blog/' + item.slug}>{item.title} <Arrow diagonal={false} /></a>)}
          </aside>
        </div>
      </article>
    </>
  );
}
