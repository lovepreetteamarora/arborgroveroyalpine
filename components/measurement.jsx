'use client';

import { useEffect, useState } from 'react';
import { captureAttribution } from '../lib/attribution';

const consentKey = 'arbor-grove-measurement-v1';
const gtm = /^GTM-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GTM_ID || '') ? process.env.NEXT_PUBLIC_GTM_ID : '';
const ga4 = /^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA4_ID || '') ? process.env.NEXT_PUBLIC_GA4_ID : '';
const ads = /^AW-\d+$/.test(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || '') ? process.env.NEXT_PUBLIC_GOOGLE_ADS_ID : '';
const label = /^[A-Za-z0-9_-]+$/.test(process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || '') ? process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL : '';

let consent;
let defaultsSet = false;
let started = false;
const emitted = new Set();

function tag() {
  window.dataLayer ??= [];
  window.gtag ??= function gtag() { window.dataLayer.push(arguments); };
  return window.gtag;
}

function consentState(value) {
  return {
    analytics_storage: value,
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
  };
}

function updateConsent(choice) {
  consent = choice;
  const gtag = tag();
  if (!defaultsSet) {
    gtag('consent', 'default', consentState('denied'));
    defaultsSet = true;
  }
  if (!started && choice !== 'allow') return;
  gtag('consent', 'update', consentState(choice === 'allow' ? 'granted' : 'denied'));
  if (started) return;
  started = true;

  const script = document.createElement('script');
  script.async = true;
  if (gtm) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + gtm;
  } else {
    gtag('js', new Date());
    if (ga4) gtag('config', ga4);
    if (ads) gtag('config', ads);
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + (ga4 || ads);
  }
  document.head.append(script);
}

export function recordLead(result) {
  if (result?.leadAccepted !== true || !result.leadId || emitted.has(result.leadId)) return;
  emitted.add(result.leadId);
  if (consent !== 'allow' || !started) return;
  const eventName = result.isTest ? 'generate_lead_test' : 'generate_lead';
  const metadata = { project: 'arbor-grove', form_name: 'arbor_grove_hero', is_test: result.isTest === true };
  if (gtm) {
    window.dataLayer.push({ event: eventName, ...metadata });
    return;
  }
  const gtag = tag();
  if (ga4) gtag('event', eventName, { ...metadata, send_to: ga4 });
  if (ads && label && !result.isTest) {
    gtag('event', 'conversion', { send_to: ads + '/' + label, transaction_id: result.leadId });
  }
}

export function Measurement() {
  const [show, setShow] = useState(false);
  const configured = Boolean(gtm || ga4 || ads);

  useEffect(() => {
    let storage;
    try { storage = window.localStorage; } catch {}
    captureAttribution({ pageUrl: window.location.href, referrer: document.referrer, storage });
    if (!configured) return;
    const open = () => setShow(true);
    window.addEventListener('arbor-cookie-settings', open);
    let saved;
    try { saved = storage?.getItem(consentKey); } catch {}
    if (saved === 'allow' || saved === 'decline') updateConsent(saved);
    else setShow(true);
    return () => window.removeEventListener('arbor-cookie-settings', open);
  }, [configured]);

  function save(choice) {
    try { window.localStorage.setItem(consentKey, choice); } catch {}
    updateConsent(choice);
    setShow(false);
  }

  return configured && show ? (
    <section className="cookie-notice" aria-label="Cookie preferences">
      <p><strong>Website measurement</strong> Allow Google analytics and ad measurement cookies? <a href="/privacy">Privacy policy</a></p>
      <div>
        <button type="button" className="button button-outline" onClick={() => save('decline')}>Decline</button>
        <button type="button" className="button button-green" onClick={() => save('allow')}>Allow</button>
      </div>
    </section>
  ) : null;
}

export function CookieSettings() {
  if (!gtm && !ga4 && !ads) return null;
  return <button type="button" className="text-button" onClick={() => window.dispatchEvent(new Event('arbor-cookie-settings'))}>Cookie settings</button>;
}
