import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { brick, stop } from "./world.mjs";
try {
  const scene = JSON.parse(
    readFileSync(
      new URL("../../research/evidence/castle.json", import.meta.url),
    ),
  );
  assert.equal(brick("inspect").count, 0);
  let start = 0;
  for (const end of [90, 180, 209, 247]) {
    const edits = scene
      .slice(start, end)
      .map((brick) => ({ op: "place", brick }));
    const result = brick("batch -", 0, JSON.stringify(edits));
    assert.equal(result.count, end);
    console.log(result.seq, end);
    start = end;
  }
  assert.deepEqual(brick("inspect").scene, scene);
  assert.deepEqual(brick("validate").errors, []);
  console.log(brick("render .bricklab/replay.png"));
} finally {
  stop();
}
