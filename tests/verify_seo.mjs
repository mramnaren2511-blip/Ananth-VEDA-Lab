// V.E.D.A. Lab: Automated Technical SEO, Schema.org JSON-LD & Indexing Validator
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BASE_URL = 'https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/';
const BENCH_IDS = [
  'logic-gates', 'bitwise-register', 'resistor-ohm', 'kmap-solver', 'rc-rlc-bode',
  'circuit-network', 'memory-struct', 'beam-bending', 'rocket-aero', 'custom-sandbox'
];

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function extractJsonLd(html, fileLabel) {
  const re = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  const blocks = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    blocks.push(JSON.parse(m[1]));
  }
  assert.ok(blocks.length >= 1, `${fileLabel}: missing JSON-LD block`);
  return blocks;
}

// 1. Validate index.html metadata + JSON-LD entity graph
const indexHtml = read('index.html');
const idxTitle = indexHtml.match(/<title>([^<]+)<\/title>/)?.[1] || '';
const idxDesc = indexHtml.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1] || '';
assert.ok(idxTitle.length > 0 && idxTitle.length <= 60, `index.html title length ${idxTitle.length} > 60`);
assert.ok(idxDesc.length >= 145 && idxDesc.length <= 160, `index.html desc length ${idxDesc.length} not in 145-160`);
assert.ok(indexHtml.includes('name="author" content="Mane Ram Naren, Ananth E Tech"'));
assert.ok(indexHtml.includes(`rel="canonical" href="${BASE_URL}"`));
assert.ok(indexHtml.includes('GOOGLE_SITE_VERIFICATION'));
assert.ok(indexHtml.includes(`property="og:image" content="${BASE_URL}assets/og-preview.png"`));
assert.ok(indexHtml.includes('name="twitter:card" content="summary_large_image"'));

const idxLd = extractJsonLd(indexHtml, 'index.html')[0];
assert.equal(idxLd['@context'], 'https://schema.org');
assert.ok(Array.isArray(idxLd['@graph']));
const byType = (graph, type) => graph.find(n => n['@type'] === type);

const org = byType(idxLd['@graph'], 'Organization');
const person = byType(idxLd['@graph'], 'Person');
const site = byType(idxLd['@graph'], 'WebSite');
const app = byType(idxLd['@graph'], 'WebApplication');
const list = byType(idxLd['@graph'], 'ItemList');

assert.equal(org.name, 'Ananth E Tech');
assert.equal(org.email, 'ananthetech@gmail.com');
assert.equal(person.name, 'Mane Ram Naren');
assert.equal(person.jobTitle, 'Founder');
assert.equal(site.inLanguage, 'en-IN');
assert.equal(app.isAccessibleForFree, true);
assert.equal(app.offers.price, '0');
assert.equal(app.offers.priceCurrency, 'INR');
assert.equal(app.featureList.length, 10);
assert.equal(list.itemListElement.length, 10);
for (const id of BENCH_IDS) {
  assert.ok(
    list.itemListElement.some(item => item.url === `${BASE_URL}workbench.html?bench=${id}`),
    `ItemList missing bench ${id}`
  );
  assert.ok(
    indexHtml.includes(`href="./workbench.html?bench=${id}"`),
    `index.html static fallback missing link for ${id}`
  );
}
console.log(`PASS: index.html meta (title=${idxTitle.length}c, desc=${idxDesc.length}c), JSON-LD @graph (5 entities, 10 benches), and static crawl links`);

// 2. Validate workbench.html metadata + JSON-LD BreadcrumbList
const wbHtml = read('workbench.html');
const wbTitle = wbHtml.match(/<title>([^<]+)<\/title>/)?.[1] || '';
const wbDesc = wbHtml.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1] || '';
assert.ok(wbTitle.length > 0 && wbTitle.length <= 60, `workbench.html title length ${wbTitle.length} > 60`);
assert.ok(wbDesc.length >= 145 && wbDesc.length <= 160, `workbench.html desc length ${wbDesc.length} not in 145-160`);
assert.ok(wbHtml.includes(`rel="canonical" href="${BASE_URL}workbench.html"`));
const wbLd = extractJsonLd(wbHtml, 'workbench.html')[0];
assert.equal(wbLd['@context'], 'https://schema.org');
assert.ok(byType(wbLd['@graph'], 'WebPage'));
assert.ok(byType(wbLd['@graph'], 'BreadcrumbList'));
console.log(`PASS: workbench.html meta (title=${wbTitle.length}c, desc=${wbDesc.length}c) & BreadcrumbList JSON-LD`);

// 3. Validate sitemap.xml
const sitemap = read('sitemap.xml');
assert.ok(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.equal(locs.length, 12, `Expected 12 URLs in sitemap.xml, got ${locs.length}`);
assert.ok(locs.includes(BASE_URL));
assert.ok(locs.includes(`${BASE_URL}workbench.html`));
for (const id of BENCH_IDS) {
  assert.ok(locs.includes(`${BASE_URL}workbench.html?bench=${id}`), `sitemap.xml missing ${id}`);
}
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]);
assert.equal(lastmods.length, 12);
assert.ok(lastmods.every(d => d === '2026-12-23'));
console.log('PASS: sitemap.xml well-formed with all 12 canonical URLs and lastmod=2026-12-23');

// 4. Validate robots.txt & humans.txt
const robots = read('robots.txt');
assert.ok(robots.includes('User-agent: *'));
assert.ok(robots.includes('Allow: /'));
assert.ok(robots.includes(`Sitemap: ${BASE_URL}sitemap.xml`));
const humans = read('humans.txt');
assert.ok(humans.includes('Mane Ram Naren') && humans.includes('Ananth E Tech') && humans.includes('ananthetech@gmail.com'));
console.log('PASS: robots.txt & humans.txt valid');

// 5. Validate site.webmanifest & assets
const manifest = JSON.parse(read('site.webmanifest'));
assert.equal(manifest.short_name, 'V.E.D.A. Lab');
for (const icon of manifest.icons) {
  const iconPath = path.join(ROOT, icon.src.replace(/^\.\//, ''));
  assert.ok(fs.existsSync(iconPath), `Missing manifest icon: ${icon.src}`);
}
// Check PNG IHDR dimensions of assets/og-preview.png (bytes 16..23)
const ogBuf = fs.readFileSync(path.join(ROOT, 'assets/og-preview.png'));
assert.equal(ogBuf.toString('hex', 0, 8), '89504e470d0a1a0a', 'og-preview.png invalid PNG signature');
const ogW = ogBuf.readUInt32BE(16);
const ogH = ogBuf.readUInt32BE(20);
assert.equal(ogW, 1200, `og-preview.png width ${ogW} != 1200`);
assert.equal(ogH, 630, `og-preview.png height ${ogH} != 630`);
console.log(`PASS: site.webmanifest valid, all icons exist, assets/og-preview.png verified ${ogW}x${ogH}`);

// 6. Validate hub_integration_patch
const redir = read('hub_integration_patch/labs-redirect.html');
assert.ok(redir.includes(`rel="canonical" href="${BASE_URL}"`));
assert.ok(redir.includes(`content="0; url=${BASE_URL}"`));
assert.ok(fs.existsSync(path.join(ROOT, 'hub_integration_patch/HUB_SEO_CROSSLINK.md')));
console.log('PASS: hub_integration_patch/labs-redirect.html & HUB_SEO_CROSSLINK.md verified');

console.log('\nALL SEO & STRUCTURED DATA CHECKS PASSED 100%.');
