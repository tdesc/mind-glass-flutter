const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 764 } });
    const base = process.env.PREVIEW || "http://127.0.0.1:19384";
    await p.goto(base + "/ru/", { waitUntil: "domcontentloaded" });
    await p.locator("flt-semantics-placeholder").evaluate((n) => n.click());
    const v = p.locator("flutter-view");
    const btn = (name) => v.getByRole("button", { name, exact: true }).first();
    const phases = require("../build/native/native.json").ru.phases;
    for (let i = 0; i < 8; i++) {
      await btn(phases[i][0]).evaluate((n) => n.click());
      await p.waitForTimeout(540);
      assert((await v.ariaSnapshot()).includes("0" + (i + 1) + " / 08"));
      const shot = () =>
        p.screenshot({ clip: { x: 147, y: 314, width: 95, height: 44 } });
      const a = await shot();
      await p.waitForTimeout(470);
      assert(!a.equals(await shot()), "no motion phase " + (i + 1));
    }
    console.log("8 interactive mirror phases with distinct frames");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 320));
  process.exitCode = 1;
});
