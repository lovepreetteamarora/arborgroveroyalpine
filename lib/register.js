import { createHmac, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolveAttribution } from './attribution.js';
import { buyerResources } from './buyer-resources.js';
import { formOptions } from './form-options.js';
import { saveLeadToSheet } from './google-sheets.js';
import { project } from './project.js';

const clean = (value, length) => typeof value === 'string' ? value.trim().slice(0, length) : '';
const consentVersion = 'arbor-grove-2026-12-01';
const requests = new Map();
const storageError = 'We couldn’t save your request. Please try again or call ' + project.phone + '.';

function allowedOrigins(env) {
  const origins = new Set();
  const vercelOrigins = [env.VERCEL_URL, env.VERCEL_PROJECT_PRODUCTION_URL]
    .filter(host => /^[a-z0-9.-]+\.vercel\.app$/i.test(host || ''))
    .map(host => 'https://' + host);
  for (const candidate of [env.SITE_URL, ...vercelOrigins, env.LOCAL_ORIGIN]) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) {
        origins.add(url.origin);
      }
    } catch {
      // Ignore malformed deployment settings.
    }
  }
  if (env.NODE_ENV !== 'production') {
    const port = env.PORT || '3000';
    origins.add('http://localhost:' + port);
    origins.add('http://127.0.0.1:' + port);
  }
  return origins;
}

async function readSubmission(request) {
  const type = request.headers.get('content-type') || '';
  const json = type.startsWith('application/json');
  if (!json && !type.startsWith('application/x-www-form-urlencoded')) return { error: 415 };
  const reader = request.body?.getReader();
  if (!reader) return { error: 400 };
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 12000) {
      await reader.cancel();
      return { error: 413 };
    }
    chunks.push(Buffer.from(value));
  }
  const body = Buffer.concat(chunks).toString('utf8');
  try {
    const input = json ? JSON.parse(body) : Object.fromEntries(new URLSearchParams(body));
    return input && typeof input === 'object' && !Array.isArray(input) ? { input } : { error: 400 };
  } catch {
    return { error: 400 };
  }
}

export async function register(request, env, fetchGoogle = fetch) {
  const origins = allowedOrigins(env);
  const origin = request.headers.get('origin');
  if (!origins.has(origin)) return { status: 403, error: 'Please submit the form from the Arbor Grove website.' };

  const { input, error } = await readSubmission(request);
  if (error) return { status: error, error: 'Please check your details and try again.' };
  if (clean(input.website, 200)) return { status: 400, error: 'Please refresh and try again.' };

  const firstName = clean(input.firstName, 80);
  const lastName = clean(input.lastName, 80);
  const email = clean(input.email, 254).toLowerCase();
  const phone = clean(input.phone, 40);
  const digits = phone.replace(/\D/g, '');
  const emailConsent = input.consent === true || input.consent === 'yes';
  const answers = Object.fromEntries(Object.entries(formOptions).map(([key, options]) => {
    const answer = options.find(([value]) => value === input[key]);
    return [key, key === 'isRealtor' || key === 'workingWithRealtor' ? answer?.[0] : answer?.[1]];
  }));
  if (!firstName || !lastName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      digits.length < 10 || digits.length > 15 || Object.values(answers).some(answer => !answer) || !emailConsent) {
    return { status: 400, error: 'Complete the required fields, check your phone number and confirm email follow-up.' };
  }

  const resource = buyerResources.find(({ id }) => id === input.requestedResource);
  if (input.requestedResource != null && input.requestedResource !== '' && !resource) {
    return { status: 400, error: 'Please select an available buyer information topic and try again.' };
  }

  if (!env.GOOGLE_SHEETS_ID || !env.GOOGLE_SHEETS_TAB || !env.LEAD_IP_SALT ||
      !(env.GOOGLE_SERVICE_ACCOUNT_JSON || env.GOOGLE_APPLICATION_CREDENTIALS)) {
    return { status: 503, error: storageError };
  }

  const ip = (request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-forwarded-for') || '')
    .split(',')[0].trim();
  const ipHash = ip ? createHmac('sha256', env.LEAD_IP_SALT).update(ip).digest('hex').slice(0, 32) : '';
  const now = Date.now();
  for (const [key, entry] of requests) {
    if (entry.expires < now) requests.delete(key);
  }
  if (ipHash) {
    const limit = requests.get(ipHash) || { count: 0, expires: now + 600_000 };
    if (limit.count >= 5) return { status: 429, error: 'Too many requests. Please try again in a few minutes.' };
    limit.count += 1;
    requests.set(ipHash, limit);
  }

  const submittedUrl = clean(input.pageUrl, 2000) || origin + '/';
  const attribution = resolveAttribution(input.attribution, submittedUrl, clean(input.referrer, 1000), origins);
  let page = new URL('/', origin);
  try {
    const candidate = new URL(submittedUrl);
    if (candidate.origin === origin) page = candidate;
  } catch {
    // Retain the approved origin if the submitted URL is invalid.
  }
  const id = clean(input.submissionId, 36);
  const leadId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id) ? id : randomUUID();
  const lastTouch = attribution?.lastTouch;
  const row = {
    project: project.slug,
    domain: new URL(env.SITE_URL && origins.has(env.SITE_URL.replace(/\/$/, '')) ? env.SITE_URL : origin).hostname,
    email,
    phone,
    leadId,
    details: {
      firstName, lastName, ...answers, consent: emailConsent,
      smsConsent: input.smsConsent === true || input.smsConsent === 'yes',
      consentVersion, attribution,
    },
    additionalAnswers: resource && { requestedResource: resource.id, requestedResourceTitle: resource.title },
    utm_source: lastTouch?.utm_source,
    utm_medium: lastTouch?.utm_medium,
    utm_campaign: lastTouch?.utm_campaign,
    referer: page.origin + page.pathname,
    user_agent: clean(request.headers.get('user-agent'), 500),
    ip_hash: ipHash,
  };

  try {
    const credentials = env.GOOGLE_SERVICE_ACCOUNT_JSON ||
      await readFile(env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8');
    await saveLeadToSheet(row, { ...env, GOOGLE_SERVICE_ACCOUNT_JSON: credentials }, fetchGoogle);
  } catch {
    console.error('Arbor Grove lead storage was not acknowledged.', { leadId });
    return { status: 503, error: storageError };
  }
  return { status: 200, leadAccepted: true, leadId, isTest: firstName === 'TEST' };
}
