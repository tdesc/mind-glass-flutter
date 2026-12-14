const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 785 } });
    const base = process.env.PREVIEW || "http://127.0.0.1:19384";
    p.on("pageerror", (e) => console.error(e.message.slice(0, 200)));
    p.on("requestfailed", (r) =>
      console.log("failed", r.url().slice(0, 80), r.failure().errorText),
    );
    const view = p.locator("flutter-view");
    await p.goto(base + "/ru/gabi.html#review", {
      waitUntil: "domcontentloaded",
    });
    await p.locator("flt-semantics-placeholder").evaluate((n) => n.click());
    await view.getByRole("textbox").first().waitFor({ state: "attached" });
    await p.waitForTimeout(500);
    const field = view.getByRole("textbox").first();
    const box = await field.boundingBox();
    console.log(box);
    await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await p.keyboard.type("9018826512");
    await p.waitForTimeout(500);
    const response = p.waitForResponse(
      (r) => r.url().includes("api.opendota.com/api/matches/9018826512"),
      { timeout: 14000 },
    );
    await view
      .getByRole("button", { name: "Разобрать", exact: true })
      .evaluate((n) => n.click());
    const r = await response;
    const game = await r.json();
    assert.equal(game.players.length, 10);
    await p.waitForTimeout(1100);
    const snapshot = await view.ariaSnapshot();
    assert(snapshot.includes("K / D / A"));
    console.log(
      r.status(),
      game.match_id,
      game.players.length,
      snapshot.match(/K \/ D \/ A.{0,45}/)?.[0],
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 350));
  process.exitCode = 1;
});
