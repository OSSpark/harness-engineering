import { chromium } from "../../experiments/bricklab/node_modules/playwright/index.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const root = process.argv[2]
  ? pathToFileURL(process.argv[2] + "/")
  : new URL("../fieldkit/", import.meta.url);
const out = "/tmp/brick-revision";
mkdirSync(out, { recursive: true });
const b = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "chrome" }));
try {
  const p = await b.newPage({ offline: true, reducedMotion: "reduce" });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  await p.goto(new URL(process.argv[3] || "index.html", root).href);
  const meta = await p.evaluate(() => ({
    a: pages.map(({ title, time, notes, source, body }) => ({
      title,
      time,
      notes,
      source,
      n: body.n || 1,
    })),
    sources,
  }));
  console.log(
    meta.a.length,
    meta.a.slice(0, 24).reduce((a, r) => a + r.time, 0),
  );
  if (!process.argv[2])
    writeFileSync(
      new URL("SPEAKER.md", root),
      "# Beyond the Model · 逐页讲稿\n\n" +
        meta.a
          .map(
            ({ title, time, notes, source }, i) =>
              "## " +
              (i + 1) +
              "　" +
              title +
              "\n\n" +
              source +
              "　·　" +
              time +
              " 秒\n\n" +
              notes,
          )
          .join("\n\n") +
        "\n\n## 外部资料\n\n" +
        meta.sources
          .map(([a, url]) => "- [" + a + "](" + url + ")")
          .join("\n") +
        "\n",
    );
  for (const [width, height] of [
    [1366, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    for (let i = 0; i < meta.a.length; i++)
      for (let k = 0; k < meta.a[i].n; k++) {
        const issues = await p.evaluate(
          async ([i, k]) => {
            go(i, k);
            await Promise.all([...document.images].map((x) => x.decode()));
            const m = document.querySelector("main").getBoundingClientRect(),
              s = m.width / 1600;
            return [
              ...document.querySelectorAll("section *,h1,header *"),
            ].flatMap((el) => {
              const r = el.getBoundingClientRect();
              if (
                (r.bottom - m.top) / s > 828 ||
                (r.right - m.left) / s > 1555 ||
                r.left < m.left ||
                (el.scrollWidth > el.clientWidth + 3 &&
                  el.clientWidth > 0 &&
                  !el.matches("img"))
              )
                return [
                  el.tagName +
                    " " +
                    el.textContent.slice(0, 14) +
                    " " +
                    Math.round((r.bottom - m.top) / s),
                ];
              return [];
            });
          },
          [i, k],
        );
        if (issues.length) errors.push([width, i + 1, k, issues.slice(0, 4)]);
        if (
          width === 1366 &&
          !process.argv[2] &&
          (k === meta.a[i].n - 1 || ([6, 10, 22].includes(i) && k === 0))
        )
          await p.screenshot({
            path:
              out +
              "/" +
              String(i + 1).padStart(2, "0") +
              (k === 0 && meta.a[i].n > 1 ? "a" : "") +
              ".png",
          });
      }
  }
  console.log(errors.length, errors.slice(0, 12));
  const key = (k) => p.keyboard.press(k),
    check = async (n) => assert.equal(await p.evaluate(() => at + 1), n);
  await key("Home");
  await check(1);
  await key("ArrowRight");
  await key("Space");
  await check(3);
  await key("m");
  await p.click('[data-g="22"]');
  await check(23);
  await key("n");
  assert(await p.isVisible(".notes"));
  await key("Escape");
  assert(await p.isVisible('img[alt="off"]'));
  await p.click('[data-i="1"]');
  assert(await p.isVisible('img[alt="observer"]'));
  assert.match(await p.innerText("section"), /交付通过/);
  await key("r");
  assert(await p.isVisible('img[alt="off"]'));
  await p.evaluate(() => go(10));
  await p.click('[data-i="1"]');
  assert.match(await p.innerText("pre"), /scene: current/);
  await p.evaluate(() => go(9));
  await key("p");
  await p.waitForFunction(() => step === 1);
  await key("r");
  assert.equal(await p.evaluate(() => step), 0);
  await p.click("[data-zoom]");
  assert(await p.isVisible("aside img"));
  await key("Escape");
  await key("f");
  await p.waitForFunction(() => document.fullscreenElement !== null);
  await key("f");
  await p.evaluate(() => go(17));
  await p.click(".callout:last-child");
  assert(await p.isVisible(".detail img"));
  await key("Escape");
  await key("End");
  await check(meta.a.length);
  console.log("navigation OK");
  assert.equal(errors.length, 0);
} finally {
  await b.close();
}
