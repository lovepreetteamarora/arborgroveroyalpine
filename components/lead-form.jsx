'use client';

import { useId, useRef, useState } from 'react';
import { captureAttribution } from '../lib/attribution';
import { buyerResources } from '../lib/buyer-resources';
import { formOptions } from '../lib/form-options';
import { recordLead } from './measurement';

function TextField({ id, name, label, autoComplete, type = 'text', maxLength, autoFocus }) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}*</span>
      <input id={id} name={name} type={type} autoComplete={autoComplete}
        maxLength={maxLength} autoFocus={autoFocus} required />
    </label>
  );
}

function SelectField({ id, name, label }) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}*</span>
      <select id={id} name={name} required defaultValue="">
        <option value="" disabled>Select</option>
        {formOptions[name].map(([value, text]) => <option value={value} key={value}>{text}</option>)}
      </select>
    </label>
  );
}

export function LeadForm({ headingId, requestedResource }) {
  const id = useId();
  const titleId = headingId ?? id + '-heading';
  const Heading = requestedResource ? 'h1' : 'h2';
  const submissionId = useRef(null);
  const inFlight = useRef(false);
  const [state, setState] = useState({ status: 'idle' });

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current || state.status === 'success') return;
    inFlight.current = true;
    setState({ status: 'pending' });
    try {
      submissionId.current ??= crypto.randomUUID();
      const pageUrl = window.location.href;
      let storage;
      try { storage = window.localStorage; } catch {}
      const attribution = captureAttribution({ pageUrl, referrer: document.referrer, storage });
      const payload = {
        ...Object.fromEntries(new FormData(event.currentTarget)),
        pageUrl,
        referrer: document.referrer,
        attribution,
        submissionId: submissionId.current,
      };
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || result.leadAccepted !== true) {
        setState({ status: 'error', message: result.error || 'Please try again.' });
        return;
      }
      setState({ status: 'success' });
      try { recordLead(result); } catch {
        // Measurement failure cannot change a confirmed registration.
      }
    } catch {
      setState({ status: 'error', message: 'We couldn’t confirm your request. Please try again or call Team Arora.' });
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <div className="lead-card">
      <p className="eyebrow form-eyebrow">Arbor Grove registration</p>
      <Heading id={titleId}>{requestedResource ? 'Request ' + requestedResource.title : 'Get plans & pricing'}</Heading>
      <p className="form-intro">{requestedResource
        ? 'Share your contact details and Team Arora will follow up with the available information.'
        : 'Ask Team Arora for the latest price list and available lots.'}</p>
      <div aria-live="polite" aria-atomic="true">
        {state.status === 'success' && <div className="form-success">
          <strong>Your request was received.</strong>
          <p>Team Arora will follow up using the details you provided.</p>
          <a href="/#floor-plans">Explore the floor plans <span aria-hidden="true">→</span></a>
        </div>}
      </div>
      {state.status !== 'success' && (
        <form action="/api/register" method="post" onSubmit={submit} aria-labelledby={titleId} aria-busy={state.status === 'pending'}>
          <div className="field-grid">
            <TextField id={id + '-first'} name="firstName" label="First name" autoComplete="given-name" maxLength={80} autoFocus={Boolean(requestedResource)} />
            <TextField id={id + '-last'} name="lastName" label="Last name" autoComplete="family-name" maxLength={80} />
            <TextField id={id + '-email'} name="email" label="Email" type="email" autoComplete="email" maxLength={254} />
            <TextField id={id + '-phone'} name="phone" label="Phone" type="tel" autoComplete="tel" maxLength={40} />
            <SelectField id={id + '-interest'} name="interest" label="Home preference" />
            <SelectField id={id + '-heard'} name="heardAbout" label="How did you hear?" />
            <SelectField id={id + '-realtor'} name="isRealtor" label="Are you a realtor?" />
            <SelectField id={id + '-working'} name="workingWithRealtor" label="Working with a realtor?" />
          </div>
          {requestedResource
            ? <input name="requestedResource" type="hidden" value={requestedResource.id} />
            : <noscript>
                <label className="field form-resource" htmlFor={id + '-resource'}>
                  <span>Buyer information</span>
                  <select id={id + '-resource'} name="requestedResource" defaultValue="">
                    <option value="">General enquiry</option>
                    {buyerResources.map(resource => <option key={resource.id} value={resource.id}>{resource.title}</option>)}
                  </select>
                </label>
              </noscript>}
          <div hidden aria-hidden="true">
            <label htmlFor={id + '-website'}>Website</label>
            <input id={id + '-website'} name="website" type="text" autoComplete="off" tabIndex={-1} />
          </div>
          <div className="form-consents">
            <label><input type="checkbox" name="consent" value="yes" required /> <span>I agree to email follow-up from Team Arora about Arbor Grove.*</span></label>
            <label><input type="checkbox" name="smsConsent" value="yes" /> <span>I also agree to receive text messages about my enquiry.</span></label>
          </div>
          <p className="form-error" role="alert">{state.status === 'error' ? state.message : ''}</p>
          <button className="button button-green form-submit" type="submit" disabled={state.status === 'pending'}>
            {state.status === 'pending' ? 'Sending your request…' : requestedResource ? 'Send my request' : 'Request plans & pricing'} <span aria-hidden="true">↗</span>
          </button>
          <p className="form-privacy">Withdraw consent anytime. <a href="/privacy">Privacy policy</a></p>
        </form>
      )}
    </div>
  );
}
