import { JsonLd } from '../../components/site';
import { PostCards } from '../../components/post-cards';
import { breadcrumbs, pageMetadata } from '../../lib/metadata';
import { posts } from '../../lib/posts';
import { siteUrl } from '../../lib/project';

const title = 'Arbor Grove Blog | Brampton Townhome Buyer Guides';
const description = 'Arbor Grove buyer guides from Team Arora. Compare Royal Pine townhome plans, prepare your pricing and deposit questions, and explore Castlemore.';
export const metadata = pageMetadata({ title, description, path: '/blog' });

export default function Blog() {
  return (
    <>
      {siteUrl && <JsonLd value={{ '@context': 'https://schema.org', ...breadcrumbs(['Buyer guides', '/blog']) }} />}
      <section className="inner-banner">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb"><a href="/">Arbor Grove</a><span aria-hidden="true">/</span><span>Buyer guides</span></nav>
          <h1>Arbor Grove buyer guides.</h1>
          <p>Explore the floor plans, prepare for a pricing conversation and get to know Castlemore before you visit.</p>
        </div>
      </section>
      <section className="section shell" aria-label="Articles"><PostCards posts={posts} heading="h2" /></section>
    </>
  );
}
