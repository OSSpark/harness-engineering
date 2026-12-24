import { render as screenshot } from "./render";
import { readFileSync, writeFileSync } from "node:fs";
import type { Reply } from "../protocol";
import { assess, tasks, type Task } from "../tasks";
import { archive } from "./trial";
const base =
  process.env.BRICKLAB_DEMO === "1"
    ? "http://127.0.0.1:5174"
    : "http://127.0.0.1:5173";
const help = `pnpm -s brick COMMAND [--json]   默认 JSON，失败退出码 1
catalog                         类型、颜色和边长
inspect                         当前场景及错误
place ID TYPE COLOR X Y Z [ROTATION]  如 place a 2x4 blue 12 0 12 90
batch FILE                      原子编辑数组，按最终状态校验
  [{"op":"remove","id":"a"},{"op":"place","brick":{"id":"b","type":"1x1","color":"red","x":0,"y":0,"z":0}}]
remove ID                       删除一块
validate                        几何检查，有错误退出 1
check castle|bridge              按当前场景验收，未通过退出 1
begin castle|bridge [replay]     开始记录，返回试次 ID
finish ID                       保存终场快照、判定、截图和操作记录
reset                           清空
export FILE                     保存积木数组 JSON
import FILE [--diagnostic]       替换场景，诊断模式允许悬空
render FILE.png                 使用浏览器渲染快照
读取 FILE 时 - 表示 stdin。ID 使用字母数字下划线或短横线，1..64 位。
原点为最小角，Y 朝上，坐标 0..31，旋转为 90 的倍数。--help 显示帮助。`;
async function run() {
  const [op, ...a] = process.argv.slice(2).filter((x) => x !== "--json");
  if (!op || op === "--help" || a.includes("--help")) {
    console.log(help);
    return;
  }
  const [file, type, color, x, y, z, r = "0"] = a;
  const read = () => JSON.parse(readFileSync(file === "-" ? 0 : file, "utf8"));
  let body: unknown = { op };
  switch (op) {
    case "check":
    case "begin":
      if (
        !Object.hasOwn(tasks, file) ||
        !(
          a.length === 1 ||
          (op === "begin" && a.length === 2 && type === "replay")
        )
      )
        throw Error(help);
      body = { op: op === "check" ? "inspect" : "snapshot" };
      break;
    case "finish":
      if (a.length !== 1 || !/^run-[a-zA-Z0-9_-]+$/.test(file))
        throw Error(help);
      body = { op: "snapshot" };
      break;
    case "place":
      if (![6, 7].includes(a.length)) throw Error(help);
      body = {
        op,
        brick: { id: file, type, color, x: +x, y: +y, z: +z, rotation: +r },
      };
      break;
    case "import":
      if (a.length !== 1 && !(a.length === 2 && type === "--diagnostic"))
        throw Error(help);
      body = { op, scene: read(), diagnostic: !!type };
      break;
    case "batch":
    case "remove":
    case "export":
    case "render":
      if (a.length !== 1 || (op === "render" && !file.endsWith(".png")))
        throw Error(help);
      if (op === "batch") body = { op, edits: read() };
      if (op === "remove") body = { op, id: file };
      break;
    default:
      if (a.length || !["inspect", "validate", "catalog", "reset"].includes(op))
        throw Error(help);
  }
  const reply: Reply = await (
    await fetch(base + "/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  ).json();
  if (reply.ok && ["check", "begin", "finish"].includes(op)) {
    if (!reply.scene) throw Error("服务缺少快照，请重启 pnpm dev");
    const result =
      op === "check"
        ? {
            ...assess(file as Task, reply.scene),
            seq: reply.seq,
            count: reply.count,
          }
        : await archive(op, file, type, reply, render);
    console.log(JSON.stringify(result));
    if (!result.ok) process.exitCode = 1;
    return;
  }
  if (reply.ok && op === "export")
    writeFileSync(file, JSON.stringify(reply.scene, null, 2));
  if (reply.ok && op === "render") {
    await render(reply, file);
    delete reply.scene;
  }
  console.log(
    JSON.stringify({
      ...reply,
      ...(reply.ok && ["render", "export"].includes(op) ? { file } : {}),
    }),
  );
  if (!reply.ok) process.exitCode = 1;
}
run().catch((e) => {
  console.log(
    JSON.stringify({
      ok: false,
      message: String(e),
      hint: "检查文件路径、pnpm dev 和浏览器安装",
    }),
  );
  process.exitCode = 1;
});

async function render(reply: Reply, file: string) {
  await screenshot(base, reply, file);
}
