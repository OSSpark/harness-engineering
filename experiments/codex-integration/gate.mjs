import { brick, cwd, stop } from "./world.mjs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
try {
  if (process.argv.includes("--live")) {
    execFileSync(process.execPath, ["tests/live.mjs"], {
      cwd,
      stdio: "inherit",
      timeout: 90000,
    });
    console.log(brick("render .bricklab/house.png"));
  }
  brick("import scenarios/broken.json --diagnostic");
  const original = brick("inspect").scene;
  function check(expected) {
    const scene = brick("inspect").scene;
    const v = brick("validate", expected === "geometry" ? 1 : 0);
    const result = !v.ok
      ? "geometry"
      : !original.every((b) => scene.some((x) => isDeepStrictEqual(b, x)))
        ? "missing"
        : ![13, 16].every((x) =>
              scene.some(
                (b) =>
                  b.x === x &&
                  b.y === 1 &&
                  b.z === 16 &&
                  b.type === "1x2" &&
                  b.rotation === 0,
              ),
            )
          ? "posts"
          : scene.length !== 5
            ? "extra"
            : "accepted";
    console.log(v.seq, v.count, v.errors[0] ?? "valid", result);
    assert.equal(result, expected);
  }
  check("geometry");
  brick("remove beam");
  check("missing");
  brick("import scenarios/broken.json --diagnostic");
  for (const x of [13, 16]) {
    brick("place p" + x + " 1x2 yellow " + x + " 1 16");
    check(x === 13 ? "posts" : "accepted");
  }
} finally {
  stop();
}
