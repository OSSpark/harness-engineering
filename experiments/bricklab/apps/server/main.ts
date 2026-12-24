import { createServer } from "vite";
import { mkdirSync, mkdtempSync } from "node:fs";
import { createWorld } from "./scene";
import { studioRoutes } from "./studio/http";
mkdirSync(".bricklab", { recursive: true });
const demo = process.env.BRICKLAB_DEMO === "1";
const directory = demo ? mkdtempSync(".bricklab/demo-") : ".bricklab";
const path = directory + "/state.json";

const world = createWorld(path);
const port = demo ? 5174 : 5173;
export const server = await createServer({
  root: "apps/web",
  server: {
    host: "127.0.0.1",
    port,
    strictPort: true,
    cors: false,
  },
  plugins: [
    {
      name: "world",
      configureServer(vite) {
        if (!demo) studioRoutes(vite, port);
        vite.middlewares.use(async (req, res, next) => {
          if (req.url === "/events") return world.subscribe(res);
          if (req.url !== "/api") return next();
          res.setHeader("Content-Type", "application/json");
          try {
            if (
              req.method !== "POST" ||
              req.headers["content-type"] !== "application/json"
            )
              throw Error("使用 POST application/json");
            let raw = "";
            req.setEncoding("utf8");
            for await (const chunk of req) {
              raw += chunk;
              if (raw.length > 2000000) throw Error("请求过大");
            }

            res.end(JSON.stringify(world.execute(JSON.parse(raw))));
          } catch (e) {
            res.statusCode = 400;
            res.end(
              JSON.stringify({
                ok: false,
                message: String(e).slice(0, 2000),
                seq: world.state.seq,
                count: world.state.scene.length,
                errors: [],
              }),
            );
          }
        });
      },
    },
  ],
});
await server.listen();
server.printUrls();
