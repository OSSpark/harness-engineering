import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  symlinkSync,
} from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";
import { randomInt } from "node:crypto";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../bricklab/", import.meta.url));
export const cwd = mkdtempSync(join(tmpdir(), "bricklab-"));
export const port = randomInt(30000, 48000);
for (const path of [
  "apps",
  "packages",
  "tests",
  "scenarios",
  "package.json",
  "tsconfig.json",
]) {
  cpSync(root + path, cwd + "/" + path, {
    recursive: true,
    filter: (p) => !["dist", "node_modules"].includes(p.split("/").at(-1)),
  });
}
symlinkSync(root + "node_modules", cwd + "/node_modules", "dir");
for (const path of [
  "apps/server/main.ts",
  "packages/cli/main.ts",
  "tests/live.mjs",
]) {
  const file = cwd + "/" + path,
    src = readFileSync(file, "utf8");
  assert(src.includes("5173"));
  writeFileSync(file, src.replaceAll("5173", String(port)));
}
const server = spawn(
  process.execPath,
  ["--import", "tsx", "apps/server/main.ts"],
  { cwd, stdio: ["ignore", "pipe", "inherit"] },
);
process.on("exit", () => server.kill());
export function stop() {
  server.kill();
}
const timer = setTimeout(() => server.kill(), 60000);
let ready = false;
for await (const line of createInterface({ input: server.stdout })) {
  if (line.includes("127.0.0.1:" + port)) {
    ready = true;
    break;
  }
}
clearTimeout(timer);
assert(ready && server.exitCode === null, "isolated server unavailable");
console.log("isolated", cwd, port);
export function brick(args, status = 0, input) {
  assert(server.exitCode === null);
  const r = spawnSync(
    process.execPath,
    ["--import", "tsx", "packages/cli/main.ts", ...args.split(" ")],
    { cwd, input, encoding: "utf8", timeout: 30000 },
  );
  assert.equal(r.status, status, r.stdout);
  return JSON.parse(r.stdout);
}
