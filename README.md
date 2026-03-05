# 三阶段实战：从零建站到 Playwright 抓取

这是一个面向网页新手的实战项目。你会在同一个仓库里完成三件事：

1. 阶段 1：从零搭建可运行静态网页（商品列表）
2. 阶段 2：加入最小后端 API，并理解公网部署、托管、域名和 IP
3. 阶段 3：使用 Playwright 抓取数据（自建站 + 公开练习站点）

---

## 目录结构

```text
.
├─ api/
│  └─ products.js
├─ docs/
│  ├─ phase-1-concepts.md
│  ├─ phase-1-code-walkthrough.md
│  ├─ phase-2-concepts.md
│  ├─ phase-2-code-walkthrough.md
│  ├─ phase-3-concepts.md
│  └─ phase-3-code-walkthrough.md
├─ outputs/
├─ scripts/
│  ├─ check-api.js
│  ├─ local-server.js
│  ├─ scrape-common.js
│  ├─ scrape-public-site.js
│  └─ scrape-self-site.js
├─ site/
│  ├─ index.html
│  ├─ products.html
│  └─ assets/
│     ├─ css/main.css
│     └─ js/
│        ├─ main.js
│        ├─ products.js
│        └─ render-products.js
├─ tests/
│  └─ scraping.spec.js
├─ .env.example
├─ package.json
├─ playwright.config.js
└─ vercel.json
```

---

## 前置环境

1. Node.js >= 18（你当前是 v24，已满足）
2. npm >= 9（你当前是 11+，已满足）
3. Git（用于提交和连接 Vercel）
4. 浏览器（查看页面）

安装依赖：

```bash
npm install
```

安装 Playwright 浏览器内核（首次需要）：

```bash
npx playwright install chromium
```

---

## 阶段 1：本地静态网页

仅启动静态站（阶段 1 学习优先）：

```bash
npm run serve
```

默认地址：`http://127.0.0.1:4173`

说明：

1. 这个命令只提供静态文件，不会提供 `/api/products`。
2. 页面会先尝试请求 API，失败后自动回退到 `site/assets/js/products.js` 静态数据。

---

## 阶段 2：本地全栈与公网部署准备

启动“静态页面 + API”一体服务：

```bash
npm run serve:full
```

默认地址：`http://127.0.0.1:3000`

你可以验证：

1. 页面：`http://127.0.0.1:3000/products`
2. API：`http://127.0.0.1:3000/api/products`

API 合约检查：

```bash
npm run check:api
```

---

## 阶段 2：部署到 Vercel（GitHub 自动部署）

### 1) 推送到 GitHub

```bash
git init
git add .
git commit -m "feat: three-phase web + playwright learning project"
git branch -M main
git remote add origin <你的仓库地址>
git push -u origin main
```

### 2) 在 Vercel 创建项目

1. 登录 Vercel，点击 `Add New... -> Project`
2. 选择该 GitHub 仓库并导入
3. 保持默认构建设置（本项目不需要额外构建命令）
4. 部署完成后会得到 `*.vercel.app` 子域名

### 3) 公网验证

1. 打开 `https://<your-project>.vercel.app/products`
2. 打开 `https://<your-project>.vercel.app/api/products`

### 4) 回滚

Vercel 项目页面 `Deployments` 列表中，选一个历史版本点击 `Promote to Production` 即可回滚。

---

## 域名、DNS、IP 的快速实操

不买域名也可以先理解：

```bash
nslookup <your-project>.vercel.app
```

你会看到域名解析到 Vercel 的网络地址。这个地址不是你本机 IP，因为公网访问终点是托管平台（CDN/边缘网络 + Serverless），不是你电脑。

若以后绑定自定义域名，通常做两类记录：

1. `A` 记录：域名 -> IPv4 地址
2. `CNAME` 记录：子域名 -> 平台提供的目标域名

---

## 阶段 3：Playwright 抓取

### 抓取自建站

确保本地全栈服务已启动（`npm run serve:full`），再执行：

```bash
npm run scrape:self
```

输出：`outputs/self-site-products.json`

### 抓取公开练习站点

```bash
npm run scrape:public
```

输出：`outputs/public-books-products.json`

脚本会先读取 `robots.txt`，如果发现全站禁止抓取会停止执行。

### 自动化测试

```bash
npm run test:scraping
```

---

## 学习文档入口

1. 阶段 1 概念：`docs/phase-1-concepts.md`
2. 阶段 1 代码解剖：`docs/phase-1-code-walkthrough.md`
3. 阶段 2 概念：`docs/phase-2-concepts.md`
4. 阶段 2 代码解剖：`docs/phase-2-code-walkthrough.md`
5. 阶段 3 概念：`docs/phase-3-concepts.md`
6. 阶段 3 代码解剖：`docs/phase-3-code-walkthrough.md`

---

## 常见问题

1. `npm run serve` 下页面出现 API 报错  
   这是预期行为，页面会回退到静态数据。要验证 API 请用 `npm run serve:full`。

2. `scrape` 脚本提示浏览器未安装  
   先执行 `npx playwright install chromium`。

3. Vercel 页面 404  
   检查 `vercel.json` 是否提交、部署是否用最新 commit。
