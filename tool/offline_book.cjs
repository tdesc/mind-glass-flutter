// Bundle the long read and all three decisions into a script-free file.
// Uses the same typed blocks as Flutter. Only external references need a network.
const fs = require("node:fs");
const { pages } = require("../build/native/native.json");
const root = "build/native";
const git = "https://github.com/tdesc/mind-glass-flutter";
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const files = ["story", "colony", "factory", "glass-mind"];
const styles = `
*{box-sizing:border-box}body{margin:0 auto;width:min(100%,760px);color:#112e3a;background:#fff9ed;font:clamp(17px,2.4vw,20px)/1.62 system-ui,sans-serif}
article,nav{padding:0 6%}article{padding-block:3rem;border-top:1px solid #c7c5ad}
nav{display:flex;gap:.45rem 1rem;flex-wrap:wrap;font-size:.88em;padding-block:1.3rem}
a{color:#006656;text-underline-offset:.2em;overflow-wrap:anywhere}p{margin:.8em 0}
h1,h2,h3{line-height:1.13;text-wrap:balance;margin:.5em 0}
h1{font-size:clamp(2.4rem,7vw,4rem);letter-spacing:-.04em}
h2{font-size:1.65em;letter-spacing:-.02em}
img{display:block;width:100%;margin:1.6em 0;border-radius:16px}
.folio{color:#985022;font:bold .8em/1.5 monospace;letter-spacing:.04em;margin-top:3rem}
article>.folio:first-child{margin:0}.lead{font-size:1.17em;color:#006656}
section{padding:1.2em;border-radius:18px;background:#102d3a;color:white;margin:1.5em 0}
details{border-radius:8px;background:#244956;padding:.75em 1em;margin-top:.7em}
summary{cursor:pointer;font-weight:600}details[open] summary{color:#ffcb78}
`;
for (const lang of ["ru", "en"]) {
  const base = lang === "ru" ? "/ru/" : "/";
  const edition = lang.toUpperCase();
  const url = (file) => base + file + ".html";
  function ref(href) {
    for (const name of files) if (href === url(name)) return "#" + name;
    if (href.startsWith("/books/colony/"))
      return git + "/blob/main/docs/colony/" + href.slice("/books/colony/".length);
    return new URL(href, "https://mind.glass").href;
  }
  const nav =
    "<nav>" +
    files
      .map(
        (name, i) =>
          '<a href="#' +
          name +
          '">' +
          [
            lang === "ru" ? "История" : "Story",
            "Colony",
            "Factory",
            "Glass Mind",
          ][i] +
          "</a>",
      )
      .join("") +
    "</nav>";
  let html =
    '<!doctype html><html lang="' +
    lang +
    '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    escape(pages[url("story")].title) +
    "</title><style>" +
    styles +
    "</style><body>" +
    nav;
  for (const name of files) {
    const page = pages[url(name)];
    html += '<article id="' + name + '">';
    for (const [type, raw, href, options] of page.blocks.slice(
      0,
      page.archive ?? page.blocks.length,
    )) {
      const t = escape(raw);
      if (type === "choice") {
        html +=
          "<section><h3>" +
          t +
          "</h3>" +
          options
            .map(
              ([q, a]) =>
                '<details name="' +
                name +
                '"><summary>' +
                escape(q) +
                "</summary><p>" +
                escape(a) +
                "</p></details>",
            )
            .join("") +
          "</section>";
      } else if (type === "a") {
        if (href.startsWith("/papers/") || href === "#s1") continue;
        html += '<p><a href="' + escape(ref(href)) + '">' + t + "</a></p>";
      } else if (type === "plate") {
        if (name === "story")
          html +=
            '<img alt="' +
            escape(href) +
            '" src="data:image/webp;base64,' +
            fs.readFileSync(root + raw).toString("base64") +
            '">';
      } else {
        const tag = ["h1", "h2"].includes(type) ? type : "p";
        html += "<" + tag + ' class="' + type + '">' + t + "</" + tag + ">";
      }
    }
    html += "</article>";
  }
  fs.writeFileSync(
    "build/Colony-" + edition + ".html",
    html + nav + "</body></html>",
  );
}
