const API_URL = process.env.API_URL || "http://127.0.0.1:3000/api/products";

async function checkApi() {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error("请求失败，状态码：" + response.status);
  }

  const payload = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error("返回体不是数组。");
  }

  if (!payload.length) {
    throw new Error("返回数组为空。");
  }

  const sample = payload[0];
  const requiredKeys = ["id", "title", "price", "currency", "category", "rating", "url"];
  const missingKeys = requiredKeys.filter(function filterMissing(key) {
    return !(key in sample);
  });

  if (missingKeys.length) {
    throw new Error("缺少字段：" + missingKeys.join(", "));
  }

  console.log("API 检查通过。URL:", API_URL);
  console.log("商品数量:", payload.length);
  console.log("样例商品:", sample);
}

checkApi().catch(function onError(error) {
  console.error("API 检查失败：", error.message);
  process.exitCode = 1;
});
