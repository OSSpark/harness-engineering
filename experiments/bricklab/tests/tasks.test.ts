import { it, expect } from "vitest";
import { assess } from "../packages/tasks";
import { apply } from "../packages/core";
import { scene, type Brick } from "../packages/protocol";
import broken from "../scenarios/broken.json";
import { castleStages } from "../scenarios/castle";

const original = scene.parse(broken);
const supports = original
  .slice(0, 2)
  .map((b) => ({ ...b, id: b.id + "Up", y: 1 }));
const repaired = [...original, ...supports];
it("门架原错优先报告几何位置，删梁及只补一柱均拒收", () => {
  expect(assess("bridge", original)).toMatchObject({
    ok: false,
    errors: [{ id: "beam", at: [13, 2, 16] }],
  });
  expect(assess("bridge", original.slice(0, 2)).issues[0].code).toBe(
    "ORIGINAL",
  );
  expect(assess("bridge", [...original, supports[0]])).toMatchObject({
    ok: false,
    errors: [],
    issues: [
      { code: "POST", at: [16, 1, 16] },
      { code: "POST", at: [16, 1, 17] },
    ],
  });
});
it("保留原件，允许不同支撑拼法，拒绝封堵及换色", () => {
  expect(assess("bridge", repaired).ok).toBe(true);
  const split = supports.flatMap((b) =>
    [16, 17].map((z) => ({ ...b, id: b.id + z, type: "1x1" as const, z })),
  );
  expect(assess("bridge", [...split, ...original]).ok).toBe(true);
  expect(
    assess("bridge", [...repaired, { ...original[0], x: 14, id: "block" }])
      .issues[0].code,
  ).toBe("PASSAGE");
  expect(
    assess(
      "bridge",
      repaired.map((b) => (b.id === "beam" ? { ...b, color: "gray" } : b)),
    ).issues[0].code,
  ).toBe("ORIGINAL");
});
const stages = castleStages();
const castle = stages.flatMap((s) => s.blocks);
it("逐批可提交，可改名、平移至边界并导入回放", () => {
  let current: Brick[] = [];
  for (const { blocks } of stages) {
    const r = apply(current, {
      op: "batch",
      edits: blocks.map((brick) => ({ op: "place", brick })),
    });
    expect(r.ok).toBe(true);
    current = r.scene;
  }
  const moved = current.map((b, i) => ({
    ...b,
    id: "b" + i,
    x: b.x + 2,
    z: b.z - 12,
  }));
  const replay = apply([], {
    op: "import",
    diagnostic: false,
    scene: scene.parse(JSON.parse(JSON.stringify(moved))),
  });
  expect(replay.ok).toBe(true);
  expect(assess("castle", replay.scene)).toMatchObject({
    ok: true,
    visual: "pending",
  });
});
function rejects(blocks: Brick[], code: string) {
  const result = assess("castle", blocks);
  expect(result.errors).toEqual([]);
  expect(result.ok).toBe(false);
  expect(result.issues.map((i) => i.code)).toContain(code);
}
it("空场景、单塔、无墙、堵门均拒收", () => {
  rejects([], "SPAN");
  rejects(
    castle.filter((b) => b.x < 22),
    "TOWER",
  );
  rejects(
    castle.filter((b) => b.x < 10 || b.x >= 22),
    "LINTEL",
  );
  rejects([...castle, { ...original[0], id: "block", x: 15, z: 21 }], "GATE");
});
it("双塔须都有红顶和可辨垛口", () => {
  rejects(
    castle.map((b) =>
      b.color === "red" && b.x < 10 ? { ...b, color: "orange" } : b,
    ),
    "ROOF",
  );
  rejects(
    castle.filter((b) => !b.id.startsWith("merlon")),
    "MERLON",
  );
});
