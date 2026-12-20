#!/usr/bin/env node
/**
 * Import the scraped DigiKey connector dataset into the static Hugo catalog.
 *
 * Source: D:\javacode\elk-blog\docs\tools\output (override with DIGIKEY_SOURCE)
 * Images: D:\javacode\elk-blog\public\uploads (override with DIGIKEY_UPLOADS)
 *
 * - Applies a +30% margin to every unit and tier price (USD).
 * - Generates content/products, content/categories, content/manufacturers.
 * - Generates data/catalog/*.json, static/search/index.json and logo assets.
 * - Writes .cache/image-manifest.json for scripts/optimize_images.py.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { guides } from './catalog-guides.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = process.env.DIGIKEY_SOURCE || 'D:/javacode/elk-blog/docs/tools/output';
const UPLOADS = process.env.DIGIKEY_UPLOADS || 'D:/javacode/elk-blog/public/uploads';
const CACHE = path.join(ROOT, '.cache');
const MARGIN = 1.3;
const EXPECTED_PRODUCTS = 7051;

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, s) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, s);
};
const rmrf = (p) => fs.rmSync(p, { recursive: true, force: true });

function slugify(value) {
  const s = String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || 'item';
}

function fm(obj) {
  const lines = ['---'];
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    lines.push(`${k}: ${JSON.stringify(v)}`);
  }
  lines.push('---');
  return lines.join('\n') + '\n';
}

// +30% margin, then < $1 keeps 4 decimals and >= $1 keeps 2 decimals.
function addMargin(price) {
  const scaled = Number(price) * MARGIN;
  if (!Number.isFinite(scaled) || scaled <= 0) return 0;
  const factor = scaled < 1 ? 10000 : 100;
  return Math.round((scaled + 1e-9) * factor) / factor;
}
function round2(n) {
  return Math.round((Number(n) + 1e-9) * 100) / 100;
}
function fixedDecimals(n, maxDecimals) {
  let s = n.toFixed(maxDecimals).replace(/0+$/, '');
  const dec = s.split('.')[1] || '';
  if (dec.length < 2) s = n.toFixed(2);
  return s;
}
function fmtPrice(n) {
  if (n >= 1) return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return '$' + fixedDecimals(n, 4);
}
function numPrice(n) {
  if (n >= 1) return n.toFixed(2);
  return fixedDecimals(n, 4);
}
function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
function trimTo(text, max) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}
function titleCaseWords(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

// ---------------------------------------------------------------------------
// Load inputs
// ---------------------------------------------------------------------------
const treeRaw = readJson(path.join(SOURCE, 'categories-tree.json'));
const paramDict = readJson(path.join(SOURCE, '_param_dict.json'));
const featuredRaw = readJson(path.join(SOURCE, 'featured-manufacturers.json'));
const hugoConfig = fs.readFileSync(path.join(ROOT, 'hugo.toml'), 'utf8');
const contactBlock = (hugoConfig.match(/\[params\.contact\]([\s\S]*?)(?:\n\[|$)/) || ['', ''])[1];
const contactVal = (key, fallback = '') => {
  const m = contactBlock.match(new RegExp(`^\\s*${key}\\s*=\\s*['"]([^'"]*)['"]`, 'm'));
  return m ? m[1] : fallback;
};
const contact = {
  telegram: contactVal('telegram'),
  whatsapp: contactVal('whatsapp'),
  email: contactVal('email')
};
const waDigits = contact.whatsapp.replace(/[^0-9]/g, '').replace(/^00/, '');

const paramNames = new Map();
for (const cat of paramDict.categories || []) {
  for (const [id, name] of Object.entries(cat.names || {})) paramNames.set(String(id), name);
}

function parseTree(t) {
  const seg = t.url.split('/').filter(Boolean);
  const ic = seg.indexOf('category');
  const dkId = seg[seg.length - 1];
  const slug = ic >= 0 ? seg[ic + 1] : seg[seg.length - 2];
  const children = (t.children || []).map((c) => {
    const cs = c.url.split('/').filter(Boolean);
    return {
      name: c.name,
      slug: cs[cs.length - 2],
      dkId: cs[cs.length - 1],
      dkItems: c.items
    };
  });
  return { name: t.name, slug, dkId, dkItems: t.items, children };
}
const l1List = treeRaw.map(parseTree);

const catFileNames = fs
  .readdirSync(SOURCE)
  .filter((f) => /^category-.*\.json$/.test(f))
  .sort();
const fileByDk = new Map();
for (const f of catFileNames) {
  const data = readJson(path.join(SOURCE, f));
  const dkId = data.categoryUrl.split('/').filter(Boolean).pop();
  if (fileByDk.has(dkId)) throw new Error(`Duplicate category file for ${dkId}`);
  fileByDk.set(dkId, { file: f, data });
}

// ---------------------------------------------------------------------------
// Build product records in category-tree order
// ---------------------------------------------------------------------------
const groups = [];
const seenFiles = new Set();
const missingCategories = [];
for (const l1 of l1List) {
  if (l1.children.length) {
    for (const l2 of l1.children) {
      const cf = fileByDk.get(l2.dkId);
      if (!cf) {
        missingCategories.push(`${l1.name} > ${l2.name}`);
        continue;
      }
      seenFiles.add(cf.file);
      groups.push({ l1, l2, data: cf.data, file: cf.file });
    }
  } else {
    const cf = fileByDk.get(l1.dkId);
    if (!cf) throw new Error(`No category file for L1 leaf ${l1.name}`);
    seenFiles.add(cf.file);
    groups.push({ l1, l2: null, data: cf.data, file: cf.file });
  }
}
const unusedFiles = catFileNames.filter((f) => !seenFiles.has(f));
if (unusedFiles.length) throw new Error(`Unused category files: ${unusedFiles.join(', ')}`);

const products = [];
const productById = new Map();
const seenProductIds = new Set();
let weight = 0;

for (const g of groups) {
  g.productIds = [];
  const items = g.data.items || [];
  for (const it of items) {
    const pid = String(it.productId);
    if (seenProductIds.has(pid)) {
      console.warn(`Duplicate productId ${pid} in ${g.file}; keeping first`);
      continue;
    }
    seenProductIds.add(pid);
    weight++;

    const article = it.article || {};
    const attrs = it.attrs || {};
    const mpn = String(it.mfrPartNumber || article.title || pid).trim();
    const desc = String(article.description || '').replace(/\s+/g, ' ').trim();
    const brand = String(article.author || 'Unspecified').trim();
    const supplierSlug = slugify(brand);
    const productSlug = `${slugify(mpn)}-${pid}`;
    const l1 = g.l1;
    const l2 = g.l2;
    const categoryL2Url = l2 ? `/categories/${l1.slug}/${l2.slug}/` : '';

    // Specs: map numeric ids to human labels, drop internal negative ids and empty placeholders.
    const specs = [];
    const specSeen = new Set();
    for (const p of it.params || []) {
      const id = String(p.id);
      if (id.startsWith('-')) continue;
      const label = paramNames.get(id);
      if (!label) continue;
      const value = String(p.value ?? '').trim();
      if (!value || value === '-' || value.toLowerCase() === 'n/a') continue;
      if (specSeen.has(label)) continue;
      specSeen.add(label);
      specs.push({ label, value });
    }
    // Prefer the most characteristic specs first (features/mounting/etc. get natural order as supplied).

    // Prices
    const rawUnit = Number(article.unit_price) || 0;
    const priceOnRequest = !(rawUnit > 0);
    const unit = priceOnRequest ? 0 : addMargin(rawUnit);
    const unitPriceDisplay = priceOnRequest ? '' : fmtPrice(unit);
    const unitPriceNumber = priceOnRequest ? '' : numPrice(unit);
    const currency = attrs.price_json?.currency || article.currency || 'USD';
    const pricePackages = [];
    if (!priceOnRequest) {
      const srcPackages = attrs.price_json?.packages || [];
      for (const pkg of srcPackages) {
        const tiers = [];
        for (const t of pkg.tiers || []) {
          const tp = Number(t.unitPrice) > 0 ? Number(t.unitPrice) : rawUnit;
          const qty = Number(t.qty) || 1;
          const nUnit = addMargin(tp);
          const nExt = round2(nUnit * qty);
          tiers.push({
            qty,
            unit: nUnit,
            ext: nExt,
            unitdisplay: fmtPrice(nUnit),
            extdisplay: fmtPrice(nExt),
            unitnumber: numPrice(nUnit)
          });
        }
        if (tiers.length) {
          pricePackages.push({
            packaging: pkg.packaging || article.packaging || '',
            moq: Number(pkg.moq) || tiers[0].qty || 1,
            tiers
          });
        }
      }
      if (!pricePackages.length) {
        const nExt = round2(unit * 1);
        pricePackages.push({
          packaging: article.packaging || '',
          moq: 1,
          tiers: [
            { qty: 1, unit, ext: nExt, unitdisplay: fmtPrice(unit), extdisplay: fmtPrice(nExt), unitnumber: numPrice(unit) }
          ]
        });
      }
    }

    // Image availability
    const orig = it.images?.original;
    let imageSrc = '';
    if (orig && orig.ok && orig.local) {
      const rel = String(orig.local).replace(/^\/public\/uploads\//, '');
      const abs = path.join(UPLOADS, rel);
      if (fs.existsSync(abs) && fs.statSync(abs).isFile() && fs.statSync(abs).size > 0) imageSrc = abs;
    }
    const hasImage = Boolean(imageSrc);
    const image = hasImage ? `/images/products/${pid}-900.webp` : '';
    const imageCard = hasImage ? `/images/products/${pid}-400.webp` : '';

    // Meta description
    const specBits = specs
      .slice(0, 3)
      .map((s) => `${s.label} ${s.value}`)
      .join(', ');
    let description = `${mpn} from ${brand}: ${desc || 'connector and interconnect component'}.`;
    if (specBits) description += ` Key specs: ${specBits}.`;
    if (priceOnRequest) description += ' Price on request - contact Hitech Electronics Components for a quote.';
    else description += ` ${unitPriceDisplay} per unit (USD). Request a quote from Hitech Electronics Components.`;
    description = trimTo(description, 160);
    if (description.length < 30) description = trimTo(`${description} Connector and interconnect component supplied by Hitech Electronics Components.`, 160);

    const status = String(article.part_status || 'Unknown').trim();
    const stock = Number(article.stock) || 0;
    const title = `${mpn}${desc ? ' ' + desc : ''}`.trim();

    const rec = {
      productId: pid,
      slug: productSlug,
      weight,
      title,
      mpn,
      brand,
      supplierSlug,
      shortDescription: desc,
      description,
      categoryL1: l1.name,
      categoryL1Slug: l1.slug,
      categoryL1Url: `/categories/${l1.slug}/`,
      categoryL2: l2 ? l2.name : '',
      categoryL2Slug: l2 ? l2.slug : '',
      categoryL2Url,
      categoryKey: l2 ? `${l1.slug}/${l2.slug}` : `${l1.slug}/`,
      series: article.series || '',
      partStatus: status,
      stock,
      stockDisplay: stock.toLocaleString('en-US'),
      rohs: Number(attrs.rohs_compliant) === 1,
      packaging: article.packaging || '',
      digiKeyPartNumber: it.digiKeyPartNumber || article.digiKeyPartNumber || '',
      datasheet: article.datasheet_url || '',
      datasheetHost: hostOf(article.datasheet_url || ''),
      sourceUrl: article.source_url || '',
      collectedAt: it.collectedAt || g.data.collectedAt || '2026-12-13T08:11:19.000Z',
      categoryUpdatedAt: g.data.updatedAt || g.data.collectedAt || '2026-12-13T08:11:19.000Z',
      currency,
      priceOnRequest,
      unitPrice: priceOnRequest ? 0 : unit,
      unitPriceDisplay,
      unitPriceNumber,
      pricePackages,
      specs,
      hasImage,
      image,
      imageCard,
      imageSrc,
      specCount: specs.length
    };
    products.push(rec);
    productById.set(pid, rec);
    g.productIds.push(pid);
  }
}

if (products.length !== EXPECTED_PRODUCTS) {
  throw new Error(`Expected ${EXPECTED_PRODUCTS} unique products, got ${products.length}`);
}
console.log(`Loaded ${products.length} products across ${groups.length} populated categories; missing leaf categories: ${missingCategories.join(', ') || 'none'}`);

// ---------------------------------------------------------------------------
// Related products: 16 others from the same category (fallback to same L1)
// ---------------------------------------------------------------------------
const byCategory = new Map();
const byL1 = new Map();
for (const p of products) {
  if (!byCategory.has(p.categoryKey)) byCategory.set(p.categoryKey, []);
  byCategory.get(p.categoryKey).push(p);
  if (!byL1.has(p.categoryL1Slug)) byL1.set(p.categoryL1Slug, []);
  byL1.get(p.categoryL1Slug).push(p);
}
for (const p of products) {
  let pool = byCategory.get(p.categoryKey);
  if (pool.length < 17) pool = byL1.get(p.categoryL1Slug);
  const idx = pool.findIndex((x) => x.productId === p.productId);
  const related = [];
  for (let step = 1; step <= pool.length && related.length < 16; step++) {
    const other = pool[(idx + step) % pool.length];
    if (other.productId !== p.productId) related.push(other.slug);
  }
  if (related.length !== 16) throw new Error(`Related pool too small for ${p.mpn}`);
  p.related = related;
}

// ---------------------------------------------------------------------------
// Clean previous generated/demo content
// ---------------------------------------------------------------------------
for (const rel of [
  'content/products',
  'content/categories',
  'content/manufacturers',
  'content/blog',
  'content/tags',
  'content/suppliers',
  'static/images/products',
  'static/images/manufacturers',
  'static/search'
]) {
  rmrf(path.join(ROOT, rel));
}
for (const rel of [
  'content/blog.md',
  'content/guestbook.md',
  'content/archives.md',
  'content/tags.md',
  'content/categories.md',
  'content/suppliers.md',
  'static/llms.txt'
]) {
  fs.rmSync(path.join(ROOT, rel), { force: true });
}
fs.mkdirSync(path.join(ROOT, 'static/images/products'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'static/images/manufacturers'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'static/search'), { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });

// ---------------------------------------------------------------------------
// Product markdown files
// ---------------------------------------------------------------------------
for (const p of products) {
  const front = fm({
    title: p.title,
    description: p.description,
    mpn: p.mpn,
    brand: p.brand,
    supplierSlug: p.supplierSlug,
    shortDescription: p.shortDescription,
    categoryL1: p.categoryL1,
    categoryL1Slug: p.categoryL1Slug,
    categoryL1Url: p.categoryL1Url,
    categoryL2: p.categoryL2,
    categoryL2Slug: p.categoryL2Slug,
    categoryL2Url: p.categoryL2Url,
    series: p.series,
    partStatus: p.partStatus,
    stock: p.stock,
    stockDisplay: p.stockDisplay,
    rohs: p.rohs,
    packaging: p.packaging,
    digiKeyPartNumber: p.digiKeyPartNumber,
    datasheet: p.datasheet,
    datasheetHost: p.datasheetHost,
    sourceUrl: p.sourceUrl,
    collectedAt: p.collectedAt,
    currency: p.currency,
    priceOnRequest: p.priceOnRequest,
    unitPrice: p.unitPrice,
    unitPriceDisplay: p.unitPriceDisplay,
    unitPriceNumber: p.unitPriceNumber,
    pricePackages: p.pricePackages,
    specs: p.specs,
    hasImage: p.hasImage,
    image: p.image,
    imageCard: p.imageCard,
    related: p.related,
    weight: p.weight,
    date: p.collectedAt,
    lastmod: p.collectedAt
  });
  write(path.join(ROOT, 'content/products', `${p.slug}.md`), front);
}
write(
  path.join(ROOT, 'content/products/_index.md'),
  fm({ title: 'Products', build: 'never' })
    .replace('build: "never"', 'build:\n  render: never\n  list: never')
);
// Fix products/_index.md with proper nested build options
write(
  path.join(ROOT, 'content/products/_index.md'),
  '---\ntitle: "Products"\nbuild:\n  render: never\n  list: never\n---\n'
);

// ---------------------------------------------------------------------------
// Category data + pages
// ---------------------------------------------------------------------------
const categoryCounts = new Map();
for (const p of products) categoryCounts.set(p.categoryKey, (categoryCounts.get(p.categoryKey) || 0) + 1);

const categoriesData = l1List.map((l1) => {
  const children = [];
  let count = 0;
  for (const l2 of l1.children) {
    const key = `${l1.slug}/${l2.slug}`;
    if (!categoryCounts.has(key)) continue;
    const c = categoryCounts.get(key);
    count += c;
    children.push({
      name: l2.name,
      slug: l2.slug,
      url: `/categories/${l1.slug}/${l2.slug}/`,
      count: c
    });
  }
  if (!l1.children.length) count = categoryCounts.get(`${l1.slug}/`) || 0;
  return {
    name: l1.name,
    slug: l1.slug,
    url: `/categories/${l1.slug}/`,
    count,
    dkTotal: l1.dkItems,
    children
  };
});
write(path.join(ROOT, 'data/catalog/categories.json'), JSON.stringify(categoriesData, null, 2) + '\n');

function topSpecLabels(list, n = 6) {
  const freq = new Map();
  for (const p of list) for (const s of p.specs) freq.set(s.label, (freq.get(s.label) || 0) + 1);
  return [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
}
function topBrands(list, n = 5) {
  const counts = new Map();
  for (const p of list) counts.set(p.brand, (counts.get(p.brand) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
}

write(
  path.join(ROOT, 'content/categories/_index.md'),
  fm({
    title: 'Product Categories',
    description: 'Browse connector and interconnect categories: circular, rectangular, terminal blocks, RF, fiber optic, USB, power and more. 7,051 products from leading manufacturers.',
    date: '2026-12-13T08:11:19Z',
    lastmod: '2026-12-13T08:11:19Z',
    weight: 1
  }) +
    '\nBrowse the connector and interconnect range by category. Each category page combines a selection guide, subcategory links and the full product list so you can compare options and request a quotation.\n'
);

for (const l1 of l1List) {
  const guide = guides[l1.slug];
  if (!guide) throw new Error(`Missing editorial guide for L1 slug ${l1.slug} (${l1.name})`);
  const list = byL1.get(l1.slug) || [];
  const brandStats = topBrands(list, 8);
  const specStats = topSpecLabels(list, 8);
  const subLines = [];
  const l1Data = categoriesData.find((c) => c.slug === l1.slug);
  if (l1Data.children.length) {
    for (const ch of l1Data.children) {
      subLines.push(`- [${ch.name}](/categories/${l1.slug}/${ch.slug}/) - ${ch.count} products`);
    }
  } else {
    subLines.push(`This is a single product family with no subcategories; all ${list.length} matching products are listed on this page.`);
  }
  const brandLines = brandStats.map(([name, n]) => `- [${name}](/manufacturers/${slugify(name)}/) - ${n} product${n === 1 ? '' : 's'}`);
  const specLine = specStats.map(([label, n]) => `**${label}** (${n})`).join(', ');
  const body = [
    guide.lead,
    '',
    `## Subcategories in ${l1.name}`,
    '',
    ...subLines,
    '',
    `## Common specifications`,
    '',
    `Across the ${list.length} ${l1.name.toLowerCase()} products in this catalog, the most frequently specified attributes are ${specLine}. Use these parameters to compare parts, then confirm the full specification on each product page and datasheet.`,
    '',
    '## How to choose',
    '',
    ...guide.tips.map((t) => `- ${t}`),
    '',
    '## Typical applications',
    '',
    guide.applications,
    '',
    '## Leading manufacturers',
    '',
    ...brandLines,
    '',
    'Every product page lists current unit pricing, package and quantity breaks, stock status, RoHS information and direct links to datasheets. If you need a cross-reference, obsolete-part alternative or volume quotation, send us the part numbers and target quantity.'
  ].join('\n');

  const metaDesc = trimTo(`${l1.name} buying guide and catalog: ${guide.lead}`, 158);
  write(
    path.join(ROOT, 'content/categories', l1.slug, '_index.md'),
    fm({
      title: l1.name,
      description: metaDesc,
      level: 1,
      l1Slug: l1.slug,
      l1Name: l1.name,
      faqs: guide.faqs,
      weight: 1,
      date: '2026-12-13T08:11:19Z',
      lastmod: '2026-12-13T08:11:19Z'
    }) +
      '\n' +
      body +
      '\n'
  );

  for (const ch of l1Data.children) {
    const subList = byCategory.get(`${l1.slug}/${ch.slug}`) || [];
    const mfrCount = new Set(subList.map((p) => p.brand)).size;
    const specLabels = topSpecLabels(subList, 5).map(([label]) => label);
    const mfrTop = topBrands(subList, 5).map(([name]) => `[${name}](/manufacturers/${slugify(name)}/)`).join(', ');
    const desc = trimTo(`${ch.name} (${l1.name}): ${subList.length} products from ${mfrCount} manufacturers. Compare specs, prices and stock at Hitech Electronics Components.`, 158);
    const body = [
      `${ch.name} is a subcategory of [${l1.name}](/categories/${l1.slug}/). This catalog lists ${subList.length} ${ch.name.toLowerCase()} products from ${mfrCount} manufacturer${mfrCount === 1 ? '' : 's'}.`,
      '',
      specLabels.length ? `Commonly specified attributes in this subcategory include ${specLabels.join(', ')}.` : '',
      '',
      mfrTop ? `Manufacturers represented include ${mfrTop}.` : '',
      '',
      'Prices are shown in USD per unit with quantity breaks where available. Use the product pages for full specifications, datasheets, lead-time status and related parts, or contact our sales team with a part list for a quotation.'
    ]
      .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
      .join('\n');
    write(
      path.join(ROOT, 'content/categories', l1.slug, ch.slug, '_index.md'),
      fm({
        title: ch.name,
        description: desc,
        level: 2,
        l1Slug: l1.slug,
        l1Name: l1.name,
        l2Slug: ch.slug,
        l2Name: ch.name,
        weight: 1,
        date: '2026-12-13T08:11:19Z',
        lastmod: '2026-12-13T08:11:19Z'
      }) +
        '\n' +
        body +
        '\n'
    );
  }
}
console.log(`Wrote ${categoriesData.length} L1 and ${categoriesData.reduce((n, c) => n + c.children.length, 0)} L2 category pages`);

// ---------------------------------------------------------------------------
// Manufacturers data + pages
// ---------------------------------------------------------------------------
const featuredRawList = featuredRaw.manufacturers || [];
const featuredAlias = {
  'TE Connectivity DEUTSCH Connectors': 'TE Connectivity Deutsch Connectors',
  'Amphenol Industrial': 'Amphenol Industrial Operations',
  'Samtec, Inc.': 'Samtec Inc.',
  'Mill-Max': 'Mill-Max Manufacturing Corp.',
  Weidmuller: 'Weidmüller'
};
const websiteOverride = {
  Molex: 'https://www.molex.com/',
  'Mill-Max': 'https://www.mill-max.com/',
  Weidmüller: 'https://www.weidmueller.com/'
};
const featuredByAuthor = new Map();
for (const f of featuredRawList) {
  const author = featuredAlias[f.name] || f.name;
  let website = websiteOverride[author] || websiteOverride[f.name] || f.website || '';
  website = website.replace(/\?.*$/, '');
  const logoRel = (f.localLogo || '').replace(/^\/public\/uploads\//, '');
  const logoAbs = logoRel ? path.join(UPLOADS, logoRel) : '';
  featuredByAuthor.set(author, {
    featuredName: f.name,
    website,
    logoAbs: logoAbs && fs.existsSync(logoAbs) ? logoAbs : '',
    description: String(f.description || '').trim()
  });
}
const brandStatsMap = new Map();
for (const p of products) {
  if (!brandStatsMap.has(p.brand)) brandStatsMap.set(p.brand, { count: 0, l1: new Map(), sample: p });
  const b = brandStatsMap.get(p.brand);
  b.count++;
  b.l1.set(p.categoryL1, (b.l1.get(p.categoryL1) || 0) + 1);
}
const usedMfrSlugs = new Set();
const manufacturersData = [];
const mfrBySlug = new Map();
for (const [name, stat] of brandStatsMap.entries()) {
  let slug = slugify(name);
  if (usedMfrSlugs.has(slug)) {
    let n = 2;
    while (usedMfrSlugs.has(`${slug}-${n}`)) n++;
    slug = `${slug}-${n}`;
  }
  usedMfrSlugs.add(slug);
  const feat = featuredByAuthor.get(name) || null;
  let logo = '';
  if (feat && feat.logoAbs) {
    logo = `/images/manufacturers/${slug}.png`;
    fs.copyFileSync(feat.logoAbs, path.join(ROOT, 'static/images/manufacturers', `${slug}.png`));
  }
  const l1Sorted = [...stat.l1.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const topCats = l1Sorted.slice(0, 3).map(([n]) => n);
  let profile = feat ? feat.description.replace(/^DigiKey is an authorized distributor of\s+/i, '') : '';
  if (profile.startsWith(name + ' is')) {
    // Keep first-party style but avoid awkward duplication below.
  }
  if (profile) {
    profile = trimTo(profile, 420);
  }
  const generated = `${name} is represented in the Hitech Electronics Components connector catalog with ${stat.count} product${stat.count === 1 ? '' : 's'}${topCats.length ? `, mainly in ${topCats.join(', ')}` : ''}. Browse the available part numbers below, compare specifications and request a quotation for the quantities you need.`;
  const bodyProfile = profile
    ? `${profile}\n\n${name} products in this catalog cover ${stat.count} part${stat.count === 1 ? '' : 's'}${topCats.length ? ` across ${topCats.join(', ')}` : ''}. Use the list below to compare specifications, pricing and stock status, or send us a part list for cross-reference and volume pricing.`
    : generated;
  const metaDesc = trimTo(`${name}: ${stat.count} connector and interconnect product${stat.count === 1 ? '' : 's'} in the Hitech Electronics Components catalog. Compare specs and request a quote.`, 158);
  const noindex = stat.count < 3;
  manufacturersData.push({
    name,
    slug,
    url: `/manufacturers/${slug}/`,
    count: stat.count,
    featured: Boolean(feat),
    logo,
    website: feat ? feat.website : '',
    description: feat ? trimTo(profile, 240) : '',
    noindex
  });
  mfrBySlug.set(slug, { name, stat });
  write(
    path.join(ROOT, 'content/manufacturers', slug, '_index.md'),
    fm({
      title: name,
      description: metaDesc,
      mfrSlug: slug,
      mfrName: name,
      productCount: stat.count,
      featured: Boolean(feat),
      logo,
      website: feat ? feat.website : '',
      noindex,
      weight: manufacturersData.length,
      date: '2026-12-13T08:11:19Z',
      lastmod: '2026-12-13T08:11:19Z'
    }) +
      '\n' +
      bodyProfile +
      '\n'
  );
}
manufacturersData.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
write(path.join(ROOT, 'data/catalog/manufacturers.json'), JSON.stringify(manufacturersData, null, 2) + '\n');

write(
  path.join(ROOT, 'content/manufacturers/_index.md'),
  fm({
    title: 'Manufacturers',
    description: 'Connector and interconnect manufacturers represented in the Hitech Electronics Components catalog. Browse suppliers by product count and product families.',
    date: '2026-12-13T08:11:19Z',
    lastmod: '2026-12-13T08:11:19Z',
    weight: 1
  }) +
    '\nBrowse connector and interconnect manufacturers represented in our catalog. Featured suppliers include product profiles and logos, and every manufacturer page lists the available part numbers with specifications and pricing.\n'
);
console.log(`Wrote ${manufacturersData.length} manufacturer pages (${manufacturersData.filter((m) => m.featured).length} featured, ${manufacturersData.filter((m) => m.noindex).length} noindex)`);

// Fix L1 manufacturer links in guides in case a slug had a collision (none expected).
// ---------------------------------------------------------------------------
// Search index + image manifest
// ---------------------------------------------------------------------------
const searchItems = products.map((p) => ({
  t: p.title,
  u: `/products/${p.slug}/`,
  p: p.mpn,
  s: p.shortDescription,
  i: p.imageCard,
  c: p.categoryL2 || p.categoryL1,
  cu: p.categoryL2 ? p.categoryL2Url : p.categoryL1Url,
  m: p.brand,
  mu: `/manufacturers/${p.supplierSlug}/`,
  tg: contact.telegram,
  wa: waDigits
}));
write(path.join(ROOT, 'static/search/index.json'), JSON.stringify({ items: searchItems }));

const manifest = products
  .filter((p) => p.hasImage)
  .map((p) => ({
    id: p.productId,
    src: p.imageSrc,
    main: `${p.productId}-900.webp`,
    card: `${p.productId}-400.webp`
  }));
write(path.join(CACHE, 'image-manifest.json'), JSON.stringify(manifest));
console.log(`Wrote search index (${searchItems.length} items) and image manifest (${manifest.length} images)`);

const summary = {
  generatedAt: new Date().toISOString(),
  products: products.length,
  categoriesL1: categoriesData.length,
  categoriesL2: categoriesData.reduce((n, c) => n + c.children.length, 0),
  categoriesMissing: missingCategories,
  manufacturers: manufacturersData.length,
  featuredManufacturers: manufacturersData.filter((m) => m.featured).length,
  noindexManufacturers: manufacturersData.filter((m) => m.noindex).length,
  images: manifest.length,
  priced: products.filter((p) => !p.priceOnRequest).length,
  priceOnRequest: products.filter((p) => p.priceOnRequest).length,
  statuses: products.reduce((acc, p) => ((acc[p.partStatus] = (acc[p.partStatus] || 0) + 1), acc), {})
};
write(path.join(CACHE, 'import-summary.json'), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
