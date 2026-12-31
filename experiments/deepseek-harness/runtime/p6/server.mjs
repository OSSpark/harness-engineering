import { policy, save } from "../p5/policy.mjs";
const local = fileURLToPath(new URL("../.local/", import.meta.url));
import { createServer } from "node:http";
import { readFileSync, readdirSync, mkdirSync, lstatSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { rolldown } from "rolldown";
import { buildView } from "./view.mjs";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const port = Number(process.env.P6_PORT || 5186);
const root = resolve("../.local/p5-runs");
mkdirSync("../.local", { recursive: true });
const build = await rolldown({ input: "data.ts", platform: "node" });
await build.write({ file: "../.local/p6-data.mjs", format: "esm" });
await build.close();
const { initial, records, assess } = await import("../.local/p6-data.mjs");
const assets = new Map([
  ["/", ["text/html", readFileSync("index.html")]],
  ["/style.css", ["text/css", readFileSync("style.css")]],
  ["/app.js", ["text/javascript", await buildView()]],
  [
    "/initial",
    [
      "application/json",
      JSON.stringify({ scene: initial, report: assess(initial) }),
    ],
  ],
]);
const clients = new Set();
let index = "",
  version = 0;
const cache = new Map();
function summary(id, host, events, disk) {
  const start = events[0],
    end = events.at(-1);
  return {
    id,
    host,
    time: start.time,
    mode: start.mode,
    natural: !!start.natural,
    ended: end.event === "end",
    accepted: end.accepted,
    reason: end.reason,
    disk,
    revision: ++version,
  };
}
function file(path) {
  const s = lstatSync(path);
  if (!s.isFile() || s.size > 2000000) throw Error("invalid file");
  return s;
}
function load(dir, id, host) {
  const ep = dir + "/events.jsonl",
    sp = dir + "/scene.json";
  const sig = [file(ep), file(sp)]
    .map((s) => s.mtimeMs + "-" + s.size)
    .join("/");
  if (cache.get(id)?.sig === sig) return;
  const lines = readFileSync(ep, "utf8");
  if (!lines.endsWith("\n")) return;
  const events = lines
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l));
  if (
    events[0]?.event !== "start" ||
    !Number.isFinite(Date.parse(events[0].time))
  )
    return;
  const { scene, seq } = JSON.parse(readFileSync(sp, "utf8"));
  // World is written before the batch event. Don't show one without the other.
  if (seq !== events.filter((e) => e.event === "batch").length) return;
  const report = assess(scene);
  if (report.count === null) return;
  cache.set(id, {
    sig,
    meta: summary(id, host, events, true),
    body: JSON.stringify({ events, scene, report }),
  });
}
function scan() {
  const present = new Set();
  for (const host of ["desktop", "cli"]) {
    const base = root + "/" + host;
    try {
      if (!lstatSync(base).isDirectory()) continue;
      for (const entry of readdirSync(base, { withFileTypes: true })) {
        if (!entry.isDirectory() || !/^[-0-9a-f]{36}$/.test(entry.name))
          continue;
        const id = host + "-" + entry.name;
        present.add(id);
        try {
          load(base + "/" + entry.name, id, host);
        } catch {
          /* retry a concurrent write */
        }
      }
    } catch (e) {
      if (e.code !== "ENOENT") console.warn("无法读取 P5 目录", host);
    }
  }
  for (const [id, r] of cache)
    if (r.meta.disk && !present.has(id)) cache.delete(id);
  const rows = [...cache.values()].map((r) => r.meta);
  for (const [i, { host, events, scene }] of records.entries()) {
    const id = "record-" + i;
    if (rows.some((r) => r.host === host && r.time === events[0].time))
      continue;
    if (!cache.has(id))
      cache.set(id, {
        meta: summary(id, host, events, false),
        body: JSON.stringify({ events, scene, report: assess(scene) }),
      });
    rows.push(cache.get(id).meta);
  }
  const next = JSON.stringify(
    rows.sort((a, b) => b.time.localeCompare(a.time)),
  );
  if (next !== index) {
    index = next;
    for (const c of clients) c.write("data: " + index + "\n\n");
  }
}
scan();
setInterval(() => {
  if (clients.size) scan();
}, 180);
setInterval(() => {
  for (const c of clients) c.write(": connected\n\n");
}, 15000);
createServer((req, res) => {
  const path = req.url;
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
  );
  if (
    !["127.0.0.1:" + port, "localhost:" + port].includes(req.headers.host) ||
    (req.method !== "GET" &&
      !["/policy/observe", "/policy/repair"].includes(path)) ||
    (path !== "/" && req.headers["sec-fetch-site"] === "cross-site")
  )
    return res.writeHead(403).end();
  if (
    req.method === "POST" &&
    ["/policy/observe", "/policy/repair"].includes(path)
  ) {
    if (
      req.headers.origin !== "http://" + req.headers.host ||
      req.headers["x-bricklab"] !== "demo"
    )
      return res.writeHead(403).end();
    try {
      save(local, path.split("/").at(-1));
      for (const c of clients)
        c.write("event: policy\ndata: " + policy(local) + "\n\n");
      return res.writeHead(204).end();
    } catch {
      return res.writeHead(500).end();
    }
  }
  if (req.method !== "GET") return res.writeHead(403).end();
  if (path === "/stream") {
    scan();
    res.writeHead(200, { "Content-Type": "text/event-stream" });
    clients.add(res);
    try {
      res.write("event: policy\ndata: " + policy(local) + "\n\n");
    } catch {
      res.end();
      clients.delete(res);
      return;
    }
    res.write("data: " + index + "\n\n");
    res.on("close", () => clients.delete(res));
    return;
  }
  const body = path.startsWith("/run/") && cache.get(path.slice(5))?.body;
  const asset = body ? ["application/json", body] : assets.get(path);
  if (!asset) return res.writeHead(404).end();
  res
    .writeHead(200, { "Content-Type": asset[0] + "; charset=utf-8" })
    .end(asset[1]);
}).listen(port, "127.0.0.1", () =>
  console.log("BrickLab P6 http://127.0.0.1:" + port),
);
