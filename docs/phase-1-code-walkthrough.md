# 阶段 1 代码解剖：静态商品页是怎么跑起来的

## 1. `site/products.html`

这是商品页入口，做了三件事：

1. 准备容器节点（`#product-list`）
2. 准备状态节点（`#status-message`、`#empty-message`）
3. 依次加载数据脚本和主逻辑脚本

典型代码：

```html
<script src="/assets/js/products.js"></script>
<script type="module" src="/assets/js/main.js"></script>
```

含义：

1. 先把静态数据挂到 `window.STATIC_PRODUCTS`
2. 再执行模块入口逻辑

---

## 2. `site/assets/js/products.js`

这个文件是阶段 1 的数据源。

典型代码：

```js
if (globalScope && typeof globalScope === "object") {
  globalScope.STATIC_PRODUCTS = STATIC_PRODUCTS;
}
```

含义：把商品数组暴露到浏览器全局，供渲染逻辑兜底读取。

---

## 3. `site/assets/js/render-products.js`

它负责两件关键工作：

1. `loadProducts()`：先请求 `/api/products`，失败就回退静态数据
2. `renderProducts()`：把商品数组渲染成卡片 DOM

典型代码：

```js
const response = await fetchWithTimeout("/api/products");
```

含义：阶段 2 之后 API 是主数据源，阶段 1 没有 API 时会自动回退静态数据。

---

## 4. `site/assets/js/main.js`

它是页面启动器（bootstrap）。

典型代码：

```js
const products = await loadProducts();
renderProducts(products, listElement, emptyElement);
```

含义：入口层不关心数据来自哪里，只负责调度“加载 + 渲染”。

---

## 5. `site/assets/css/main.css`

这个文件不是“美化而已”，它决定了你抓取时是否有稳定选择器：

1. `.product-card`
2. `.product-title`
3. `.product-price`

阶段 3 的 Playwright 会直接依赖这些类名。

---

## 6. 你可以立刻做的代码练习

1. 在 `products.js` 新增一个商品，刷新页面确认数量 +1
2. 把 `category` 改成新值，观察页面是否同步变化
3. 暂时注释 `products.js` 引入，观察错误路径与控制台提示

---

## 7. 常见调试步骤

1. 看 Network 面板，确认 `/api/products` 是 200 还是失败
2. 看 Console，确认有没有 fallback 警告
3. 手动运行：

```bash
npm run serve
```

如果页面可渲染，说明静态链路通；再切换 `npm run serve:full` 验证 API 链路。
