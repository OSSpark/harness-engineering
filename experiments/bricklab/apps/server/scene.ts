import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import type { ServerResponse } from "node:http";
import { apply, validate } from "../../packages/core";
import {
  request,
  scene,
  size,
  shapes,
  colors,
  type State,
  type Reply,
} from "../../packages/protocol";

export function createWorld(path: string, initial: unknown = []) {
  let state: State = existsSync(path)
    ? JSON.parse(readFileSync(path, "utf8"))
    : { scene: scene.parse(initial), seq: 0, logs: [] };
  state.scene = scene.parse(state.scene);
  state.errors = validate(state.scene);
  const clients = new Set<ServerResponse>();
  const event = () => "data: " + JSON.stringify(state) + "\n\n";

  function subscribe(res: ServerResponse) {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
    });
    clients.add(res);
    res.write(event());
    res.on("close", () => clients.delete(res));
  }
  function execute(body: unknown): Reply {
    const data = request.parse(body),
      { op } = data;
    const result = apply(state.scene, data);
    const seq = state.seq + 1,
      count = result.scene.length;
    const detail = !result.ok
      ? JSON.stringify(result.errors[0])
      : op === "place"
        ? data.brick.id
        : op === "remove"
          ? data.id
          : op === "batch"
            ? data.edits.length + " edits"
            : count + " bricks";
    const entry = {
      seq,
      time: new Date().toISOString(),
      op,
      ok: result.ok,
      detail,
    };
    const updated = {
      scene: result.scene,
      errors: validate(result.scene),
      seq,
      logs: [entry, ...state.logs].slice(0, 100),
    };
    writeFileSync(path + ".tmp", JSON.stringify(updated));
    renameSync(path + ".tmp", path);
    state = updated;
    for (const client of clients) client.write(event());
    const reply: Reply = {
      ok: result.ok,
      errors: result.errors,
      seq,
      count,
    };
    if (op === "snapshot") reply.logs = state.logs;
    if (
      op === "snapshot" ||
      op === "inspect" ||
      op === "export" ||
      op === "render"
    )
      reply.scene = state.scene;
    if (op === "catalog") reply.catalog = { shapes, colors, size };

    return reply;
  }
  return {
    execute,
    subscribe,
    get state() {
      return state;
    },
  };
}
export type World = ReturnType<typeof createWorld>;
