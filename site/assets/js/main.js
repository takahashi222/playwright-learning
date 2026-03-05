import { loadProducts, renderProducts } from "./render-products.js";
// 从渲染模块引入两个核心函数：
// 1) loadProducts：负责拿数据（优先 API，失败回退静态）
// 2) renderProducts：负责把数据画到页面上

async function bootstrapProductPage() {
  // 页面启动函数：页面打开后执行一次，完成初始化。

  const listElement = document.querySelector("#product-list");
  // 商品卡片容器，最后会把 <article class="product-card"> 插进来。

  const emptyElement = document.querySelector("#empty-message");
  // 空状态提示节点：当没有数据时显示“当前没有商品数据...”。

  const statusMessage = document.querySelector("#status-message");
  // 顶部状态节点：显示“加载中 / 加载完成 / 加载失败”。

  if (!listElement || !emptyElement || !statusMessage) {
    // 防御性检查：如果页面结构被改坏（缺节点），直接抛错避免静默失败。
    throw new Error("页面缺少必要 DOM 节点，无法初始化。");
  }

  statusMessage.textContent = "正在加载商品数据...";
  // 先给用户即时反馈，告诉他页面不是卡死，而是在请求数据。

  try {
    const products = await loadProducts();
    // 真正取数据：可能来自 /api/products，也可能来自静态兜底数据。

    renderProducts(products, listElement, emptyElement);
    // 把拿到的数据渲染成商品卡片。

    statusMessage.textContent = "加载完成，共 " + products.length + " 个商品。";
    // 成功后更新状态文字，显示数量。
  } catch (error) {
    statusMessage.textContent = "加载失败：" + error.message;
    // 失败时把错误原因展示给用户。

    emptyElement.classList.remove("is-hidden");
    // 显示空状态提示，避免页面看起来一片空白。

    console.error("[bootstrapProductPage] 初始化失败：", error);
    // 在控制台输出完整错误，便于开发调试。
  }
}

document.addEventListener("DOMContentLoaded", function onReady() {
  // 监听 DOMContentLoaded，确保 HTML 结构已可操作，再启动页面逻辑。
  bootstrapProductPage();
});
