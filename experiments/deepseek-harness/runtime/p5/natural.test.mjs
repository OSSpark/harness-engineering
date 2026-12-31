import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { matches, prompt, expandColumn } from "./demo.mjs";
import { records, initial, assess } from "../.local/p6-data.mjs";

assert(matches(prompt));
assert(!matches("其他任务" + prompt));
assert(readFileSync(new URL("../Keychain.m", import.meta.url), "utf8").includes('@"' + prompt + '"'));
assert.equal(expandColumn(["column 24 11 24 12"], initial).length, 8);
assert.throws(() => expandColumn(["column 24 12 24 11"], initial));
const pair = records.filter(r => r.host === "cli" && r.events[0].natural && r.events.at(-1).reason === "completed");
assert.deepEqual(pair.map(r => r.events[0].mode), ["observe", "repair"]);
assert.deepEqual(pair[0].events[0].limits, pair[1].events[0].limits);
for (const {events, scene} of records.filter(r => r.events[0].natural)) {
  const end = events.at(-1);
  assert.equal(end.accepted, end.reason === "completed" && assess(scene).ok);
  if (end.reason === "max-tokens") assert.equal(end.accepted, false);
  if (!pair.some(r => r.events === events)) continue;
  assert(end.accepted);
  assert.equal(events.filter(e => e.event === "steer").length, 0);
  const requests = events.filter(e => e.event === "request");
  const outputs = events.filter(e => e.event === "assistant");
  assert.equal(requests.length, outputs.length);
  assert(requests.every((e,i) => e.model === "deepseek-flash" && outputs[i].outputTokens <= e.maxTokens));
  assert(outputs.reduce((n,e) => n + e.outputTokens, 0) <= events[0].limits.totalOutput);
}
console.log("Natural prompt, CLI pair and interrupted turn evidence PASS");
