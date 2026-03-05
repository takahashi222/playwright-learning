const path = require("path");
const { chromium } = require("playwright");
const { runWithRetry, writeJson, sleep, nowIsoString } = require("./scrape-common.js");

const BASE_URL = "https://books.toscrape.com/";
const TARGET_URL = new URL("catalogue/page-1.html", BASE_URL).toString();
const OUTPUT_FILE = path.resolve(
  process.cwd(),
  process.env.SCRAPER_OUTPUT_DIR || "outputs",
  "public-books-products.json"
);
const USER_AGENT =
  process.env.SCRAPER_USER_AGENT || "LearningCrawlerBot/1.0 (+https://example.com/learn)";

function normalizeRating(starClasses) {
  const map = {
    One: 1,
    Two: 2,
    Three: 3,
    Four: 4,
    Five: 5
  };
  const tokens = String(starClasses).split(/\s+/);
  for (const token of tokens) {
    if (map[token]) {
      return map[token];
    }
  }
  return 0;
}

async function robotsAllowCrawling() {
  const robotsUrl = new URL("robots.txt", BASE_URL).toString();
  const response = await fetch(robotsUrl, {
    headers: { "User-Agent": USER_AGENT }
  });

  if (!response.ok) {
    console.warn("[robots] 无法读取 robots.txt，状态码：", response.status);
    return true;
  }

  const robotsText = (await response.text()).toLowerCase();
  const strictBlock = /user-agent:\s*\*\s*[\s\S]*?disallow:\s*\/\s*(\r?\n|$)/i.test(robotsText);

  if (strictBlock) {
    console.error("[robots] 目标站点声明禁止全站抓取，脚本停止执行。");
    return false;
  }

  return true;
}

async function scrapePublicSite() {
  const allowed = await robotsAllowCrawling();
  if (!allowed) {
    process.exitCode = 1;
    return;
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ userAgent: USER_AGENT });
  const page = await context.newPage();

  try {
    const items = await runWithRetry(
      "scrape-public-site",
      async function task() {
        await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 25000 });
        await page.waitForSelector(".product_pod", { timeout: 12000 });
        await sleep(1200);

        const records = await page.$$eval(".product_pod", function mapPods(nodes) {
          return nodes.map(function mapNode(node) {
            const title = node.querySelector("h3 a")?.getAttribute("title") || "";
            const href = node.querySelector("h3 a")?.getAttribute("href") || "";
            const priceText = node.querySelector(".price_color")?.textContent?.trim() || "";
            const starClass = node.querySelector(".star-rating")?.getAttribute("class") || "";

            return {
              title,
              href,
              priceText,
              starClass
            };
          });
        });

        if (!itemsAreUsable(records)) {
          throw new Error("页面结构变化，未成功提取商品数据。");
        }

        return records;
      },
      { retries: 2, delayMs: 1500 }
    );

    const scrapedAt = nowIsoString();
    const normalized = items.map(function normalize(item, index) {
      const price = Number((item.priceText.match(/(\d+(\.\d+)?)/) || [0])[0]) || 0;
      const url = new URL(item.href, TARGET_URL).toString();
      const id = url.split("/").filter(Boolean).slice(-2, -1)[0] || "book-" + (index + 1);

      return {
        id,
        title: item.title || "未知书名",
        price,
        currency: "GBP",
        category: "Books",
        rating: normalizeRating(item.starClass),
        url,
        source: "books.toscrape.com",
        scrapedAt
      };
    });

    writeJson(OUTPUT_FILE, normalized);
    console.log("抓取成功：books.toscrape.com 共 " + normalized.length + " 条。");
    console.log("输出文件：" + OUTPUT_FILE);
  } finally {
    await context.close();
    await browser.close();
  }
}

function itemsAreUsable(items) {
  return Array.isArray(items) && items.length > 0 && items.every(function check(item) {
    return Boolean(item.title && item.href);
  });
}

scrapePublicSite().catch(function onError(error) {
  console.error("抓取失败（public-site）：", error.message);
  process.exitCode = 1;
});
