const { test, expect } = require("@playwright/test");

test("API /api/products 返回 Product[] 结构", async ({ request }) => {
  const response = await request.get("/api/products");
  expect(response.ok()).toBeTruthy();

  const payload = await response.json();
  expect(Array.isArray(payload)).toBeTruthy();
  expect(payload.length).toBeGreaterThan(0);
  expect(payload[0]).toMatchObject({
    id: expect.any(String),
    title: expect.any(String),
    price: expect.any(Number),
    currency: expect.any(String),
    category: expect.any(String),
    rating: expect.any(Number),
    url: expect.any(String)
  });
});

test("商品页可渲染商品卡片", async ({ page }) => {
  await page.goto("/products", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".product-card")).toHaveCount(8);
  await expect(page.locator("#status-message")).toContainText("加载完成");
  await expect(page.locator(".product-card").first().locator(".product-title")).toContainText("无线降噪耳机");
});
