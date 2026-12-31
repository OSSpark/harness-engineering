import { chromium } from "../../experiments/bricklab/node_modules/playwright/index.mjs";
import { readFileSync as read, writeFileSync as write } from "node:fs";
import { cwd, port, stop } from "../../experiments/codex-integration/world.mjs";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:" + port;
const out = "presentation/fieldkit/media/";
const scene = JSON.parse(read("assets/extend/sun-villa.json"));
const source = cwd + "/apps/web/world.ts";
write(
  source,
  read(source, "utf8")
    .replace(
      "    home,",
      `    home,
    aim(target,dir,zoom,bg){autoFrame=false;controls.target.set(...target);camera.position.copy(controls.target).add(new T.Vector3(...dir));camera.zoom=zoom;scene.background=new T.Color(bg);controls.update();resize()},
    project(point){const a=new T.Vector3(...point).project(camera);return [(a.x+1)*canvas.clientWidth/2,(1-a.y)*canvas.clientHeight/2]},`,
    )
    .replace(
      "  home();\n  new ResizeObserver",
      "  home();\n  new ResizeObserver",
    )
    .replace(
      "  return {\n    home,",
      "  return (window as any).scope={\n    home,",
    ),
);
const args = ["--enable-unsafe-swiftshader"];
const browser = await chromium
  .launch({ args })
  .catch(() => chromium.launch({ args, channel: "chrome" }));
try {
  const p = await browser.newPage({ viewport: { width: 1480, height: 990 } });
  p.on("pageerror", (e) => console.log(e.message.slice(0, 190)));
  p.on("dialog", (d) => d.accept());
  const shot = async (name) => {
    await p.screenshot({ path: out + name + ".png", timeout: 45000 });
    console.log(name);
  };
  const ready = async (seq) =>
    p.locator('canvas[data-ready="' + seq + '"]').waitFor({ timeout: 55000 });
  const aim = async (...a) => p.evaluate((a) => window.scope.aim(...a), a);
  const click = async (pt) => {
    let [x, y] = await p.evaluate((pt) => window.scope.project(pt), pt);
    await p.locator("canvas[data-ready]").click({ position: { x, y } });
  };
  if (process.argv.includes("studio")) {
    await p.goto(base + "/studio");
    await ready(0);
    await p.evaluate(
      (scene) =>
        fetch("/studio-api/action", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-bricklab": "studio",
          },
          body: JSON.stringify({
            action: "scene",
            request: { op: "import", scene },
          }),
        }),
      scene,
    );
    await ready(1);
    await p
      .locator(".connection .on")
      .waitFor({ timeout: 25000 })
      .catch(() => console.log("offline"));
    await click([-13.5, 3.68, 14.5]);
    console.log(await p.locator(".selection").innerText());
    assert.match(await p.locator(".selection").innerText(), /flower_1972/);
    await p
      .locator("textarea")
      .fill(
        "把这朵花换成紫色。保留它的位置和编号，其他地方都别动。改完检查一下结构。",
      );
    await shot("pick");
    if (
      process.argv.includes("turn") &&
      (await p.locator(".connection .on").count())
    ) {
      await p.getByRole("button", { name: "发送" }).click();
      await p
        .locator(".run-status.completed,.run .bad")
        .first()
        .waitFor({ timeout: 130000 });
      console.log(await p.locator(".call summary").allTextContents());
      await shot("turn");
      await p.getByRole("button", { name: "取消选中" }).click();
      await p
        .locator(".call")
        .filter({ hasText: "brick_batch" })
        .last()
        .locator("summary")
        .click({ timeout: 3000 })
        .catch(() => {});
      await shot("inspect");
      const live = JSON.parse(read(cwd + "/.bricklab/studio.json"));
      const prev = new Map(scene.map((b) => [b.id, b]));
      console.log(
        "edits",
        live.scene.length,
        live.errors.length,
        live.scene
          .filter((b) => JSON.stringify(b) !== JSON.stringify(prev.get(b.id)))
          .slice(0, 3),
      );
    }
  } else {
    await p.goto(base);
    await ready(0);
    const api = async (body) => {
      const r = await p.evaluate(
        (b) =>
          fetch("/api", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(b),
          }).then((r) => r.json()),
        body,
      );
      await ready(r.seq);
      return r;
    };
    let i = 0;
    for (const n of [236, 466, 664, 933, 1000, 1018, 1122]) {
      let edits = scene.slice(i, n).map((brick) => ({ op: "place", brick }));
      if (i === 933) {
        const bad = structuredClone(edits);
        for (const { brick: b } of bad) if (b.id.startsWith("slat_")) b.x--;
        const r = await api({ op: "batch", edits: bad });
        console.log("rejected", r.count, r.errors.slice(0, 4));
        assert.equal(r.ok, false);
        await shot("rejected");
      }
      assert((await api({ op: "batch", edits })).ok);
      i = n;
    }
    await p.getByRole("button", { name: "结构验证" }).click();
    await ready(9);
    await shot("web");
    await p.route("**/lens", (r) =>
      r.fulfill({
        contentType: "text/html",
        body: '<body style="margin:0"><canvas style="width:100%;height:100%"></canvas><script type=module>import {world} from "/world.ts";window.lens=world(document.querySelector("canvas"),()=>{})</script>',
      }),
    );
    await p.goto(base + "/lens");
    await p.waitForFunction(() => window.lens);
    const draw = async (name, blocks, target, dir, zoom, bg = 0xeceeea) => {
      await p.evaluate((b) => window.lens.update(b, ""), blocks);
      await aim(target, dir, zoom, bg);
      await shot(name);
    };
    await p.setViewportSize({ width: 1620, height: 1296 });
    for (const n of [0, 236, 466, 664, 933, 1000, 1018, 1122])
      await draw("v" + n, scene.slice(0, n), [0, 4, 0], [38, 40, 64], 1.05);
    await draw("hero", scene, [0, 4, 0], [36, 35, 65], 1.07, 0x193be6);
    await draw("../../fieldkit-source/roof", scene, [5, 12, -5], [50, 26, 42], 2.2);
    await draw(
      "single",
      [
        {
          id: "start",
          type: "2x4",
          color: "blue",
          x: 15,
          y: 0,
          z: 14,
          rotation: 0,
        },
      ],
      [0, 0.7, 0],
      [60, 48, 43],
      6.8,
    );
    const damaged = scene.filter((b) => !/^arbor_187[2-5]$/.test(b.id));
    for (const [id, bs] of [
      ["gap", damaged],
      ["flush", scene],
      [
        "inset",
        scene.map((b) => (/^arbor_187[2-5]$/.test(b.id) ? { ...b, z: 11 } : b)),
      ],
    ])
      await draw(id, bs, [6.7, 12, -6], [65, 18, 35], 3.6);
    for (const c of ["red", "purple"])
      await draw(
        c,
        scene.map((b) => (b.id === "flower_1972" ? { ...b, color: c } : b)),
        [-12.6, 3, 13.8],
        [16, 36, 56],
        5.6,
      );
  }
} finally {
  await browser.close();
  stop();
}
