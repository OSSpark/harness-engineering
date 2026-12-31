import { chromium } from "../../experiments/bricklab/node_modules/playwright/index.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const sharp = createRequire(
  new URL("../../experiments/deepseek-harness/package.json", import.meta.url),
)("sharp");
const out = "presentation/fieldkit/media/";
if (process.argv.includes("--desktop")) {
  const screen = sharp("/tmp/brick-task.png");
  await screen
    .composite([
      {
        input: {
          create: {
            width: 560,
            height: 130,
            channels: 3,
            background: "#2c2c2d",
          },
        },
        left: 0,
        top: 1510,
      },
    ])
    .png()
    .toFile(out + "desktop.png");
  await sharp("/tmp/brick-detail.png")
    .extract({ top: 0, left: 0, width: 2560, height: 1540 })
    .png()
    .toFile(out + "plugins.png");
}
const b = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "chrome" }));
try {
  for (const field of ["sku", "id"]) {
    const p = await b.newPage({
      viewport: { width: 820, height: 440 },
      deviceScaleFactor: 2,
    });
    await p.setContent(
      `<meta charset=utf-8><style>body{margin:45px;color:#151c35;font:23px system-ui}h2{font-size:31px}section{display:flex;align-items:center;gap:24px;border-top:1px solid #d0d4dd;height:105px}code{margin-left:auto;color:#59607a}button{background:#eff1fc;border:none;color:#193be6;padding:10px 22px;font:inherit;border-radius:8px}b{color:#193be6}i{background:#dec19c;width:36px;height:36px;border-radius:6px;box-shadow:inset -4px -6px #b99e7d}</style><div id="app"><h2>采购清单　<b>{{rows.length}}</b></h2><section v-for="row in rows" :key="row.id"><i></i>浅棕色积木 1 × 1 <code>{{row.sku}} / {{row.id}}</code><button @click="remove(row)">删除</button></section><section v-if="!rows.length">清单为空</section></div>`,
    );
    await p.addScriptTag({
      path: "experiments/bricklab/node_modules/vue/dist/vue.global.prod.js",
    });
    await p.addScriptTag({
      content: `Vue.createApp({data:()=>({rows:[{sku:"TAN",id:"A"},{sku:"TAN",id:"B"}]}),methods:{remove(row){this.rows=this.rows.filter(r=>r.${field}!==row.${field})}}}).mount('#app')`,
    });
    const shot = (name) => p.screenshot({ path: out + name + ".png" });
    if (field === "sku") await shot("cart");
    await p.locator("button").nth(1).click();
    const actual = await p.locator("code").allTextContents();
    console.log(field, actual);
    const check = () => assert.deepEqual(actual, ["TAN / A"]);
    if (field === "sku") assert.throws(check, assert.AssertionError);
    else check();
    await shot(field);
  }
} finally {
  await b.close();
}
