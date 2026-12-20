const fs = require("node:fs"),
  crypto = require("node:crypto");
const urls = process.argv.slice(2).map((value) => {
  const url = new URL(value);
  if (!["https:", "http:"].includes(url.protocol) || url.href !== url.origin + "/")
    throw Error("Provide an origin without credentials, path, query or fragment");
  return url.origin;
});
if (!urls.length) throw Error("Provide deployment URL(s)");
const paths = [
  "/",
  "/ru/",
  "/zh/",
  "/english-mentat.html",
  "/gallery.html",
  "/ru/gabi.html",
  "/ru/frontiers.html",
  "/ru/workshop.html",
  "/flutter_bootstrap.js",
  "/main.dart.js",
  "/native.json",
  "/assets/assets/MindSC.ttf",
  "/assets/assets/Oswald.ttf",
  "/canvaskit/chromium/canvaskit.wasm",
  "/canvaskit/canvaskit.wasm",
  "/thought-loop.webp",
  "/atlas.webp",
  "/crew.webp",
  "/mid.webp",
  ...["/", "/ru/", "/zh/"].flatMap((base) =>
    ["story", "colony", "factory", "glass-mind", "society"].map(
      (name) => base + name + ".html",
    ),
  ),
  "/books/colony/Colony-RU.pdf",
  "/books/colony/Colony-EN.pdf",
  "/books/colony/arc25.csv",
  "/books/colony/harbor.webp",
  "/books/colony/bench.webp",
  "/books/colony/lamp.webp",
];
const digest = (b) => crypto.createHash("sha256").update(b).digest("hex");
(async () => {
  let errors = 0;
  for (const root of urls) {
    let ok = 0,
      q = [...paths];
    await Promise.all(
      [1, 2, 3].map(async () => {
        while (q.length) {
          const path = q.shift();
          try {
            const r = await fetch(root + path, {
              signal: AbortSignal.timeout(24000),
            });
            const body = Buffer.from(await r.arrayBuffer());
            const expect = fs.readFileSync(
              "build/native" + path + (path.endsWith("/") ? "index.html" : ""),
            );
            const html = path.endsWith("/") || path.endsWith(".html");
            // Pages may redirect /story.html to /story. A fallback homepage
            // also returns 200, so check the title and the actual reader.
            const valid = html
              ? body.includes("flutter-first-frame") &&
                body.includes(expect.toString().match(/<title>.*?<\/title>/)[0]) &&
                (!/\/(story|colony)\.html$/.test(path) ||
                  ["Hippocampus", "Qdrant", "PostgreSQL"].every((term) => body.includes(term))) &&
                (!path.endsWith("/society.html") || body.includes("glass-mind.html#awareness")) &&
                (!path.endsWith("/glass-mind.html") || body.includes('id="s73"'))
              : digest(body) === digest(expect) &&
                (!path.endsWith(".pdf") ||
                  r.headers.get("content-type")?.split(";")[0] === "application/pdf");
            if (
              r.status !== 200 ||
              !valid ||
              (["https://mind.glass", "https://www.mind.glass"].includes(
                root,
              ) &&
                r.headers.get("x-mind-glass-proxy") !== "pages")
            )
              throw Error(
                r.status +
                  " content=" +
                  valid +
                  " proxy=" +
                  r.headers.get("x-mind-glass-proxy"),
              );
            ok++;
          } catch (e) {
            console.log(root, path, e.message);
            errors++;
          }
        }
      }),
    );
    console.log(root, ok, "/", paths.length);
  }
  if (errors) process.exitCode = 1;
})();
