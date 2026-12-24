// Opt-in, real Codex usage. No shared user world.
import { createWorld } from "../apps/server/scene.ts";
import { Agent } from "../apps/server/studio/agent.ts";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
const world = createWorld(
  join(mkdtempSync(join(tmpdir(), "studio-test-")), "test.json"),
);
const agent = new Agent(world, "http://127.0.0.1:5173", () => {});
async function until(test) {
  for (let i = 0; i < 1800; i++) {
    if (test()) return;
    await wait(100);
  }
  throw Error("等待 Codex 超时");
}
try {
  await agent.connect();
  assert.equal(agent.state.connection, "ready", agent.state.problem);
  console.log(agent.state.model);
  let session;
  async function turn(prompt) {
    session = agent.start(prompt, session);
    await until(() => !agent.busy);
    const run = agent.state.sessions[0].runs.at(-1);
    console.log(
      run.status,
      run.error,
      run.calls.map((c) => [c.name, c.status, c.seq, c.error]),
    );
    assert.equal(run.status, "completed");
    assert(
      run.calls.some((c) => c.name === "brick_batch" && c.status === "ok"),
    );
    assert(run.messages.some((m) => m.text));
  }
  await turn(
    "在空场景用 brick_batch 放置一件 ID 为 base 的蓝色 2x2，坐标 (4,0,4)。用 brick_validate 检查，无需截图，简短回复。",
  );
  assert.equal(world.state.scene[0].id, "base");
  await turn(
    "保留上一轮的底座，正上方加一块红色同尺寸积木，ID 为 roof。检查几何，无需截图，简短回复。",
  );
  assert.deepEqual(
    world.state.scene.map((b) => [b.id, b.y, b.color]),
    [
      ["base", 0, "blue"],
      ["roof", 1, "red"],
    ],
  );
  agent.start("请描述当前场景，不进行修改。", session);
  const run = agent.state.sessions[0].runs.at(-1);
  await until(() => run.status === "running");
  agent.cancel(run.id);
  await until(() => !agent.busy);
  console.log(run.status);
  assert.equal(run.status, "interrupted");
  assert.equal(world.state.scene.length, 2);
} finally {
  agent.disconnect("测试结束");
}
