import assert from "node:assert/strict";
import {
  assess,
  assessInset,
  insetDrawing,
  brokenScene,
} from "../../p2/gate.ts";
import { restore } from "../../p2/examples.ts";
const base = brokenScene();
const plan = insetDrawing();
assert.equal(plan.length, 20);
assert(
  assessInset(
    base.concat(plan.filter((b) => !base.some((orig) => orig.id === b.id))),
  ).ok,
);
plan[0].z = -1;
assert.notEqual(insetDrawing()[0].z, -1);
assert.equal(assessInset(base).geometry?.ok, false);
for (const z of [11, 12]) {
  const test = restore(z);
  assert.equal(assessInset(test).geometry?.ok, true);
  assert.equal(assessInset(test).ok, z === 11);
  assert.equal(assess(test).ok, z === 12);
}
console.log("Missing support and both legal positions verified");

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
type Event = {
  time: string;
  event: string;
  mode: string;
  rules?: string;
  seq: number;
  name: string;
  turn: number;
  version: number;
  limits: {
    requests: number;
    totalOutput: number;
    edits: number;
    steers: number;
  };
  prompt: string;
  model: string;
  outputTokens: number;
  reason: string;
  accepted: boolean;
  additions: typeof base;
  geometry: boolean;
  issues: number;
  ok: boolean;
};
const digest = (scene: typeof base) =>
  createHash("sha256").update(JSON.stringify(scene)).digest("hex");
function capture(dir: string) {
  const events: Event[] = readFileSync(join(dir, "events.jsonl"), "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  const { scene } = JSON.parse(readFileSync(join(dir, "scene.json"), "utf8"));
  assert.deepEqual(scene.slice(0, base.length), base);
  return {
    events,
    post: scene.slice(base.length) as typeof base,
    sha256: digest(scene),
  };
}
const open = process.argv[2] === "--open";
const dirs = process.argv.slice(open ? 3 : 2);
const file = new URL(
  open ? "../../drawing/open-evidence.json" : "../../drawing/evidence.json",
  import.meta.url,
);
const runs: ReturnType<typeof capture>[] = dirs.length
  ? dirs
      .map(capture)
      .sort((a, b) => a.events[0].time.localeCompare(b.events[0].time))
  : JSON.parse(readFileSync(file, "utf8"));
assert.equal(runs.length, 6);
const order = ["observe", "repair", "repair", "observe", "observe", "repair"];
for (const [i, { events, post, sha256 }] of runs.entries()) {
  const start = events[0],
    end = events.at(-1)!;
  assert.equal(start.version, 2);
  assert.equal(Boolean(start.rules), open);
  assert.equal(start.rules, runs[0].events[0].rules);
  assert.equal(start.mode, order[i]);
  assert.equal(start.prompt, "帮我修复一下别墅二楼损坏的凉棚。");
  assert.deepEqual(start.limits, runs[0].events[0].limits);
  assert(events.every((e) => e.turn === 1));
  assert.equal(end.event, "end");
  const list = (type: string) => events.filter((e) => e.event === type);
  const requests = list("request"),
    checks = list("stop-check"),
    steers = list("steer");
  assert(
    requests.length && requests.every((e) => e.model === "deepseek-flash"),
  );
  assert(
    requests.length <= start.limits.requests &&
      list("batch").length <= start.limits.edits,
  );
  assert(steers.length <= (start.mode === "observe" ? 0 : start.limits.steers));
  if (steers.length)
    assert(
      events.indexOf(checks[0]) < events.indexOf(steers[0]) && !checks[0].ok,
    );
  if (open) {
    let seq = 0;
    let added: typeof base = [];
    for (const e of events) {
      if (e.event === "batch") {
        assert.equal(e.seq, ++seq);
        added = e.additions;
      }
      if (e.event === "drawing" || e.event === "self-check")
        assert.equal(e.seq, seq);
      if (e.event === "self-check" || e.event === "stop-check")
        assert.deepEqual(e.additions, added);
    }
    assert.deepEqual(post, added);
    const before = events.slice(
      0,
      checks.length ? events.indexOf(checks[0]) : events.length,
    );
    const firstEdit = before.findIndex((e) => e.event === "batch");
    const lastEdit = before.findLastIndex((e) => e.event === "batch" && e.ok);
    const read = before
      .slice(0, firstEdit < 0 ? before.length : firstEdit)
      .some((e) => e.event === "drawing");
    const after =
      lastEdit >= 0 &&
      before.slice(lastEdit + 1).some((e) => e.event === "self-check");
    console.log(
      "read before edit",
      read,
      "check after edit",
      after,
      "self-checks",
      before.filter((e) => e.event === "self-check").map((e) => [e.seq, e.ok]),
    );
  }
  for (const check of [...checks, ...list("self-check")]) {
    const report = assessInset(base.concat(check.additions));
    assert.equal(report.ok, check.ok);
    assert.equal(report.geometry?.ok, check.geometry);
    assert.equal(report.issueCount, check.issues);
  }
  const final = base.concat(post);
  assert.equal(digest(final), sha256);
  assert.equal(
    end.accepted,
    end.reason === "completed" && assessInset(final).ok,
  );
  const tokens = list("assistant").reduce((n, e) => n + e.outputTokens, 0);
  assert(tokens <= start.limits.totalOutput);
  console.log(
    i + 1,
    start.mode,
    requests.length,
    tokens,
    checks.map((e) => [...new Set(e.additions.map((b) => b.z))]),
    steers.length,
    end.reason,
    end.accepted,
    (Date.parse(end.time) - Date.parse(start.time)) / 1000,
  );
}
if (dirs.length)
  writeFileSync(file, JSON.stringify(runs, null, 2) + "\n", { flag: "wx" });
