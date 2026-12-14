const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 840 } });
    await p.goto(
      (process.env.PREVIEW || "http://127.0.0.1:19384") + "/#demo-factory",
      { waitUntil: "domcontentloaded" },
    );
    await p.locator("flt-semantics-placeholder").evaluate((n) => n.click());
    const v = p.locator("flutter-view");
    const btn = (name) => v.getByRole("button", { name, exact: true }).first();
    const click = async (name) => btn(name).evaluate((n) => n.click());
    await click("Start simulation");
    await p.waitForTimeout(620);
    const frame = () =>
      p.screenshot({ clip: { x: 685, y: 215, width: 480, height: 350 } });
    const a = await frame();
    await p.waitForTimeout(450);
    assert(!a.equals(await frame()), "conveyor is static");
    await click("Pause");
    await p.waitForTimeout(550);
    const paused = await frame();
    await p.waitForTimeout(450);
    assert(paused.equals(await frame()), "conveyor still moving");
    await click("Resume");
    await btn("Check IDs and retest").waitFor({
      state: "attached",
      timeout: 30000,
    });
    assert(!(await v.ariaSnapshot()).includes("Release demo"));
    await click("Check IDs and retest");
    await click("Release demo");
    await btn("Confirm #1").waitFor({ state: "attached" });
    console.log(
      "Factory animation, pause, resume, test gate and release passed",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
