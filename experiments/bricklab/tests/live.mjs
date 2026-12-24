// Run only against an empty local world. Leaves the demo visible.
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import { spawnSync, execFileSync } from "node:child_process";
import assert from "node:assert/strict";
function brick(args, input, ok = true) {
  const p = spawnSync(
    process.execPath,
    ["--import", "tsx", "packages/cli/main.ts", ...args.split(" ")],
    { input, encoding: "utf8" },
  );
  const r = JSON.parse(p.stdout);
  assert.equal(r.ok, ok, p.stdout);
  assert.equal(p.status, ok ? 0 : 1);
  console.log(args, r.seq, r.count, r.errors?.[0]?.code);
  return r;
}
assert.equal(brick("inspect").count, 0, "需要空场景");
const browser = await chromium
  .launch({ args: ["--enable-unsafe-swiftshader"] })
  .catch(() =>
    chromium.launch({
      channel: "chrome",
      args: ["--enable-unsafe-swiftshader"],
    }),
  );
try {
  const page = await browser.newPage({
    viewport: { width: 1360, height: 860 },
  });
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  await page.goto("http://127.0.0.1:5173/");
  const sync = async (r) => {
    await page.locator('canvas[data-ready="' + r.seq + '"]').waitFor();
    assert.equal(
      await page.locator(".metrics b").first().textContent(),
      String(r.count),
    );
  };
  await sync(brick("place test 2x2 blue 15 0 15"));
  const mainCanvas = page.locator("section canvas");
  await mainCanvas.click();
  const preview = page.locator(".preview");
  await preview.waitFor({ timeout: 5000 });
  assert.match(await page.locator(".part").innerText(), /已选中.*2 × 2/);
  const initial = await preview.screenshot();
  const pos = await preview.boundingBox();
  await page.mouse.move(pos.x + 60, pos.y + 50);
  await page.mouse.down();
  await page.mouse.move(pos.x + 85, pos.y + 65, { steps: 5 });
  await page.mouse.up();
  assert(!initial.equals(await preview.screenshot()), "拖动应旋转独立预览");
  await page.getByRole("button", { name: "日志说明" }).click();
  assert.match(await page.locator("dialog").innerText(), /整批回滚/);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "取消选中" }).click();
  assert(await preview.isHidden());
  await mainCanvas.click();
  await page.getByRole("button", { name: "删除积木" }).click({ timeout: 5000 });
  await page
    .locator(".metrics b")
    .first()
    .filter({ hasText: /^0$/ })
    .waitFor({ timeout: 5000 });
  assert(await preview.isHidden());
  await sync(brick("import scenarios/broken.json --diagnostic"));
  const trial = brick("begin bridge");
  assert.equal(
    brick("check bridge", null, false).errors[0].code,
    "UNSUPPORTED",
  );
  assert.equal(brick("validate", null, false).errors[0].id, "beam");
  await page
    .locator(".logs")
    .getByText(/至少一格正下方需要支撑/)
    .first()
    .waitFor({ timeout: 5000 });
  await sync(
    brick(
      "batch -",
      JSON.stringify(
        [13, 16].map((x) => ({
          op: "place",
          brick: {
            id: "support" + x,
            x,
            y: 1,
            z: 16,
            type: "1x2",
            color: "yellow",
          },
        })),
      ),
    ),
  );
  brick("validate");
  assert.equal(brick("check bridge").issues.length, 0);
  const receipt = brick("finish " + trial.run);
  assert.equal(receipt.screenshot, true);
  const report = JSON.parse(readFileSync(trial.dir + "/report.json", "utf8"));
  assert.equal(report.worldRequests, 5);
  assert.equal(report.operations.filter((e) => e.op === "batch").length, 1);
  assert.deepEqual(
    JSON.parse(readFileSync(trial.dir + "/scene.json", "utf8")),
    brick("inspect").scene,
  );
  brick("finish " + trial.run, null, false);
  brick("begin castle", null, false);
  assert.equal(brick("inspect").count, 5);
  brick("export .bricklab/fixed.json");
  brick("reset");
  assert.equal(brick("import .bricklab/fixed.json").count, 5);
  brick("reset");
  await sync(
    brick("batch -", execFileSync(process.execPath, ["scenarios/demo.mjs"])),
  );
  await sync(brick("validate"));
  await page.screenshot({ path: ".bricklab/web.png" });
  assert.deepEqual(pageErrors, []);
} finally {
  await browser.close();
}
