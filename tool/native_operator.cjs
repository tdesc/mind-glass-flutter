const { chromium, webkit } = require("playwright"),
  assert = require("node:assert/strict");
const root = process.env.PREVIEW || "http://127.0.0.1:19384";
const data = require("../build/native/native.json");
const errors = [];
async function open(b, url) {
  const p = await b.newPage({
    viewport: { width: 390, height: 765 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => errors.push([url, e.message]));
  p.on("response", (r) => {
    if (r.status() >= 400 && r.url().startsWith(root))
      errors.push([url, r.status(), r.url()]);
  });
  await p.goto(root + url, { waitUntil: "domcontentloaded" });
  await p.locator("flt-semantics-placeholder").evaluate((n) => n.click());
  await p
    .locator("flutter-view")
    .getByRole("button", { name: "mind.glass" })
    .first()
    .waitFor({ state: "attached" });
  await p.waitForSelector("[data-seo]", { state: "detached" });
  assert.equal(await p.locator("iframe,flt-platform-view").count(), 0);
  return p;
}
async function actions(b) {
  for (const [id, button, expect] of [
    ["thought", "Посмотреть, где автобус", "Автобус задержался"],
    ["colony", "Запустить", "Дубли 1"],
    ["factory", "Отправить запросы · 4", "Сборки 1"],
    ["gabi", "08:17 · Отход", "24%"],
    ["glass-mind", "Нет доступа", "Журнал недоступен"],
    ["maker", "Сверять номер", "Совпадения 1"],
  ]) {
    const p = await open(b, "/ru/#" + id);
    const view = p.locator("flutter-view");
    const click = async (name) => {
      const btn = view.getByRole("button", { name, exact: true }).first();
      await btn.waitFor({ state: "attached" });
      await btn.evaluate((n) => n.click());
      await p.waitForTimeout(380);
    };
    try {
      await click(
        data.ru.worlds[
          [
            "thought",
            "colony",
            "factory",
            "gabi",
            "glass-mind",
            "maker",
          ].indexOf(id)
        ][9],
      );
      if (id === "factory") await click("Эксперимент с повторами");
      await click(button);
      let s = await view.ariaSnapshot();
      assert(s.includes(expect), s.slice(0, 800));
      await click("中文");
      assert(p.url().includes("/zh/"));
      await p.goBack();
      await p.waitForTimeout(330);
      assert(p.url().includes("/ru/"));
      console.log(id, "ok");
    } catch (e) {
      console.log(id, e.message.slice(0, 950));
      errors.push([id, button]);
    } finally {
      await p.close();
    }
  }
}
async function run() {
  const b = process.env.WK
    ? await webkit.launch({ executablePath: process.env.WK })
    : await chromium.launch();
  try {
    if (!process.env.PAGES) await actions(b);
    if (!process.env.ACTIONS) {
      const q = Object.keys(data.pages);
      let count = 0;
      await Promise.all(
        [1, 2].map(async () => {
          while (q.length) {
            let url = q.shift();
            try {
              const p = await open(b, url);
              await p.waitForTimeout(240);
              const s = await p.locator("flutter-view").ariaSnapshot();
              if (s.length < 170) errors.push([url, "empty", s.slice(0, 80)]);
              await p.close();
              count++;
            } catch (e) {
              errors.push([url, e.message.slice(0, 170)]);
            }
          }
        }),
      );
      console.log("opened", count);
    }
  } finally {
    await b.close();
  }
  console.log("errors", errors.length, errors.slice(0, 12));
  assert.equal(errors.length, 0);
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
