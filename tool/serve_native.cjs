const fs = require("node:fs"),
  path = require("node:path"),
  http = require("node:http");
const dir = path.resolve("build/native");
const types = {
  ".pdf": "application/pdf",
  ".csv": "text/csv; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".md": "text/plain; charset=utf-8",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
};
http
  .createServer((req, res) => {
    let file;
    try {
      const name = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      file = path.resolve(
        dir,
        "." + name + (name.endsWith("/") ? "index.html" : ""),
      );
      if (!file.startsWith(dir + path.sep) || !fs.statSync(file).isFile())
        throw Error();
    } catch {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, {
      "Content-Type": types[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    fs.createReadStream(file)
      .on("error", () => res.destroy())
      .pipe(res);
  })
  .listen(Number(process.argv[2] || 19384), "127.0.0.1");
