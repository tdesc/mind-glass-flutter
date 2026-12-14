const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const root = process.env.PREVIEW || "http://127.0.0.1:19384";
const cases = [
  [
    "",
    "Coffee",
    "Start simulation",
    "Next step",
    "Check IDs and retest",
    "Release demo",
    "Confirm",
    "New order",
    "Orders",
    "Restart",
  ],
  [
    "ru/",
    "Кино",
    "Запустить симуляцию",
    "Дальше",
    "Сверить номера и повторить",
    "Выпустить демо",
    "Подтвердить",
    "Новый заказ",
    "Заказов",
    "Заново",
  ],
  [
    "zh/",
    "鲜花",
    "开始模拟",
    "下一步",
    "核对编号并重试",
    "发布演示",
    "确认",
    "新订单",
    "订单",
    "重新开始",
  ],
];
(async () => {
  const b = process.env.WK
    ? await webkit.launch({ executablePath: process.env.WK })
    : await chromium.launch();
  try {
    for (const [
      prefix,
      product,
      start,
      next,
      fix,
      release,
      confirm,
      create,
      orders,
      reset,
    ] of cases) {
      const p = await b.newPage({
        viewport: { width: prefix === "ru/" ? 320 : 390, height: 760 },
        reducedMotion: "reduce",
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.setDefaultTimeout(12000);
      await p.goto(root + "/" + prefix + "factory.html", {
        waitUntil: "domcontentloaded",
      });
      await p.locator("flt-semantics-placeholder").evaluate((n) => n.click());
      const v = p.locator("flutter-view");
      const click = async (name) => {
        await v
          .getByText(name, { exact: true })
          .or(v.getByLabel(name, { exact: true }))
          .first()
          .evaluate((n) => n.click());
        await p.waitForTimeout(320);
      };
      const read = async () => (await v.ariaSnapshot()).replace(/\s+/g, " ");
      await v
        .getByRole("button", { name: start, exact: true })
        .waitFor({ state: "attached" });
      const shot = async (label) => {
        if (process.env.SHOTS)
          await p.screenshot({
            path:
              process.env.SHOTS +
              "/" +
              (prefix.slice(0, 2) || "en") +
              "-" +
              label +
              ".jpg",
            quality: 90,
          });
      };
      await shot("idea");
      if (prefix) await click(product);
      await click(start);
      for (let i = 0; i < 3; i++) await click(next);
      assert(!(await read()).includes(release));
      await shot("test");
      await click(fix);
      await click(release);
      await click(confirm + " #1");
      await click(confirm + " #1");
      assert((await read()).includes(orders + " 1"));
      await shot("live");
      await click(create);
      await click(confirm + " #2");
      assert((await read()).includes(orders + " 2"));
      await click(reset);
      assert((await read()).includes(start));
      assert.deepEqual(errors, []);
      console.log(product, "passed");
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
