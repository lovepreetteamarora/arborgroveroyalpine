import { CookieSettings } from '../../components/measurement';
import { pageMetadata } from '../../lib/metadata';
import { project, sources } from '../../lib/project';

export const metadata = pageMetadata({
  title: 'Privacy Policy | Arbor Grove Brampton',
  description: 'How Team Arora uses information from Arbor Grove enquiries and offers measurement choices.',
  path: '/privacy', noindex: true,
});

export default function Privacy() {
  return (
    <>
      <section className="inner-banner"><div className="shell"><a href="/" className="text-link">← Arbor Grove</a><h1>Privacy policy</h1><p>Updated December 1, 2026</p></div></section>
      <div className="shell section privacy-copy prose">
        <h2>Who operates this website</h2>
        <p>Team Arora, {project.brokerage} operates this independent Arbor Grove project information and registration website. Royal Pine Homes builds the community.</p>
        <h2>Enquiries and follow-up</h2>
        <p>When you register, Team Arora collects your contact details, realtor and home preference answers, any buyer information you request, how you heard about the project and your consent choices. Enquiries enter Team Arora’s restricted Google Sheets lead intake. Connected services such as Zapier and Follow Up Boss may process them for lead management and follow-up. Email and optional SMS preferences are recorded separately.</p>
        <h2>Campaign attribution and website measurement</h2>
        <p>The site can record the referring website, campaign tags, first and latest known source, browser information and a salted network-address hash to understand how visitors found us and limit abuse. It uses local storage to retain attribution for up to 30 days. This storage excludes form answers and raw ad click identifiers.</p>
        <p>If Google measurement is enabled and you allow it, Google Analytics, Google Ads or Google Tag Manager may process visit and successful registration events. Standard measurement events exclude your name, email and phone. You can revisit your measurement choice using Cookie settings.</p>
        <CookieSettings />
        <h2>Contact and consent</h2>
        <p>To withdraw contact consent or ask about your information, call Team Arora at <a href={project.phoneHref}>{project.phone}</a> or visit the <a href={sources.team}>Team Arora website</a>.</p>
      </div>
    </>
  );
}
