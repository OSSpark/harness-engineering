import { chromium } from "../../experiments/bricklab/node_modules/playwright/index.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium
  .launch({ args: ["--enable-unsafe-swiftshader"] })
  .catch(() =>
    chromium.launch({
      channel: "chrome",
      args: ["--enable-unsafe-swiftshader"],
    }),
  );
const err = [],
  out = "/tmp/atlas-pages";
mkdirSync(out, { recursive: true });
try {
  const p = await browser.newPage({ offline: true, reducedMotion: "reduce" });
  p.on("pageerror", (e) => {
    console.log("error", e.message);
    err.push(e.message);
  });
  p.on("console", (m) => {
    if (m.text().includes("fallback")) console.log(m.text());
  });
  await p.goto(pathToFileURL(resolve(process.argv[2] || "index.html")).href);
  const meta = await p.evaluate(() => ({
    list: pages.map(({ title, notes, n, seconds, evidence }) => ({
      title,
      notes,
      n,
      seconds,
      evidence,
    })),
    links,
    traceSteps,
    failed,
  }));
  console.log(
    meta.list.length,
    meta.list.reduce((a, p) => a + p.seconds, 0),
    meta.traceSteps,
    meta.failed,
  );
  if (!process.argv[2])
    writeFileSync(
      "SPEAKER.md",
      "# 模型之外 · 逐页讲稿\n\n" +
        meta.list
          .map(
            ({ title, notes, evidence, seconds }, i) =>
              "## " +
              (i + 1) +
              "　" +
              title +
              "\n\n" +
              evidence +
              "　·　" +
              seconds +
              " 秒\n\n" +
              notes,
          )
          .join("\n\n") +
        "\n\n## 外部资料\n\n" +
        meta.links.map(([t, u]) => "- [" + t + "](" + u + ")").join("\n") +
        "\n",
    );
  for (const [width, height] of process.argv[2]
    ? [[1440, 900]]
    : [
        [1366, 768],
        [1440, 900],
        [1920, 1080],
      ]) {
    await p.setViewportSize({ width, height });
    for (const [i, page] of meta.list.entries()) {
      for (let k = 0; k < page.n; k++) {
        const issues = await p.evaluate(
          async ([i, k]) => {
            if (k === 0) go(i);
            else change(k);
            await Promise.all([...document.images].map((x) => x.decode()));
            const { left, top, width } = $("main").getBoundingClientRect(),
              scale = width / 1600;
            return [
              ...document.querySelectorAll("section *,h1,header *, .title"),
            ]
              .filter(
                (el) =>
                  !el.closest("svg") && !el.hidden && !el.matches("canvas"),
              )
              .flatMap((el) => {
                const r = el.getBoundingClientRect(),
                  bottom = (r.bottom - top) / scale;
                return bottom > 834 ||
                  (r.right - left) / scale > 1560 ||
                  r.left < left ||
                  (el.scrollWidth > el.clientWidth + 5 &&
                    el.clientWidth > 0 &&
                    !el.matches("img"))
                  ? [
                      el.tagName +
                        " " +
                        el.className +
                        " " +
                        el.textContent.slice(0, 10) +
                        " " +
                        Math.round(bottom),
                    ]
                  : [];
              });
          },
          [i, k],
        );
        if (width === 1366)
          for (const btn of await p.locator("section [data-src]").all()) {
            const key = await btn.getAttribute("data-src");
            await btn.click();
            const h = await p.evaluate(
              () => document.querySelector("aside .panel").offsetHeight,
            );
            if (h > 775) console.log("long source", key, h);
            await p.keyboard.press("Escape");
          }
        if (issues.length) {
          err.push([width, i + 1, k]);
          if (width === 1366) console.log(i + 1, k, issues.slice(0, 3));
        }
        if (
          width === 1366 &&
          (k === 0 ||
            ([7, 12, 13, 14, 19, 23, 26, 27, 28, 29].includes(i + 1) &&
              k === page.n - 1))
        )
          await p.screenshot({
            path:
              out +
              "/" +
              String(i + 1).padStart(2, "0") +
              (k ? "b" : "") +
              ".png",
          });
      }
    }
    console.log(width, "complete", err.length);
  }
  assert.equal(await p.evaluate(() => failed), false);
  await p.keyboard.press("Home");
  const check = async (n) => assert.equal(await p.evaluate(() => at + 1), n);
  await check(1);
  await p.keyboard.press("m");
  await p.click('[data-jump="6"]');
  await check(7);
  await p.locator("#cart button").nth(1).click();
  assert.equal(await p.locator(".order").count(), 0);
  await p.click('[data-step="4"]');
  assert.equal(await p.locator(".order").count(), 1);
  await p.evaluate(() => go(11));
  await p.click('[data-step="3"]');
  await p.click('[data-src="core"]');
  assert(await p.isVisible("aside .src"));
  await p.keyboard.press("Escape");
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("p");
  await p.waitForFunction(() => step > 0);
  await p.keyboard.press("r");
  assert(
    await p.evaluate(
      () =>
        buildVilla(7).length === 1122 &&
        collide(1).errors.length === 4 &&
        collide(2).scene.length === 1000,
    ),
  );
  await p.evaluate(() => go(27));
  await p.click('[data-step="1"]');
  await p.click(".pin");
  assert(await p.isVisible("aside img"));
  await p.keyboard.press("Escape");
  await p.keyboard.press("n");
  assert(await p.isVisible(".notes"));
  await p.keyboard.press("Escape");
  await p.keyboard.press("f");
  await p.waitForFunction(() => !!document.fullscreenElement);
  await p.keyboard.press("f");
  await p.keyboard.press("End");
  await check(35);
  console.log("interaction OK", err.length);
  assert.equal(err.length, 0);
} finally {
  await browser.close();
}
