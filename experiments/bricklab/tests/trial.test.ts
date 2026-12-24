import { expect, it } from "vitest";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { archive } from "../packages/cli/trial";
import { scene, type Reply } from "../packages/protocol";
import broken from "../scenarios/broken.json";
const before = scene.parse(broken);
const fixed = [
  ...before,
  ...before.slice(0, 2).map((b) => ({ ...b, id: b.id + "2", y: 1 })),
];
const entry = (seq: number, op: string) => ({
  seq,
  op,
  ok: true,
  time: new Date(seq * 1000).toISOString(),
  detail: "",
});
const first = entry(1, "snapshot");
async function trial(operation: string, missing = false, fail = false) {
  const root = mkdtempSync(tmpdir() + "/trial-");
  const begin: Reply = {
    ok: true,
    seq: 1,
    count: 3,
    scene: before,
    logs: [first],
    errors: [],
  };
  const render = async (r: Reply) => {
    if (fail) throw Error("no browser");
    expect(r.scene).toBe(fixed);
  };
  const start = await archive(
    "begin",
    "bridge",
    undefined,
    begin,
    render,
    root,
  );
  const seq = missing ? 105 : 3;
  const end = {
    ...begin,
    scene: fixed,
    count: 5,
    seq,
    logs: [
      entry(seq, "snapshot"),
      entry(seq - 1, operation),
      ...(missing ? [] : [first]),
    ],
  };
  const result = await archive("finish", start.run, "", end, render, root);
  return {
    ...result,
    report: JSON.parse(readFileSync(start.dir + "/report.json", "utf8")),
  };
}
it("日志完整才计算序号间请求数和时长，截断记 NA", async () => {
  expect((await trial("batch")).report).toMatchObject({
    ok: true,
    worldRequests: 1,
    durationMs: 2000,
  });
  expect((await trial("batch", true)).report).toMatchObject({
    ok: false,
    complete: false,
    worldRequests: "NA",
    durationMs: "NA",
  });
});
it("替换世界或截图失败时不能报告试次通过", async () => {
  expect(await trial("import")).toMatchObject({ ok: false, replaced: true });
  expect(await trial("reset")).toMatchObject({ ok: false, replaced: true });
  expect(await trial("batch", false, true)).toMatchObject({
    ok: false,
    screenshot: false,
  });
});
