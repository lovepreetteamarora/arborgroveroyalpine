import Image from 'next/image';
import { CookieSettings } from './measurement';
import { HomeSectionLink } from './home-section-link';
import { SiteNavigation } from './site-navigation';
import { project, sources } from '../lib/project';

const links = [
  ['Overview', '/#overview'],
  ['Floor plans', '/#floor-plans'],
  ['Buyer info', '/#buyer-resources'],
  ['Location', '/#location'],
  ['Buyer guides', '/blog'],
];

export function Brand({ inHeader = false }) {
  return <a className="brand" href="/" aria-label="Arbor Grove home">
    <Image className="brand-logo" src="/images/arbor-grove-logo.jpg" alt="Arbor Grove Townhomes in Brampton"
      width={1908} height={1118} sizes={inHeader ? '(max-width: 960px) 78px, 96px' : '116px'}
      loading={inHeader ? 'eager' : 'lazy'} />
  </a>;
}

export function Header() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand inHeader />
        <SiteNavigation links={links} />
        <HomeSectionLink href="/#register" className="button button-green header-cta">
          <span className="header-label-wide">Get plans & pricing</span>
          <span className="header-label-narrow">Get pricing</span>
          <Arrow />
        </HomeSectionLink>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div><Brand /><p>Freehold townhomes by Royal Pine Homes<br />in Castlemore, Brampton.</p></div>
          <div><h2>Explore</h2>{links.map(([label, url]) => <a key={url} href={url}>{label}</a>)}</div>
          <div><h2>Contact Team Arora</h2><a href={project.phoneHref}>{project.phone}</a><a href={sources.team}>Team Arora website <Arrow /></a><a href="/privacy">Privacy policy</a><CookieSettings /></div>
        </div>
        <div className="footer-bottom">
          <p>Independent project information and registration by Team Arora, {project.brokerage} Royal Pine Homes is the builder. Renderings are artist’s concepts. Prices, specifications and availability may change.</p>
          <small>© 2026 Team Arora</small>
        </div>
      </div>
    </footer>
  );
}

export function Arrow({ diagonal = true }) {
  return <span aria-hidden="true">{diagonal ? '↗' : '→'}</span>;
}

export function JsonLd({ value }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replace(/</g, '\\u003c') }} />;
}
