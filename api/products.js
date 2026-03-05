const { STATIC_PRODUCTS } = require("../site/assets/js/products.js");
// 复用前端静态数据，保证“页面显示数据”和“API 返回数据”保持一致。

module.exports = function handler(req, res) {
  // 这是一个最小 API 处理函数：接收请求 req，返回响应 res。

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    // 告诉调用方：这里只允许 GET。

    res.statusCode = 405;
    // 405 = Method Not Allowed。

    res.end(JSON.stringify({ message: "Method Not Allowed" }));
    return;
  }

  const payload = STATIC_PRODUCTS.map(function cloneProduct(product) {
    // 返回新对象，避免把原始对象引用直接暴露出去。
    return {
      id: product.id,
      title: product.title,
      price: product.price,
      currency: product.currency,
      category: product.category,
      rating: product.rating,
      url: product.url
    };
  });

  res.statusCode = 200;
  // 200 = 请求成功。

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  // 明确返回 JSON 且 UTF-8 编码。

  res.setHeader("Cache-Control", "public, max-age=60");
  // 允许缓存 60 秒，减少重复请求压力。

  res.setHeader("Access-Control-Allow-Origin", "*");
  // 允许跨域读取（教学场景下便于调试）。

  res.end(JSON.stringify(payload));
  // 把 Product[] 转成 JSON 字符串并输出给前端。
};
