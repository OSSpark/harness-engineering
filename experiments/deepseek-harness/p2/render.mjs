// Optional evidence capture. All server and camera changes stay in the temporary copy.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { examples } from "./examples.ts";
import { cwd, port, stop } from "../../codex-integration/world.mjs";

const require = createRequire(
  new URL("../../bricklab/package.json", import.meta.url),
);
const { chromium } = require("playwright");
let browser;
try {
  const path = cwd + "/apps/web/world.ts";
  const source = readFileSync(path, "utf8");
  const camera = source.replace(
    /controls\.target\.set\(0, Math\.max\(0, height \/ 2 - 3\), 0\);[\s\S]*?(?=    if \(studio\))/,
    `
    controls.target.set(6.5, 12, -6);
    camera.position.copy(controls.target).add(new T.Vector3(51, 18, 39));
    camera.zoom = 3.35;
`,
  );
  if (camera === source) throw Error("无法定位临时相机");
  writeFileSync(path, camera);
  const args = ["--enable-unsafe-swiftshader"];
  browser = await chromium
    .launch({ args })
    .catch(() => chromium.launch({ channel: "chrome", args }));
  const page = await browser.newPage({ viewport: { width: 900, height: 630 } });
  for (const [name, scene] of Object.entries(examples())) {
    await page.route(
      "**/snapshot",
      (route) => route.fulfill({ json: { scene, seq: 1, logs: [] } }),
      { times: 1 },
    );
    await page.goto("http://127.0.0.1:" + port + "/?render");
    await page
      .locator("canvas[data-ready]")
      .screenshot({
        path: fileURLToPath(new URL(name + ".png", import.meta.url)),
      });
    console.log(name, scene.length);
  }
} finally {
  stop();
  await browser?.close();
}
