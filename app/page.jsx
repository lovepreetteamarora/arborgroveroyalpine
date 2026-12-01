import Image from 'next/image';
import { BuyerResources } from '../components/buyer-resources';
import { LeadForm } from '../components/lead-form';
import { Arrow, JsonLd } from '../components/site';
import { PostCards } from '../components/post-cards';
import { pageMetadata, organization } from '../lib/metadata';
import { collections, faqs, project, siteUrl, sources } from '../lib/project';
import { posts } from '../lib/posts';

const title = 'Arbor Grove Brampton | Freehold Townhomes by Royal Pine Homes';
const description = 'Compare nine Arbor Grove floor plans by Royal Pine Homes in Castlemore, Brampton. Request the current price list, Phase 1 site plan and deposit schedule.';
export const metadata = pageMetadata({ title, description, path: '/' });

function Collection({ collection }) {
  return (
    <article className="collection-card">
      <div className="collection-image">
        <Image src={collection.image} alt={collection.alt} fill sizes="(max-width: 760px) 100vw, 570px" />
      </div>
      <div className="collection-copy">
        <p className="eyebrow">{collection.label}</p>
        <h3>{collection.name}</h3>
        <p className="collection-size">{collection.size}</p>
        <p>{collection.description}</p>
        <ul className="model-list" aria-label={collection.name + ' floor plans'}>
          {collection.models.map(([name, code, area, page]) => (
            <li key={code}>
              <a href={collection.pdf + '#page=' + page} target="_blank" rel="noopener" aria-label={'Open ' + name + ' builder floor plan PDF in a new tab'}>
                <span>{name}<small>{code}</small></span><span>{area} sq. ft. <Arrow /></span>
              </a>
            </li>
          ))}
        </ul>
        <a className="text-link" href={collection.pdf} target="_blank" rel="noopener">Full collection PDF <Arrow /></a>
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <>
      {siteUrl && <JsonLd value={{ '@context': 'https://schema.org', '@graph': [
        organization(),
        { '@type': 'WebSite', '@id': siteUrl + '/#website', url: siteUrl + '/', name: 'Arbor Grove Brampton', inLanguage: 'en-CA', publisher: { '@id': siteUrl + '/#team-arora' } },
        { '@type': 'WebPage', '@id': siteUrl + '/#page', url: siteUrl + '/', name: title, description, isPartOf: { '@id': siteUrl + '/#website' }, about: { '@type': 'Place', name: project.name, address: { '@type': 'PostalAddress', addressLocality: 'Brampton', addressRegion: 'ON', addressCountry: 'CA' } }, primaryImageOfPage: { '@type': 'ImageObject', url: siteUrl + '/images/arbor-grove-social.jpg' } },
      ] }} />}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-visual">
          <Image className="hero-image" src="/images/hero.webp"
            alt="Artist’s rendering of three-storey Arbor Grove townhomes with landscaped front gardens"
            fill sizes="100vw" quality={82} loading="eager" fetchPriority="high" />
          <p className="hero-credit">Royal Pine Homes · Artist’s concept</p>
        </div>
        <div className="shell hero-inner">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> Castlemore, Brampton</p>
            <h1 id="hero-title">Arbor Grove</h1>
            <p className="hero-subtitle">Freehold towns<br />by the West Humber River.</p>
            <p className="hero-description">Explore nine three-storey designs in Royal Pine Homes’ new northeast Brampton community.</p>
            <div className="hero-actions">
              <a className="button button-light" href="#floor-plans">Explore floor plans <Arrow diagonal={false} /></a>
              <a className="hero-register" href="#register">Request pricing <Arrow /></a>
            </div>
          </div>
          <div id="register" className="hero-form"><LeadForm /></div>
        </div>
      </section>

      <section className="facts" aria-label="Arbor Grove at a glance">
        <dl className="shell facts-grid">
          <div><dt>Builder</dt><dd>Royal Pine Homes</dd></div>
          <div><dt>Home type</dt><dd>Freehold townhomes</dd></div>
          <div><dt>Published floor area</dt><dd>1,600–2,150 sq. ft.</dd></div>
          <div><dt>Floor plans</dt><dd>Nine designs</dd></div>
        </dl>
      </section>

      <section className="section shell overview" id="overview">
        <div className="section-heading">
          <p className="eyebrow"><span className="eyebrow-line" /> The community</p>
          <h2>Freehold townhomes<br className="wide-break" /> in northeast Brampton.</h2>
        </div>
        <div className="overview-copy">
          <p>Arbor Grove is a Royal Pine Homes community in Castlemore, near The Gore Road and Castlemore Road. The Phase 1 plan shows homes along Bendella Road and Bogart Place, close to the West Humber River corridor.</p>
          <p>Compare a 21-foot back-to-back plan with an 18- or 24-foot dual-front design to see which layout suits the way you live.</p>
          <a href={sources.builder} className="text-link">Royal Pine’s project page <Arrow /></a>
        </div>
      </section>

      <BuyerResources />

      <section id="floor-plans" className="section collection-section">
        <div className="shell">
          <div className="section-heading section-heading-wide">
            <div><p className="eyebrow"><span className="eyebrow-line" /> Floor plans</p><h2>Two collections.<br />Nine ways to come home.</h2></div>
            <p>Compare the published floor areas and open Royal Pine’s original drawings for dimensions and room layouts.</p>
          </div>
          <div className="collection-grid">{collections.map(collection => <Collection key={collection.id} collection={collection} />)}</div>
          <p className="caption">Renderings are artist’s concepts. Floor areas are approximate. Royal Pine’s dual-front plan sheets include open area in the listed square footage.</p>
        </div>
      </section>

      <section id="pricing" className="section pricing-section">
        <div className="shell pricing-grid">
          <div className="section-heading">
            <p className="eyebrow"><span className="eyebrow-line" /> Pricing & availability</p>
            <h2>Get the details<br />for your lot.</h2>
            <p>Ask Team Arora which homes are available and request the current price list, deposit schedule and written terms for the model and elevation you’re considering.</p>
            <a className="button button-light" href="#register">Request current pricing <Arrow /></a>
          </div>
          <div className="price-panel">
            <p className="eyebrow">Published November 24, 2026</p>
            <p className="price"><small>From</small> $779,900</p>
            <p>Published entry price for 21-foot back-to-back towns. Lot premiums, terms and availability may vary. Confirm the current builder quote for your selected lot.</p>
            <a className="text-link" href={sources.priceReference}>See dated pricing reference <Arrow /></a>
          </div>
        </div>
      </section>

      <section id="location" className="section shell location-grid">
        <div className="map-frame">
          <Image src="/images/area-map.webp" width={594} height={701} alt="Builder’s key map showing Arbor Grove between McVean Drive and The Gore Road, north of Castlemore Road" />
          <p className="caption">Location illustration by Royal Pine Homes.</p>
        </div>
        <div className="section-heading location-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> Castlemore, Brampton</p>
          <h2>Get to know<br />the neighbourhood.</h2>
          <p>Gore Meadows Community Centre and Library is at 10150 The Gore Road. Its indoor facilities include a library branch, pools, a gymnasium and a walking and running track.</p>
          <div className="location-links">
            <a href={sources.sitePlan} className="text-link" target="_blank" rel="noopener">View the Phase 1 site plan (PDF) <Arrow /></a>
            <a href={sources.map} className="text-link">Open the area in Google Maps <Arrow /></a>
            <a href={sources.communityCentre} className="text-link">Explore Gore Meadows <Arrow /></a>
          </div>
        </div>
      </section>

      <section className="section collection-section" aria-labelledby="guides-title">
        <div className="shell">
          <div className="section-heading section-heading-wide">
            <div><p className="eyebrow"><span className="eyebrow-line" /> Blog</p><h2 id="guides-title">Arbor Grove buyer guides.</h2></div>
            <a className="button button-outline" href="/blog">View all guides <Arrow diagonal={false} /></a>
          </div>
          <PostCards posts={posts} />
        </div>
      </section>

      <section id="faq" className="section shell faq-grid">
        <div className="section-heading"><p className="eyebrow"><span className="eyebrow-line" /> Common questions</p><h2>Arbor Grove FAQ.</h2></div>
        <div>{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="register-strip">
        <div className="shell">
          <div><h2>Interested in Arbor Grove?</h2><p>Get the current pricing and lot information from Team Arora.</p></div>
          <a href="#register" className="button button-light">Get plans & pricing <Arrow /></a>
        </div>
      </section>
    </>
  );
}
