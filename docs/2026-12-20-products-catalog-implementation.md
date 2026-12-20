# 产品站实施计划（Products / Manufacturers / About-US）

> **给执行者：** 按任务顺序执行，每个任务结束都能单独构建、单独验证、单独提交。步骤用 `- [ ]` 跟踪。

**Goal:** 把当前 Hugo 博客改造成一个外贸产品目录站：根路径即产品列表，Products / Manufacturers 两个入口共用一套左右栅格布局，分类与供应商可跳转过滤，产品可进详情页并直接联系。

**Architecture:** 全部在项目级 `layouts/` 覆盖主题模板，不改 submodule。产品是 `content/products/` 下的 Markdown，分类/供应商用 Hugo taxonomy 自动生成 `/categories/<slug>/`、`/suppliers/<slug>/`。列表与分页服务端渲染，搜索是前端增强（页面内嵌 JSON 索引）。

**Tech Stack:** Hugo 0.172.3、hugo-theme-ladder（submodule，只读）、SCSS（Dart Sass）、原生 JS（零依赖）。

**Spec:** `docs/2026-12-20-products-catalog-plan.md`（决策已确认版）

---

## Global Constraints

- 界面文案、产品内容一律**英文**。
- 静态站，**不引入后端、数据库、CMS、npm 依赖**。
- 只改项目根目录文件；`themes/hugo-theme-ladder/` 一个字节都不动。
- 列表、分页、分类页必须**服务端渲染**；禁用 JS 时仍然可用。
- 搜索只用 `String.includes`，**不得**用 `RegExp`（用户输入里的 `(` `*` 会让正则抛错）。
- 分页尺寸 `pagerSize = 12`。
- 联系方式的来源：产品 front matter `telegram` / `whatsapp` 优先，缺省取 `site.Params.contact.telegram` / `.whatsapp`；`email` / `phone` / `skype` / `vk` / `address` 一律取 `site.Params.contact`。
- 所有外部链接 `target="_blank" rel="noopener noreferrer"`。
- 分页条文案：`Prev` / 页码 / `Next` / `N items`。
- 每页只调用一次 `.Paginate`（Hugo 会报 "pagination already initialized"）。

## Review Focus

1. **产品没有图片**（`image` 缺失或文件不存在）→ 卡片和详情页必须显示占位块，不能出现破图或塌陷的栅格。
2. **`summary` 为空** → 卡片正文区不留空行、高度不跳。
3. **分类/供应商为空的边界**：产品没有分类时 chips 不渲染、相关产品为空、不参与任何 term 页；只有一个分类时侧栏仍正常。
4. **产品数少于 `pagerSize`**（只有 1 页）→ 分页条要么不渲染，要么只显示总数，不能出现 `Prev`/`Next` 死链。
5. **WhatsApp 号码带 `+`、空格、短横线或 `00` 前缀**（如 `008618902847824`、`+86 189-0284-7824`）→ 清洗成纯数字、去掉前导 `00` 再拼 URL；清洗后为空则整个按钮不渲染。

---

## 文件地图

| 文件 | 职责 |
| --- | --- |
| `hugo.toml` | 菜单、taxonomy、params、分页 |
| `content/_index.md` | 根路径首页（= 产品列表），`aliases: ["/products/"]` |
| `content/products/_index.md` | 产品 section，`_build.render: never`，避免与首页重复 |
| `content/products/*.md` | 产品数据 |
| `content/manufacturers/_index.md` | Manufacturers 页面壳 |
| `content/about-us.md` | 关于我们 |
| `layouts/home.html` | 根路径 = 产品列表（facet: categories） |
| `layouts/products/single.html` | 产品详情 |
| `layouts/manufacturers/list.html` | 产品列表（facet: suppliers） |
| `layouts/categories/term.html` | 分类页 = 列表 + 分类侧栏 |
| `layouts/suppliers/term.html` | 供应商页 = 列表 + 供应商侧栏 |
| `layouts/_default/about.html` | 关于我们 |
| `layouts/_default/list.html`、`layouts/blog/list.html` | 覆盖主题的 `.Params.title` 弃用写法 |
| `layouts/partials/catalog/layout.html` | 左右栅格主结构 |
| `layouts/partials/catalog/card.html` | 产品卡片 |
| `layouts/partials/catalog/sidebar.html` | 分类/供应商侧栏 |
| `layouts/partials/catalog/pagination.html` | 分页条 |
| `layouts/partials/catalog/search.html` | 搜索框 + JSON 索引 |
| `layouts/partials/catalog/contact.html` | 联系按钮组 |
| `layouts/partials/catalog/breadcrumb.html` | 面包屑 |
| `assets/scss/app.scss` | 主题同名文件副本 + `@import "catalog"` |
| `assets/scss/_catalog.scss` | 全部新样式 |
| `assets/js/catalog.js` | 搜索 + 主图切换 |

---

## Task 1: 配置、路由骨架与构建修复

**Files:**
- Modify: `hugo.toml`
- Modify: `.gitignore`
- Create: `content/_index.md`, `content/products/_index.md`, `content/manufacturers/_index.md`, `content/about-us.md`
- Create: `layouts/home.html`（临时最小版：只列产品标题）

**Interfaces:**
- Produces: 路由 `/`（产品列表）、`/manufacturers/`、`/about-us/`、`/products/<slug>/`、`/categories/<slug>/`、`/suppliers/<slug>/`；`site.Params.contact`（真实值）；taxonomy 名 `categories` / `suppliers`。

- [ ] **Step 1: 修 `.gitignore` 的坏行**

现在第 9 行是 `# 依赖与临时文�?node_modules/`（编码损坏，导致 `node_modules/` 没被忽略）。整行替换为：

```gitignore
# 依赖与临时文件
node_modules/
.opencode/
```

- [ ] **Step 2: 改 `hugo.toml`**

- 菜单三项（`pageRef` 分别 `/`、`/manufacturers`、`/about-us`，`weight` 1/2/3），删掉 文章/标签/归档/留言板 四项。
- `title = 'Hitech Electronics Components'`、`brand = 'Hitech Electronics Components'`（真实站名待定，先占位并留 TODO 注释）。
- `baseURL` 仍是 `https://example.org/`，留 `# TODO: 换成真实域名` 注释，本轮不动（影响 canonical/sitemap/RSS 里的绝对地址，上线前必须改）。
- `paginate = 10` 删除，改为：

```toml
[pagination]
  pagerSize = 12
```

- taxonomy 增加 `category = 'categories'`、`supplier = 'suppliers'`（保留 `tag`）。
- `[params.contact]` 填入真实联系方式（模板一律读这个子表）：

```toml
[params.contact]
  person   = 'Ms. Jamby Zhang'
  hotline  = '+86-13682461049'
  office   = '+86-13682461049'          # 与 hotline 同号，About 页合并显示
  email    = 'sales@componentsindustry.com'
  skype    = 'Jambyzhang'
  telegram = 'http4629163171hitech'     # handle，不含 @ 和 t.me/
  whatsapp = '8618902847824'            # wa.me 纯数字格式
  vk       = 'https://vk.ru/im/channels/-241886043'
  address  = 'RM 1904A, 19/F., LUCKY COMMERCIAL CENTRE, NO. 103 DES VOEUX ROAD WEST, HONGKONG.'
```

- [ ] **Step 3: 建内容骨架**

`content/_index.md`（首页模板由 `layouts/home.html` 提供，**不要**写 `layout`，否则查找路径会变）：

```yaml
---
title: "Products"
aliases: ["/products/"]
---
```

`content/products/_index.md`：

```yaml
---
title: "Products"
_build:
  render: never
---
```

`content/manufacturers/_index.md`：只写 `title: "Manufacturers"`，模板走 `layouts/manufacturers/list.html`（section 的默认查找路径），不要加 `layout`。
`content/about-us.md`：`title: "About-US"`，`layout: "about"`（对应 `layouts/_default/about.html`，与主题 guestbook 同一套写法）。

- [ ] **Step 4: 写最小 `layouts/home.html`**

```go-html-template
{{ define "content" }}
<div class="catalog">
  <h1>{{ .Title }}</h1>
  <ul>{{ range where site.RegularPages "Section" "products" }}<li><a href="{{ .RelPermalink }}">{{ .Title }}</a></li>{{ end }}</ul>
</div>
{{ end }}
```

- [ ] **Step 5: 建两个种子产品，验证 taxonomy 生效**

`content/products/demo-a.md`、`content/products/demo-b.md`，front matter 带 `categories: ["LED Lighting"]`、`suppliers: ["Shenzhen Bright Co."]`，正文一行字。

- [ ] **Step 6: 验证**

```powershell
hugo --quiet
foreach ($u in @('/','/manufacturers/','/about-us/','/products/demo-a/','/categories/led-lighting/','/suppliers/shenzhen-bright-co/','/blog/','/products/')) {
  try { $r = Invoke-WebRequest ("http://localhost:1313"+$u) -UseBasicParsing; "$u $($r.StatusCode)" } catch { "$u FAIL" }
}
```

Expected: 全部 200（`/products/` 是跳转到 `/` 的 alias 页）。若 Hugo 报 alias 冲突，删掉 `aliases` 那行并改为在 `static/products/index.html` 放 meta refresh，再验证一次。

- [ ] **Step 7: 提交**

```bash
git add hugo.toml .gitignore content layouts
git commit -m "chore: switch site to product catalog routing"
```

---

## Task 2: 左右栅格、产品卡片、侧栏

**Files:**
- Create: `layouts/partials/catalog/layout.html`, `card.html`, `sidebar.html`
- Create: `assets/scss/app.scss`（复制主题同名文件 + 追加 `@import "catalog";`）
- Create: `assets/scss/_catalog.scss`
- Modify: `layouts/home.html`, `layouts/manufacturers/list.html`, `layouts/categories/term.html`, `layouts/suppliers/term.html`

**Interfaces:**
- `catalog/layout.html` 接收 dict：`ctx`(Page)、`pag`(Paginator)、`facet`("categories"|"suppliers")、`heading`(string)、`active`(string，当前 term 名或 `""`)、`allURL`(string)。
- `catalog/card.html` 接收 dict：`page`(Page)。
- `catalog/sidebar.html` 接收 dict：`facet`、`active`、`allURL`、`heading`。
- CSS 类名（`catalog.js` 后续复用，必须一致）：`.catalog`、`.catalog-main`、`.catalog-aside`、`.catalog-list`、`.catalog-card`、`.catalog-card__media`、`.catalog-card__body`、`.catalog-card__title`、`.catalog-card__summary`、`.catalog-card__chips`、`.catalog-card__actions`、`.catalog-side`、`.catalog-side__item`、`.is-active`、`.catalog-empty`。

- [ ] **Step 1: 复制主题样式入口**

把 `themes/hugo-theme-ladder/assets/scss/app.scss` 整个复制到 `assets/scss/app.scss`，末尾追加一行 `@import "catalog";`。

> 原因：Hugo 资源查找项目优先，同名文件会**整体覆盖**主题版本；不复制就等于丢掉主题全部样式。

- [ ] **Step 2: 写 `_catalog.scss` 骨架**

```scss
.catalog {
  max-width: 96rem;
  margin: auto;
  padding: 1.5rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 24rem;
  gap: 3rem;
  align-items: start;

  @media only screen and (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
  }
}
```

卡片：`display: grid; grid-template-columns: 16rem minmax(0,1fr); gap: 1.5rem;`，媒体区 `aspect-ratio: 4/3; object-fit: cover; background: $gray-200;`（占位色，无图时就是它）。`.catalog-card__actions` 右对齐。侧栏 `.catalog-side__item` 每项一行，右侧数量用 `float: right` 或 flex。移动端 `.catalog-aside` 移到列表上方（`order: -1`）。

- [ ] **Step 3: 写 `card.html`**

结构：`<article class="catalog-card">` → 媒体（有 `image` 用 `<img loading="lazy" width="480" height="360">`，无图渲染空 div）→ 正文（标题 `<a>`、`summary`、chips：第一个分类 + 第一个供应商）→ `__actions`（Task 5 填按钮，先留空容器）。

- [ ] **Step 4: 写 `sidebar.html`**

`{{ $tax := index site.Taxonomies .facet }}`，遍历 `$tax.ByCount`：每项输出 `<a class="catalog-side__item{{ if eq .Page.Title $.active }} is-active{{ end }}" href="{{ .Page.RelPermalink }}"><span>{{ .Page.Title }}</span><span>{{ .Count }}</span></a>`；顶部固定一项 `All products` 指向 `allURL`（`active` 为空时高亮）。term 数为 0 时整块不渲染。

- [ ] **Step 5: 写 `layout.html`**

结构：

```
<div class="catalog">
  <div class="catalog-main">
    <h1>{{ heading }}</h1>
    {{ partial "catalog/search.html" ... }}   ← Task 6 补
    <div class="catalog-list">{{ range $pag.Pages }}{{ partial "catalog/card.html" (dict "page" .) }}{{ end }}</div>
    {{ partial "catalog/pagination.html" ... }} ← Task 3 补
  </div>
  <aside class="catalog-aside">{{ partial "catalog/sidebar.html" ... }}</aside>
</div>
```

- [ ] **Step 6: 四个页面接上布局**

`layouts/home.html`（facet `categories`，`allURL` `/`，`$pag := .Paginate (where site.RegularPages "Section" "products")`）、`layouts/manufacturers/list.html`（facet `suppliers`，`allURL` `/manufacturers/`，`$pag := .Paginate (where site.RegularPages "Section" "products")`）、`layouts/categories/term.html` 与 `layouts/suppliers/term.html`（`$pag := .Paginate .Pages`，`active` 取 `.Title`）。

> 分类页的 `allURL` 是 `/`，供应商页的是 `/manufacturers/`。

- [ ] **Step 7: 验证**

```powershell
hugo --quiet
Select-String -Path public\index.html -Pattern 'catalog-card','catalog-aside' -Quiet
Select-String -Path public\categories\led-lighting\index.html -Pattern 'is-active' -Quiet
```

Expected: 两个 `True`；`/manufacturers/` 页面右栏标题是 `Suppliers`，首页右栏是 `Categories`。无图产品显示灰块而不是破图。

- [ ] **Step 8: 提交**

```bash
git add assets/scss layouts content
git commit -m "feat: catalog grid, product cards and facet sidebar"
```

---

## Task 3: 自定义分页条

**Files:**
- Create: `layouts/partials/catalog/pagination.html`
- Modify: `layouts/partials/catalog/layout.html`（接入）

**Interfaces:**
- 接收 dict：`pag`(Paginator)、`ctx`(Page，用于空态判断)。
- 输出 `.catalog-pager` 结构；无分页时不输出任何节点。

- [ ] **Step 1: 写页码窗口算法**

规则（这是本任务唯一需要动脑的部分）：

1. `$total := $pag.TotalPages`；`$cur := $pag.PageNumber`。
2. 从 1 到 `$total` 生成候选页码，只保留满足 `p == 1 || p == $total || (p >= $cur-2 && p <= $cur+2)` 的页。
3. 相邻两个保留页码差 > 1 时，中间插入 `<span class="catalog-pager__gap">…</span>`。
4. 每页一个 `<a class="catalog-pager__num" href="{{ .URL }}">`；当前页输出 `<span class="catalog-pager__num is-active">`。

- [ ] **Step 2: 写结构与边界**

```html
<nav class="catalog-pager" aria-label="Pagination">
  <Prev>   <!-- $pag.HasPrev ? <a> : <span class="is-disabled"> -->
  <页码窗口>
  <Next>   <!-- $pag.HasNext ? <a> : <span class="is-disabled"> -->
  <span class="catalog-pager__total">{{ $pag.TotalNumberOfElements }} items</span>
</nav>
```

`{{ if gt $pag.TotalPages 1 }}` 包住整个 nav；只有 1 页时只在列表底部渲染 `<p class="catalog-pager__total">N items</p>`，不出现 Prev/Next。

- [ ] **Step 3: 加样式**

`.catalog-pager { display:flex; align-items:center; gap:.5rem; margin-top:3rem; flex-wrap:wrap }`；`.is-active` 加底色；`.is-disabled` 用 `$gray-400` + `pointer-events:none`；`__total` 用 `margin-left:auto`。

- [ ] **Step 4: 验证**

```powershell
hugo --quiet
$h = Get-Content public\index.html -Raw
($h -match 'catalog-pager__total">\d+ items')      # True
($h -match 'catalog-pager__num')                    # True（种子数据 ≥13 条时才为 True，见 Task 9）
```

少于 13 条时先临时把 `pagerSize` 调成 1 验证页码窗口与省略号，验证完改回 12。

- [ ] **Step 5: 提交**

```bash
git add layouts/partials/catalog assets/scss
git commit -m "feat: custom catalog pagination with page window and total"
```

---

## Task 4: 产品详情页

**Files:**
- Create: `layouts/products/single.html`, `layouts/partials/catalog/breadcrumb.html`

**Interfaces:**
- 消费：`card.html` 里的 `.RelPermalink`。
- 产出：详情页的 `.catalog-detail`、`.catalog-gallery`、`.catalog-specs`、`.catalog-related` 结构，供 Task 9 加样式。

- [ ] **Step 1: 面包屑**

`breadcrumb.html` 接收 `ctx`：输出 `Home / <第一个分类名（链接到 term 页）> / <当前标题>`。没有分类时省略中间段。

- [ ] **Step 2: 详情页结构**

```
面包屑
<section class="catalog-detail">
  左：主图（无图用灰块）+ gallery 缩略图行（>1 张才渲染）
  右：h1 标题、分类与供应商 chips、summary、联系按钮（Task 5）
</section>
<section class="catalog-specs">  ← 仅当 .Params.specs 非空
  表格：每项 label / value
</section>
<section class="blog-content">{{ .Content }}</section>
<section class="catalog-related"> ← 仅当有相关产品
  h2 Related products + 最多 4 张卡片（复用 catalog/card.html）
</section>
```

相关产品：`{{ $rel := first 4 (where (where site.RegularPages "Section" "products") "Params.categories" "intersect" .Params.categories) }}`，并排除当前页。

- [ ] **Step 3: 主图切换**

缩略图 `<img data-src="..." data-target="#catalog-main-img">`，`catalog.js` 里绑定点击替换主图 `src`（Task 6 一起写，若 Task 6 未开始则先跳过交互，只渲染缩略图）。

- [ ] **Step 4: 验证**

```powershell
hugo --quiet
$p = Get-Content public\products\demo-a\index.html -Raw
($p -match 'catalog-specs')   # 有 specs 时为 True
($p -match 'Related products') # 同分类 ≥2 条时为 True
```

- [ ] **Step 5: 提交**

```bash
git add layouts/products layouts/partials/catalog
git commit -m "feat: product detail page with breadcrumb, specs and related items"
```

---

## Task 5: Telegram / WhatsApp / Email 按钮

**Files:**
- Create: `layouts/partials/catalog/contact.html`
- Modify: `layouts/partials/catalog/card.html`（接入 `style: "compact"`）、`layouts/products/single.html`（`style: "full"`）

**Interfaces:**
- 接收 dict：`page`(Page)、`style`("compact"|"full")。
- 读取 `site.Params.contact`：`telegram`(handle)、`whatsapp`(纯数字)、`email`。
- 产品覆盖：`$page.Params.telegram` / `$page.Params.whatsapp` 若非空则优先（允许原始写法，如 `+86 189-0284-7824`）。

- [ ] **Step 1: 拼 URL**

```
$msg := printf "Hi, I'm interested in \"%s\" — %s" .Title .Permalink
telegram: https://t.me/{{ $tg }}?text={{ $msg | urlquery }}
whatsapp: $raw → 去除非数字字符 → 去掉前导 "00" → https://wa.me/{{ $digits }}?text={{ $msg | urlquery }}
email:    mailto:{{ $email }}?subject={{ printf "Inquiry: %s" .Title | urlquery }}
```

`$tg` 去掉可能的 `@` 和 `https://t.me/` 前缀。清洗后为空 → 该按钮整块不渲染。

- [ ] **Step 2: 结构与可访问性**

`<a class="catalog-contact catalog-contact--telegram" href="…" target="_blank" rel="noopener noreferrer" aria-label="Contact via Telegram">` + 内联 SVG 图标（Telegram 纸飞机、WhatsApp 电话、Email 信封），`compact` 只出图标，`full` 图标 + 文字。`mailto:` 不加 `target`。

- [ ] **Step 3: 样式**

`.catalog-contact { display:inline-flex; align-items:center; gap:.4rem; width:2.8rem; height:2.8rem; border-radius:50%; justify-content:center }`；Telegram `#229ED9`、WhatsApp `#25D366` 底色白图标；`full` 改成胶囊形（`width:auto; padding:0 1.2rem; border-radius:1.4rem`）。

- [ ] **Step 4: 验证**

```powershell
hugo --quiet
$p = Get-Content public\products\demo-a\index.html -Raw
($p -match 'https://t\.me/http4629163171hitech\?text=')
($p -match 'https://wa\.me/8618902847824\?text=')
($p -match 'mailto:sales@componentsindustry\.com\?subject=')
($p -match 'rel="noopener noreferrer"')
```

Expected: 全为 True；把某个产品的 `whatsapp` 写成 `+86 189-0284-7824` 后重新构建，URL 里应是 `wa.me/8618902847824`；写成 `008618902847824` 也应得到同一个结果。

- [ ] **Step 5: 提交**

```bash
git add layouts/partials/catalog layouts/products
git commit -m "feat: telegram, whatsapp and email contact actions"
```

---

## Task 6: 前端搜索

**Files:**
- Create: `layouts/partials/catalog/search.html`
- Create: `assets/js/catalog.js`
- Modify: `layouts/partials/catalog/layout.html`（接入搜索与脚本）

**Interfaces:**
- `search.html` 接收 dict：`ctx`(Page)、`pages`(该上下文的**全部**产品，非当前页)。
- 产出 DOM：`#catalog-search`（input）、`#catalog-index`（`<script type="application/json">`）、`#catalog-results`（空容器）、`#catalog-count`（空 span）、`#catalog-list`（服务端列表外层）、`#catalog-pagination`（分页外层）。
- `catalog.js` 导出无模块，IIFE 自执行；函数：`parseIndex()`、`filterItems(items, q)`、`renderItem(item)`、`restore()`。

- [ ] **Step 1: 内嵌索引**

```go-html-template
{{ $idx := slice }}
{{ range .pages }}
  {{ $idx = $idx | append (dict "t" .Title "u" .RelPermalink "s" (.Params.summary | default "") "i" (.Params.image | default "") "c" (delimit (.Params.categories | default slice) ", ") "m" (delimit (.Params.suppliers | default slice) ", ")) }}
{{ end }}
<script type="application/json" id="catalog-index">{{ $idx | jsonify }}</script>
```

> `jsonify` 负责转义引号/中文，不要手拼字符串。

- [ ] **Step 2: 搜索框**

`<input id="catalog-search" type="search" placeholder="Search products…" autocomplete="off">`，包在 `.catalog-search` 里。**不要**放在 `<noscript>` 外面依赖 JS 才能用 —— 无 JS 时它只是没反应，列表照常。给 input 加 `hidden`，由 JS 移除（无 JS 就不显示一个没用的框）。

- [ ] **Step 3: 写 `catalog.js`**

```js
(function () {
  const input = document.getElementById('catalog-search');
  const list = document.getElementById('catalog-list');
  const pager = document.getElementById('catalog-pagination');
  const results = document.getElementById('catalog-results');
  const count = document.getElementById('catalog-count');
  const indexEl = document.getElementById('catalog-index');
  if (!input || !indexEl) return;
  input.hidden = false;
  const items = JSON.parse(indexEl.textContent);
  // filter: q.toLowerCase().split(/\s+/) 每个词都 includes 于 (t+' '+s+' '+c+' '+m).toLowerCase()
  // render: 生成 <article class="catalog-card"> 结构与 card.html 一致的类名，最多 50 条
  // 有查询：list.hidden = pager.hidden = true; results 显示; count.textContent = `${n} results`
  // 清空：移除 results 子节点; list.hidden = pager.hidden = false; count.textContent = ''
})();
```

主图切换也放这里：`document.querySelectorAll('[data-src][data-target]')` 绑定点击。

- [ ] **Step 4: 引入脚本**

在 `layout.html` 末尾：

```go-html-template
{{ $js := resources.Get "js/catalog.js" | js.Build | minify | fingerprint }}
<script src="{{ $js.RelPermalink }}" integrity="{{ $js.Data.Integrity }}" defer></script>
```

- [ ] **Step 5: 验证**

```powershell
hugo --quiet
$h = Get-Content public\index.html -Raw
($h -match 'id="catalog-index"')
($h -match 'js/catalog')
```

浏览器里：输入 `led` 只剩匹配项且分页消失；输入 `(` 不报错；清空后列表与分页恢复；产品超过 50 条时提示被截断。

- [ ] **Step 6: 提交**

```bash
git add layouts/partials/catalog assets/js
git commit -m "feat: client-side product search"
```

---

## Task 7: About-US

**Files:**
- Create: `layouts/_default/about.html`
- Modify: `content/about-us.md`

**Interfaces:**
- 读取 `site.Params.contact`：`person`、`hotline`、`office`、`email`、`skype`、`telegram`、`whatsapp`、`vk`、`address`；正文走 `.Content`。

- [ ] **Step 1: 模板**

结构：`<h1>{{ .Title }}</h1>` → 公司介绍（`.Content`）→ 联系卡片网格（两列，≤768px 单列）：

| 卡片 | 字段 | 点击行为 |
| --- | --- | --- |
| Company Address | `contact.address`（允许换行） | 无链接 |
| Tel / Hotline | `contact.hotline`（与 `office` 同值时合并一行） | `tel:` 链接 |
| Contact Person | `contact.person` | 无链接 |
| Office | `contact.office`（与 hotline 不同时才单独显示） | `tel:` 链接 |
| Email | `contact.email` | `mailto:` |
| WhatsApp | `contact.whatsapp` | `https://wa.me/8618902847824?text=…` 新窗口 |
| Telegram | `@{{ contact.telegram }}` | `https://t.me/http4629163171hitech` 新窗口 |
| Skype | `contact.skype` | `skype:Jambyzhang?chat` |
| VK | `VK Community`（或显示链接） | `contact.vk` 原链接新窗口 |

末尾 CTA 行：`Send us a message`（mailto）+ `Chat on WhatsApp` + `Chat on Telegram`。

- [ ] **Step 2: 内容**

`content/about-us.md` 写英文公司介绍（who we are / what we do），**不要在正文里重复粘贴联系方式** —— 联系方式只从 `params.contact` 渲染，避免两处维护。文案先用行业通用占位并在文件里留 `<!-- TODO: 替换为真实公司介绍 -->`。

- [ ] **Step 3: 验证**

```powershell
hugo --quiet
$p = Get-Content public\about-us\index.html -Raw
($p -match 'Ms\. Jamby Zhang')
($p -match '+86-13682461049')                     # 用 -SimpleMatch 或转义 +
($p -match 'RM 1904A, 19/F\., LUCKY COMMERCIAL CENTRE')
($p -match 'mailto:sales@componentsindustry\.com')
($p -match 'https://t\.me/http4629163171hitech')
($p -match 'https://wa\.me/8618902847824')
($p -match 'skype:Jambyzhang\?chat')
($p -match 'https://vk\.ru/im/channels/-241886043')
($p -match 'tel:\+8613682461049')
```

Expected: 全为 True；Hotline 与 Office 同号时 `+86-13682461049` 只出现一次。

- [ ] **Step 4: 提交**

```bash
git add layouts/_default/about.html content/about-us.md
git commit -m "feat: about-us contact page"
```

---

## Task 8: 清掉弃用写法与占位符

**Files:**
- Create: `layouts/_default/list.html`、`layouts/blog/list.html`（覆盖主题同名文件）
- Modify: `static/site.webmanifest`、`hugo.toml`

- [ ] **Step 1: 覆盖两个 `.Params.title` 模板**

复制主题的 `layouts/_default/list.html` 与 `layouts/blog/list.html` 到项目同名路径，把 `{{ .Params.title }}` 改成 `{{ .Title }}`。其余保持原样（这是唯一改动）。

- [ ] **Step 2: manifest 与站点名对齐**

`static/site.webmanifest` 的 `name` 从 `My New Hugo Project` 改成与 `hugo.toml` 的 `title` 一致。

- [ ] **Step 3: 验证构建无弃用警告**

```powershell
hugo --quiet 2>&1 | Select-String -Pattern 'deprecated' 
```

Expected: 只剩 Dart Sass 的 `@import` 警告（主题遗留，本轮接受），不再有 `.Params.title` 警告。

- [ ] **Step 4: 提交**

```bash
git add layouts static hugo.toml
git commit -m "fix: replace deprecated template fields and align manifest"
```

---

## Task 9: 种子数据、响应式、暗色、全站验收

**Files:**
- Create: `content/products/*.md`（共 12 条）、`static/images/products/*`
- Modify: `assets/scss/_catalog.scss`

- [ ] **Step 1: 造 12 条产品**

3 个分类（`LED Lighting` / `Solar Panels` / `Hardware`）、3 个供应商，分布不均（有产品同时属于两个分类，有产品没有 supplier）。其中 1 条**不写 image**，1 条**不写 summary**，1 条 whatsapp 写 `+86 138-0000-0000` —— 用来验证 Review Focus 的边界。

- [ ] **Step 2: 占位图**

`static/images/products/` 放 1200×900 占位图（纯色 + 产品名文字即可），文件名与 front matter 的 `image` 对应。

- [ ] **Step 3: 响应式与暗色**

- ≤768px：栅格单列、侧栏 `order: -1`、卡片图占满宽度。
- 暗色：`[data-dark-mode]` 下卡片底色、边框、侧栏、分页条、搜索框全部换深色；不得出现白底块。搜索框 `background: $body-overlay-dark`。
- 375px 下无横向滚动（检查 `document.documentElement.scrollWidth <= innerWidth`）。

- [ ] **Step 4: 全站验收**

```powershell
hugo --quiet
foreach ($u in @('/','/page/2/','/manufacturers/','/categories/led-lighting/','/categories/led-lighting/page/2/','/suppliers/shenzhen-bright-co/','/products/led-flood-light-100w/','/about-us/','/blog/','/index.xml','/sitemap.xml','/products/')) { ... }
```

逐条对照 spec 第 9 节验收清单：导航三项、左右栅格、分页四段、分类/供应商过滤、联系按钮、搜索、About、三档宽度、暗色、0 error。

- [ ] **Step 5: 提交**

```bash
git add content static assets/scss
git commit -m "feat: seed catalog data, responsive and dark mode polish"
```

---

## 收尾

- `hugo` 构建 0 error；`public/` 不进 git。
- 真实站名、域名、Telegram、WhatsApp、邮箱到位后，只改 `hugo.toml` + `static/site.webmanifest`，模板不动。
- 本轮不做的：评论、统计、部署流水线、多语言。
