// Compile the existing multilingual editorial sources into Flutter data and inert SEO pages.
const fs = require("node:fs"),
  path = require("node:path"),
  { chromium } = require("playwright");
const read = (f) => fs.readFileSync(f, "utf8");
const source = process.argv[2] || "build/site",
  dest = "build/native";
const labs = read("design/labs/labs.js"),
  coach = read("design/labs/coach.js");
const intro = [...labs.matchAll(/intro\('(.+?)','(.+?)'\)/g)].map((x) =>
  x.slice(1),
);
const cues = [
  ...coach.matchAll(/\['(.*?)',(\d+),(\d+),(\d+),L\('(.*?)'\),L\('(.*?)'\)\]/g),
].map((m) => m.slice(1));
const neo = [
  ...read("design/mobile/neo.html")
    .split("const messages=[")[1]
    .split("const first")[0]
    .matchAll(/\[\[(.*?)\]\]/g),
].map((x) => x[1]);
if (intro.length !== 6 || cues.length !== 4 || neo.length !== 6)
  throw Error("Missing demo data");
async function run() {
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(source, dest, {
    recursive: true,
    filter: (f) => !(/\.(js|html|map)$/.test(f) || f.includes("/canvaskit")),
  });
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage();
    const data = {
      intro,
      cues,
      neo,
      heroes: JSON.parse(read("design/labs/heroes.json")),
      pages: {},
    };
    const steps = read(source + "/shared/backward-walk.js")
      .split("const steps = [")[1]
      .split("];")[0];
    const dict = ["ru", "zh"].map((x) =>
      JSON.parse(read(source + "/shared/" + x + ".json")),
    );
    data.gates = steps
      .split("    {")
      .slice(1)
      .map((block) =>
        Object.fromEntries(
          [...block.matchAll(/(\w+): '(.+)',/g)].map(([, k, v]) => [
            k,
            [v, ...dict.map((d) => d[v] || v)].join("|"),
          ]),
        ),
      );
    // Evaluate only the bundled artwork declarations in an offline blank page.
    const art = read(source + "/shared/paper-sheet.js");
    const cards = await p.evaluate(
      art.slice(art.indexOf("const S ="), art.indexOf("const REPLAY =")) +
        ";ORDER.map(([id])=>[ITEMS[id],THESES[id]])",
    );
    data.cards = cards.map(([svg, t]) => [
      svg.replace(/class="([^"]+)"/g, (_, cls) =>
        cls.includes("fill-d")
          ? 'fill="#251853"'
          : 'stroke="#251853" fill="none" stroke-width="' +
            (cls.includes("thin") ? 1 : 2) +
            '"',
      ),
      ...[t.title, t.thesis, t.why, t.next].map((v) =>
        [v, ...dict.map((d) => d[v] || v)].join("|"),
      ),
    ]);
    if (data.cards.length !== 10) throw Error("Missing drawings");
    if (data.gates.length !== 6) throw Error("Missing walk frames");
    for (const f of fs
      .readdirSync(source, { recursive: true })
      .filter((x) => x.endsWith(".html"))) {
      const raw = read(path.join(source, f)),
        key = "/" + f;
      const gallery = /^(index|gallery|studio|flutter)\.html$/.test(
        path.basename(f),
      );
      if (path.basename(f) === "index.html") {
        const lang = f.split("/").length > 1 ? f.split("/")[0] : "en";
        data[lang] = Object.fromEntries(
          ["worlds", "phases", "sources"].map((k) => [
            k,
            JSON.parse(raw.match(new RegExp("^const " + k + "=(.+)$", "m"))[1]),
          ]),
        );
      }
      const result = await p.evaluate(
        ({ raw, key, gallery }) => {
          const d = new DOMParser().parseFromString(raw, "text/html"),
            base = "https://mind.glass" + key;
          d.querySelectorAll(
            "script,noscript,base,iframe,meta[http-equiv],link[as=script]",
          ).forEach((x) => x.remove());
          for (const n of d.querySelectorAll("*"))
            for (const a of [...n.attributes]) {
              if (a.name.startsWith("on")) n.removeAttribute(a.name);
              if (
                ["href", "src", "poster"].includes(a.name) &&
                a.value &&
                !/^(#|\/|[a-z]+:)/i.test(a.value)
              )
                n.setAttribute(
                  a.name,
                  new URL(a.value, base).href.replace("https://mind.glass", ""),
                );
            }
          d.querySelectorAll("br").forEach((n) => n.before(" "));
          d.querySelectorAll("h1 span").forEach((n) => n.before(" "));
          const blocks = [],
            anchors = {};
          function push(type, s, url = "") {
            if (s.trim()) blocks.push([type, s.trim(), url]);
          }
          // Preserve visual boundaries between fields, without splitting punctuation.
          const clean = s => s.replace(/\s+/g," ").trim();
          function caption(n) {
            let text = "", prev;
            for (const child of n.childNodes) {
              if (child.nodeType === 8) continue;
              const next = child.nodeType === 3 ? child.textContent : caption(child);
              if (prev?.nodeType === 1 && child.nodeType === 1 && text && next)
                text += " ";
              text += next;
              if (next) prev = child;
            }
            return text;
          }
          function walk(n) {
            if (n.nodeType !== 1) return;
            if (n.id) anchors[n.id] = blocks.length;
            let tag = n.localName;
            if (n.matches("svg.map,svg.tl")) {
              push("vector", n.outerHTML, n.getAttribute("viewBox"));
              return;
            }
            if (tag === "table" && n.querySelector("tr[id]")) {
              for (const r of n.rows) {
                if (r.id) anchors[r.id] = blocks.length;
                push("pre", [...r.cells].map((c) => c.textContent).join("   "));
              }
              return;
            }
            if (
              n.matches(
                "script,style,svg,button,input,textarea,select,template,.neo-room,#coach,#advice,form,#mg-tabs,#mg-local,.grain-overlay",
              )
            )
              return;
            if (tag === "img") {
              push("image", n.getAttribute("src") || "", n.alt);
              return;
            }
            if (tag === "a") {
              // The accessible legend below the atlas already has all eleven links.
              if (n.matches(".atlas-marker")) return;
              const number = n.querySelector(":scope > b");
              if (number && n.closest(".field-ledger,.atlas-legend")) {
                const topic = n.querySelector("span").cloneNode(true);
                topic.querySelector("em")?.remove();
                const fields = [number.textContent, topic.textContent, n.querySelector("em")?.textContent || ""].map(clean);
                blocks.push(["a",fields.filter(Boolean).join(" · "),n.getAttribute("href"),fields]);
                return;
              }
              push(
                "a",
                clean(caption(n)) || n.title || n.querySelector("img")?.alt || "",
                n.getAttribute("href") || "",
              );
              return;
            }
            if (tag === "table" && key.endsWith("/glass-mind.html") && n.rows.length>1) {
              const rows = [...n.rows].map(r=>[...r.cells].map(c=>clean(c.textContent)));
              blocks.push(["paperTable",rows[0].join(" · "),"",rows]);
              return;
            }
            if (tag === "pre" || tag === "table") {
              push(
                "pre",
                tag === "pre"
                  ? n.textContent
                  : [...n.rows]
                      .map((r) =>
                        [...r.cells].map((c) => c.textContent).join("   "),
                      )
                      .join("\n"),
              );
              return;
            }
            if (
              n.matches(
                "h1,h2,h3,h4,h5,h6,p,summary,blockquote,figcaption,dt,dd,li",
              ) &&
              !n.querySelector("p,ul,ol,table,pre")
            ) {
              const links = [...n.querySelectorAll("a")];
              if (links.length === 1 && clean(n.textContent) === clean(links[0].textContent)) {
                walk(links[0]);
              } else if (links.length && !n.querySelector("img")) {
                const runs = [];
                function split(el) {
                  if (el.nodeType === 3) runs.push([el.textContent.replace(/\s+/g," "), ""]);
                  else if (el.localName === "a") runs.push([clean(caption(el)),el.getAttribute("href") || ""]);
                  else el.childNodes.forEach(split);
                }
                split(n);
                blocks.push(["inline",clean(caption(n)),"",runs]);
              } else {
                push(n.matches(".field-ledger > p") ? "h3" : tag,clean(caption(n)));
                links.forEach(walk);
              }
              n.querySelectorAll("img").forEach(walk);
              return;
            }
            let line = "";
            function flush() {
              push("p", line.replace(/\s+/g, " "));
              line = "";
            }
            for (let c of n.childNodes) {
              if (c.nodeType === 3) line += c.textContent;
              else {
                flush();
                walk(c);
              }
            }
            flush();
          }
          if (!gallery) walk(d.querySelector("main") || d.body);
          if ("coach" in anchors) anchors.coach = 4;
          if (key.endsWith("/factory.html")) {
            const lang = key.startsWith("/ru/") ? 1 : key.startsWith("/zh/") ? 2 : 0;
            const title = ["From idea to launch","От идеи до выпуска","从创意到上线"][lang];
            d.title = "Glass Factory · " + title + " · mind.glass";
            const intro = d.createElement("section");
            const heading = d.createElement("h1");
            heading.textContent = title;
            const description = d.createElement("p");
            description.textContent = [
              "Simulate a product launch. Choose a café, cinema or florist, test a double tap and try the app.",
              "Выберите кофейню, кинотеатр или цветочную лавку. Пройдите путь от идеи до выпуска и проверьте готовое приложение в симуляции.",
              "选择咖啡店、电影院或花店，模拟从创意到上线的过程，测试重复点击并试用应用。"
            ][lang];
            intro.append(heading,description);
            d.querySelector("main").prepend(intro);
          }
          d.head.insertAdjacentHTML("afterbegin", '<base href="/">');
          if (gallery) {
            d.head.insertAdjacentHTML("beforeend",'<style>.page #hero[data-tile="0"]{display:grid;place-items:center;aspect-ratio:1;overflow:visible;animation:none}.page #hero img{position:static;transform:none}.page #hero::after{display:none}</style>');
            const hero = d.querySelector("#hero");
            if (hero)
              hero.innerHTML =
                '<img alt="" style="width:100%;height:100%;border-radius:50%;object-fit:contain" src="/thought-loop.webp">';
          }
          for (const n of d.querySelectorAll(
            "body > *,head > style,head > link[rel=stylesheet]",
          ))
            n.setAttribute("data-seo", "");
          d.head.insertAdjacentHTML(
            "beforeend",
            '<script>window.addEventListener("flutter-first-frame",()=>{document.querySelectorAll("[data-seo]").forEach(n=>n.remove());document.body.removeAttribute("class")},{once:true})</script>',
          );
          d.body.insertAdjacentHTML(
            "beforeend",
            '<script defer src="/flutter_bootstrap.js"></script>',
          );
          return {
            html: "<!doctype html>" + d.documentElement.outerHTML,
            entry: {
              title: d.title,
              blocks,
              anchors,
              nav: [...d.querySelectorAll("#mg-local a")].map((n) => [
                n.textContent,
                n.getAttribute("href"),
              ]),
            },
          };
        },
        { raw, key, gallery },
      );
      fs.writeFileSync(dest + key, result.html);
      data.pages[key] = result.entry;
    }
    require("./fieldnotes.cjs").publish(data, dest);
    fs.writeFileSync(dest + "/native.json", JSON.stringify(data));
    console.log(Object.keys(data.pages).length, "pages");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
