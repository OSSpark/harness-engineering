import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { z } from "zod";
import { scene, type Reply } from "../protocol";
import { assess, tasks, type Task } from "../tasks";
import broken from "../../scenarios/broken.json";
import { isDeepStrictEqual } from "node:util";

const start = z.object({
  task: z.enum(["bridge", "castle"]),
  mode: z.enum(["manual", "replay"]),
  seq: z.number().int(),
  time: z.string(),
  scene,
});
function save(file: string, value: unknown) {
  writeFileSync(file, JSON.stringify(value, null, 2) + "\n", { flag: "wx" });
}
export async function archive(
  op: string,
  file: string,
  mode: string | undefined,
  reply: Reply,
  render: (snapshot: Reply, path: string) => Promise<void>,
  root = ".bricklab/runs",
) {
  const { seq, count, logs, scene: blocks } = reply;
  if (!logs?.length || !blocks || logs[0].seq !== seq)
    throw Error("缺少试次日志，请重启服务");
  const time = logs[0].time;
  if (op === "begin") {
    const task = file as Task;
    if (
      task === "castle"
        ? count !== 0
        : !isDeepStrictEqual(blocks, scene.parse(broken))
    )
      throw Error(
        task === "castle"
          ? "请在空场景开始，已有作品不会被清除"
          : "请先诊断导入原始 broken.json",
      );
    mkdirSync(root, { recursive: true });
    const dir = mkdtempSync(root + "/run-");
    save(dir + "/start.json", {
      task,
      mode: mode ?? "manual",
      seq,
      time,
      scene: blocks,
      initialErrors: reply.errors,
      prompt: tasks[task],
    });
    return { ok: true, run: basename(dir), seq, count, dir };
  }
  const dir = root + "/" + file;
  const initial = start.parse(
    JSON.parse(readFileSync(dir + "/start.json", "utf8")),
  );
  const linked = logs.some(
    (e) =>
      e.seq === initial.seq && e.time === initial.time && e.op === "snapshot",
  );
  if (!linked && seq - initial.seq < logs.length)
    throw Error("开始标记不属于当前场景，请核对服务及试次 ID");
  const operations = logs
    .filter((e) => e.seq > initial.seq && e.seq < seq)
    .reverse();
  const complete = linked && operations.length === seq - initial.seq - 1;
  const replaced = operations.some(
    (e) => e.op === "reset" || e.op === "import",
  );
  const check = assess(initial.task, blocks);
  const result = { run: file, dir, seq, count, check, complete, replaced };
  save(dir + "/scene.json", blocks);
  let screenshot = true;
  try {
    await render(reply, dir + "/scene.png");
  } catch {
    screenshot = false;
  }
  const ok = check.ok && complete && !replaced && screenshot;
  save(dir + "/report.json", {
    ...result,
    ok,
    screenshot,
    mode: initial.mode,
    started: initial.time,
    ended: time,
    durationMs: complete ? Date.parse(time) - Date.parse(initial.time) : "NA",
    worldRequests: complete ? operations.length : "NA",
    operations,
    reviewFile: "review.md",
  });
  writeFileSync(
    dir + "/review.md",
    `# ${file} · 人工复核

- 任务与规则版本　${initial.task} v${check.version}
- 执行方式　${initial.mode}
- 任务原文　${tasks[initial.task]}
- 模型及版本　NA
- 时间、工具与费用预算　NA
- Agent 工具调用次数　NA
- 针对已知错误的修复次数　NA
- 人工干预次数与说明　NA
- 有无其他客户端操作　NA
- 从发出任务到交付耗时　NA
- 看图结论（通过 / 未通过 / 未确认）　未确认
- 证据与局限　请核对 scene.json、scene.png 和 report.json
`,
    { flag: "wx" },
  );
  return { ...result, screenshot, ok };
}
