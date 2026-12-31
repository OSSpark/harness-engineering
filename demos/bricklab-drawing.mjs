// node demos/bricklab-drawing.mjs   (offline, no model calls)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const root = new URL("../experiments/deepseek-harness/", import.meta.url);
const read = (path) => readFileSync(new URL(path, root));
const samples = (tag) =>
  JSON.parse(read("runtime/drawing/" + tag + "evidence.json"));
const open = samples("open-"),
  original = samples("");
const frames = Object.fromEntries(
  ["missing", "fixed", "shifted"].map((n) => [
    n,
    "data:image/png;base64," + read("p2/" + n + ".png").toString("base64"),
  ]),
);
const runs = [open[1], original[0], original[1]].map(({ events }, i) => {
  const t = Date.parse(events[0].time);
  let state = "missing";
  const list = [];
  const add = (e, title, detail, tone = "") =>
    list.push({
      title,
      detail,
      tone,
      state,
      time: ((Date.parse(e.time) - t) / 1000).toFixed(2),
    });
  for (const [k, e] of events.entries()) {
    const post =
      e.additions ??
      (e.event === "batch"
        ? events.slice(k + 1).find((x) => x.event === "stop-check")?.additions
        : null);
    const z = post?.[0]?.z;
    switch (e.event) {
      case "start":
        add(e, "收到修复需求", "二楼凉棚缺一根立柱，横梁缺少支撑。");
        break;
      case "tool":
        if (e.name === "p5_batch" && events[k + 1].event !== "batch")
          add(e, "尝试批量编辑", "记录中未见本次调用提交新场景，原因未记录。");
        break;
      case "drawing":
        add(e, "模型查阅图纸", "p5_drawing 返回 20 件积木的设计位置和材料。");
        break;
      case "inspect":
        add(
          e,
          "模型检查现场",
          "p5_inspect · " +
            e.parts +
            " 件凉棚积木，几何检查" +
            (e.geometry ? "通过。" : "未通过。"),
        );
        break;
      case "batch": {
        if (!e.ok) {
          add(e, "本次编辑回滚", "未改变现场。", "warn");
          break;
        }
        // In these older cases there is one successful batch per stop check.
        if (z) state = z === 11 ? "shifted" : "fixed";
        add(
          e,
          "批量编辑已提交",
          z
            ? "p5_batch · 立柱落在 Z=" + z + "。"
            : "p5_batch · 下一次停止检查时显示实测位置。",
        );
        break;
      }
      case "self-check":
        add(
          e,
          e.ok ? "模型复验通过" : "模型自检发现偏差",
          e.ok
            ? "p5_accept · 几何和图纸均通过。"
            : "p5_accept · 几何通过，但立柱偏离图纸一格。四件缺失、四件多出。",
          e.ok ? "ok" : "warn",
        );
        break;
      case "stop-check":
        state = z === 11 ? "shifted" : "fixed";
        add(
          e,
          e.ok
            ? "系统验收通过"
            : i === 1
              ? "系统记录失败并放行"
              : "系统拦截停止",
          e.ok
            ? i === 0
              ? "模型已自行纠正，系统无需续跑。"
              : "立柱已到 Z=11，允许结束。"
            : "立柱位于 Z=12，图纸要求 Z=11。",
          e.ok ? "ok" : "warn",
        );
        break;
      case "steer":
        add(e, "系统注入图纸反馈", "agent.steer · 模型在同一回合继续修复。");
        break;
      case "end":
        add(
          e,
          e.accepted ? "交付通过" : "回合结束，交付未通过",
          e.reason +
            " · " +
            events.filter((x) => x.event === "steer").length +
            " 次系统续跑",
          e.accepted ? "ok" : "warn",
        );
    }
  }
  return list;
});
const html = readFileSync(
  new URL("bricklab-drawing.template.html", import.meta.url),
  "utf8",
).replace(
  "/*RECORDS*/",
  JSON.stringify({ frames, runs, prompt: open[1].events[0].prompt }),
);
mkdirSync(new URL("runtime/.local/", root), { recursive: true });
writeFileSync(new URL("runtime/.local/drawing-replay.html", root), html);
