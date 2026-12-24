import { randomUUID } from "node:crypto";
import { ZodError } from "zod";
import type {
  Run,
  Session,
  StudioState,
  Call,
} from "../../../packages/protocol/studio";
import type { World } from "../scene";
import { CodexRpc, type Wire } from "./rpc";
import { tools, executeTool } from "./tools";

const instructions = `你是 BrickLab Studio 内的中文积木助手，只处理当前积木世界。只用 brick_* 工具，禁止 shell、文件、网络和其他工具。用户可能在对话之间手动编辑过场景，操作前查询实际状态。32³ 整数网格，x 横向、y 向上、+z 为正面，原点是最小角。每件高 1。ID 唯一，1 到 64 位英文数字下划线或短横线。type 是 x×z，旋转 90 度时宽深互换。底层 y=0，其他层至少一格正下方有支撑。优先分段 batch，用紧密平铺减少参数。移动或换色用同批 remove+place。若失败按错误修正，不要重复无效请求。非明确要求不要删除原件。修改后用 brick_validate 检查，按需 brick_render 看图。如实简短汇报。不要声称未执行的修改已完成。`;
function diagnosis(e: Wire) {
  const msg = String(e?.message ?? "");
  if (/quota|usage.limit|rate.limit|429/i.test(msg))
    return "模型额度或调用频率受限，请稍后重试";
  if (/model.*(support|available)|unsupported.*model/i.test(msg))
    return "当前账号不支持该模型，请检查 BRICKLAB_MODEL";
  if (/auth|401|403/i.test(msg)) return "认证失败，请重新登录 Codex";
  return "Codex 任务失败，请检查网络、CLI 版本和账号权限";
}
interface Job {
  session: Session;
  run: Run;
  thread?: string;
  turn?: string;
  cancelling?: boolean;
  deadline?: NodeJS.Timeout;
  abortTimer?: NodeJS.Timeout;
}
type Factory = (
  notify: (method: string, p: Wire) => void,
  tool: (p: Wire) => Promise<Wire>,
  lost: (msg: string) => void,
) => Pick<CodexRpc, "rpc" | "connect" | "stop" | "cwd">;
const factory: Factory = (...args) => new CodexRpc(...args);
export class Agent {
  state: StudioState = {
    connection: "offline",
    problem: "",
    model: "",
    sessions: [],
  };
  private threads = new Map<string, string>();
  private job?: Job;
  private client?: ReturnType<Factory>;
  constructor(
    private world: World,
    private base: string,
    private changed: () => void,
    private create: Factory = factory,
  ) {}
  get busy() {
    return !!this.job;
  }
  async connect() {
    if (this.client) return;
    this.state.connection = "connecting";
    this.state.problem = "";
    this.changed();
    try {
      const client = this.create(
        (method, p) => {
          if (client === this.client) this.event(method, p);
        },
        async (p) =>
          client === this.client
            ? this.call(p)
            : { success: false, contentItems: [] },
        (msg) => {
          if (client === this.client) this.disconnect(msg);
        },
      );
      this.client = client;
      const model = await client.connect();
      if (this.client !== client) return;
      this.state.model = model;
      this.state.connection = "ready";
      this.changed();
    } catch (e) {
      this.disconnect(e instanceof Error ? e.message : "无法连接 Codex");
    }
  }
  disconnect(reason: string) {
    const client = this.client;
    this.client = undefined;
    client?.stop();
    this.state.connection = "error";
    this.state.problem = reason;
    this.threads.clear();
    for (const session of this.state.sessions) session.closed = true;
    if (this.job) this.end(this.job, "failed", reason);
    else this.changed();
  }
  start(prompt: string, sessionId?: string, selected?: string) {
    if (!this.client || this.state.connection !== "ready")
      throw Error("Codex 尚未连接");
    if (this.busy) throw Error("已有任务运行，请稍后再试");
    let session = this.state.sessions.find((s) => s.id === sessionId);
    if (sessionId && (!session || session.closed))
      throw Error("会话已失效，请新建对话");
    if (!session) {
      session = { id: randomUUID(), title: prompt.slice(0, 30), runs: [] };
      this.state.sessions.unshift(session);
    }
    const brick = this.world.state.scene.find((b) => b.id === selected);
    const run: Run = {
      id: randomUUID(),
      prompt,
      selected: brick?.id,
      status: "starting",
      calls: [],
      messages: [],
    };
    session.runs.push(run);
    const job: Job = { session, run, thread: this.threads.get(session.id) };
    this.job = job;
    this.state.active = run.id;
    this.changed();
    job.deadline = setTimeout(() => {
      if (this.job === job) {
        run.error = "任务已超时";
        this.cancel(run.id);
      }
    }, 600000);
    const text = brick
      ? prompt + "\n当前选中的积木：" + JSON.stringify(brick)
      : prompt;
    void this.launch(job, text);
    return session.id;
  }
  private async launch(job: Job, text: string) {
    const client = this.client!;
    try {
      if (!job.thread) {
        const { thread } = await client.rpc("thread/start", {
          model: this.state.model,
          cwd: client.cwd,
          ephemeral: true,
          environments: [],
          approvalPolicy: "never",
          sandbox: "read-only",
          developerInstructions: instructions,
          dynamicTools: tools,
        });
        if (this.job !== job) return;
        job.thread = thread.id;
        this.threads.set(job.session.id, thread.id);
      }
      if (job.run.status === "cancelling") {
        this.end(job, "interrupted");
        return;
      }
      const { turn } = await client.rpc("turn/start", {
        threadId: job.thread,
        input: [{ type: "text", text, text_elements: [] }],
      });
      if (this.job !== job) return;
      job.turn = turn.id;
      if (this.cancelled(job)) this.interrupt(job);
    } catch (e) {
      if (this.job === job)
        this.end(
          job,
          "failed",
          e instanceof Error ? e.message : "无法开启任务",
        );
    }
  }
  private cancelled(job: Job) {
    return job.run.status === "cancelling";
  }
  cancel(id: string) {
    const job = this.job;
    if (!job || job.run.id !== id) throw Error("该任务已结束");
    if (this.cancelled(job)) return;
    job.run.status = "cancelling";
    this.changed();
    job.abortTimer = setTimeout(() => {
      if (this.job === job)
        this.disconnect("取消未确认，连接已关闭。请检查保留的场景后重连");
    }, 15000);
    this.interrupt(job);
  }
  private interrupt(job: Job) {
    if (!job.turn || job.cancelling) return;
    job.cancelling = true;
    const retry = async () => {
      for (const delay of [0, 300, 1000]) {
        if (delay) await new Promise((r) => setTimeout(r, delay));
        if (this.job !== job) return;
        try {
          await this.client!.rpc("turn/interrupt", {
            threadId: job.thread,
            turnId: job.turn,
          });
          return;
        } catch {
          /* turn/start 可能早于激活 */
        }
      }
    };
    void retry();
  }
  private end(job: Job, status: Run["status"], error?: string) {
    clearTimeout(job.deadline);
    clearTimeout(job.abortTimer);
    job.run.status = status;
    if (error) job.run.error = error;
    for (const c of job.run.calls)
      if (c.status === "running")
        c.status = status === "interrupted" ? "interrupted" : "failed";
    this.job = undefined;
    delete this.state.active;
    this.changed();
  }
  private event(method: string, p: Wire) {
    const job = this.job;
    if (!job || !job.thread || job.thread !== p?.threadId) return;
    const id = p.turnId ?? p.turn?.id;
    if (!id || (job.turn && job.turn !== id)) return;
    const run = job.run;
    if (method === "turn/started") {
      job.turn = id;
      if (this.cancelled(job)) this.interrupt(job);
      else run.status = "running";
    } else if (method === "turn/completed") {
      const { status, error } = p.turn;
      this.end(
        job,
        status === "completed" || status === "interrupted" ? status : "failed",
        status === "failed" ? diagnosis(error) : undefined,
      );
      return;
    } else if (
      method === "item/agentMessage/delta" ||
      (method === "item/completed" && p.item?.type === "agentMessage")
    ) {
      const mid = p.itemId ?? p.item.id;
      let m = run.messages.find((m) => m.id === mid);
      if (!m) {
        m = { id: mid, text: "" };
        run.messages.push(m);
      }
      if (method === "item/completed") {
        m.text = p.item.text;
        m.phase = p.item.phase;
      } else m.text += p.delta;
    } else return;
    this.changed();
  }
  private async call(p: Wire) {
    const response = (success: boolean, text: string, image?: Buffer) => ({
      success,
      contentItems: [
        { type: "inputText", text },
        ...(image
          ? [
              {
                type: "inputImage",
                imageUrl: "data:image/png;base64," + image.toString("base64"),
              },
            ]
          : []),
      ],
    });
    const job = this.job;
    if (
      !job ||
      !job.turn ||
      job.turn !== p.turnId ||
      job.thread !== p.threadId ||
      job.run.status !== "running" ||
      job.run.calls.some((c) => c.id === p.callId)
    )
      return response(false, "无活动任务或重复调用");
    const call: Call = {
      id: p.callId,
      name: p.tool,
      args: JSON.stringify(p.arguments, null, 2).slice(0, 24000),
      status: "running",
    };
    job.run.calls.push(call);
    this.changed();
    try {
      const { result, image } = await executeTool(
        this.world,
        this.base,
        p.tool,
        p.arguments,
      );
      if (this.job !== job || this.cancelled(job))
        return response(false, "任务已停止");
      const issue = (result.errors as Wire[])[0];
      Object.assign(call, {
        status: result.ok ? "ok" : "failed",
        seq: result.seq,
        count: result.count,
        delta: result.delta,
        output: JSON.stringify(result, null, 2),
        error: issue
          ? [issue.code, issue.id, issue.reason].join(" · ")
          : undefined,
      });
      return response(!!result.ok, JSON.stringify(result), image);
    } catch (e) {
      const msg =
        e instanceof ZodError
          ? e.issues[0].message
          : e instanceof Error
            ? e.message.slice(0, 240)
            : "工具执行失败";
      if (this.job === job) {
        call.status = "failed";
        call.error = msg;
      }
      return response(false, msg);
    } finally {
      this.changed();
    }
  }
}
