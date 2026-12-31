import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { join } from "node:path";

const file = (root) => join(root, "p5-policy.txt");
export function policy(root) {
  try {
    const value = readFileSync(file(root), "utf8");
    if (value === "repair" || value === "observe") return value;
    throw Error("P5 策略文件损坏");
  } catch (e) {
    if (e.code === "ENOENT") return "observe";
    throw e;
  }
}
export function save(root, value) {
  if (value !== "observe" && value !== "repair") throw Error("无效的验收策略");
  const tmp = file(root) + "." + randomUUID();
  writeFileSync(tmp, value, { flag: "wx", mode: 0o600 });
  renameSync(tmp, file(root));
}
