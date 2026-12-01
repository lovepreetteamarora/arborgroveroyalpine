# Arbor Grove Brampton

A Next.js landing page and buyer guide blog for Team Arora, using Royal Pine Homes project materials. The overview, guides and article pages render as static HTML. Registration uses the Node.js runtime and the existing Navera Google Sheets intake.

## Local preview

```sh
npm ci
npm run dev
```

Open http://localhost:3000. To run locally with the existing Navera intake environment, use the existing credential file in place:

```sh
node --env-file="../navera--lp/navera-site/.env.local" node_modules/next/dist/bin/next dev
```

This command connects the local form to the real shared Leads sheet. The automated tests use a simulated Google response and make no requests to Sheets.

## Production configuration

- Set `SITE_URL` to the final HTTPS origin before building. The site uses it for canonicals, social cards, JSON-LD, form origin checking and the sitemap. Without it, page metadata asks crawlers not to index the preview.
- Set the existing server-only `GOOGLE_SHEETS_ID`, `GOOGLE_SHEETS_TAB` (`Sheet1`), `GOOGLE_SERVICE_ACCOUNT_JSON` and `LEAD_IP_SALT` in the host’s environment. A mounted service account JSON can instead use `GOOGLE_APPLICATION_CREDENTIALS`. Columns A:AM use the Navera layout, with Project set to `arbor-grove` and the site’s domain set on the server. AN (`Additional Answers`) stores the buyer information request as JSON with `requestedResource` and `requestedResourceTitle` for follow-up.
- Preserve traffic source with `utm_source`, medium with `utm_medium`, and project campaign with `utm_campaign`. For Google Search campaigns, a final URL suffix can use `utm_source=google&utm_medium=paid_search&utm_campaign=arbor-grove&utm_content={creative}&utm_term={keyword}`. Keep Ads auto-tagging enabled when the account supports it. A bare Google click signal is classified as Google Ads with the network unspecified.
- Set `GOOGLE_SITE_VERIFICATION` if you use Search Console’s HTML verification tag. Submit `/sitemap.xml` after the final host is reachable.

## Google measurement

**GTM path.** Set `NEXT_PUBLIC_GTM_ID` to the Arbor Grove container and configure the GA4 Google tag, GA4 event and one Ads conversion action inside it. Trigger the lead event on `generate_lead`, `project` equals `arbor-grove`, and `is_test` equals false. Expected form name is `arbor_grove_hero`. Set the container’s Google tags to respect the measurement consent choice, including the additional consent checks needed for any custom tags. Turn off automatic form-submission conversions for this flow.

**Direct path.** If GTM is empty, set `NEXT_PUBLIC_GA4_ID` and/or `NEXT_PUBLIC_GOOGLE_ADS_ID`. Set `NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL` for a direct Ads conversion. Configure one primary Ads conversion for this registration so counting stays consistent across Ads and GA4 imports.

Scripts load after the visitor allows measurement. A confirmed row save emits a consented lead event. Reserved `TEST` registrations use `generate_lead_test` and Sheet status `Test`; use an approved test contact and verify that the live Zap filters tests before submitting any. The standard event excludes names, email addresses and phone numbers. The form does not auto-retry an ambiguous Sheets write. Its submission ID supports reconciliation, while the direct append does not guarantee deduplication across retries or separate deployments.

The Zapier run and Follow Up Boss contact and activity are separate verification points from the sheet write. Use Tag Assistant, GA4 DebugView and the Ads account diagnostics to verify the assigned container and destinations after deployment.

## Sources and checks

Royal Pine Homes’ Arbor Grove project page, November 2026 Phase 1 site plan, and two collection PDFs support the project and model details. Local WebP photographs are optimized derivatives of the Royal Pine broker portal’s public architectural renderings and key map. The displayed historical price cites the separate November 24 pricing reference and links the reader to request a current lot-specific quote. The blog links its builder and City of Brampton source materials.

The header and footer use [Royal Pine’s original Arbor Grove logo](https://royalpinehomes.com/images/logos/arbor-grove.jpg). The primary green, hover green and pale green come from [the builder’s Arbor Grove registration page](https://royalpinehomes.com/register-arbor-grove.html). The favicon uses the symbol from the supplied Arbor Grove key map.

```sh
npm test
npm run build
```
