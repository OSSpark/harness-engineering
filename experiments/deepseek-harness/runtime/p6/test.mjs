import assert from "node:assert/strict";
import { chromium } from "../../../bricklab/node_modules/playwright/index.mjs";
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
  assert(await page.locator("#unavailable").isHidden());
  if (process.argv.includes("--live")) {
    console.log("Listening for a new P5 repair run…");
    const old = await page.locator("#history").inputValue();
    await page.waitForFunction(
      (old) => document.querySelector("#history").value !== old,
      old,
      { timeout: 240000 },
    );
    await page.waitForFunction(
      () => document.querySelector("#timeline").innerText.includes("回合完成"),
      null,
      { timeout: 100000 },
    );
    console.log(await text("timeline"));
    assert.match(
      await text("timeline"),
      /停止拦截[\s\S]*自动续跑[\s\S]*自动修复[\s\S]*再次验收通过/,
    );
    assert.equal(await text("status"), "验收通过");
    assert.match(await text("pin"), /Z 12/);
    console.log("LIVE PASS");
  }
  for (const host of ["desktop", "cli"]) {
    for (const mode of ["repair", "observe"]) {
      const option = page
        .locator("#history option")
        .filter({ hasNotText: "自然语言" })
        .filter({ hasText: host === "desktop" ? "桌面端" : "CLI" })
        .filter({ hasText: mode === "repair" ? "已通过" : "未通过" })
        .first();
      const id = await option.getAttribute("value");
      await page.selectOption("#history", id);
      await page.waitForFunction(
        ([host, mode]) =>
          document.querySelector("#host").innerText.includes(host) &&
          document.querySelector("#mode").innerText === mode,
        [
          host === "desktop" ? "桌面端" : "CLI",
          mode === "repair" ? "强制验收" : "仅观察",
        ],
      );
      assert.equal(await text("geometry"), "通过");
      assert.equal(
        await text("status"),
        mode === "repair" ? "验收通过" : "验收未通过",
      );
      if (mode === "repair") {
        await click("closeup");
        for (let i = 0; i < 3; i++) await click("back");
        assert.equal(await text("retry"), "1 次");
        assert.match(await text("pin"), /Z 11/);
        await click("back");
        assert.equal(await text("status"), "已拦截");
        await click("next");
        await click("next");
        assert.match(await text("pin"), /Z 12/);
        await click("wide");
      } else assert.match(await text("pin"), /Z 11/);
      await page.selectOption("#speed", "2");
      await click("play");
      await page.waitForFunction(
        () => document.querySelector("#play").innerText === "回放",
        null,
        { timeout: 15000 },
      );
      await click("raw");
      assert.match(await text("body"), /stop-check/);
      await click("dismiss");
      console.log(host, mode, "PASS");
    }
  }
  for (const width of [1440, 730, 390]) {
    await page.setViewportSize({ width, height: 850 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  assert.deepEqual(errors, []);
  assert.equal((await fetch(base + "/run/unknown")).status, 404);
  assert.equal((await fetch(base + "/policy/repair", { method: "POST" })).status, 403);
  assert.equal((await fetch(base + "/", { method: "POST" })).status, 403);
  console.log("layout, errors and read-only routes PASS");
} finally {
  await browser.close();
}
