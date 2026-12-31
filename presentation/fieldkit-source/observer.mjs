import assert from "node:assert/strict";
import { chromium } from "../../experiments/bricklab/node_modules/playwright/index.mjs";
const base = "http://127.0.0.1:" + (process.env.P6_PORT || 5186);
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
    viewport: { width: 1366, height: 768 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  const text = (id) => page.locator("#" + id).innerText();
  const click = (id) => page.locator("#" + id).click();
  await page.waitForSelector("#timeline .row", { timeout: 45000 });
  const options = await page.locator("#history option").allTextContents();
  console.log(options.slice(-7));
  for (const [time, file] of [
    ["10:30", "off"],
    ["10:40", "observer"],
  ]) {
    const option = options.find(
      (v) =>
        v.includes("桌面端") &&
        v.includes("12-25 " + time) &&
        !v.includes("自然语言"),
    );
    assert(option);
    await page.selectOption("#history", { label: option });
    await click("closeup");
    await page.waitForTimeout(1400);
    console.log(option, await text("timeline"));
    await page.screenshot({
      clip: { x: 32, y: 174, width: 1302, height: 514 },
      path: "../fieldkit/media/" + file + ".png",
    });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
