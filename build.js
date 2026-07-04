#!/usr/bin/env node
/**
 * kampaladelivery.com — static site generator
 * Zero dependencies. Reads data/site.json, writes the full site to dist/.
 *
 *   node build.js
 */

const fs = require("fs");
const path = require("path");

const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, "data/site.json"), "utf8"));
const DIST = path.join(__dirname, "dist");
const { site, locations, services, howItWorks } = DATA;

const locBySlug = Object.fromEntries(locations.map((l) => [l.slug, l]));
const today = new Date().toISOString().slice(0, 10);

/* ---------- inline SVG icons (stroke inherits currentColor) ---------- */

const ICONS = {
  "gas-delivery": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1.5 3-2.5 4.5-2.5 8a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-4.5 0 1.5-1 2.5-2 2.5.5-2-.5-4.5-2.5-6Z"/><path d="M7 21h10"/></svg>`,
  "water-delivery": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/><path d="M9.5 14.5a3 3 0 0 0 2 2.5"/></svg>`,
  "pharmacy-delivery": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8.5v7M8.5 12h7"/></svg>`,
};

/* ---------- helpers ---------- */

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const fill = (s, locName) => s.replaceAll("{location}", locName);

const waLink = (message) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

function write(rel, html) {
  const out = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log("  wrote", rel);
}

/* ---------- shared layout ---------- */

function page({ title, description, canonicalPath, jsonld, hero, body, waMessage }) {
  const canonical = site.domain + canonicalPath;
  const wa = waLink(waMessage);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta name="theme-color" content="#16140d">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,400..900&family=IBM+Plex+Sans:wght@400;600&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
${jsonld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
</head>
<body>
<header class="bar">
  <a class="logo" href="/">KAMPALA<span>▸</span>DELIVERY</a>
  <nav>${services.map((s) => `<a href="/${s.slug}/">${esc(s.short)}</a>`).join("")}</nav>
</header>
${hero}
<div class="stripe" role="presentation"></div>
<main>
${body}
</main>
<div class="stripe" role="presentation"></div>
<footer>
  <p class="logo small">KAMPALA<span>▸</span>DELIVERY</p>
  <p class="tag">${esc(site.tagline)} Open ${esc(site.hours)}.</p>
  <nav class="footnav">
    ${services
      .map(
        (s) =>
          `<div><strong>${esc(s.name)}</strong>${locations
            .map((l) => `<a href="/${s.slug}/${l.slug}/">${esc(l.name)}</a>`)
            .join("")}</div>`
      )
      .join("")}
  </nav>
  <p class="fine">© ${new Date().getFullYear()} KAMPALADELIVERY.COM · KAMPALA, UGANDA</p>
</footer>
<a class="wa-sticky" href="${wa}" aria-label="Order on WhatsApp">${WA_GLYPH} Order on WhatsApp</a>
</body>
</html>`;
}

const WA_GLYPH = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm5.2 13.9c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1a13 13 0 0 1-1.5-.5c-2.6-1.1-4.3-3.7-4.4-3.9-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.8 2c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l1.8.8c.3.1.5.2.5.3.1.1.1.6-.1 1.5Z"/></svg>`;

function heroBand({ chip, headline, sub, waMessage }) {
  return `<section class="hero">
  <div class="hero-inner">
    <span class="stamp">${esc(chip)}</span>
    <h1>${headline}</h1>
    <p class="sub">${esc(sub)}</p>
    <a class="wa-btn" href="${waLink(waMessage)}">${WA_GLYPH} Order on WhatsApp</a>
    <p class="trust">PRICE CONFIRMED BEFORE DISPATCH · PAY ON DELIVERY · MOMO OR CASH</p>
  </div>
</section>`;
}

function howItWorksSection() {
  return `<section class="steps">
  <h2><span class="kicker">The whole process</span>How it works</h2>
  <ol>
    ${howItWorks
      .map((s) => `<li><strong>${esc(s.title)}</strong><span>${esc(s.text)}</span></li>`)
      .join("\n    ")}
  </ol>
</section>`;
}

function examplesSection(s, heading) {
  return `<section class="examples">
  <h2><span class="kicker">Typical orders</span>${esc(heading)}</h2>
  <ul>${s.orderExamples.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>
  <p class="pricenote">${esc(s.priceNote)}</p>
</section>`;
}

function faqSection(faqs, locName) {
  return `<section class="faq">
  <h2><span class="kicker">Good to know</span>Frequently asked questions</h2>
  <div class="faq-list">
  ${faqs
    .map(
      (f) =>
        `<details><summary>${esc(fill(f.q, locName))}</summary><p>${esc(
          fill(f.a, locName)
        )}</p></details>`
    )
    .join("\n  ")}
  </div>
</section>`;
}

function faqJsonLd(faqs, locName) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: fill(f.q, locName),
      acceptedAnswer: { "@type": "Answer", text: fill(f.a, locName) },
    })),
  };
}

/* ---------- homepage ---------- */

function buildHome() {
  const waMessage = "Hello Kampala Delivery, I would like to place an order.";
  const hero = heroBand({
    chip: "KAMPALA ▸ YOUR DOOR · SAME-DAY",
    headline: `Whatever ran out,<br>we deliver it <em>today</em>.`,
    sub: "Gas refills, drinking water and pharmacy essentials, delivered across Kampala. One WhatsApp message, price confirmed upfront, pay when it arrives.",
    waMessage,
  });

  const body = `
<section class="cards">
  <h2><span class="kicker">What we deliver</span>Three things every home runs out of</h2>
  <div class="card-grid">
  ${services
    .map(
      (s) => `<a class="card" href="/${s.slug}/">
    <span class="icon">${ICONS[s.slug]}</span>
    <h3>${esc(s.name)}</h3>
    <p>${esc(s.heroPromise)}</p>
    <span class="go">Areas & prices →</span>
  </a>`
    )
    .join("\n  ")}
  </div>
</section>
${howItWorksSection()}
<section class="areas">
  <h2><span class="kicker">Coverage</span>Areas we deliver to</h2>
  <ul class="chips">${locations.map((l) => `<li>${esc(l.name)}</li>`).join("")}</ul>
</section>`;

  const jsonld = [
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: site.name,
      url: site.domain,
      areaServed: "Kampala, Uganda",
      description: site.tagline,
    },
  ];

  write(
    "index.html",
    page({
      title: "Kampala Delivery — Same-Day Gas, Water & Pharmacy Delivery in Kampala",
      description:
        "Same-day delivery in Kampala: gas cylinder refills, bottled water and pharmacy essentials. Order on WhatsApp, price confirmed upfront, pay on delivery.",
      canonicalPath: "/",
      jsonld,
      hero,
      body,
      waMessage,
    })
  );
}

/* ---------- service hub pages ---------- */

function buildServiceHub(s) {
  const waMessage = `Hello, I would like to order ${s.short.toLowerCase()} delivery in Kampala.`;
  const hero = heroBand({
    chip: `${s.chip} ▸ KAMPALA · SAME-DAY`,
    headline: `${esc(s.name)}<br>across <em>Kampala</em>`,
    sub: s.description,
    waMessage,
  });

  const body = `
<section class="areas">
  <h2><span class="kicker">Coverage</span>Choose your area</h2>
  <ul class="chips linked">
    ${locations
      .map((l) => `<li><a href="/${s.slug}/${l.slug}/">${esc(l.name)}</a></li>`)
      .join("\n    ")}
  </ul>
</section>
${howItWorksSection()}
${examplesSection(s, "What people order")}
${faqSection(s.faqs, "Kampala")}`;

  write(
    `${s.slug}/index.html`,
    page({
      title: `${s.name} in Kampala | Same-Day, Order on WhatsApp — Kampala Delivery`,
      description: `${s.description} Order on WhatsApp — same-day delivery across Kampala.`,
      canonicalPath: `/${s.slug}/`,
      jsonld: [faqJsonLd(s.faqs, "Kampala")],
      hero,
      body,
      waMessage,
    })
  );
}

/* ---------- service × location pages ---------- */

function buildServiceLocation(s, l) {
  const waMessage = `Hello, I would like ${s.short.toLowerCase()} delivered in ${l.name}.`;
  const nearby = l.nearby.map((slug) => locBySlug[slug]).filter(Boolean);
  const others = services.filter((x) => x.slug !== s.slug);

  const hero = heroBand({
    chip: `${s.chip} ▸ ${l.name.toUpperCase()} · SAME-DAY`,
    headline: `${esc(s.heroVerb)}<br>in <em>${esc(l.name)}</em>?`,
    sub: `${s.heroPromise} Serving all of ${l.name} and the surrounding area, ${site.hours.toLowerCase()}.`,
    waMessage,
  });

  const body = `
${howItWorksSection()}
${examplesSection(s, `What people in ${l.name} order`)}
${faqSection(s.faqs, l.name)}
<section class="related">
  <h2><span class="kicker">Nearby</span>${esc(s.short)} in nearby areas</h2>
  <ul class="chips linked">
    ${nearby.map((n) => `<li><a href="/${s.slug}/${n.slug}/">${esc(n.name)}</a></li>`).join("\n    ")}
  </ul>
  <h2><span class="kicker">More services</span>Also delivered in ${esc(l.name)}</h2>
  <ul class="chips linked">
    ${others.map((o) => `<li><a href="/${o.slug}/${l.slug}/">${esc(o.name)}</a></li>`).join("\n    ")}
  </ul>
</section>`;

  const jsonld = [
    faqJsonLd(s.faqs, l.name),
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: `${s.name} in ${l.name}`,
      serviceType: s.keyword,
      areaServed: { "@type": "Place", name: `${l.name}, Kampala, Uganda` },
      provider: { "@type": "LocalBusiness", name: site.name, url: site.domain },
    },
  ];

  write(
    `${s.slug}/${l.slug}/index.html`,
    page({
      title: `${s.name} in ${l.name} | Same-Day — Kampala Delivery`,
      description: `Same-day ${s.keyword} in ${l.name}, Kampala. ${s.heroPromise} Order on WhatsApp, price confirmed upfront, pay on delivery.`,
      canonicalPath: `/${s.slug}/${l.slug}/`,
      jsonld,
      hero,
      body,
      waMessage,
    })
  );
}

/* ---------- sitemap & robots ---------- */

function buildMeta(urls) {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site.domain}${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>`;
  write("sitemap.xml", sitemap);
  write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n`);
}

/* ---------- run ---------- */

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.copyFileSync(path.join(__dirname, "src/style.css"), path.join(DIST, "style.css"));

const urls = ["/"];
buildHome();
for (const s of services) {
  buildServiceHub(s);
  urls.push(`/${s.slug}/`);
  for (const l of locations) {
    buildServiceLocation(s, l);
    urls.push(`/${s.slug}/${l.slug}/`);
  }
}
buildMeta(urls);

console.log(`\nDone: ${urls.length} pages + sitemap + robots in dist/`);
