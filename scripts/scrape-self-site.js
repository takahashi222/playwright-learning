const path = require("path");
const { chromium } = require("playwright");
const { runWithRetry, writeJson, nowIsoString } = require("./scrape-common.js");

const TARGET_URL = process.env.SELF_SITE_URL || "http://127.0.0.1:3000/products";
const OUTPUT_FILE = path.resolve(
  process.cwd(),
  process.env.SCRAPER_OUTPUT_DIR || "outputs",
  "self-site-products.json"
);
const USER_AGENT =
  process.env.SCRAPER_USER_AGENT || "LearningCrawlerBot/1.0 (+https://example.com/learn)";

function parsePrice(value) {
  const match = String(value).match(/(-?\d+(\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

async function scrapeSelfSite() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ userAgent: USER_AGENT });
  const page = await context.newPage();

  try {
    const products = await runWithRetry(
      "scrape-self-site",
      async function task() {
        await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 20000 });
        await page.waitForSelector(".product-card", { timeout: 10000 });

        const rows = await page.$$eval(".product-card", function mapCards(cards) {
          return cards.map(function mapSingle(card) {
            const id = card.getAttribute("data-product-id") || "";
            const title = card.querySelector(".product-title")?.textContent?.trim() || "";
            const categoryText = card.querySelector(".product-meta")?.textContent?.trim() || "";
            const priceText = card.querySelector(".product-price")?.textContent?.trim() || "";
            const detailHref = card.querySelector("a")?.getAttribute("href") || "";
            const ratingText = card
              .querySelectorAll(".product-meta")[1]
              ?.textContent?.trim() || "";

            return {
              id,
              title,
              categoryText,
              priceText,
              detailHref,
              ratingText
            };
          });
        });

        if (!rows.length) {
          throw new Error("页面上没有抓到任何商品卡片。");
        }

        return rows;
      },
      { retries: 2, delayMs: 1200 }
    );

    const scrapedAt = nowIsoString();
    const normalized = products.map(function mapToContract(item, index) {
      const rating = Number((item.ratingText.match(/(-?\d+(\.\d+)?)/) || [0])[0]) || 0;
      return {
        id: item.id || "self-" + (index + 1),
        title: item.title || "未知标题",
        price: parsePrice(item.priceText),
        currency: "CNY",
        category: (item.categoryText.replace("分类：", "").trim() || "未分类"),
        rating,
        url: new URL(item.detailHref || "/products", TARGET_URL).toString(),
        source: "self-site",
        scrapedAt
      };
    });

    writeJson(OUTPUT_FILE, normalized);
    console.log("抓取成功：self-site 共 " + normalized.length + " 条。");
    console.log("输出文件：" + OUTPUT_FILE);
  } finally {
    await context.close();
    await browser.close();
  }
}

scrapeSelfSite().catch(function onError(error) {
  console.error("抓取失败（self-site）：", error.message);
  process.exitCode = 1;
});
