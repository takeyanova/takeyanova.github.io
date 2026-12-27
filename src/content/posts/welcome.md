---
title: 欢迎来到我的个人空间（以及网页端写作指南）
published: 2026-12-27
description: 采用 Gemini 极简产品壳视觉风格重构，基于 Astro 纯静态生成、GitHub Pages 自动部署，并内置自托管 Sveltia CMS 网页 Markdown 写作后台。
tags: [建站, Astro, 指南]
category: 建站记录
draft: false
---

欢迎来到我的个人空间。这里是我的文章记录、个人档案与长期打磨的数字实验田。

## 本站结构

1. **首页与文章**：打开首页即可通过居中搜索胶囊检索全站文章与作品清单；平时在 X（Twitter）或其他地方看到好文字，也可以直接整理进文章里沉淀下来。
2. **个人档案（`/profile/`）**：记录我长期喜欢的音乐人/企划（本命初星学园、日系电音与乐队）、动漫、小说与游戏清单，并预留了音乐播放器接口。
3. **网页写作后台（`/admin/`）**：无需手动打开 GitHub 改代码，直接访问 `/admin/` 并用 **GitHub Fine-grained PAT** 登录即可在浏览器写 Markdown、拖拽上传图片、编辑个人档案与关于页；每次保存后 GitHub Actions 会自动重新构建（含 Pagefind 搜索索引）并发布到 GitHub Pages。

## 为什么选择 Astro + GitHub Pages？

- **极速与安全**：Astro 输出纯静态 HTML/CSS，无后台数据库与传统服务攻击面，免费自带 HTTPS。
- **零额外依赖**：无需单独配置 OAuth 服务端代理，也无需绑定支付方式。
- **数据完全归你所有**：所有文章与档案均以标准 `.md` / `.json` 文件存在你自己的 GitHub 仓库里，随时可备份、可迁移。
