# 2026-12-20 SEO / GEO Rebuild — Implementation Plan

Confirmed scope:
- English-only site (`lang="en"`), no Russian localization.
- Remove all previous demo content (49 demo products, demo blog, guestbook, archives, tags).
- Import all 7,051 scraped products and the 31 L1 / 136 L2 categories (143 categories with products) from `D:\javacode\elk-blog\docs\tools\output`.
- Public prices: add 30% to unit and tier prices (USD); `< $1` keep 4 decimals, `>= $1` keep 2 decimals; 53 zero-price products show "Price on request".
- Keep existing visual shell: centered header, full nav, header/content left alignment, list-page headings hidden on `/` and `/manufacturers/`, detail heading/chips/contact/specs and 16 related products.
- `baseURL` remains the placeholder in `hugo.toml`; all URLs are derived from `site.BaseURL`.

Tasks:
1. **Verification-first**: add `scripts/verify-seo.mjs` covering source data, generated pages, titles/meta/canonical/OG, JSON-LD types, prices, images, related product count, categories/manufacturers, robots, sitemap, llms.txt, footer and demo cleanup.
2. **Data pipeline**: `scripts/import-digikey.mjs` + `scripts/optimize_images.py`:
   - Generate 7,051 product markdown files under `content/products/` with frontmatter (MPN, brand, specs, tiers, status, stock, image, related 16, category path, datasheet, unique SEO fields) and generated overview/body.
   - Generate image assets: card `-400.webp` and main `-900.webp` for 6,720 products with images; remove old placeholder images.
   - Generate `data/catalog/categories.json`, `content/categories/**` (31 L1 + 136 L2 + root, guides/FAQs), `data/catalog/manufacturers.json`, `content/manufacturers/**` (184 + root, featured profiles, noindex singleton suppliers), `static/search/index.json`, `static/llms.txt`.
   - Remove old demo content files.
3. **Layouts & head/SEO**:
   - Override `head.html` and `script.html`: unique titles/descriptions, self-referencing canonical with paginated URLs, robots meta, Open Graph/Twitter, JSON-LD `@graph` (Organization, WebSite, Product/Offer, BreadcrumbList, CollectionPage/ItemList, FAQPage, AboutPage/PrivacyPage), no `Ladder@`, no Chinese webfont/highlight.js/medium-zoom.
   - Custom footer: clean brand/copyright/links, no mojibake or Hugo/Ladder credits.
   - New catalog templates: hierarchical category sidebar, lazy global search backed by `/search/index.json`, lazy index pagination helper, product detail (pricing tiers, specs, status, datasheet, 16 related), category layouts (L1 guide/FAQ + L2 lists), manufacturer directory and detail pages, About page and Privacy page.
   - `hugo.toml`: pager 24, description, enableRobotsTXT, remove unused taxonomies, keep contact/menus.
4. **Robots / sitemap / llms.txt**: robots.txt with AI crawlers + sitemap, sitemap excludes noindex pages, llms.txt generated, search action on `?q=`.
5. **Verification & QA**: run Hugo build, `scripts/verify-seo.mjs`, JSON/HTML checks, headless browser screenshots at 1280/375 with dark mode, check header alignment/menu/hidden headings, commit.
