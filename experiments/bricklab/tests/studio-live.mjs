// Explicit opt-in. Runs real Codex turns against an isolated temporary server.
import { chromium } from "playwright";
import { cwd, stop, port } from "../../codex-integration/world.mjs";
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
const address = "http://127.0.0.1:" + port;
let browser;
try {
  const args = ["--enable-unsafe-swiftshader"];
  browser = await chromium
    .launch({ args })
    .catch(() => chromium.launch({ args, channel: "chrome" }));
  const page = await browser.newPage({
    viewport: { width: 1366, height: 820 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(address + "/studio");
  await page.locator(".connection .on").waitFor({ timeout: 150000 });
  async function send(prompt, round) {
    await page.locator("textarea").fill(prompt);
    await page.getByRole("button", { name: "发送" }).click();
    const row = page.locator(".run").nth(round);
    await row
      .locator(".run-status.completed,.bad")
      .first()
      .waitFor({ timeout: 180000 });
    assert.equal(await row.locator(".run-status.completed").count(), 1);
    const edit = row.locator(".call").filter({ hasText: "brick_batch" }).last();
    await edit.locator("summary").click();
    assert.match(await edit.locator("pre").last().innerText(), /"ok": true/);
    console.log(await row.locator(".call summary").allTextContents());
  }
  await send(
    "放置蓝色 2x2 底座 ID base，坐标 14 0 14。验证，无需截图，简短回复。",
    0,
  );
  await page.reload();
  await page.locator(".run-status.completed").waitFor();
  await send(
    "保留底座，在其正上方增加红色同尺寸屋顶 ID roof。验证，无需截图，简短回复。",
    1,
  );
  const state = JSON.parse(
    readFileSync(cwd + "/.bricklab/studio.json", "utf8"),
  );
  assert.deepEqual(
    state.scene.map((b) => [b.id, b.y, b.color]),
    [
      ["base", 0, "blue"],
      ["roof", 1, "red"],
    ],
  );
  assert(!existsSync(cwd + "/.bricklab/state.json"));
  assert.deepEqual(errors, []);
  console.log("Studio 两轮编辑、刷新恢复、场景隔离通过");
} finally {
  stop();
  await browser?.close();
}
