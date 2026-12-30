# Bohang Li 的个人网站

网站由 Eleventy 生成静态 HTML。发布第一篇文章后，首页自动显示最新文章（最多三篇），博客页启用分类和搜索。About 页面只保留简短介绍和博客入口。网站不加载第三方访客统计脚本。

## 本地预览

使用 Node.js 22 和 npm。在项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

开发服务器默认使用 http://localhost:8080/ 。运行 `npm test` 会重新生成 `dist/` 并检查站点地图、页面正文、站内链接、文章列表、RSS 和结构化数据。不要直接编辑构建目录。

## 写文章

在 `src/blog/` 下新建一个 Markdown 文件，例如 `search-notes.md`。文件名决定网址 `/blog/search-notes/`，建议使用简短的英文小写单词和连字符。发布后尽量不改文件名。

```markdown
---
title: "两种搜索排序的对比"
description: "用同一组查询比较两种排序方法，并记录失败案例。"
date: 2026-12-29
category: Experiment
tags: [search, ranking]
lang: zh-CN
draft: true
---

先交代要验证的问题。

## 实验设计

说明样本、指标和复现步骤。
```

- 用实际发布日期替换 `date`。日期只决定排序，没有定时发布功能。
- 用 `Experiment` 表示实验，用 `Thought` 表示随笔。英语文章可省略 `lang`。
- 分类会自动显示为 `#experiments` 或 `#thoughts`。用可选的 `tags` 列表添加主题，点击正文标题下的标签可筛选文章。
- `draft: true` 会让构建跳过文章。需要本地查看时改成 `false`，或删掉该行。提交到公开仓库的 Markdown 源码对所有人可见，包括草稿。
- `art` 可选，内置 `search`、`image` 和 `idea` 三款缩略图。也可在 `src/assets/` 下添加新的 SVG，将文件名去掉扩展名填入 `art`。
- 支持 Markdown 表格、代码块和插图。把图片放在 `src/assets/`，正文使用 `![图注](/assets/example.webp)`。

## 修改个人信息

- `src/index.njk` 和 `src/about.njk` 包含个人介绍。
- `src/_data/site.json` 保存域名、邮箱和社交链接。
- `src/_includes/base.njk` 包含导航和结构化数据。
- 网站图标的原稿是 `src/assets/point.svg`。更换时同步导出 `src/favicon.png`（96×96）和 `src/favicon.ico`（16、32、48、96 像素），保留这两个文件名。首页曲面插图位于 `src/assets/surface.svg`。

## 发布与索引

仓库沿用 GitHub Pages。推送到 `master` 后，GitHub Actions 运行测试，成功后部署 `dist/`。其他分支不会触发上线。新增公开文章自动进入博客、RSS 和站点地图。

旧站首页返回 200，允许抓取，初始 HTML 没有正文。新版直接输出正文和链接，为每页提供独立标题、描述和规范网址。旧版首页的 `#experience`、`#projects` 和 `#skills` 在启用 JavaScript 时会跳转到 About 页面。

上线后，在 [Google Search Console](https://search.google.com/search-console/) 里选择或验证 `https://bohangl.github.io/`，提交 `https://bohangl.github.io/sitemap.xml`。使用[网址检查](https://support.google.com/webmasters/answer/9012289?hl=zh-Hans)分别检查首页和一篇文章，查看抓取状态、Google 选择的规范网址和实际测试的 HTML，再按需请求编入索引。[满足抓取和索引技术条件](https://developers.google.com/search/docs/essentials/technical)仍不能保证收录。
