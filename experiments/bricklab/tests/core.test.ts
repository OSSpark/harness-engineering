import { it, expect } from "vitest";
import { apply, validate } from "../packages/core";
import { request, scene, type Brick } from "../packages/protocol";
import broken from "../scenarios/broken.json";
const a: Brick = {
  id: "a",
  type: "2x4",
  x: 28,
  y: 0,
  z: 30,
  color: "blue",
  rotation: 90,
};
it("rotation changes bounds without changing the minimum corner", () => {
  expect(validate([a])).toEqual([]);
  expect(validate([{ ...a, rotation: 0 }])[0].code).toBe("BOUNDS");
  expect(validate([{ ...a, rotation: -90 }])).toEqual([]);
});
it("reports the exact occupied cell and owner", () => {
  expect(validate([a, { ...a, id: "b", x: 30, type: "1x1" }])[0]).toMatchObject(
    { id: "b", other: "a", at: [30, 0, 30], code: "COLLISION" },
  );
});
it("requires unique ids and safe integer coordinates", () => {
  expect(validate([a, a])[0].code).toBe("DUPLICATE");
  for (const patch of [
    { rotation: 45 },
    { x: 0.3 },
    { color: "unknown" },
    { y: null },
  ])
    expect(
      request.safeParse({ op: "place", brick: { ...a, ...patch } }).success,
    ).toBe(false);
});
it("rejects the entire batch on failure", () => {
  const r = apply([a], {
    op: "batch",
    edits: [
      { op: "remove", id: "a" },
      { op: "remove", id: "no" },
    ],
  });
  expect(r.scene).toEqual([a]);
  expect(r.errors[0].code).toBe("MISSING");
});
it("supports bridges irrespective of insertion order and protects supports", () => {
  const top = { ...a, id: "top", y: 1 },
    foot = { ...a, type: "1x1" as const };
  const r = apply([], {
    op: "batch",
    edits: [top, foot].map((brick) => ({ op: "place", brick })),
  });
  expect(r.ok).toBe(true);
  expect(apply(r.scene, { op: "remove", id: "a" }).errors[0].id).toBe("top");
});
it("diagnostic import only relaxes support checks", () => {
  const data = scene.parse(broken);
  expect(apply([], { op: "import", scene: data, diagnostic: false }).ok).toBe(
    false,
  );
  expect(
    apply([], { op: "import", scene: data, diagnostic: true }).scene,
  ).toEqual(data);
  expect(apply([], { op: "import", scene: [a, a], diagnostic: true }).ok).toBe(
    false,
  );
  expect(apply(data, { op: "validate" }).ok).toBe(false);
});
