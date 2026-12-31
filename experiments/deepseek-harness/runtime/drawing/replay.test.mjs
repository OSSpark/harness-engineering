import { chromium } from "../../../bricklab/node_modules/playwright/index.mjs";
import assert from "node:assert/strict";
const browser = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "chrome" }));
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(
    new URL("../.local/drawing-replay.html", import.meta.url).href,
  );
  await page.click("#what");
  assert.match(await page.innerText("#scene"), /Z=12/);
  assert.match(await page.innerText("#outcome"), /允许/);
  await page.click("#on");
  assert.match(await page.innerText("#outcome"), /拦截/);
  await page.click("#next");
  assert(await page.isHidden("#compare"));
  await page.click("#next");
  assert.match(await page.innerText("#scene"), /Z=11/);
  for (let i = 0; i < 3; i++) {
    await page.locator("main>nav button").nth(i).click();
    await page.locator("#steps button").last().click();
    assert.match(
      await page.innerText("#headline"),
      i === 1 ? /未通过/ : /交付通过/,
    );
    await page.locator("img").evaluate((img) => img.decode());
    assert.equal(await page.isVisible("#what"), i === 0);
  }
  for (const width of [1366, 390]) {
    await page.setViewportSize({ width, height: 768 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  assert.deepEqual(errors, []);
  console.log("Offline replay, branches and mobile layout PASS");
} finally {
  await browser.close();
}
