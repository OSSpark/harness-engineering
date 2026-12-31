import type { Context } from "@deepseek-ai/cordis";
import { defineTool } from "@deepseek-ai/dsh-tools";
import { createUserMessage, type ContextFormed } from "@deepseek-ai/dsh-llm";
import { randomUUID } from "node:crypto";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { footprint } from "@bricklab/packages/core/index.ts";
import { createWorld } from "@bricklab/apps/server/scene.ts";
import { executeTool } from "@bricklab/apps/server/studio/tools.ts";
import {
  assess,
  assessInset,
  insetDrawing,
  brokenScene,
} from "../../p2/gate.ts";
import { policy } from "./policy.mjs";
import { matches, context, expandColumn } from "./demo.mjs";
import { restore } from "../../p2/examples.ts";

declare const OPEN_DRAWING: boolean;
const rules =
  "修复规范：修复前应查阅原始设计图纸（p5_drawing），按图施工。交付前应使用 p5_accept 检查几何结构和图纸一致性，如不合格应修复并复验。";
declare const DRAWING: boolean;
const drawingPrompt = "帮我修复一下别墅二楼损坏的凉棚。";
const drawingContext =
  "使用独立的 BrickLab 场景。用 p5_inspect 查看凉棚积木和横梁支点，Y 为高度，Z 范围含两端。可用 p5_batch 一次放置整根立柱所需的全部积木，整柱平移可用 column。保留原有积木，简要说明修复结果。其他 brick_ 工具属于另一场景，不用文件或终端。";
declare const RUNS: string;
declare module "@deepseek-ai/dsh-llm" {
  interface MessageSourceMap {
    "bricklab-p5": { kind: "bricklab-p5" } & ContextFormed;
  }
}

export const name = "bricklab-p5";
export const inject = ["tools"];
const limits = {
  requests: DRAWING ? 8 : 5,
  seconds: 90,
  tokensPerRequest: 1536,
  edits: DRAWING ? 3 : 2,
  steers: 1,
};
function start(
  mode: string,
  turn: number,
  natural: boolean,
  cancel: (why: string) => void,
) {
  const dir = join(RUNS, randomUUID());
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const world = createWorld(
    join(dir, "scene.json"),
    DRAWING ? brokenScene() : restore(11),
  );
  writeFileSync(join(dir, "scene.json"), JSON.stringify(world.state));
  function log(event: string, data: object = {}) {
    appendFileSync(
      join(dir, "events.jsonl"),
      JSON.stringify({ time: new Date().toISOString(), event, turn, ...data }) +
        "\n",
    );
  }
  const budget = natural
    ? { ...limits, tokensPerRequest: 8192, totalOutput: 20480 }
    : { ...limits, totalOutput: limits.requests * limits.tokensPerRequest };
  log("start", {
    mode,
    limits: budget,
    natural,
    ...(DRAWING
      ? {
          prompt: drawingPrompt,
          version: 2,
          ...(OPEN_DRAWING ? { rules } : {}),
        }
      : {}),
  });
  const timer = setTimeout(() => cancel("timeout"), limits.seconds * 1000);
  timer.unref();
  return {
    mode,
    turn,
    natural,
    budget,
    world,
    log,
    timer,
    reserved: 0,
    remaining: budget.totalOutput,
    requests: 0,
    edits: 0,
    steers: 0,
    passed: false,
    failed: false,
  };
}
export function apply(ctx: Context) {
  const active = new Map<object, ReturnType<typeof start>>();
  function stop(agent: any, why: string) {
    const run = active.get(agent.session);
    if (!run || run.failed) return;
    run.failed = true;
    run.log("cancel", { why });
    agent.cancel({ kind: "hook", reason: "BrickLab P5 " + why });
  }
  ctx.on("agent/pre-step", async ({ agent, turn, messages }, next) => {
    const session = agent.session;
    if (!active.has(session)) {
      for (const msg of messages) {
        if (msg.source.kind !== "user") continue;
        const first = msg.content.find((b) => b.type === "text");
        const natural =
          !!first &&
          (DRAWING ? first.text === drawingPrompt : matches(first.text));
        if (DRAWING && !natural) continue;
        const mode = DRAWING
          ? process.env.BRICKLAB_DRAWING_MODE
          : natural
            ? policy(join(RUNS, "../.."))
            : first?.text
                .trimStart()
                .match(/^\[BrickLab-P5 (repair|observe|exhaust)\]/)?.[1];
        if (!mode || (DRAWING && !["repair", "observe"].includes(mode)))
          continue;
        active.set(
          session,
          start(mode, turn, natural, (why) => stop(agent, why)),
        );
        if (natural) {
          const decision = await next();
          if (decision.kind !== "enter") return decision;
          const routing = createUserMessage({
            source: { kind: "bricklab-p5" },
            content: [
              {
                type: "text",
                text: OPEN_DRAWING
                  ? drawingContext + rules
                  : DRAWING
                    ? drawingContext
                    : context,
              },
            ],
          });
          return { ...decision, messages: [...decision.messages, routing] };
        }
        break;
      }
    }
    return next();
  });
  ctx.on("agent/request", async ({ agent, turn, step }, next) => {
    const cfg = await next();
    const run = active.get(agent.session);
    if (!run || run.turn !== turn) return cfg;
    if (++run.requests > limits.requests || run.remaining <= 0) {
      stop(agent, "request-limit");
      throw Error("P5 request budget");
    }
    const maxTokens = Math.min(
      cfg.maxTokens ?? run.budget.tokensPerRequest,
      run.budget.tokensPerRequest,
      run.remaining,
    );
    run.log("request", {
      step,
      maxTokens,
      model: cfg.model,
      effort: cfg.reasoningEffort,
    });
    run.reserved = maxTokens;
    run.remaining -= maxTokens;
    return { ...cfg, maxTokens };
  });
  ctx.on("agent/request-error", ({ agent }, next) =>
    active.has(agent.session) ? Promise.resolve(undefined) : next(),
  );
  if (OPEN_DRAWING) {
    for (const name of ["p5_drawing", "p5_accept"] as const) {
      ctx.tools.register(
        defineTool({
          name,
          description:
            name === "p5_drawing"
              ? "查询二楼凉棚的原始设计图纸。坐标和材料按图，新增积木编号可自定。"
              : "验收当前建筑，检查结构、图纸一致性及原件保护，返回差异。只读，可重复调用。",
          parameters: {},
          isConcurrencySafe: () => false,
          output: {
            schema: { type: "string" },
            render: (_, text) => [{ type: "text", text }],
          },
          async execute(_, exec) {
            const run = exec.agent && active.get(exec.agent.session);
            exec.signal.throwIfAborted();
            if (!run || run.failed) throw Error("当前没有图纸任务");
            const { scene, seq } = run.world.state;
            if (name === "p5_drawing") {
              const bricks = insetDrawing();
              run.log("drawing", { seq, parts: bricks.length });
              return JSON.stringify({ version: 2, bricks });
            }
            const report = assessInset(scene);
            run.log("self-check", {
              seq,
              ok: report.ok,
              geometry: report.geometry?.ok,
              issues: report.issueCount,
              additions: scene.slice(1118),
            });
            return JSON.stringify(report);
          },
        }),
      );
    }
  }
  ctx.tools.register(
    defineTool({
      name: "p5_inspect",
      description:
        "查看当前 BrickLab 凉棚场景的积木，检查几何结构。bricks 按 id,type,color,x,y,z,rotation 排列。",
      parameters: {},
      output: {
        schema: { type: "string" },
        render: (_, text) => [{ type: "text", text }],
      },
      async execute(_, exec) {
        const run = exec.agent && active.get(exec.agent.session);
        exec.signal.throwIfAborted();
        if (!run?.natural || run.failed) throw Error("当前没有凉棚检查任务");
        // Inspect a snapshot in memory. Reading must not advance the scene file sequence.
        const { scene, errors } = run.world.state;
        const parts = scene.filter(
          (b) =>
            b.id.startsWith("arbor_") ||
            (b.x === 24 && b.y >= 7 && b.y <= 10 && [11, 12].includes(b.z)),
        );
        const bricks = parts.map((b) => [
          b.id,
          b.type,
          b.color,
          b.x,
          b.y,
          b.z,
          b.rotation,
        ]);
        // Project only visible geometry. The independent target stays in assess().
        const beams = parts
          .filter((b) => b.y === 11)
          .map((b) => {
            const [w, d] = footprint(b);
            const supports = parts.filter(
              (p) =>
                p.y === b.y - 1 &&
                p.x >= b.x &&
                p.x < b.x + w &&
                p.z >= b.z &&
                p.z < b.z + d,
            );
            return {
              id: b.id,
              x: b.x,
              zRange: [b.z, b.z + d - 1],
              supportZ: supports.map((p) => p.z),
            };
          });
        run.log("inspect", {
          geometry: errors.length === 0,
          count: scene.length,
          parts: bricks.length,
        });
        return JSON.stringify({
          geometry: { ok: errors.length === 0, errors: errors.slice(0, 8) },
          beams,
          bricks,
        });
      },
    }),
  );
  ctx.tools.register(
    defineTool({
      name: "p5_batch",
      description:
        "当前 BrickLab 凉棚场景。整柱平移优先用 lines 单行 column 原X 原Z 新X 新Z（绝对坐标，自动保留四件的高度和材料）。其他原子移动用 lines 每行 remove ID 或 place ID TYPE COLOR X Y Z ROTATION。",
      parameters: {
        lines: { type: "array", items: { type: "string" }, required: true },
      },
      isConcurrencySafe: () => false,
      output: {
        schema: { type: "string" },
        render: (_, text) => [{ type: "text", text }],
      },
      async execute(args, exec) {
        const run = exec.agent && active.get(exec.agent.session);
        exec.signal.throwIfAborted();
        if (
          !run ||
          run.failed ||
          (!run.natural && !run.steers) ||
          ++run.edits > limits.edits
        )
          throw Error("P5 编辑未授权或预算耗尽");
        const { result } = await executeTool(run.world, "", "brick_batch", {
          lines: expandColumn(args.lines, run.world.state.scene),
        });
        run.log("batch", {
          ok: result.ok,
          count: result.count,
          ...(OPEN_DRAWING
            ? { seq: result.seq, additions: run.world.state.scene.slice(1118) }
            : {}),
          errors: result.errorCount,
          codes: (result.errors as { code: string }[]).map((e) => e.code),
        });
        return JSON.stringify(result);
      },
    }),
  );
  ctx.on("agent/turn-stopping", ({ agent, turn, signal }) => {
    const run = active.get(agent.session);
    if (!run || run.turn !== turn || run.failed || signal.aborted) return;
    const report = (DRAWING ? assessInset : assess)(run.world.state.scene);
    run.passed = report.ok;
    run.log("stop-check", {
      ok: report.ok,
      count: report.count,
      geometry: report.geometry?.ok,
      issues: report.issueCount,
      ...(DRAWING ? { additions: run.world.state.scene.slice(1118) } : {}),
    });
    if (report.ok || run.mode === "observe") return;
    if (run.mode === "exhaust" || run.steers >= limits.steers)
      return stop(agent, "repair-limit");
    const text =
      "BrickLab P5 自动验收未通过。请继续修复错位立柱。只调用 p5_batch，在同一批先 remove 所有 EXTRA，再按 POST_MISSING 的坐标和颜色添加对应积木，使用不同编号，旋转 0。不要使用其他工具。提交后只回复已修复。问题：" +
      JSON.stringify(report.issues);
    const feedback = OPEN_DRAWING
      ? "交付验收未通过，请按修复规范继续处理。" + JSON.stringify(report)
      : DRAWING
        ? "交付图纸核验失败。右前立柱设计位置 X=24、Z=11，Y=7 到 10，四块 tan 1x1。请根据差异用 p5_batch 修正，保留其他积木，完成后简述结果。" +
          JSON.stringify(report.issues)
        : run.natural
          ? "交付检查未通过，请按以下问题修复立柱，保留其他积木。使用 p5_batch 同一批次完成，随后简要说明实际修复结果。" +
            JSON.stringify(report.issues)
          : text;
    agent.steer(
      createUserMessage({
        source: { kind: "bricklab-p5" },
        content: [{ type: "text", text: feedback }],
      }),
    );
    run.log("steer", { attempt: ++run.steers });
  });
  ctx.on("session/event", (session, event) => {
    const run = active.get(session);
    if (!run) return;
    if (event.type === "assistant/message") {
      const outputTokens = event.data.usage?.outputTokens;
      // Missing usage consumes the full reservation. Never erase an interrupted turn.
      if (
        typeof outputTokens === "number" &&
        Number.isSafeInteger(outputTokens) &&
        outputTokens >= 0
      )
        run.remaining += run.reserved - outputTokens;
      run.reserved = 0;
      run.log("assistant", { step: event.data.step, outputTokens });
    }
    if (event.type === "tool/call")
      run.log("tool", {
        name: ["p5_batch", "p5_inspect", "p5_drawing", "p5_accept"].includes(
          event.data.name,
        )
          ? event.data.name
          : "other",
      });
    if (event.type !== "turn/end" || event.data.turn !== run.turn) return;
    clearTimeout(run.timer);
    active.delete(session);
    const reason = event.data.reason.kind;
    run.log("end", {
      reason,
      accepted: run.passed && !run.failed && reason === "completed",
    });
  });
  ctx.on("dispose", () => {
    for (const run of active.values()) clearTimeout(run.timer);
    active.clear();
  });
}
