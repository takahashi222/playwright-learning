const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const apiProductsHandler = require("../api/products.js");

const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT || 3000);
const SITE_ROOT = path.resolve(__dirname, "..", "site");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml"
};

function sendNotFound(res, pathname) {
  res.statusCode = 404;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end("404 Not Found: " + pathname);
}

function sendFile(res, filePath) {
  fs.readFile(filePath, function onRead(error, content) {
    if (error) {
      if (error.code === "ENOENT") {
        sendNotFound(res, filePath);
        return;
      }

      res.statusCode = 500;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end("500 Server Error: " + error.message);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeType = MIME_TYPES[ext] || "application/octet-stream";
    res.statusCode = 200;
    res.setHeader("Content-Type", mimeType);
    res.end(content);
  });
}

function resolveSitePath(pathname) {
  if (pathname === "/" || pathname === "/index.html") {
    return path.join(SITE_ROOT, "index.html");
  }

  if (pathname === "/products" || pathname === "/products.html") {
    return path.join(SITE_ROOT, "products.html");
  }

  if (!pathname.startsWith("/assets/")) {
    return null;
  }

  const safePath = path.normalize(path.join(SITE_ROOT, pathname));
  if (!safePath.startsWith(SITE_ROOT)) {
    return null;
  }

  return safePath;
}

const server = http.createServer(function onRequest(req, res) {
  const requestUrl = new URL(req.url, "http://" + HOST + ":" + PORT);
  const pathname = requestUrl.pathname;

  if (pathname === "/api/products") {
    apiProductsHandler(req, res);
    return;
  }

  const filePath = resolveSitePath(pathname);
  if (!filePath) {
    sendNotFound(res, pathname);
    return;
  }

  sendFile(res, filePath);
});

server.listen(PORT, HOST, function onListen() {
  console.log("Local full server running at http://" + HOST + ":" + PORT);
  console.log("Routes:");
  console.log("  - /");
  console.log("  - /products");
  console.log("  - /api/products");
});
