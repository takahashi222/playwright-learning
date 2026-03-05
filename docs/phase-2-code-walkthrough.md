# 阶段 2 代码解剖：从静态数据切到 API

## 1. 阶段 1 -> 阶段 2 的关键变化

核心变化只有一句话：  
“页面显示逻辑不变，数据来源从本地数组升级为 API。”

你会看到这些文件是主改动：

1. `api/products.js`（新增）
2. `site/assets/js/render-products.js`（主数据源改为 `/api/products`）
3. `vercel.json`（新增路由规则）
4. `scripts/local-server.js`（本地一体服务，模拟线上结构）

---

## 2. `api/products.js`

它定义了公开接口：

1. 仅允许 `GET`
2. 返回 `Product[]`
3. 设置 `Content-Type: application/json`

典型代码：

```js
if (req.method !== "GET") {
  res.setHeader("Allow", "GET");
  res.statusCode = 405;
}
```

这段是在明确接口约束，防止调用方乱用方法。

---

## 3. `render-products.js` 的数据源切换

典型代码：

```js
const response = await fetchWithTimeout("/api/products");
```

对比阶段 1：

1. 以前：直接用静态数组
2. 现在：优先 API，失败才 fallback

这种“主链路 + 兜底链路”很适合教学和渐进升级。

---

## 4. `vercel.json` 在做什么

它把访问路径映射到真实文件：

1. `/` -> `site/index.html`
2. `/products` -> `site/products.html`
3. `/assets/*` -> `site/assets/*`

这让你的 URL 更干净，不需要对用户暴露 `site/` 目录结构。

---

## 5. 为什么新增 `scripts/local-server.js`

你本地要同时验证：

1. 前端页面
2. API 接口

只跑静态服务器做不到这点，所以加一个最小 Node HTTP 服务，统一挂载：

1. `/products`
2. `/api/products`

这样本地行为更接近 Vercel 线上行为。

---

## 6. 阶段 2 的 API 合约如何验证

脚本：`scripts/check-api.js`

运行：

```bash
npm run serve:full
npm run check:api
```

它会检查：

1. 状态码是否成功
2. 返回值是否数组
3. 首条数据是否包含 `id/title/price/currency/category/rating/url`

---

## 7. 回归验证要点

当你修改 API 后，至少做两类回归：

1. 页面视觉回归：卡片是否照常渲染
2. 结构回归：`Product` 字段是否保持契约一致
