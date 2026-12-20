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
    {
      const row = page.anchors["s" + i];
      assert(row >= page.archive && /^h[1-4]$/.test(page.blocks[row]?.[0]), url + i);
      assert(seo.includes('id="s' + i + '"'), url + " static anchor " + i);
    }
  if (page.field) {
    const choices = page.blocks.filter(b => b[0] === "choice");
    if (url.endsWith("/story.html")) {
      assert.equal(Object.keys(page.anchors).length, 10);
      assert(page.nav.some(([, href]) => href.endsWith(".pdf")));
    } else {
      assert.equal(choices.length, 1, url);
      assert.equal(new Set(choices[0][3].map(option => option[1])).size, 3);
    }
    for (const [id, index] of Object.entries(page.anchors)) {
      assert(page.blocks[index], url + "#" + id);
      assert(seo.includes('id="' + id + '"'), url + "#" + id);
    }
  }
  for (const [i, [type,text]] of page.blocks.entries()) {
    if(type==="a") assert.notEqual(page.blocks[i-1]?.[1], text, url+" duplicates "+text);
  }
  if (url.endsWith("/frontiers.html")) {
    const rows = page.blocks.filter(b=>b[0]==="a" && b[3]);
    assert.equal(rows.length,17,url);
    if (/^\/(ru|zh)\//.test(url)) assert(!rows.some(b=>b[1].includes("priors & transfer")),url);
    assert(!page.blocks.some(b=>b[0]==="a" && /^\d{2}[^ ]/.test(b[1]) && b[2].startsWith("#paper-")));
    assert.equal(new Set(rows.map(b=>b[2])).size,17);
    assert(rows.every(b=>b[3].every(Boolean)));
    assert(!page.blocks.some(b=>b[1].includes("01простые")));
  }
  const links = [
    ...page.nav,
    ...page.blocks.filter(b=>b[0]==="inline").flatMap(b=>b[3].filter(r=>r[1])),
    ...page.blocks.filter((b) => b[0] === "a").map((b) => b.slice(1)),
    ...page.blocks.filter((b) => ["image", "plate"].includes(b[0])).map((b) => ["img", b[1]]),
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
