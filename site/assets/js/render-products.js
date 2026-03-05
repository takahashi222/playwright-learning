const REQUEST_TIMEOUT_MS = 3500;
// 请求超时时间（毫秒）：超过这个时间还没返回，就主动终止请求。

function fetchWithTimeout(url, timeoutMs = REQUEST_TIMEOUT_MS) {
  // 作用：给 fetch 增加“超时自动取消”能力，避免无限等待。

  const controller = new AbortController();
  // AbortController 用来手动中断 fetch。

  const timer = setTimeout(() => controller.abort(), timeoutMs);
  // 到时后触发 abort，中止网络请求。

  return fetch(url, { signal: controller.signal }).finally(() => clearTimeout(timer));
  // 请求结束（成功或失败）都清理定时器，避免内存泄漏。
}

function escapeHtml(input) {
  // 作用：把用户/数据中的特殊字符转义，防止插入 HTML 时破坏结构或引发 XSS。

  return String(input).replace(/[&<>"']/g, function replace(match) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    }[match];
  });
}

function normalizeProduct(raw, index) {
  // 作用：把“可能不规范”的原始数据修正成统一结构 Product。
  // 这样前端渲染层只处理一种稳定格式，降低出错概率。

  const safeIndex = index + 1;
  return {
    id: raw.id || "unknown-" + safeIndex,
    title: raw.title || "未命名商品",
    price: Number.isFinite(raw.price) ? raw.price : Number(raw.price) || 0,
    currency: raw.currency || "CNY",
    category: raw.category || "未分类",
    rating: Number.isFinite(raw.rating) ? raw.rating : Number(raw.rating) || 0,
    url: raw.url || "/products"
  };
}

function createProductCard(product) {
  // 作用：把单个 Product 对象转换成卡片 HTML 字符串。

  return `
    <article class="product-card" data-product-id="${escapeHtml(product.id)}">
      <h2 class="product-title">${escapeHtml(product.title)}</h2>
      <p class="product-meta">分类：${escapeHtml(product.category)}</p>
      <p class="product-meta">评分：${escapeHtml(product.rating)}</p>
      <p class="product-price">${escapeHtml(product.currency)} ${escapeHtml(product.price.toFixed(2))}</p>
      <p class="product-meta"><a href="${escapeHtml(product.url)}">查看详情</a></p>
    </article>
  `;
}

export async function loadProducts() {
  // 作用：加载商品数据。
  // 策略：先试 API，再回退静态数据，最后都失败才抛错。

  try {
    const response = await fetchWithTimeout("/api/products");
    // 优先走阶段 2 的 API 接口。

    if (!response.ok) {
      throw new Error("API 请求失败，状态码：" + response.status);
      // HTTP 状态码非 2xx，视为失败。
    }

    const payload = await response.json();
    // 解析 JSON 响应。

    if (!Array.isArray(payload)) {
      throw new Error("API 返回格式不正确，期望为数组");
      // 合约校验：必须是数组（Product[]）。
    }

    return payload.map(normalizeProduct);
    // 标准化后返回，保障后续渲染稳定。
  } catch (error) {
    console.warn("[loadProducts] API 不可用，回退静态数据。原因:", error.message);
    // API 链路失败时，进入兜底逻辑。

    if (Array.isArray(window.STATIC_PRODUCTS) && window.STATIC_PRODUCTS.length > 0) {
      return window.STATIC_PRODUCTS.map(normalizeProduct);
      // 阶段 1/离线场景：使用静态商品数据继续展示页面。
    }

    throw new Error("无法加载商品数据，API 与静态数据都不可用。");
    // 双重失败，抛给 main.js 统一处理。
  }
}

export function renderProducts(products, listElement, emptyElement) {
  // 作用：把一组 Product 渲染到页面上，并处理空状态显示。

  listElement.innerHTML = "";
  // 每次渲染前先清空旧内容，避免重复堆叠。

  if (!products.length) {
    emptyElement.classList.remove("is-hidden");
    // 没数据就显示空状态提示。
    return;
  }

  emptyElement.classList.add("is-hidden");
  // 有数据时隐藏空提示。

  listElement.innerHTML = products.map(createProductCard).join("");
  // 把所有卡片拼成一个 HTML 字符串一次性写入，提高渲染效率。
}
