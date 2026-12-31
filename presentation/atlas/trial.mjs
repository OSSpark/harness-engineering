// Optional publishing probe. Only fixed tools operating on this in-memory fixture.
import { CodexRpc } from "../../experiments/bricklab/apps/server/studio/rpc.ts";
import { chromium } from "../../experiments/bricklab/node_modules/playwright/index.mjs";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "chrome" }));
const page = await browser.newPage({ offline: true });
let field = "sku";
const fixture = () => `Vue.createApp({
  data:()=>({rows:[{sku:"TAN",id:"A"},{sku:"TAN",id:"B"}]}),
  methods:{remove(row){
    this.rows = this.rows.filter(r => r.${field} !== row.${field})
  }}
}).mount("#app")`;
const check = async () => {
  await page.setContent(
    '<div id="app"><section v-for="row in rows" :key="row.id"><code>{{row.id}}</code><button @click="remove(row)">删除</button></section></div>',
  );
  await page.addScriptTag({
    path: "../../experiments/bricklab/node_modules/vue/dist/vue.global.prod.js",
  });
  await page.addScriptTag({ content: fixture() });
  await page.locator("button").nth(1).click();
  const rows = await page.locator("code").allTextContents();
  return {
    afterRemoving: "B",
    expected: ["A"],
    actual: rows,
    pass: rows.join() === "A",
  };
};
const log = [];
let done;
const end = new Promise((res) => (done = res));
const info = [
  ["read_component", "查看 Vue 组件的完整脚本"],
  ["run_browser", "重新载入当前组件，Playwright 点击 B 的删除按钮并断言剩余 A"],
  [
    "edit_filter",
    "将删除判断里两处比较字段同时改为传入的 field，允许 id 或 sku",
  ],
];
const client = new CodexRpc(
  (method, p) => {
    if (method === "turn/completed") done(p.turn.status);
  },
  async (p) => {
    if (!info.some(([name]) => name === p.tool) || log.length >= 10)
      return { success: false, contentItems: [] };
    let result;
    if (p.tool === "read_component") result = fixture();
    if (p.tool === "run_browser") result = await check();
    if (p.tool === "edit_filter" && ["id", "sku"].includes(p.arguments.field)) {
      field = p.arguments.field;
      result = fixture();
    }
    log.push({ tool: p.tool, result });
    console.log(p.tool, field, result?.pass);
    return {
      success: !!result,
      contentItems: [{ type: "inputText", text: JSON.stringify(result) }],
    };
  },
  () => done("lost"),
);
const deadline = setTimeout(() => done("timeout"), 110000);
try {
  const model = await client.connect();
  const { thread } = await client.rpc("thread/start", {
    model,
    cwd: client.cwd,
    ephemeral: true,
    environments: [],
    approvalPolicy: "never",
    sandbox: "read-only",
    developerInstructions:
      "只使用三个随附的动态工具。先用浏览器复现并阅读组件，修改后再用浏览器验证，不使用其他工具。",
    dynamicTools: info.map(([name, description]) => ({
      type: "function",
      name,
      description,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties:
          name === "edit_filter"
            ? { field: { type: "string", enum: ["id", "sku"] } }
            : {},
        required: name === "edit_filter" ? ["field"] : [],
      },
    })),
  });
  await client.rpc("turn/start", {
    threadId: thread.id,
    input: [
      {
        type: "text",
        text: "Vue 采购清单中有同款的两行。删除 B 会连 A 一起删掉。请修复并验证，简短报告。",
        text_elements: [],
      },
    ],
  });
  const status = await end;
  console.log(status);
  assert.equal(status, "completed");
  assert(
    log.some((x) => x.result?.pass === false) &&
      log.some((x) => x.result?.pass === true),
  );
  assert((await check()).pass);
  writeFileSync("trial.json", JSON.stringify({ model, status, log }, null, 2));
} finally {
  clearTimeout(deadline);
  client.stop();
  await browser.close();
}
