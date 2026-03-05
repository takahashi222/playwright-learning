# 阶段 3 代码解剖：抓取脚本怎么做成可复用模板

## 1. 先看公共工具 `scripts/scrape-common.js`

这个文件把抓取中的重复动作抽出来：

1. `runWithRetry`：失败自动重试
2. `sleep`：限速
3. `writeJson`：统一落盘格式
4. `nowIsoString`：统一时间戳

价值：避免每个抓取脚本都重复写样板逻辑。

---

## 2. 自建站抓取 `scripts/scrape-self-site.js`

流程：

1. 打开 `/products`
2. 等待 `.product-card`
3. 提取标题、价格、分类、评分
4. 转成 `ScrapedProduct`
5. 写入 `outputs/self-site-products.json`

典型代码：

```js
await page.waitForSelector(".product-card", { timeout: 10000 });
```

这句的意义：确保 DOM 已经出现，再提取数据，降低空抓概率。

---

## 3. 公开站抓取 `scripts/scrape-public-site.js`

流程额外多两步：

1. 读取 `robots.txt` 判断是否允许
2. 主动 `sleep` 限速

典型代码：

```js
const strictBlock = /user-agent:\s*\*\s*[\s\S]*?disallow:\s*\/\s*(\r?\n|$)/i.test(robotsText);
```

含义：检测“对所有爬虫全站禁止”规则，如果命中则停止抓取。

---

## 4. `ScrapedProduct` 契约怎么来的

输出字段对齐 `Product`，并追加：

1. `source`：数据来源站点
2. `scrapedAt`：抓取时间

这样后续做入库、去重、比对会更简单。

---

## 5. Playwright 测试 `tests/scraping.spec.js`

它不是替代抓取脚本，而是给抓取链路做“最低限度回归保护”：

1. `/api/products` 返回结构是否稳定
2. 页面渲染是否仍有 `.product-card`

只要这两条挂了，你就知道抓取脚本很可能也会受影响。

---

## 6. 调试抓取失败的固定顺序

1. 先看 URL 是否可访问
2. 再看选择器是否匹配
3. 再看是否被超时/网络波动影响
4. 最后看输出目录写权限和路径

---

## 7. 代码变化对照（阶段 2 -> 阶段 3）

新增：

1. `playwright.config.js`
2. `scripts/scrape-common.js`
3. `scripts/scrape-self-site.js`
4. `scripts/scrape-public-site.js`
5. `tests/scraping.spec.js`

影响：

1. 你从“手动看页面”升级到“脚本可复现抓取”
2. 你从“主观判断页面正常”升级到“自动化断言接口和页面稳定”
