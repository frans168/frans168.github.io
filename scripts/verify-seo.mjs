#!/usr/bin/env node
/**
 * End-to-end verification for the Hitech Electronics Components SEO/GEO rebuild.
 * Run from the repository root after `hugo --cleanDestinationDir`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const siteBase = (fs.readFileSync(path.join(root, 'hugo.toml'), 'utf8').match(/^baseURL\s*=\s*['"]([^'"]+)['"]/m) || [])[1] || '';
const failures = [];
let passed = 0;

function check(name, condition, detail = '') {
  if (condition) {
    passed++;
    console.log(`  ok  ${name}`);
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}
function readPub(rel) {
  const p = path.join(publicDir, rel);
  if (!fs.existsSync(p)) return '';
  return fs.readFileSync(p, 'utf8');
}
function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}
function existsPub(rel) {
  return fs.existsSync(path.join(publicDir, rel));
}
function countFiles(dir, filter = () => true) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return 0;
  let n = 0;
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) n += countFiles(p, filter);
    else if (filter(p)) n++;
  }
  return n;
}
function listDirs(dir) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
}
function jsonLd(html) {
  const out = [];
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    try {
      out.push(JSON.parse(m[1]));
    } catch (e) {
      out.push({ __parseError: e.message });
    }
  }
  return out;
}
function flattenGraph(blocks) {
  const nodes = [];
  for (const b of blocks) {
    if (b && Array.isArray(b['@graph'])) nodes.push(...b['@graph']);
    else nodes.push(b);
  }
  return nodes;
}
function locs(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
function meta(html, attr, key) {
  const re = new RegExp(`<meta[^>]+${attr}=["']${key}["'][^>]*content=["']([^"']*)["']`, 'i');
  const m = html.match(re);
  return m ? m[1] : '';
}
function hasMeta(html, attr, key, content) {
  return new RegExp(`<meta[^>]+${attr}=["']${key}["'][^>]*content=["']${content}["']`, 'i').test(html)
    || new RegExp(`<meta[^>]+content=["']${content}["'][^>]*${attr}=["']${key}["']`, 'i').test(html);
}
function canonical(html) {
  const m = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
  return m ? m[1] : '';
}
function countCards(html, marker = 'catalog-card') {
  // Count article cards, not related wrapper or list container
  return (html.match(new RegExp(`<article class="${marker}`, 'g')) || []).length;
}
function assertNoMojibake(name, html) {
  check(`${name}: no mojibake replacement chars`, !html.includes('\uFFFD'), 'found U+FFFD');
}
function checkCommonHead(name, html, opts = {}) {
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '';
  check(`${name}: has non-empty title`, title.trim().length > 5, title);
  check(`${name}: title no Ladder@`, !html.includes('Ladder@'));
  check(`${name}: description present and no Ladder@`, /<meta[^>]+name=["']description["'][^>]+content=["'][^"']{20,}["']/i.test(html) && !html.includes('Ladder@'));
  const canon = canonical(html);
  check(`${name}: canonical present`, canon.startsWith(siteBase), canon);
  check(`${name}: robots meta present`, /<meta[^>]+name=["']robots["']/i.test(html));
  check(`${name}: og:title present`, /<meta[^>]+property=["']og:title["']/i.test(html));
  check(`${name}: twitter card present`, /<meta[^>]+name=["']twitter:card["']/i.test(html));
  if (opts.noLadderFooter !== false) {
    check(`${name}: no theme credit`, !/Powered by|hugo-theme-ladder|medium-zoom|highlight\.js|jsdelivr.*wenkai/i.test(html));
  }
  assertNoMojibake(name, html);
}

console.log('== Source / import checks ==');
const mdCount = countFiles('content/products', (p) => p.endsWith('.md')) - (exists('content/products/_index.md') ? 1 : 0);
check('7,051 generated product markdown files', mdCount === 7051, `got ${mdCount}`);
check('old demo product removed', !exists('content/products/led-flood-light-100w.md'));
check('old demo blog removed', !exists('content/blog.md') && !fs.existsSync(path.join(root, 'content/blog')));
check('old guestbook/archives/tags removed', !exists('content/guestbook.md') && !exists('content/archives.md') && !exists('content/tags.md'));
check('privacy page content', exists('content/privacy.md'));
check('categories root content', exists('content/categories/_index.md'));
const l1Count = listDirs('content/categories').length;
check('31 L1 category directories', l1Count === 31, `got ${l1Count}`);
const l2Count = listDirs('content/categories').reduce((sum, d) => sum + listDirs(path.join('content/categories', d)).length, 0);
check('136 L2 category directories', l2Count === 136, `got ${l2Count}`);
check('both Specialized categories exist', exists('content/categories/backplane-connectors/specialized/_index.md') && exists('content/categories/terminal-blocks/specialized/_index.md'));
const mfrCount = listDirs('content/manufacturers').length;
check('184 manufacturer directories', mfrCount === 184, `got ${mfrCount}`);
check('search index exists', exists('static/search/index.json'));
if (exists('static/search/index.json')) {
  const idx = JSON.parse(read('static/search/index.json'));
  check('search index 7,051 items', Array.isArray(idx.items) && idx.items.length === 7051, `got ${idx.items?.length}`);
  check('search index has MPN for every item', Array.isArray(idx.items) && idx.items.every((it) => typeof it.p === 'string' && it.p.length > 0));
  check('search index contains regression sample 009162006301150', Array.isArray(idx.items) && idx.items.some((it) => it.p === '009162006301150' && it.u === '/products/009162006301150-1957548/'));
}
check('llms.txt template generated from baseURL', exists('layouts/index.llms.txt'));
const imgMain = countFiles('static/images/products', (p) => /-900\.webp$/.test(p));
const imgCard = countFiles('static/images/products', (p) => /-400\.webp$/.test(p));
check('6,720 main product images', imgMain === 6720, `got ${imgMain}`);
check('6,720 card product images', imgCard === 6720, `got ${imgCard}`);
check('old placeholder images removed', !exists('static/images/products/led-flood-light-100w.jpg'));
let imgBytes = 0;
if (fs.existsSync(path.join(root, 'static/images/products'))) {
  for (const f of fs.readdirSync(path.join(root, 'static/images/products'))) {
    const st = fs.statSync(path.join(root, 'static/images/products', f));
    if (st.isFile()) imgBytes += st.size;
  }
}
check('image payload below 180 MB', imgBytes < 180 * 1024 * 1024, `${(imgBytes / 1048576).toFixed(1)} MB`);

console.log('\n== Build output checks ==');
const pubProductCount = countFiles('public/products', (p) => p.endsWith('index.html'));
check('7,051 rendered product pages', pubProductCount === 7051, `got ${pubProductCount}`);
check('demo product page gone', !existsPub('products/led-flood-light-100w/index.html'));
check('demo blog page gone', !existsPub('blog/build-a-hugo-blog-from-scratch/index.html'));
check('demo blog list gone', !existsPub('blog/index.html'));

const home = readPub('index.html');
if (!home) {
  check('public/index.html exists', false);
  console.log(`\n${passed} passed, ${failures.length} failed`);
  process.exit(1);
}
checkCommonHead('home', home);
check('home: sr-only H1 exists', /<h1[^>]*class="[^"]*sr-only[^"]*"[^>]*>[^<]+<\/h1>/i.test(home));
check('home: no visible catalog heading', !/<h1[^>]*class="[^"]*catalog-heading/i.test(home));
check('home: 24 product cards', countCards(home) === 24, `got ${countCards(home)}`);
check('home: pagination to page 2', /href="[^"]*page\/2\/?"/.test(home));
check('home: no inline search index', !home.includes('id="catalog-index"'));
const cssHref = home.match(/href="([^"]*\/css\/main\.min\.[a-f0-9]+\.css)"/i)?.[1] || '';
const cssRel = cssHref.replace(/^\//, '').replace(/^https?:\/\/[^/]+\//, '');
const builtCss = cssRel ? readPub(cssRel) : '';
check('search: hidden attribute rule in built CSS', /\[hidden\]\s*\{\s*display\s*:\s*none\s*!important\s*;?\s*\}/.test(builtCss));
check('home: no external webfont', !home.includes('lxgw-wenkai') && !home.includes('jsdelivr'));
check('home: no old demo product names', !/LED Flood Light 100W|Solar Panel 450W/.test(home));
check('home: title mentions connectors/Hitech', /Hitech Electronics Components/i.test(home.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || ''));
check('home: footer clean with privacy link', /Privacy Policy/.test(home) && !/Powered by|Ladder/.test(home));
check('home: RSS link not double slash', !/index\.xml/.test(home) || !/\/\/index\.xml/.test(home));
const homeGraph = flattenGraph(jsonLd(home));
check('home: JSON-LD has Organization', homeGraph.some((n) => n['@type'] === 'Organization'));
check('home: JSON-LD has WebSite', homeGraph.some((n) => n['@type'] === 'WebSite'));
check('home: Organization has contactPoint & sameAs', homeGraph.some((n) => n['@type'] === 'Organization' && n.contactPoint && Array.isArray(n.sameAs) && n.sameAs.length >= 3));
check('home: JSON-LD parse errors none', !homeGraph.some((n) => n.__parseError));

const home2 = readPub('page/2/index.html');
check('home page 2 exists', !!home2);
if (home2) {
  checkCommonHead('home page 2', home2);
  check('home page 2: self canonical /page/2/', canonical(home2) === siteBase + 'page/2/', canonical(home2));
  check('home page 2: title has Page 2', /Page 2/i.test(home2.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || ''));
}

console.log('\n-- Product detail sample (738W-X2/01) --');
const prod = readPub('products/738w-x2-01-1164208/index.html');
check('sample product page exists', !!prod);
if (prod) {
  checkCommonHead('product 738W-X2/01', prod);
  const ptitle = prod.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '';
  check('product: title has MPN, brand & site', /738W-X2\/01/.test(ptitle) && /Qualtek/.test(ptitle) && /Hitech Electronics Components/.test(ptitle), ptitle);
  const pcanon = canonical(prod);
  check('product: canonical is self', pcanon === siteBase + 'products/738w-x2-01-1164208/', pcanon);
  check('product: og:type product', /<meta[^>]+property=["']og:type["'][^>]+content=["']product["']/i.test(prod));
  check('product: og:image product image', /<meta[^>]+property=["']og:image["'][^>]+content=["'][^"']*\/images\/products\/1164208-900\.webp["']/i.test(prod));
  check('product: twitter card large image', /<meta[^>]+name=["']twitter:card["'][^>]+content=["']summary_large_image["']/i.test(prod));
  check('product: H1 descriptive', /<h1[^>]*>[\s\S]*?738W-X2\/01[\s\S]*?<\/h1>/i.test(prod));
  check('product: status shown', /Active/.test(prod));
  check('product: specs include mapped label & value', /Voltage Rating/.test(prod) && /125VAC/.test(prod));
  check('product: price +30% shown', /\$1\.63/.test(prod), 'expected $1.63 (1.25 * 1.3)');
  check('product: tier price +30% shown', /\$1\.38/.test(prod), 'expected $1.38 (1.06 * 1.3)');
  check('product: 16 related product cards', (() => {
    const secIdx = prod.indexOf('catalog-related');
    if (secIdx < 0) return false;
    const sec = prod.slice(secIdx);
    return countCards(sec) === 16;
  })());
  const pg = flattenGraph(jsonLd(prod));
  const productNode = pg.find((n) => n['@type'] === 'Product');
  check('product: JSON-LD Product present', !!productNode);
  check('product: Product url canonical', productNode?.url === siteBase + 'products/738w-x2-01-1164208/', productNode?.url);
  check('product: Product brand Qualtek', productNode?.brand?.name === 'Qualtek' || productNode?.brand === 'Qualtek');
  check('product: Product offers price 1.63 USD', productNode?.offers?.price === '1.63' && productNode?.offers?.priceCurrency === 'USD', JSON.stringify(productNode?.offers));
  check('product: Product Offer InStock', /InStock$/.test(productNode?.offers?.availability || ''), productNode?.offers?.availability);
  check('product: Product image 900 webp', /1164208-900\.webp$/.test(productNode?.image || ''));
  check('product: additionalProperty specs', Array.isArray(productNode?.additionalProperty) && productNode.additionalProperty.length >= 5);
  const bc = pg.find((n) => n['@type'] === 'BreadcrumbList');
  check('product: BreadcrumbList 5 levels (Home/Categories/L1/L2/Product)', bc?.itemListElement?.length === 5, `got ${bc?.itemListElement?.length}`);
  check('product: BreadcrumbList has category item', bc?.itemListElement?.some((i) => /categories\/ac-power-connectors\/plugs-and-receptacles\//.test(i.item || '')));
  check('product: breadcrumb visible links L1/L2', /href="\/categories\/ac-power-connectors\/"/.test(prod) && /href="\/categories\/ac-power-connectors\/plugs-and-receptacles\/"/.test(prod));
  check('product: datasheet link', /datasheet/i.test(prod) && /https:\/\/www\.qualtekusa\.com/.test(prod));
  check('product: no inline search index', !prod.includes('id="catalog-index"'));
  check('product: search script present', /catalog\.[a-f0-9]+\.js/.test(prod));
  check('product: contact buttons (Telegram/WhatsApp/Email)', /t\.me\//.test(prod) && /wa\.me\//.test(prod) && /mailto:/.test(prod));
}

console.log('\n-- Edge product samples --');
const zero = readPub('products/4619-2-736903/index.html');
check('zero-price product page exists', !!zero);
if (zero) {
  const zNode = flattenGraph(jsonLd(zero)).find((n) => n['@type'] === 'Product');
  check('zero-price: Product present', !!zNode);
  check('zero-price: no offers', !('offers' in (zNode || {})), JSON.stringify(zNode?.offers));
  check('zero-price: shows Price on request', /Price on request/i.test(zero));
  check('zero-price: obsolete availability', /Discontinued$/.test(zNode?.offers?.availability || '') || /OutOfStock$/.test(zNode?.offers?.availability || '') || !zNode?.offers);
  check('zero-price: status shown Obsolete', /Obsolete/.test(zero));
}
const cheap = readPub('products/1544222-1-2305337/index.html');
check('cheap product page exists', !!cheap);
if (cheap) {
  check('cheap: $0.0101 price displayed', /\$0\.0101/.test(cheap));
  const cNode = flattenGraph(jsonLd(cheap)).find((n) => n['@type'] === 'Product');
  check('cheap: offer price 0.0101', cNode?.offers?.price === '0.0101', JSON.stringify(cNode?.offers));
}
const obsolete = readPub('products/ct2667-5028712/index.html');
check('obsolete product page exists', !!obsolete);
if (obsolete) {
  const oNode = flattenGraph(jsonLd(obsolete)).find((n) => n['@type'] === 'Product');
  check('obsolete: availability Discontinued', /Discontinued$/.test(oNode?.offers?.availability || ''), oNode?.offers?.availability);
  check('obsolete: price .91 (+30%)', /\$0\.91/.test(obsolete));
}
const noimg = readPub('products/1484613-2-5275908/index.html');
check('no-image product page exists', !!noimg);
if (noimg) {
  const nNode = flattenGraph(jsonLd(noimg)).find((n) => n['@type'] === 'Product');
  check('no-image: placeholder shown', /catalog-gallery__placeholder/.test(noimg));
  check('no-image: schema has no image', !('image' in (nNode || {})));
  check('no-image: multi-tier price +30% (1pc $1,104.00, 112pc $1,074.31)', /\$1,104\.00/.test(noimg) && /\$1,074\.31/.test(noimg));
}

console.log('\n== Categories ==');
const catRoot = readPub('categories/index.html');
check('categories root exists', !!catRoot);
if (catRoot) {
  checkCommonHead('categories root', catRoot);
  const l1Links = (catRoot.match(/href="\/categories\/[a-z0-9-]+\/"/g) || []).length;
  check('categories root links all L1 categories', l1Links >= 31, `got ${l1Links}`);
  check('categories root has no L2 depth links? at least lists categories', /AC Power Connectors/.test(catRoot));
}
const catL1 = readPub('categories/terminal-blocks/index.html');
check('L1 category page exists', !!catL1);
if (catL1) {
  checkCommonHead('L1 Terminal Blocks', catL1);
  check('L1: visible H1 Terminal Blocks', /<h1[^>]*class="[^"]*catalog-heading[^"]*"[^>]*>Terminal Blocks<\/h1>/.test(catL1));
  check('L1: canonical self', canonical(catL1) === siteBase + 'categories/terminal-blocks/', canonical(catL1));
  check('L1: 24 product cards page 1', countCards(catL1) === 24, `got ${countCards(catL1)}`);
  check('L1: pagination present', /page\/2\/?/.test(catL1));
  check('L1: subcategory links present', /href="\/categories\/terminal-blocks\/terminal-block-contacts\/"/.test(catL1));
  check('L1: FAQ section visible', /Frequently asked questions/i.test(catL1));
  check('L1: guide content present', /Terminal Blocks/.test(catL1) && /specifications/i.test(catL1));
  const cg = flattenGraph(jsonLd(catL1));
  check('L1: CollectionPage JSON-LD', cg.some((n) => n['@type'] === 'CollectionPage'));
  check('L1: ItemList JSON-LD', cg.some((n) => n['@type'] === 'ItemList' && Array.isArray(n.itemListElement) && n.itemListElement.length === 24));
  check('L1: FAQPage JSON-LD', cg.some((n) => n['@type'] === 'FAQPage'));
  check('L1: BreadcrumbList JSON-LD', cg.some((n) => n['@type'] === 'BreadcrumbList'));
  check('L1: sidebar shows active group children', /terminal-block-contacts/.test(catL1));
}
const specA = readPub('categories/backplane-connectors/specialized/index.html');
const specB = readPub('categories/terminal-blocks/specialized/index.html');
check('collision-safe Specialized L2 pages exist', !!specA && !!specB);
if (specA && specB) {
  check('Specialized pages canonical differ', canonical(specA).includes('/backplane-connectors/specialized/') && canonical(specB).includes('/terminal-blocks/specialized/'));
  check('Specialized L2 has CollectionPage', flattenGraph(jsonLd(specA)).some((n) => n['@type'] === 'CollectionPage'));
  check('Specialized L2 breadcrumb has both levels', /Backplane Connectors/.test(specA) && /href="\/categories\/backplane-connectors\/specialized\/"/.test(specA));
  check('Specialized L2 page 1 24 cards', countCards(specA) === 24, `got ${countCards(specA)}`);
}

console.log('\n== Manufacturers ==');
const mfrDir = readPub('manufacturers/index.html');
check('manufacturers directory exists', !!mfrDir);
if (mfrDir) {
  checkCommonHead('manufacturers directory', mfrDir);
  check('manufacturers dir: sr-only H1', /<h1[^>]*class="[^"]*sr-only[^"]*"[^>]*>[^<]+<\/h1>/i.test(mfrDir));
  check('manufacturers dir: no visible catalog heading', !/<h1[^>]*class="[^"]*catalog-heading/i.test(mfrDir));
  const mLinks = new Set([...mfrDir.matchAll(/href="\/manufacturers\/([a-z0-9-]+)\/"/g)].map((m) => m[1]));
  check('manufacturers dir: 184 manufacturer links', mLinks.size === 184, `got ${mLinks.size}`);
  check('manufacturers dir: featured Molex description', /Molex/.test(mfrDir) && /manufacturer/i.test(mfrDir));
  const mg = flattenGraph(jsonLd(mfrDir));
  check('manufacturers dir: CollectionPage + ItemList', mg.some((n) => n['@type'] === 'CollectionPage') && mg.some((n) => n['@type'] === 'ItemList'));
}
const mfrPage = readPub('manufacturers/te-connectivity-amp-connectors/index.html');
check('manufacturer detail page exists', !!mfrPage);
if (mfrPage) {
  checkCommonHead('manufacturer TE AMP', mfrPage);
  check('manufacturer page: H1 visible', /<h1[^>]*class="[^"]*catalog-heading[^"]*"[^>]*>[\s\S]*?TE Connectivity AMP Connectors/i.test(mfrPage));
  check('manufacturer page: 24 cards', countCards(mfrPage) === 24, `got ${countCards(mfrPage)}`);
  check('manufacturer page: pagination', /page\/2\/?/.test(mfrPage));
  check('manufacturer page: canonical self', canonical(mfrPage) === siteBase + 'manufacturers/te-connectivity-amp-connectors/', canonical(mfrPage));
  check('manufacturer page: JSON-LD CollectionPage', flattenGraph(jsonLd(mfrPage)).some((n) => n['@type'] === 'CollectionPage'));
  check('manufacturer page: featured description/website', /te\.com|TE Connectivity/i.test(mfrPage));
}
const mfrSingle = readPub('manufacturers/amphenol-times-microwave-systems/index.html');
check('singleton manufacturer page exists', !!mfrSingle);
if (mfrSingle) {
  check('singleton manufacturer meta noindex,follow', /<meta[^>]+name=["']robots["'][^>]+content=["']noindex,\s*follow["']/i.test(mfrSingle));
}

console.log('\n== About / Privacy / SEO files ==');
const about = readPub('about-us/index.html');
check('about page exists', !!about);
if (about) {
  checkCommonHead('about', about);
  check('about: no TODO placeholder', !/TODO/.test(about));
  check('about: company/contact content', /Hitech Electronics Components/.test(about) && /sales@componentsindustry\.com/.test(about) && /Hong Kong|LUCKY COMMERCIAL CENTRE/i.test(about));
  check('about: Asia/Europe market mention or connector positioning', /connector|interconnect/i.test(about));
  check('about: privacy link', /Privacy Policy/.test(about));
  check('about: Telegram link clickable', /href="https:\/\/t\.me\/http4629163171hitech"/.test(about));
  check('about: WhatsApp link clickable', /href="https:\/\/wa\.me\/8618902847824"/.test(about));
  check('about: Skype link clickable', /href="skype:Jambyzhang\?chat"/.test(about));
}
const privacy = readPub('privacy/index.html');
check('privacy page exists', !!privacy);
if (privacy) {
  checkCommonHead('privacy', privacy);
  check('privacy: content present', /Privacy Policy/i.test(privacy) && /contact/i.test(privacy));
}
const robots = readPub('robots.txt');
check('robots.txt exists', !!robots);
if (robots) {
  check('robots: Sitemap absolute', robots.includes('Sitemap: ' + siteBase + 'sitemap.xml'), robots.slice(0, 300));
  for (const bot of ['Googlebot', 'Bingbot', 'YandexBot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot']) {
    check(`robots: allows ${bot}`, new RegExp(`User-agent:\\s*${bot}[\\s\\S]*?Allow:\\s*\\/`, 'i').test(robots));
  }
}
const sitemap = readPub('sitemap.xml');
check('sitemap.xml exists', !!sitemap);
if (sitemap) {
  const allLocs = locs(sitemap);
  check('sitemap: all URLs use baseURL', allLocs.length > 1000 && allLocs.every((u) => u.startsWith(siteBase)), `count ${allLocs.length}`);
  check('sitemap: ~7375 URLs', allLocs.length >= 7300 && allLocs.length <= 7450, `got ${allLocs.length}`);
  check('sitemap: includes sample product', allLocs.includes(siteBase + 'products/738w-x2-01-1164208/'));
  check('sitemap: includes L1 & L2 categories', allLocs.includes(siteBase + 'categories/terminal-blocks/') && allLocs.includes(siteBase + 'categories/terminal-blocks/specialized/'));
  check('sitemap: excludes singleton noindex manufacturer', !allLocs.includes(siteBase + 'manufacturers/amphenol-times-microwave-systems/'));
  check('sitemap: excludes paginated pages', !allLocs.some((u) => /\/page\/\d+\//.test(u)));
  check('sitemap: excludes demo pages', !allLocs.some((u) => /led-flood-light-100w|\/blog\/|\/tags\/|\/guestbook\/|\/archives\//.test(u)));
}
const llms = readPub('llms.txt');
check('llms.txt exists in public', !!llms);
if (llms) {
  check('llms: overview + category/manufacturer links + contact', /Hitech Electronics Components/.test(llms) && /\/categories\//.test(llms) && /\/manufacturers\//.test(llms) && /sales@componentsindustry\.com/.test(llms) && /7,051|7051/.test(llms));
}
const searchIdxRaw = readPub('search/index.json');
check('search index published', !!searchIdxRaw);
if (searchIdxRaw) {
  try {
    const si = JSON.parse(searchIdxRaw);
    check('published search index 7,051 items', Array.isArray(si.items) && si.items.length === 7051);
    check('search index fields include title/url/MPN/category/manufacturer', si.items?.[0]?.t && si.items?.[0]?.u && si.items?.[0]?.p && si.items?.[0]?.c && si.items?.[0]?.m);
  } catch (e) {
    check('published search index valid JSON', false, e.message);
  }
}
// sample no mojibake & no old theme in other pages
for (const [name, html] of [['home', home], ['product', prod], ['L1', catL1], ['manufacturers', mfrDir], ['about', about]]) {
  if (html) assertNoMojibake(name, html);
}
check('404 page exists or default generated', existsPub('404.html'));

// Site-wide source check for stale demo references in sitemap-like content
const feed = readPub('index.xml');
check('RSS feed exists', !!feed);
check('RSS: no demo blog post title', !/Build a Hugo blog from scratch/i.test(feed));

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log('\nFailures:');
  for (const f of failures) console.log(' - ' + f);
  process.exit(1);
}
