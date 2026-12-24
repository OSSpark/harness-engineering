import { expect, it, vi } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createWorld } from "../apps/server/scene";
import { Agent } from "../apps/server/studio/agent";
import { executeTool, expand } from "../apps/server/studio/tools";
import type { Wire } from "../apps/server/studio/rpc";

function fixture() {
  const path = join(mkdtempSync(join(tmpdir(), "studio-")), "studio.json");
  return { path, world: createWorld(path) };
}
it("旋转平铺、覆盖查询和独立落盘", async () => {
  const { world, path } = fixture();
  const other = fixture().world;
  await executeTool(world, "", "brick_batch", {
    lines: ["place wall 2x4 blue 0 0 0 90 2 2 1"],
  });
  expect(createWorld(path).state.scene).toHaveLength(4);
  expect(other.state.seq).toBe(0);
  const { result } = await executeTool(world, "", "brick_inspect", {
    x0: 7,
    y0: 1,
  });
  expect(result.bricks).toEqual([["wall_1_1_0", "2x4", "blue", 4, 1, 0, 90]]);
  expect(() =>
    expand({ lines: ["place wall 2x4 blue 0 0 0 90 2 2 1025"] }),
  ).toThrow();
  expect(() =>
    expand({ lines: ["place wall 2x4 blue 0 0 0 90 1 1 0"] }),
  ).toThrow();
});
it("同一时刻仅一轮，回滚碰撞，取消后拒绝迟到的写入", async () => {
  const { world } = fixture();
  let emit!: (name: string, p: Wire) => void, call!: (p: Wire) => Promise<Wire>;
  const rpc = vi.fn(async (method: string) =>
    method === "thread/start" ? { thread: { id: "t" } } : { turn: { id: "r" } },
  );
  const agent = new Agent(
    world,
    "",
    () => {},
    (notify, tool) => {
      emit = notify;
      call = tool;
      return { cwd: "", connect: async () => "test", rpc, stop() {} };
    },
  );
  await agent.connect();
  agent.start("test");
  expect(() => agent.start("concurrent")).toThrow();
  await vi.waitFor(() => expect(rpc).toHaveBeenCalledTimes(2));
  const ids = { threadId: "t", turnId: "r" };
  emit("turn/started", ids);
  const run = agent.state.sessions[0].runs[0];
  const req = {
    ...ids,
    tool: "brick_batch",
    callId: "a",
    arguments: { lines: ["place a 2x2 red 0 0 0", "place b 2x2 red 0 0 0"] },
  };
  expect((await call({ ...req, turnId: "other" })).success).toBe(false);
  expect((await call(req)).success).toBe(false);
  expect(run.calls[0].output).toContain("COLLISION");
  expect(world.state.scene).toHaveLength(0);
  expect((await call(req)).success).toBe(false);
  agent.cancel(run.id);
  expect(rpc).toHaveBeenCalledWith("turn/interrupt", ids);
  expect(
    (
      await call({
        ...req,
        callId: "b",
        arguments: { lines: req.arguments.lines.slice(0, 1) },
      })
    ).success,
  ).toBe(false);
  emit("turn/completed", {
    threadId: "t",
    turn: { id: "r", status: "interrupted" },
  });
  expect(run.status).toBe("interrupted");
  expect(world.state.seq).toBe(1);
  expect(agent.busy).toBe(false);
});
it("连接失败时不发起任务，保留场景", async () => {
  const { world } = fixture();
  const agent = new Agent(
    world,
    "",
    () => {},
    () => {
      throw Error("离线");
    },
  );
  await agent.connect();
  expect(agent.state.connection).toBe("error");
  expect(() => agent.start("test")).toThrow();
  expect(world.state.seq).toBe(0);
});
