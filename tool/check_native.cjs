const fs = require("node:fs"),
  assert = require("node:assert/strict");
const root = "build/native";
const { pages } = JSON.parse(fs.readFileSync(root + "/native.json"));
let count = 0;
for (const [url, page] of Object.entries(pages)) {
  const seo = fs.readFileSync(root + url, "utf8");
  assert(
    !/embedded-flutter|gallery\.js|<iframe|mountColony|HtmlElementView/i.test(
      seo,
    ),
    url,
  );
  assert.equal((seo.match(/flutter_bootstrap\.js/g) || []).length, 1);
  if (url.endsWith("/glass-mind.html"))
    for (let i = 1; i <= 73; i++)
      assert(Number.isInteger(page.anchors["s" + i]), url + i);
  const links = [
    ...page.nav,
    ...page.blocks.filter((b) => b[0] === "a").map((b) => b.slice(1)),
    ...page.blocks.filter((b) => b[0] === "image").map((b) => ["img", b[1]]),
  ];
  for (const [, link] of links) {
    const u = new URL(link, "https://mind.glass" + url);
    if (!link || u.origin !== "https://mind.glass" || link.startsWith("http"))
      continue;
    const dest = u.pathname.endsWith("/")
      ? u.pathname + "index.html"
      : u.pathname;
    if (!fs.existsSync(root + dest)) throw Error(url + " missing " + dest);
    if (
      u.hash &&
      !dest.endsWith("index.html") &&
      pages[dest] &&
      !Number.isInteger(pages[dest].anchors[u.hash.slice(1)])
    )
      throw Error("Missing anchor " + url + " " + link);
    count++;
  }
}
console.log(Object.keys(pages).length, "pages", count, "links and images");
