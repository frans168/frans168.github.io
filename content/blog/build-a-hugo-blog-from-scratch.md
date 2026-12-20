---
title: "用 Hugo 搭一个属于自己的博客：一次完整的踩坑记录"
date: 2026-12-17 22:00:00
tags: ["hugo", "博客搭建"]
series: ["建站笔记"]
---

写下这篇文章的时候，这个站点刚刚第一次成功渲染出来。从一行配置都没有，到导航、样式、RSS 全部正常工作，中间其实并不顺利。我把过程完整记录下来，既作为这个博客的第一篇正式文章，也给同样想搭博客的朋友留一份参考。

<!--more-->

## 为什么选择 Hugo

静态博客生成器有好几个常见选择：Hexo 生态成熟、插件多；Jekyll 是 GitHub Pages 的官方方案；Hugo 则以构建速度著称。对于我这种内容不多、又不想被 Node.js 依赖链折腾的人来说，Hugo 的优势很直接：

- **单个可执行文件**，不需要安装运行时；
- **构建速度极快**，几十篇文章通常在一秒内完成；
- **主题质量高**，比如本站使用的 [Ladder](https://github.com/guangzhengli/hugo-theme-ladder) 主题，风格干净，专注阅读体验。

安装只需要一条命令：

```bash
hugo new site fafablog
cd fafablog
git submodule add https://github.com/guangzhengli/hugo-theme-ladder themes/hugo-theme-ladder
```

然后在 `hugo.toml` 里指定主题，一个最小可用的站点就诞生了。但"能启动"和"能用"之间，还有一段距离。

## 第一个坑：Dart Sass

主题的样式是用 SCSS 写的，第一次执行 `hugo` 直接报错：

> TOCSS-DART: failed to transform "/scss/app.scss": Dart Sass not found

一开始我以为是安装的 Hugo 版本不对，想着换成 Extended 版本就能解决。查了源码才发现，新版 Hugo 早就放弃了内置的 LibSass，统一改为调用外部的 Dart Sass 可执行文件。也就是说，无论装哪个版本，都必须单独提供 `sass` 命令。

解决办法很简单，在 PATH 中放一个可用的 Dart Sass 即可：

```bash
npm install sass-embedded
# 将 dart-sass 目录加入 PATH，或在 Hugo 中设置 DART_SASS_BINARY
```

配置完成后再运行，样式一次性编译成功。这件事给我的教训是：**看到报错先读原文**，比凭经验猜要快得多。

## 第二个坑：模板与 Hugo 版本的兼容

样式通过之后，新的问题又出现了。构建在生成 RSS 时失败，原因是主题模板里还在使用 `.Site.Author` 这样的旧字段，而新版本 Hugo 已经移除了它。这类问题在静态站点里很常见：主题更新往往滞后于核心版本。

处理方式并不复杂，在项目自己的 `layouts/` 目录下放一份覆盖模板即可：

```text
layouts/_default/rss.xml   # 覆盖主题的同名模板
layouts/partials/common/icon.html
```

Hugo 的模板查找顺序是**项目目录优先，主题目录兜底**。只要路径和文件名一致，项目里的文件就会生效，完全不需要修改 submodule 中的主题源码。这一点非常重要——它意味着你可以放心地通过 `git submodule update` 升级主题，而不必担心改动丢失。

## 第三个坑：Manifest 语法错误

浏览器控制台里出现了一行报错：`Manifest: Line 1, column 1, Syntax error`。

排查后发现，主题把 `<link rel="manifest">` 的地址直接指向了头像图片 `/images/avatar.png`。浏览器尝试把 PNG 当作 JSON 解析，自然立刻失败。正确的做法是提供一个真正的 `site.webmanifest` 文件：

```json
{
  "name": "fafablog",
  "icons": [{ "src": "/images/avatar.png", "sizes": "192x192", "type": "image/png" }],
  "start_url": "/",
  "display": "standalone"
}
```

虽然这个错误不影响页面显示，但每打开一次控制台都看到红字，实在不舒服。顺手修掉它，也算对细节的一点交代。

## 现状与下一步

目前站点的状态大致如下：

| 项目 | 状态 |
| --- | --- |
| 首页与导航 | 正常 |
| 样式与暗色模式 | 正常 |
| 文章 / 标签 / 归档 / 留言板 | 页面可用 |
| 评论系统 | 未配置 |
| 站点统计 | 未配置 |
| 自定义域名 | 未配置 |

接下来最值得优先处理的是评论系统和统计，这两项都只需要在 `hugo.toml` 里填写几行配置就能启用。再往后是内容本身——一个博客真正的价值从来不在主题多漂亮、构建多快，而在于是否持续写下有价值的东西。

所以，就从这篇开始吧。
