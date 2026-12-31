import { apply } from "../../bricklab/packages/core/index.ts";
import { brokenScene } from "./gate.ts";

// Deterministic candidates submitted through the shared Core. No model calls.
export function restore(z = 12) {
  const result = apply(brokenScene(), {
    op: "batch",
    edits: [7, 8, 9, 10].map((y) => ({
      op: "place",
      brick: {
        id: "repair_" + y,
        x: 24,
        y,
        z,
        type: "1x1",
        color: "tan",
        rotation: 0,
      },
    })),
  });
  if (!result.ok) throw Error(JSON.stringify(result.errors));
  return result.scene;
}

export function examples() {
  return { missing: brokenScene(), shifted: restore(11), fixed: restore() };
}
