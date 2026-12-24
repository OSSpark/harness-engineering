import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";
import assert from "node:assert/strict";
import { brick, cwd, stop } from "./world.mjs";
const env = Object.fromEntries(
  ["HOME", "PATH", "USER", "TMPDIR", "LANG"].map((k) => [k, process.env[k]]),
);
let child;
try {
  const login = spawnSync("codex", ["login", "status"], {
    env,
    encoding: "utf8",
  });
  if (
    login.status !== 0 ||
    !/(Logged in using ChatGPT)/.test(login.stdout + login.stderr)
  )
    throw Error("ChatGPT login required");
  child = spawn("codex", ["app-server"], {
    cwd,
    env,
    stdio: ["pipe", "pipe", "ignore"],
  });
  const pending = new Map(),
    turns = new Map();
  let id = 0,
    commands = 0;
  const send = (m) => child.stdin.write(JSON.stringify(m) + "\n");
  function rpc(method, params) {
    return new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject });
      send({ id, method, params });
    });
  }
  createInterface({ input: child.stdout }).on("line", (line) => {
    const { id, method, params: p, result, error } = JSON.parse(line);
    if (method && id != null)
      return send({ id, error: { code: -32601, message: "unsupported" } });
    if (id != null) {
      const call = pending.get(id);
      pending.delete(id);
      if (error) call.reject(new Error("rpc " + error.code));
      else call.resolve(result);
    } else if (method === "turn/completed") {
      const err = p.turn.error;
      if (err)
        console.log(
          "category",
          typeof err.codexErrorInfo === "string"
            ? err.codexErrorInfo
            : Object.keys(err.codexErrorInfo ?? {}),
          err.message.match(
            /quota|limit|billing|model|not supported|not available|invalid|auth|upgrade|network|stream|connection|timeout|sandbox|permission|websocket|[45]\d\d|version|unavailable|account|plan|policy|request|error|organization|disabled|unsupported|login/gi,
          ),
        );
      console.log(method, p.turn.status);
      turns.get(p.turn.id)?.(p.turn.status);
      turns.set(p.turn.id, p.turn.status);
    } else if (["item/started", "item/completed"].includes(method)) {
      console.log(method, p.item.type, p.item.exitCode ?? "");
      if (
        method === "item/completed" &&
        p.item.type === "commandExecution" &&
        p.item.command.includes("packages/cli/main.ts") &&
        p.item.exitCode === 0
      )
        commands++;
    } else if (method === "turn/started" || method === "error")
      console.log(method, p.willRetry ?? "");
  });
  const timeout = setTimeout(() => {
    console.error("timeout");
    child.kill();
    stop();
    process.exit(1);
  }, 150000).unref();
  child.on("exit", () => {
    if (
      pending.size ||
      [...turns.values()].some((x) => typeof x === "function")
    ) {
      stop();
      process.exit(1);
    }
  });
  await rpc("initialize", {
    clientInfo: { name: "bricklab_probe", version: "0.1" },
  });
  send({ method: "initialized" });
  const auth = (await rpc("account/read", { refreshToken: false })).account
    ?.type;
  console.log("auth", auth);
  assert.equal(auth, "chatgpt");
  const models = (await rpc("model/list", {})).data.map((m) => m.model);
  console.log("available", models);
  const chosen = models[0];
  assert(chosen, "no test model");
  const { thread, model } = await rpc("thread/start", {
    cwd,
    model: chosen,
    ephemeral: true,
    sandbox: "read-only",
    approvalPolicy: "never",
  });
  console.log("model", model);
  const threadId = thread.id;
  async function run(text, cancel = false) {
    const { turn } = await rpc("turn/start", {
      threadId,
      input: [{ type: "text", text, text_elements: [] }],
      sandboxPolicy: { type: "readOnly", networkAccess: true },
      approvalPolicy: "never",
    });
    if (cancel) {
      await new Promise((r) => setTimeout(r, 900));
      await rpc("turn/interrupt", { threadId, turnId: turn.id });
    }
    const status =
      turns.get(turn.id) ?? (await new Promise((r) => turns.set(turn.id, r)));
    assert.equal(status, cancel ? "interrupted" : "completed");
  }
  await run("仅回复数字 1 到 100，不调用工具。", true).catch((e) => {
    console.log("cancel failed", e.message);
    process.exitCode = 1;
  });
  await assert.rejects(rpc("turn/interrupt", { threadId }), (e) => {
    console.log("invalid request", e.message);
    return e.message.startsWith("rpc ");
  });
  const cli = "node --import tsx packages/cli/main.ts place ";
  for (const [i, args] of [
    "base 2x2 blue 4 0 4",
    "roof 2x2 red 4 1 4",
  ].entries()) {
    await run(
      "在当前临时目录，仅执行一次下列本地 BrickLab 命令，不执行其他操作，简短回复结果。" +
        (i ? "给刚才的建筑加屋顶。" : "搭建底座。") +
        "\n" +
        cli +
        args,
    );
    const { scene, seq } = brick("inspect");
    console.log(
      "inspect",
      seq,
      scene.map((x) => x.id),
    );
    assert.deepEqual(
      scene.map((x) => [x.id, x.color, x.y]),
      [
        ["base", "blue", 0],
        ["roof", "red", 1],
      ].slice(0, i + 1),
    );
    assert.equal(commands, i + 1);
  }
  assert(brick("validate").ok);
  console.log("rejection", brick("place bad 2x2 blue 4 0 4", 1).errors[0].code);
  assert.equal(brick("inspect").count, 2);
  clearTimeout(timeout);
} finally {
  child?.stdin.end();
  child?.kill();
  stop();
}
