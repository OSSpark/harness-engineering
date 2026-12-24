import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// JSON-RPC over stdio. Never forward an unfiltered protocol message to the browser.
export type Wire = Record<string, any>;
export class CodexRpc {
  readonly cwd = mkdtempSync(join(tmpdir(), "bricklab-agent-"));
  private child = spawn("codex", ["app-server", "--stdio"], {
    cwd: this.cwd,
    stdio: ["pipe", "pipe", "ignore"],
    env: Object.fromEntries(
      [
        "HOME",
        "PATH",
        "USER",
        "TMPDIR",
        "LANG",
        "USERPROFILE",
        "SystemRoot",
      ].map((k) => [k, process.env[k]]),
    ),
  });
  private next = 0;
  private pending = new Map<
    number,
    {
      resolve: (value: Wire) => void;
      reject: (e: Error) => void;
      timer: NodeJS.Timeout;
    }
  >();
  private closed = false;
  constructor(
    private notify: (method: string, p: Wire) => void,
    private tool: (p: Wire) => Promise<Wire>,
    private lost: (msg: string) => void,
  ) {
    this.child.on("error", () =>
      this.stop("无法启动 codex，请检查 CLI 安装及 PATH"),
    );
    this.child.on("exit", () => this.stop("Codex 进程已退出"));
    this.child.stdin.on("error", () => this.stop("Codex 连接已断开"));
    createInterface({ input: this.child.stdout }).on("line", (line) => {
      try {
        this.receive(JSON.parse(line));
      } catch {
        this.stop("无法处理 Codex 协议消息，请核对 CLI 版本");
      }
    });
  }
  private write(data: Wire) {
    if (!this.closed) this.child.stdin.write(JSON.stringify(data) + "\n");
  }
  private receive({ method, id, params, result, error }: Wire) {
    if (this.closed) return;
    if (method && id != null) {
      if (method === "item/tool/call")
        void this.tool(params).then(
          (result) => this.write({ id, result }),
          () =>
            this.write({ id, error: { code: -32603, message: "tool failed" } }),
        );
      else this.write({ id, error: { code: -32601, message: "unsupported" } });
      return;
    }
    if (method) {
      this.notify(method, params);
      return;
    }
    const call = this.pending.get(id);
    if (!call) return;
    clearTimeout(call.timer);
    this.pending.delete(id);
    if (error)
      call.reject(
        new Error("Codex 请求失败 (" + error.code + ")，请检查版本与登录状态"),
      );
    else call.resolve(result);
  }
  rpc(method: string, params: Wire = {}): Promise<Wire> {
    if (this.closed) return Promise.reject(new Error("Codex 连接已关闭"));
    const id = ++this.next;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.stop(method + " 等待超时"), 60000);
      this.pending.set(id, { resolve, reject, timer });
      this.write({ id, method, params });
    });
  }
  async connect() {
    await this.rpc("initialize", {
      clientInfo: {
        name: "bricklab_studio",
        title: "BrickLab Studio",
        version: "0.1.0",
      },
      capabilities: { experimentalApi: true },
    });
    this.write({ method: "initialized" });
    const auth = (await this.rpc("account/read", { refreshToken: false }))
      .account?.type;
    if (auth !== "chatgpt")
      throw Error("请先在终端执行 codex login，使用 ChatGPT 登录后重连");
    const models: Wire[] = (await this.rpc("model/list")).data;
    const preferred = process.env.BRICKLAB_MODEL;
    const chosen = preferred
      ? models.find((m) => m.model === preferred)
      : (models.find((m) => m.isDefault) ?? models[0]);
    if (!chosen?.model)
      throw Error("当前账号没有可用的指定模型，请检查 BRICKLAB_MODEL");
    return String(chosen.model);
  }
  stop(reason = "Codex 连接已关闭") {
    if (this.closed) return;
    this.closed = true;
    this.child.stdin.end();
    this.child.kill();
    for (const call of this.pending.values()) {
      clearTimeout(call.timer);
      call.reject(new Error(reason));
    }
    this.pending.clear();
    this.lost(reason);
  }
}
