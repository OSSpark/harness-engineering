import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { setTimeout as pause } from "node:timers/promises";
import { castleStages } from "./castle.ts";

process.env.BRICKLAB_DEMO = "1";
const { server } = await import("../apps/server/main.ts");
const once = process.argv.includes("--once");
async function brick(args, input) {
  const r = promisify(execFile)(
    process.execPath,
    ["--import", "tsx", "packages/cli/main.ts", ...args],
    { encoding: "utf8", timeout: 45000 },
  );
  r.child.stdin.end(input);
  return JSON.parse((await r).stdout);
}
try {
  console.log("固定脚本回放 · 不调用模型。打开 http://127.0.0.1:5174/");
  if (!once) {
    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    await rl.question("按回车开始搭建。");
    rl.close();
  }
  const { run, dir } = await brick(["begin", "castle", "replay"]);
  console.log("试次", dir);
  try {
    for (const { name, blocks } of castleStages()) {
      const r = await brick(
        ["batch", "-"],
        JSON.stringify(blocks.map((brick) => ({ op: "place", brick }))),
      );
      console.log(name, "seq", r.seq, "累计", r.count);
      if (!once) await pause(900);
    }
    console.log(await brick(["check", "castle"]));
  } finally {
    console.log(await brick(["finish", run]));
  }
  if (!once) console.log("请复核截图。按 Ctrl+C 关闭演示服务。");
} catch (e) {
  process.exitCode = 1;
  console.error(e);
} finally {
  if (once || process.exitCode) await server.close();
}
