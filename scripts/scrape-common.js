const fs = require("fs");
const path = require("path");

function sleep(ms) {
  return new Promise(function onSleep(resolve) {
    setTimeout(resolve, ms);
  });
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeJson(filePath, data) {
  const outputDir = path.dirname(filePath);
  ensureDir(outputDir);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

async function runWithRetry(label, task, options) {
  const retries = options && Number.isInteger(options.retries) ? options.retries : 2;
  const delayMs = options && Number.isInteger(options.delayMs) ? options.delayMs : 1000;

  let lastError;
  for (let attempt = 1; attempt <= retries + 1; attempt += 1) {
    try {
      return await task(attempt);
    } catch (error) {
      lastError = error;
      if (attempt > retries) {
        break;
      }
      console.warn(
        "[" + label + "] 第 " + attempt + " 次失败：" + error.message + "，将在 " + delayMs + "ms 后重试。"
      );
      await sleep(delayMs);
    }
  }

  throw new Error("[" + label + "] 重试后仍失败：" + lastError.message);
}

function nowIsoString() {
  return new Date().toISOString();
}

module.exports = {
  sleep,
  ensureDir,
  writeJson,
  runWithRetry,
  nowIsoString
};
