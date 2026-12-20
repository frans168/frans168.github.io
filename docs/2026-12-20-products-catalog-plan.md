# 产品站改版计划：Products / Manufacturers / About-US

> 状态：待确认
> 作者：OpenCode（plan 模式）
> 日期：2026-12-20
> 目标仓库：`D:\javacode\fafablog`（Hugo 0.172.3 + hugo-theme-ladder）

---

## 0. 已确认的决策（2026-12-20）

| # | 决策点 | 结论 |
| --- | --- | --- |
| 1 | 产品数据 | Hugo 内容文件：`content/products/<slug>.md`，一个产品一个文件；分类/供应商用 taxonomy |
| 2 | 点分类/供应商 | 跳独立 URL：`/categories/<slug>/`、`/suppliers/<slug>/` |
| 3 | 搜索 | 纯前端，页面内嵌 JSON 索引 |
| 4 | 语言 | 界面与产品内容全英文 |
| 5 | 旧博客 | 菜单移除，`/blog/` 保留可访问 |
| 6 | About-US | 单页 + 邮箱 / Telegram / WhatsApp 卡片，不做表单 |
| 7 | 首页 | **取消首页**：根路径 `/` 直接就是产品列表 |
| 8 | 顺带修复 | 见第 11 节 |

由此确定的两个连带变化：

- 导航 `Products` 指向 `/`，不再有独立的 `/products/` 页面（`/products/` 301 到 `/`，避免重复内容）。
- 主题原有的个人 profile 首页（`partials/home/profile.html`）不再使用。

---

## 1. 目标与非目标

### 目标

1. 导航变成 `Products | Manufacturers | About-US` 三项。
2. `/products/`：左「搜索 + 产品列表 + 分页」，右「产品分类列表」。
3. `/manufacturers/`：同样的左栏，右栏换成「供应商列表」。
4. 每个产品卡片右侧有 Telegram / WhatsApp 直达按钮。
5. 产品可点进详情页。
6. 点分类 → 只看该分类产品；点供应商 → 只看该供应商产品。
7. `/about-us/`：联系我们的单页。

### 非目标（这轮不做）

- 购物车、下单、支付、会员、库存。
- 后台 CMS / 数据库。产品就是 Markdown 文件，`git push` 即发布。
- 多语言（`enableMultiLang` 继续关闭）。
- 评论、统计、域名、部署流水线（之前列的待办，另开一轮）。

---

## 2. 信息架构与路由

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/` | **产品列表（即首页）** | 右栏 = 分类，分页在 `/page/2/` |
| `/products/` | 跳转 | 301/alias 到 `/`，避免同一份列表出现两个 URL |
| `/products/<slug>/` | 产品详情 | 图文、规格、联系按钮、相关产品 |
| `/categories/` | 分类总览 | 可选，简单列表 |
| `/categories/<slug>/` | 某分类产品 | 与 `/products/` 同一套布局，列表换成该分类 |
| `/manufacturers/` | 产品列表 | 右栏 = 供应商 |
| `/suppliers/<slug>/` | 某供应商产品 | 与 `/manufacturers/` 同一套布局 |
| `/about-us/` | 关于我们 | 单页 |
| `/blog/` | 旧博客 | 保留，不进导航 |

菜单配置（`hugo.toml`）：

```toml
[[menus.main]]
  name = 'Products'
  pageRef = '/'
  weight = 1
[[menus.main]]
  name = 'Manufacturers'
  pageRef = '/manufacturers'
  weight = 2
[[menus.main]]
  name = 'About-US'
  pageRef = '/about-us'
  weight = 3
```

---

## 3. 数据模型

### 3.1 一个产品 = 一个文件

`content/products/led-flood-light-100w.md`

```yaml
---
title: "LED Flood Light 100W"
date: 2026-12-20
draft: false
weight: 10                      # 列表默认排序（越小越前）
image: "/images/products/led-flood-100w.jpg"
gallery:                        # 可选，详情页图集
  - "/images/products/led-flood-100w-2.jpg"
summary: "IP66 outdoor flood light, 100W, 5-year warranty."
categories: ["LED Lighting"]    # 对应 taxonomy: category
suppliers: ["Shenzhen Bright Co."]  # 对应 taxonomy: supplier
specs:                          # 详情页规格表，键值对
  - label: "Power"
    value: "100W"
  - label: "Input"
    value: "AC 85-265V"
telegram: "http4629163171hitech"  # 可选，覆盖站点默认（handle）
whatsapp: "8618902847824"         # 可选，覆盖站点默认（纯数字）
---
正文（Markdown）：产品描述、应用场景、包装信息……
```

### 3.2 分类与供应商用 taxonomy

```toml
[taxonomies]
  category = 'categories'
  supplier = 'suppliers'
  tag = 'tags'
```

好处：分类页、供应商页、侧栏计数（`.Count`）、URL 全部由 Hugo 自动生成，不用手写任何聚合逻辑。

**注意**：分类名建议用英文（`LED Lighting` 而不是 `LED照明`），否则 URL 里会出现中文 slug。

### 3.3 联系方式放站点参数（已填入真实值）

```toml
[params.contact]
  person   = "Ms. Jamby Zhang"
  hotline  = "+86-13682461049"          # Global Service Hotline
  office   = "+86-13682461049"          # O：，目前与 hotline 同号
  email    = "sales@componentsindustry.com"
  skype    = "Jambyzhang"
  telegram = "http4629163171hitech"     # 由 https://t.me/http4629163171hitech 拆出的 handle
  whatsapp = "8618902847824"            # 由 008618902847824 规范化：去掉前导 00
  vk       = "https://vk.ru/im/channels/-241886043"
  address  = "RM 1904A, 19/F., LUCKY COMMERCIAL CENTRE, NO. 103 DES VOEUX ROAD WEST, HONGKONG."
```

- 产品卡片的 Telegram / WhatsApp 按钮读 `params.contact.telegram` / `.whatsapp`；产品 front matter 里写了 `telegram` / `whatsapp`（handle 或纯数字）则覆盖。
- 详情页的 Email 读 `params.contact.email`。
- About-US 页面完整展示以上全部字段：联系人、地址、Hotline、Office、WhatsApp、Telegram、Skype、VK、Email。
- 注意 `hotline` 与 `office` 是同一个号码，About 页合并成一行 `Tel / Hotline` 展示，除非之后给出第二个号码。
- `whatsapp` 以「纯数字国际格式」入库（`wa.me` 的规范写法），产品 front matter 里允许写 `+86 189-0284-7824` 这类原始写法，模板负责清洗。

### 3.4 分页配置

Hugo 0.172 里 `paginate = 10` 已废弃，改用：

```toml
[pagination]
  pagerSize = 12
```

---

## 4. 页面布局

### 4.1 Products 列表

```
┌───────────────────────────────────────────────────────────────────┐
│  Products        Manufacturers        About-US        [🌙]        │
├──────────────────────────────────┬────────────────────────────────┤
│  ┌────────────────────────────┐  │  Categories                    │
│  │ 🔍 Search products…        │  │  ─────────────────────────     │
│  └────────────────────────────┘  │  All products            128   │
│                                  │  LED Lighting             42   │
│  ┌──────────────────────────┐    │  Solar Panels             31   │
│  │ ┌────┐ Title             │    │  Hardware                 55   │
│  │ │img │ one-line summary  │    │                                │
│  │ └────┘        [tg] [wa]  │    │                                │
│  └──────────────────────────┘    │                                │
│  ┌──────────────────────────┐    │                                │
│  │ …                        │    │                                │
│  └──────────────────────────┘    │                                │
│                                  │                                │
│  ‹ Prev   1 2 3 … 11   Next ›    │                                │
│  128 items                       │                                │
└──────────────────────────────────┴────────────────────────────────┘
```

- 栅格：`grid-template-columns: minmax(0,1fr) 24rem`，间距 3rem；`max-width: 96rem` 居中。
- 卡片：左图（`aspect-ratio: 4/3`，`object-fit: cover`）右文；右上角标题可点，右下角 Telegram / WhatsApp 两个圆形图标按钮，`aria-label` 写清楚。
- 右栏在 ≤768px 时移到列表上方，用 `<details open>` 做可折叠，避免手机端先滚一屏侧栏。

### 4.2 Manufacturers 列表

和 4.1 完全同一套模板，唯一区别是右栏数据源从 `site.Taxonomies.categories` 换成 `site.Taxonomies.suppliers`，标题从 `Categories` 换成 `Suppliers`。

> 实现上：一个 `layouts/partials/catalog/layout.html` 接收 `dict "ctx" . "facet" "categories"`，两个页面各传一个值，避免复制两份模板。

### 4.3 产品详情

```
Home / Products / LED Lighting / LED Flood Light 100W      ← 面包屑

┌──────────────────┬──────────────────────────────────────┐
│                  │  LED Flood Light 100W                │
│   主图（可点放大） │  LED Lighting · Shenzhen Bright Co.  │
│   ○ ○ ○ 缩略图    │  IP66 outdoor flood light…           │
│                  │  [ Telegram ]  [ WhatsApp ]  [ Email ]│
├──────────────────┴──────────────────────────────────────┤
│  Specifications                                          │
│  Power       100W                                        │
│  Input       AC 85-265V                                  │
├──────────────────────────────────────────────────────────┤
│  正文 Markdown                                            │
├──────────────────────────────────────────────────────────┤
│  Related products（同分类，最多 4 个）                      │
└──────────────────────────────────────────────────────────┘
```

- 主图沿用主题已有的 medium-zoom（`enableImgZooming = true` 已开）。
- 面包屑用 `.Parent` / `.GetTerms` 生成。

### 4.4 About-US

单页四段：

```
About Us / Contact
─────────────────
1. 公司介绍（.Content，英文）
2. 我们能做什么（3–4 条）
3. 联系方式卡片（真实信息，来自 params.contact）
   ┌──────────────────────┬──────────────────────┐
   │ Company Address      │ Global Service Hotline│
   │ RM 1904A, 19/F., …   │ +86-13682461049       │
   ├──────────────────────┼──────────────────────┤
   │ Contact              │ Office               │
   │ Ms. Jamby Zhang      │ +86-13682461049      │
   ├──────────────────────┼──────────────────────┤
   │ WhatsApp  [按钮]      │ Telegram  [按钮]     │
   │ Skype: Jambyzhang    │ VK  [按钮]           │
   │ Email: sales@…       │                      │
   └──────────────────────┴──────────────────────┘
4. 底部 CTA：Send us a message（mailto）+ Chat on WhatsApp / Telegram
```

- Hotline 与 Office 同号，合并为一行 `Tel / Hotline: +86-13682461049`。
- 地址允许换行显示；`Skype` 用 `skype:Jambyzhang?chat`；`VK` 用原链接新窗口打开；`Email` 用 `mailto:sales@componentsindustry.com`。

---

## 5. 交互细节

### 5.1 搜索

- 输入即过滤，不跳页、不刷新；输入框在列表上方。
- 索引 = 当前页面上下文（`/` 全部、`/categories/x/` 该分类、`/suppliers/y/` 该供应商）的**全部**产品，以 `<script type="application/json" id="catalog-index">` 内嵌，避免额外请求。
- 匹配字段：`title` + `summary` + 分类名 + 供应商名；不区分大小写，多关键词按 AND。
- 有搜索词时：隐藏分页、隐藏服务端渲染的卡片，显示前端渲染结果 + `N results`；清空后恢复原列表（不重新请求）。
- 结果超过 50 条时只显示 50 条并提示「继续输入以缩小范围」。
- 无 JS 时：搜索框隐藏（`<noscript>` 里不渲染），列表和分页照常工作 —— 这是静态站的降级底线。

### 5.2 分类 / 供应商点击

- 链接直接指向 `/categories/<slug>/`、`/suppliers/<slug>/`，整页跳转。
- 当前项高亮（`aria-current="page"`）。
- 侧栏每项右侧显示数量（`.Count`）。
- 首项固定 `All products` → 回到 `/`（分类侧栏）或 `/manufacturers/`（供应商侧栏）。

### 5.3 分页

`上一页 | 页码 | 下一页 | 总数` 的自定义分页条：

```html
‹ Prev   1  2  3  …  11   Next ›     128 items
```

- 页码窗口：当前页 ±2，首尾页永远显示，中间用 `…` 省略（Hugo `.Paginator.Pagers` 里自己算）。
- 第一页时 Prev 禁用（灰色不可点），最后一页时 Next 禁用。
- 总数取 `.Paginator.TotalNumberOfElements`。

### 5.4 Telegram / WhatsApp / 其他渠道（真实值）

```
https://t.me/http4629163171hitech?text=<urlquery "Hi, I'm interested in \"<title>\" — <permalink>">
https://wa.me/8618902847824?text=<同上>
mailto:sales@componentsindustry.com?subject=<urlquery "Inquiry: <title>">
skype:Jambyzhang?chat
```

- 参数来源 `params.contact`（见 3.3）：`telegram` 存 handle，`whatsapp` 存纯数字。产品 front matter 可覆盖。
- 新窗口打开：`target="_blank" rel="noopener noreferrer"`（`mailto:`/`skype:` 不需要）。
- 图标用内联 SVG（不引第三方图标库）。
- **列表卡片**只放 Telegram + WhatsApp 两个圆按钮（按需求）；**详情页**放 Telegram / WhatsApp / Email 三个；**About-US** 放全部：WhatsApp、Telegram、Email、Skype、VK、Hotline。
- `whatsapp` 入库前清洗：去掉 `+`、空格、短横线，`00` 开头的国际前缀去掉（`008618902847824` → `8618902847824`）。
- `VK` 链接 `https://vk.ru/im/channels/-241886043` 是频道，原样使用。

---

## 6. 技术实现与文件清单

### 6.1 改配置 `hugo.toml`

- 菜单换成三项（Products → `/`，Manufacturers → `/manufacturers`，About-US → `/about-us`）。
- `title` / `brand` 换成真实站名（先占位 + TODO）；`baseURL` 留 TODO，上线前换成真实域名。
- 新增 `[taxonomies] category / supplier`。
- 新增 `[params.contact]`（person / hotline / office / email / skype / telegram / whatsapp / vk / address，真实值见 3.3）。
- `paginate = 10` → `[pagination] pagerSize = 12`。
- `[[menus.main]]` 里删掉 文章 / 标签 / 归档 / 留言板。

### 6.2 内容

```
content/
  _index.md                     # 首页（= 产品列表），aliases: ["/products/"]
  products/_index.md            # _build.render: never，避免和首页重复
  products/<slug>.md × N        # 先做 12 条种子数据
  manufacturers/_index.md       # 标题 Manufacturers，模板走 layouts/manufacturers/list.html
  about-us.md                   # 标题 About-US，layout: about
  blog/…                        # 不动
```

> `/manufacturers/` 需要是一个真实 section 才能有 `_index.md`，但产品页面不应该在它下面重复一份。方案：`content/manufacturers/_index.md` 只做壳，列表数据从 `where site.RegularPages "Section" "products"` 取，不会产生重复 URL。

### 6.3 模板（项目级覆盖，不动 submodule）

```
layouts/
  home.html                             # 根路径 = 产品列表（facet: categories）
  manufacturers/list.html               # 产品列表（facet: suppliers）
  products/single.html                  # 详情页
  categories/term.html                  # 分类页 → 复用列表布局
  suppliers/term.html                   # 供应商页 → 复用列表布局
  _default/about.html                   # 关于我们
  _default/list.html, blog/list.html    # 覆盖主题的 .Params.title 弃用写法
  partials/catalog/layout.html          # 左右栅格主结构（facet 参数）
  partials/catalog/card.html            # 产品卡片 + 联系按钮
  partials/catalog/sidebar.html         # 分类/供应商侧栏
  partials/catalog/pagination.html      # 自定义分页条
  partials/catalog/search.html          # 搜索框 + JSON 索引
  partials/catalog/breadcrumb.html      # 面包屑
  partials/catalog/contact.html         # Telegram/WhatsApp/Email 按钮组
```

### 6.4 样式

- 复制 `themes/hugo-theme-ladder/assets/scss/app.scss` 到 `assets/scss/app.scss`，末尾加 `@import "catalog";`。
  （Hugo 的资源查找是「项目优先」，同名文件会整体覆盖主题版本，所以必须复制一份再追加，而不是新建。）
- 新建 `assets/scss/_catalog.scss`：栅格、卡片、侧栏、分页条、按钮、响应式。
- 复用主题变量（`$fg-color`、`$gray-200`、`$font-highlight-color`），暗色模式跟随主题的 `[data-dark-mode]` 规则，不新造色板。

### 6.5 脚本

- 新建 `assets/js/catalog.js`（约 120 行，原生 JS，无依赖）：搜索过滤 + 前端渲染卡片 + 清空恢复 + 详情页主图切换。
- 在列表页布局末尾用 `resources.Get "js/catalog.js" | js.Build | minify | fingerprint` 引入，只在目录页加载，不影响博客页。

### 6.6 静态资源

```
static/images/products/…    # 种子产品图（先用占位图，尺寸统一 1200×900）
```

---

## 7. 实施步骤

| 阶段 | 做什么 | 完成标志 |
| --- | --- | --- |
| 1 | 配置：菜单、taxonomy、params、pagination；建 3 个 section 壳页面 | 导航三项可点，`/products/` 等返回 200 |
| 2 | 列表页：栅格、卡片、侧栏、分页条 | 种子数据能在两栏布局里正常显示、能翻页 |
| 3 | 详情页 + 面包屑 + 规格表 + 相关产品 | 点卡片能进详情，返回正常 |
| 4 | 联系按钮（Telegram/WhatsApp/Email） | 链接格式正确，新窗口打开 |
| 5 | 搜索（内嵌索引 + JS 过滤） | 输入即时过滤，清空恢复，无 JS 时列表仍可用 |
| 6 | About-US 单页 | 内容完整，联系卡片可点 |
| 7 | 响应式 + 暗色模式 + 视觉打磨 | 375px / 768px / 1280px 三档都正常，暗色下无白块 |
| 8 | 种子数据 12 条 + 验收 | 见第 9 节 |

---

## 8. 风险与取舍

1. **主题已停止维护**（README 明写迁移到 nextjs-blog-template）。我们只覆盖模板、不碰 submodule，短期没风险；但 Hugo 以后升级，主题里 `.Params.title` 这类旧写法会陆续报错 —— 本轮顺手把列表模板换掉，等于绕开一处。
2. **前端搜索的数据量**：内嵌 JSON 在 300 条以内（约 100KB 未压缩）没问题；上千条要改成独立 `index.json` 按需拉取 + 分片。现在按 300 条设计，留好切换点。
3. **JS 关闭 / 爬虫**：列表、分页、分类页全部服务端渲染，搜索只是增强。搜索引擎看到的是完整列表，不吃亏。
4. **图片**：Hugo 的图片处理需要图片真实存在，占位图先统一尺寸，避免布局跳动。
5. **分类 URL 用中文**：如果分类名用中文，URL 会出现百分号编码。建议英文分类名。
6. **分页页码窗口**：Hugo 的 `.Paginator` 只暴露 `Pagers`，省略号逻辑要自己写，属于本轮唯一有点绕的模板代码。

---

## 9. 验收标准

- [ ] 导航只有 Products / Manufacturers / About-US 三项，移动端汉堡菜单正常；Products 指向 `/`。
- [ ] `/`：搜索框在上、产品列表居中、分页条在下列出「Prev / 页码 / Next / 总数」，右栏分类带数量；`/page/2/` 正常。
- [ ] `/products/` 跳转到 `/`（不出现两份相同的列表）。
- [ ] `/manufacturers/`：同样结构，右栏是供应商。
- [ ] 点任一产品 → 详情页（图、标题、分类/供应商、规格、正文、联系按钮、相关产品）。
- [ ] 点分类 → `/categories/<slug>/`，只显示该分类产品，分页正常，侧栏当前项高亮。
- [ ] 点供应商 → `/suppliers/<slug>/`，只显示该供应商产品。
- [ ] 每个产品卡片右侧 Telegram / WhatsApp 按钮可点，跳转带预填文案。
- [ ] 搜索输入即过滤，清空即恢复；禁用 JS 后列表和分页仍可用。
- [ ] `/about-us/` 内容完整：地址、联系人 Ms. Jamby Zhang、Hotline、Office、Email、WhatsApp、Telegram、Skype、VK 全部在页面上，链接可点。
- [ ] 卡片/详情页按钮实际指向：`t.me/http4629163171hitech`、`wa.me/8618902847824`、`mailto:sales@componentsindustry.com`。
- [ ] 375px / 768px / 1280px 三档布局正常；暗色模式无白底、无对比度问题。
- [ ] `hugo` 构建 0 error（Dart Sass 的 `@import` deprecation 警告属于主题遗留，可接受）。

---

## 10. 还需要你提供的素材（不阻塞开工）

- **站点名 / 公司名**：`title`、`brand`、`site.webmanifest` 的 `name` 用哪个？（邮箱域名是 `componentsindustry.com`，如果公司就叫 Components Industry 我就用它，当前先占位 `Hitech Electronics Components`。）
- **正式域名**：`baseURL` 现在是 `https://example.org/`，上线前必须给真实值（影响 canonical / sitemap / RSS）。
- 产品分类清单（英文名）。
- 供应商清单。
- 产品图片（没有就先用占位图，结构先跑通）。

其余联系方式已按真实值写入 3.3，开工即生效。

---

## 11. 顺带修复项（对应决策 8）

| 问题 | 现状 | 修法 |
| --- | --- | --- |
| `.gitignore` 编码损坏 | 第 9 行 `# 依赖与临时文�?node_modules/` 把 `node_modules/` 吞进了注释，实际没被忽略 | 整行重写为 `# 依赖与临时文件` + `node_modules/`，并补 `.opencode/` |
| `paginate` 已废弃 | `hugo.toml` 里 `paginate = 10` | 换成 `[pagination] pagerSize = 12` |
| 模板字段废弃 | 主题 `_default/list.html`、`blog/list.html` 用 `.Params.title` | 项目级复制这两个模板，改成 `.Title`（不动 submodule） |
| 站名占位 | `title`/`brand`/`site.webmanifest` 还是 `My New Hugo Project` | 统一成真实站名（先占位 `Hitech Electronics Components` + TODO） |
| `baseURL` 占位 | 还是 `https://example.org/` | 留 TODO，上线前必须换成真实域名（影响 canonical/sitemap/RSS） |
| 仓库没有首个提交 | submodule 已 add，其余全未跟踪 | 每个任务结束提交一次，第一个任务即产生首个 commit |
| SCSS `@import` 警告 | 主题 14 个 scss 文件用 `@import` | **本轮不改**：改成 `@use` 要重构主题全部变量作用域，风险大于收益，属主题遗留技术债，记录在案 |

实施计划（同目录 `2026-12-20-products-catalog-implementation.md`）把这些修复拆进了 Task 1 和 Task 8。
