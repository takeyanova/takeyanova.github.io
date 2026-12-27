# 部署与写作指南（GitHub Pages + Sveltia CMS）

本项目已完整配置 **GitHub Actions 自动部署到 GitHub Pages** 以及 **Sveltia CMS (`/admin/`) 网页端 Markdown 写作后台**（使用 GitHub Fine-grained PAT 直连，无需 OAuth 服务端代理）。

---

## 一、首次上线手动操作清单

### 1. 创建仓库并修改一处配置
- 推荐新建**个人主页仓库**，仓库名固定为 `<你的GitHub用户名>.github.io`（地址直接是 `https://<你的GitHub用户名>.github.io`，无需子路径 `base`）。
  - 若使用普通项目仓库（如 `<用户名>/homeweb`），GitHub Actions 会自动识别并注入 `BASE_PATH=/homeweb`，但请同步把 `public/admin/config.yml` 里的 `public_folder` 改为 `/homeweb/images/uploads`。
- 修改 [public/admin/config.yml](public/admin/config.yml) 中的 `repo:` 为你的 `<你的GitHub用户名>/<你的仓库名>`（并把 `astro.config.mjs` 里的默认 fallback 域名改成你自己的地址，可选）。
- 推送代码到你自己的仓库：
  ```bash
  git remote set-url origin https://github.com/<你的GitHub用户名>/<你的仓库名>.git
  git add .
  git commit -m "feat: setup Gemini theme, Sveltia CMS and GitHub Pages"
  git push -u origin main
  ```

### 2. 在 GitHub 开启 Pages（选择 GitHub Actions）
1. 打开你的 GitHub 仓库 → 点击顶部 **Settings**。
2. 左侧菜单点击 **Pages**。
3. 在 **Build and deployment → Source** 下拉框中，选择 **GitHub Actions**。
4. 切到顶部 **Actions** 标签页，等待 `Deploy to GitHub Pages` 工作流跑绿（首次约 1–2 分钟），完成后即可访问你的站点！

### 3. 生成最小权限 Fine-grained PAT（用于 `/admin/` 登录）
1. 点击 GitHub 右上角头像 → **Settings** → 左侧最下方 **Developer settings**。
2. 展开 **Personal access tokens** → 点击 **Fine-grained tokens** → **Generate new token**。
3. 填写最小权限配置：
   - **Token name**：如 `blog-sveltia-cms`
   - **Expiration**：建议 90 天或自定义（到期续换更安全）
   - **Repository access**：选择 **Only select repositories** → **仅勾选你这一个博客仓库**
   - **Permissions → Repository permissions**：
     - **Contents**：选择 **Read and write**（其余权限全部保持 `No access`！）
4. 点击底部 **Generate token**，立刻复制保存（页面关闭后无法再次查看）。

### 4. 在网页端直接写 Markdown
- **线上写作**：访问 `https://<你的GitHub用户名>.github.io/admin/` → 点击 **「使用访问令牌登录」** → 粘贴刚才生成的 PAT。保存文章/上传图片后，GitHub Actions 会在约 1 分钟内自动重新构建（含 Pagefind 搜索）并上线。
- **本地调试**：本地运行 `pnpm dev` 后用 Chrome / Edge 打开 `http://localhost:4321/admin/` → 点击 **「使用本地仓库」** → 选择本机项目目录，免 Token 即可测试写文章和编辑档案。
