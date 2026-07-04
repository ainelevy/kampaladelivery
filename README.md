# kampaladelivery.com — SEO lead-gen site

Zero-dependency static site generator. One JSON file drives every page.

## Build

```bash
node build.js        # outputs the full site to dist/
```

Currently generates **34 pages**: homepage, 3 service hubs (gas, water, pharmacy), 30 service × neighbourhood landing pages, plus `sitemap.xml` and `robots.txt`.

## Before launch (do these, in order)

1. **Set your WhatsApp number** — `data/site.json` → `site.whatsapp` (international format, no `+`, e.g. `256772123456`). Rebuild. Use a dedicated WhatsApp Business number, not your personal one.
2. **Deploy to Cloudflare Pages** (free): create a GitHub repo, push this folder, then in Cloudflare Pages set build command `node build.js` and output directory `dist`. Point kampaladelivery.com's nameservers at Cloudflare.
3. **Google Search Console**: verify the domain, submit `https://kampaladelivery.com/sitemap.xml`, then request indexing on the homepage and the 3 hub pages manually.
4. **Google Business Profile**: create one for "Kampala Delivery" (service-area business, no address shown). It captures map-pack searches the site can't.

## Growing the site

- **Add a neighbourhood**: one entry in `locations` (slug, name, 3 nearby slugs) → rebuild → 3 new pages. Next batch: Kyanja, Kisaasi, Namugongo, Munyonyo, Lubowa, Entebbe Road.
- **Add a service**: one entry in `services` with FAQs and order examples → rebuild → 11 new pages. Candidates once the first three earn: charcoal, groceries, stationery/printing, alcohol delivery.
- **Differentiate the copy over time.** The generator interpolates the neighbourhood name, which is fine to launch, but pages rank better once they diverge. Each week, hand-edit 2–3 pages worth of unique local detail into the FAQs (landmarks, typical delivery times from real orders, real prices you've quoted).

## Operating notes

- Every lead comes to **your** WhatsApp first. Forward to providers manually (see `outreach/provider-outreach-templates.md`). Log everything — the log *is* your sales pitch later.
- Pharmacy pages: only route to licensed pharmacies, and never fulfil prescription items without the pharmacy seeing a valid prescription. The page copy already sets this expectation.
- When a provider pays for exclusivity, nothing on the site changes — you just forward that zone's leads only to them.

## Porting later

If this outgrows a build script (per-provider dashboards, lead tracking), the JSON data model drops straight into Astro content collections or a Next.js `generateStaticParams` setup with minimal changes. Don't do this before revenue.
