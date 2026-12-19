# BlackWhiteAIPhoto — Black & White AI Photo Trend MVP

基于 2026 年 12 月 Google Trends 全球飙升词（`black and white ai photo trend`、`black and white ai photo trend prompt`、`how to do the ai photo trend on facebook`）打造的极轻量出海工具站 MVP。

## 核心特点（零成本冷启动）
- **Instant B&W Studio（纯前端 Canvas 暗房引擎）**：100% 浏览器本地处理，零 API/服务器成本、无水印导出高清 PNG，内置 4 套爆款风格预设（TIME Editorial / Dramatic Noir / Name Magazine / 35mm Leica Film）、平台比例裁剪（4:5 / 1:1 / 9:16）、极简英文名字排版叠加。
- **Viral Prompt Builder（提示词定制器）**：一键生成锁脸版 ChatGPT / Google Gemini / Midjourney 爆款提示词，精准承接 `...prompt` 搜索流量。
- **SEO & GEO 优化**：内置 `sitemap.xml`、`robots.txt`、OpenGraph 社交卡片、`WebApplication + HowTo + FAQPage` JSON-LD 结构化数据，便于 Google 检索与 ChatGPT 引用。
- **商业化预留**：内置 Pro AI 湿发重绘入口（`/api/ai-transform`）和 Early Access 邮箱收集，有自然流量后填入 `FAL_KEY` 或 `OPENAI_API_KEY` + 接入 Creem/Stripe 即可无缝变现。

## 本地运行
```bash
npm install
npm run dev
```

## 2 分钟上线到 Vercel
1. 将本项目推送到你的 GitHub 仓库。
2. 打开 [vercel.com](https://vercel.com) → Import Git Repository → 一键 Deploy（零环境变量即可跑）。
3. 买下 `.com` 域名（如 `blackwhiteaiphoto.com` / `bwaiphototrend.com`，在 Cloudflare Registrar / Porkbun 约 $10/年），在 Vercel Domains 里绑定，并设置环境变量 `NEXT_PUBLIC_SITE_URL=https://你的域名`。
4. 提交站点到 **Google Search Console**（提交 `/sitemap.xml`）和 **Bing Webmaster Tools**，开始观察自然搜索展示与点击！
