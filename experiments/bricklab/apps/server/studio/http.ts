import { readFileSync, existsSync } from "node:fs";
import type { ServerResponse } from "node:http";
import type { ViteDevServer } from "vite";
import { z } from "zod";
import { createWorld, type World } from "../scene";
import { Agent } from "./agent";

const action = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("connect") }),
  z.strictObject({
    action: z.literal("send"),
    prompt: z.string().trim().min(1).max(6000),
    sessionId: z.string().uuid().optional(),
    selected: z.string().max(64).optional(),
  }),
  z.strictObject({ action: z.literal("cancel"), id: z.string().uuid() }),
  z.strictObject({ action: z.literal("scene"), request: z.unknown() }),
  z.strictObject({ action: z.literal("villa") }),
]);
function villa() {
  const path = "../../assets/extend/sun-villa.json";
  if (!existsSync(path)) throw Error("未找到仓库 assets/extend/sun-villa.json");
  return JSON.parse(readFileSync(path, "utf8"));
}
export function studioRoutes(vite: ViteDevServer, port: number) {
  const base = "http://127.0.0.1:" + port;
  let world: World, agent: Agent;
  const clients = new Set<ServerResponse>();
  let timer: NodeJS.Timeout | undefined;
  const message = () => "data: " + JSON.stringify(agent.state) + "\n\n";
  const change = () => {
    if (timer) return;
    timer = setTimeout(() => {
      timer = undefined;
      const event = message();
      for (const res of clients) res.write(event);
    }, 40);
  };
  const close = () => agent?.disconnect("Studio 已关闭");
  vite.httpServer?.once("close", close);
  process.once("exit", close);
  vite.middlewares.use(async (req, res, next) => {
    const path = req.url;
    if (!path?.startsWith("/studio-api/")) return next();
    const host = req.headers.host;
    const origin = req.headers.origin;
    if (
      !["localhost:" + port, "127.0.0.1:" + port].includes(host ?? "") ||
      (origin && origin !== "http://" + host) ||
      req.headers["sec-fetch-site"] === "cross-site"
    ) {
      res.writeHead(403);
      res.end();
      return;
    }
    try {
      if (!world) {
        world = createWorld(".bricklab/studio.json");
        agent = new Agent(world, base, change);
      }
      if (req.method === "GET" && path === "/studio-api/world")
        return world.subscribe(res);
      if (req.method === "GET" && path === "/studio-api/events") {
        res.writeHead(200, {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-store",
        });
        clients.add(res);
        res.write(message());
        res.on("close", () => clients.delete(res));
        return;
      }
      res.setHeader("Content-Type", "application/json");
      if (
        req.method !== "POST" ||
        path !== "/studio-api/action" ||
        origin !== "http://" + host ||
        req.headers["content-type"] !== "application/json" ||
        req.headers["x-bricklab"] !== "studio"
      ) {
        res.writeHead(403);
        res.end();
        return;
      }
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 2000000) throw Error("请求过大");
      }
      const data = action.parse(JSON.parse(raw));
      let result: unknown = { ok: true };
      switch (data.action) {
        case "connect":
          void agent.connect();
          break;
        case "cancel":
          agent.cancel(data.id);
          break;
        case "send":
          result = {
            ok: true,
            sessionId: agent.start(data.prompt, data.sessionId, data.selected),
          };
          break;
        case "villa":
        case "scene": {
          const body =
            data.action === "villa"
              ? { op: "import", scene: villa() }
              : data.request;
          if (
            agent.busy &&
            !["validate", "export", "inspect"].includes((body as any)?.op)
          )
            throw Error("请先停止当前任务再编辑场景");
          result = world.execute(body);
          break;
        }
      }
      res.end(JSON.stringify(result));
    } catch (e) {
      res.statusCode = 400;
      res.end(
        JSON.stringify({
          ok: false,
          message:
            e instanceof z.ZodError
              ? e.issues[0].message
              : String(e).slice(0, 300),
        }),
      );
    }
  });
}
