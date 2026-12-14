const { chromium } = require("playwright");
const fs = require("node:fs");
const root = process.env.PREVIEW || "http://127.0.0.1:19384";
const shots = {
  mirror: "#thought",
  factory: "#demo-factory",
  neo: "frontiers.html#neocortex",
  thought: "#demo-thought",
  colony: "#demo-colony",
  mind: "#demo-glass-mind",
  gabi: "#demo-gabi",
  maker: "#demo-maker",
  notebook: "workshop.html#inside",
  atlas: "frontiers.html#atlas",
  review: "gabi.html#review",
  research: "frontiers.html",
};
(async () => {
  const b = await chromium.launch();
  fs.mkdirSync("docs/widgets", { recursive: true });
  const queue = Object.entries(shots);
  try {
    await Promise.all(
      [1, 2].map(async () => {
        while (queue.length) {
          const [name, path] = queue.shift();
          const p = await b.newPage({
            viewport: { width: 390, height: 760 },
            reducedMotion: "reduce",
          });
          await p.goto(root + "/" + path, { waitUntil: "domcontentloaded" });
          await p
            .locator("flt-semantics-placeholder")
            .evaluate((n) => n.click());
          await p
            .locator("flutter-view")
            .getByRole("button", { name: "mind.glass" })
            .first()
            .waitFor({ state: "attached" });
          await p.waitForTimeout(1200);
          if (name === "notebook") {
            await p
              .getByRole("button", { name: "Open notebook", exact: true })
              .first()
              .evaluate((n) => n.click());
            await p.waitForTimeout(350);
            for (const [x, y] of [
              [108, 164],
              [186, 113],
              [268, 171],
            ]) {
              await p.mouse.move(x, y);
              await p.mouse.down();
              for (let a = 0; a <= 40; a++)
                await p.mouse.move(
                  x + 24 * Math.sin((a * Math.PI) / 20),
                  y + 24 - 24 * Math.cos((a * Math.PI) / 20),
                );
              await p.mouse.up();
            }
          }
          await p.screenshot({
            path: "docs/widgets/" + name + ".jpg",
            quality: 88,
          });
          await p.close();
          console.log(name);
        }
      }),
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
