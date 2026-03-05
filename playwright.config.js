const { defineConfig } = require("@playwright/test");

const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000";

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 30 * 1000,
  fullyParallel: false,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL,
    headless: true,
    viewport: { width: 1280, height: 720 }
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run serve:full",
        url: baseURL,
        timeout: 120 * 1000,
        reuseExistingServer: true
      }
});
