import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exportPKCS8, generateKeyPair } from 'jose';
import { captureAttribution, classifyTouch } from '../lib/attribution.js';
import { register } from '../lib/register.js';
import { LEAD_HEADERS } from '../lib/google-sheets.js';

const site = 'https://arbor.example';
const landing = site + '/?utm_source=google&utm_medium=paid_search&utm_campaign=arbor-grove&gclid=private-test-id';
const { privateKey } = await generateKeyPair('RS256', { extractable: true });
const env = {
  SITE_URL: site,
  GOOGLE_SHEETS_ID: 'test-sheet',
  GOOGLE_SHEETS_TAB: 'Sheet1',
  GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({
    type: 'service_account',
    client_email: 'fixture@example.test',
    private_key: await exportPKCS8(privateKey),
  }),
  LEAD_IP_SALT: 'test-salt',
};
const valid = {
  firstName: 'TEST', lastName: 'Fixture', email: 'lead@example.test', phone: '+1 416 555 0100',
  isRealtor: 'no', workingWithRealtor: 'yes', interest: 'both', heardAbout: 'google',
  consent: 'yes', pageUrl: landing, submissionId: 'c5e0e651-be71-4b34-9cbc-050c74a45abc',
};

function request(data, origin = site, native = false) {
  return new Request(site + '/api/register', {
    method: 'POST',
    headers: {
      origin,
      'Content-Type': native ? 'application/x-www-form-urlencoded' : 'application/json',
      'x-forwarded-for': '192.0.2.4',
    },
    body: native ? new URLSearchParams(data) : JSON.stringify(data),
  });
}

function googleStub({ confirmed = true, capture } = {}) {
  return async (url, options) => {
    if (url === 'https://oauth2.googleapis.com/token') {
      assert.equal(options.method, 'POST');
      assert.ok(options.body.get('assertion'));
      return Response.json({ access_token: 'test-token', expires_in: 3600 });
    }
    assert.match(decodeURIComponent(url), /sheets\.googleapis\.com.*'Sheet1'!A:AN:append\?valueInputOption=RAW/);
    const [values] = JSON.parse(options.body).values;
    assert.equal(values.length, LEAD_HEADERS.length);
    capture?.(Object.fromEntries(LEAD_HEADERS.map((name, index) => [name, values[index]])));
    return Response.json({ updates: confirmed ? {updatedRows: 1, updatedRange: 'Sheet1!A2:AN2'} : {updatedRows: 0} });
  };
}

test('acceptance preserves the Navera row schema with Arbor Grove and real campaign attribution', async () => {
  const outcome = await register(request(valid), env, googleStub({
    capture(row) {
      assert.equal(row.Project, 'arbor-grove');
      assert.equal(row.Domain, 'arbor.example');
      assert.equal(row.Status, 'Test');
      assert.equal(row['Lead ID'], valid.submissionId);
      assert.equal(row['Campaign Source'], 'google');
      assert.equal(row['Campaign Name'], 'arbor-grove');
      assert.equal(row['Lead Source'], 'Google Search Ads');
      assert.equal(row['Email Consent'], true);
      assert.equal(row['SMS Consent'], false);
      assert.equal(row['Page URL'], site + '/');
      assert.equal(row.Phone, valid.phone);
      assert.equal(row['Home Interest'], 'Both collections');
      assert.equal(row['Additional Answers'], '');
      assert.ok(row['IP Hash'] && !JSON.stringify(row).includes('192.0.2.4'));
      assert.ok(!JSON.stringify(row).includes('private-test-id'));
    },
  }));
  assert.deepEqual(outcome, {status: 200, leadAccepted: true, isTest: true, leadId: valid.submissionId});
});

test('no acknowledgement, invalid consent and another origin cannot return acceptance', async () => {
  const rejected = await register(request(valid), env, googleStub({ confirmed: false }));
  assert.equal(rejected.status, 503);
  assert.equal(rejected.leadAccepted, undefined);
  const disallowedFetch = () => assert.fail('Invalid leads must never reach Google');
  assert.equal((await register(request({...valid, consent: false}), env, disallowedFetch)).status, 400);
  assert.equal((await register(request({...valid, website: 'bot'}), env, disallowedFetch)).status, 400);
  assert.equal((await register(request({...valid, requestedResource: 'unknown'}, site), env, disallowedFetch)).status, 400);
  assert.equal((await register(request(valid, 'https://another.example'), env, disallowedFetch)).status, 403);
});

test('native form submission sends the selected resource and keeps SMS consent independent', async () => {
  const response = await register(request({...valid, smsConsent: 'yes', requestedResource: 'site-plan'}, site, true), env, googleStub({
    capture(row) {
      assert.equal(row['Email Consent'], true);
      assert.equal(row['SMS Consent'], true);
      assert.equal(row.Notes, '');
      assert.deepEqual(JSON.parse(row['Additional Answers']), {
        requestedResource: 'site-plan', requestedResourceTitle: 'Site Plan',
      });
    },
  }));
  assert.equal(response.leadAccepted, true);
});

test('buyer resource submissions use the server-defined title', async () => {
  const response = await register(request({
    ...valid, requestedResource: 'price-list', requestedResourceTitle: 'Ignored client title',
  }), env, googleStub({
    capture(row) {
      assert.deepEqual(JSON.parse(row['Additional Answers']), {
        requestedResource: 'price-list', requestedResourceTitle: 'Price List & Availability',
      });
    },
  }));
  assert.equal(response.leadAccepted, true);
});

test('attribution retains the first known source and survives navigation to the registration', () => {
  const data = new Map();
  const storage = {getItem: key => data.get(key), setItem: (key, value) => data.set(key, value)};
  const first = captureAttribution({pageUrl: landing, storage});
  const latest = captureAttribution({pageUrl: site + '/blog?utm_source=instagram&utm_medium=paid_social', storage});
  const registration = captureAttribution({pageUrl: site + '/#register', referrer: site + '/blog', storage});
  assert.equal(registration.firstTouch.utm_source, first.firstTouch.utm_source);
  assert.deepEqual(registration.lastTouch, latest.lastTouch);
  assert.equal(classifyTouch(registration.lastTouch).source, 'Instagram Ads');
});
