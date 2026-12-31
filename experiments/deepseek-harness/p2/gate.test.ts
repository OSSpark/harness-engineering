import { test } from "node:test";
import assert from "node:assert/strict";
import { apply } from "../../bricklab/packages/core/index.ts";
import {
  scene,
  type RequestData,
} from "../../bricklab/packages/protocol/index.ts";
import reference from "../../../assets/extend/sun-villa.json";
import missing from "./missing.json";
import { assess, brokenScene } from "./gate.ts";
import { restore } from "./examples.ts";

test("固定故障只缺右前柱，普通导入拒绝，诊断导入保留", () => {
  const input = brokenScene();
  assert.deepEqual(input, missing);
  assert.equal(input.length, 1118);
  const original = scene.parse(reference);
  assert.deepEqual(
    original.filter((b) => !input.some((x) => x.id === b.id)).map((b) => b.id),
    ["arbor_1872", "arbor_1873", "arbor_1874", "arbor_1875"],
  );
  assert(!apply([], { op: "import", scene: input, diagnostic: false }).ok);
  const loaded = apply([], { op: "import", scene: input, diagnostic: true });
  assert(loaded.ok);
  const r = assess(loaded.scene);
  assert(!r.ok);
  assert.equal(r.geometry?.errorCount, 1);
  const fault = r.geometry!.errors[0];
  assert.equal(fault.code, "UNSUPPORTED");
  assert.equal(fault.id, "arbor_1879");
  assert.deepEqual(fault.at, [24, 11, 9]);
  assert.deepEqual(
    r.issues.map((i) => "at" in i && i.at),
    [7, 8, 9, 10].map((y) => [24, y, 12]),
  );
});
test("原始场景和新 ID 修复都通过，顺序与方砖旋转无关", () => {
  assert(assess(reference).ok);
  const candidate = restore().reverse();
  candidate[0].rotation = 90;
  const copy = structuredClone(candidate);
  assert(assess(candidate).ok);
  assert.deepEqual(candidate, copy);
});
test("横梁下其他三个落点全部几何通过、任务拒绝", () => {
  for (const z of [9, 10, 11]) {
    const r = assess(restore(z));
    assert.equal(r.count, 1122);
    assert(r.geometry?.ok && !r.ok);
    assert.equal(r.issues.filter((i) => i.code === "POST_MISSING").length, 4);
    assert.equal(r.issues.filter((i) => i.code === "EXTRA").length, 4);
  }
});
test("按验收反馈撤回错位新增件，同批补回正确位置", () => {
  const wrong = restore(11);
  const report = assess(wrong);
  type Edits = Extract<RequestData, { op: "batch" }>["edits"];
  const edits = report.issues.flatMap((i): Edits => {
    if (i.code === "EXTRA" && "id" in i && i.id)
      return [{ op: "remove", id: i.id }];
    if (i.code === "POST_MISSING" && "at" in i && i.at && i.expected) {
      const [x, y, z] = i.at;
      return [
        {
          op: "place",
          brick: {
            id: "redo_" + y,
            type: i.expected.type,
            color: i.expected.color,
            rotation: 0,
            x,
            y,
            z,
          },
        },
      ];
    }
    return [];
  });
  const result = apply(wrong, { op: "batch", edits });
  assert(result.ok && assess(result.scene).ok);
});
test("删除横梁和依赖的顶条即使不再悬空也拒绝", () => {
  const r = assess(
    brokenScene().filter(
      (b) => !["arbor_1879", "slat_1897", "slat_1899"].includes(b.id),
    ),
  );
  assert(r.geometry?.ok && !r.ok);
  assert.equal(r.issues.filter((i) => i.code === "REMOVED").length, 3);
});
test("错色、缺层和额外搭建不能通过", () => {
  const blocks = restore();
  blocks.at(-1)!.color = "red";
  const r = assess(blocks);
  assert(r.geometry?.ok && !r.ok && r.issues[0].code === "POST_MATERIAL");
  assert(!assess(blocks.slice(0, -1)).ok);
  const extra = assess([
    ...restore(),
    { ...blocks[0], id: "other", type: "1x1", x: 0, y: 0, z: 0 },
  ]);
  assert(extra.geometry?.ok && !extra.ok && extra.issues[0].code === "EXTRA");
});
test("篡改原件、顶替原件编号均拒绝，报告与基准隔离", () => {
  const blocks = restore();
  blocks.find((b) => b.id === "flower_1972")!.color = "purple";
  const r = assess(blocks);
  assert(r.geometry?.ok && !r.ok);
  assert.equal(r.issues[0].code, "CHANGED");
  const issue = r.issues[0];
  if ("expected" in issue && issue.expected) issue.expected.color = "purple";
  assert(!assess(blocks).ok);
  blocks[0].id = "renamed";
  assert(assess(blocks).issues.some((i) => i.code === "REMOVED"));
  assert(assess(reference).ok);
});
test("结构重叠、重复编号和非法输入均拒绝，反馈限长", () => {
  const blocks = restore();
  blocks.at(-1)!.id = blocks[0].id;
  const duplicate = assess(blocks);
  assert(
    !duplicate.ok &&
      duplicate.geometry?.errors.some((e) => e.code === "DUPLICATE"),
  );
  assert(!assess([...blocks, blocks[0]]).ok);
  assert.equal(assess({ ok: true }).geometry, null);
  assert.equal(assess([]).issues.length, 12);
  assert(!assess([]).ok);
});
