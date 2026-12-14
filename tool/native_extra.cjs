const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const root = process.env.PREVIEW || "http://127.0.0.1:19384";
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 780 } });
    p.setDefaultTimeout(6000);
    const view = p.locator("flutter-view");
    const open = async (url) => {
      await p.goto(root + url, { waitUntil: "domcontentloaded" });
      await p.locator("flt-semantics-placeholder").evaluate((n) => n.click());
      await view
        .getByRole("button", { name: "mind.glass" })
        .first()
        .waitFor({ state: "attached" });
      await p.waitForTimeout(500);
    };
    async function click(name) {
      await view
        .getByRole("button", { name, exact: true })
        .first()
        .evaluate((n) => n.click());
      await p.waitForTimeout(300);
    }
    const show = async (s) => {
      let v = await view.ariaSnapshot();
      assert(v.includes(s), s + " absent from " + v.slice(0, 600));
    };
    await open("/ru/frontiers.html#neocortex");
    await click("Дать ИИ попробовать");
    await show("верхний свет");
    await click("Следующий ход ИИ");
    await click("Следующий ход ИИ");
    await show("Горит только");
    await click("Попробовать самому");
    await click("Правая");
    await show("Горит только");
    await click("Сбросить");
    await show("Оставьте включённой");
    console.log("NeoCortex OK");
    await open("/ru/workshop.html#inside");
    await click("Открыть блокнот");
    await show("Отменить");
    await p.mouse.move(110, 200);
    await p.mouse.down();
    await p.mouse.move(160, 218, { steps: 10 });
    await p.mouse.up();
    const count = () =>
      p.evaluate(
        () =>
          JSON.parse(
            localStorage.getItem("mindglass.colony.blackboard.v1") ||
              '{"actions":[]}',
          ).actions.length,
      );
    assert.equal(await count(), 1);
    await view.getByRole("button", { name: "Отменить", exact: true }).click();
    await p.waitForTimeout(300);
    assert.equal(await count(), 0);
    console.log("Draw + Undo OK");
    await open("/ru/gabi.html#mana");
    await click("Игра на паузе");
    await show("Габи молчит");
    await click("Разбор");
    const meta = Buffer.alloc(25);
    meta.write("PBDEMS2");
    meta.writeUInt32LE(16, 8);
    meta.set([2, 0, 6, 34, 4, 34, 2, 8, 17], 16);
    const file = p.waitForEvent("filechooser");
    await click(".dem");
    await (
      await file
    ).setFiles({
      name: "demo.dem",
      mimeType: "application/octet-stream",
      buffer: meta,
    });
    await p.waitForTimeout(400);
    await show("17");
    await p.route("https://api.opendota.com/api/matches/17", (r) =>
      r.fulfill({
        json: {
          match_id: 17,
          players: [
            {
              hero_id: 5,
              player_slot: 0,
              kills: 5,
              deaths: 2,
              assists: 8,
              deaths_log: [{ time: 125 }],
            },
          ],
          radiant_score: 20,
        },
      }),
    );
    await click("Разобрать");
    await show("65%");
    await show("2:05");
    console.log("Mana, sample replay & mocked OpenDota OK");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
