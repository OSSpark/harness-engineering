import type { Brick } from "../packages/protocol";

// 独立的现场演示夹具。各层完成后都可单独校验。
export function castleStages() {
  const stages: { name: string; blocks: Brick[] }[] = [];
  let blocks: Brick[] = [];
  function stage(name: string) {
    stages.push({ name, blocks });
    blocks = [];
  }
  function put(
    id: string,
    x: number,
    y: number,
    z: number,
    color: Brick["color"] = "gray",
    type: Brick["type"] = "2x2",
    rotation = 0,
  ) {
    blocks.push({
      id: [id, x, y, z].join("_"),
      x,
      y,
      z,
      color,
      type,
      rotation,
    });
  }
  for (let y = 0; y < 11; y++) {
    for (const x of [2, 22]) {
      for (const a of [0, 2, 4, 6])
        for (const b of [0, 2, 4, 6]) {
          if (y === 10) {
            if (b % 4 === 0) put("deck", x + a, y, 12 + b, "gray", "2x4");
            continue;
          }
          if (a > 0 && a < 6 && b > 0 && b < 6) continue;
          const window =
            (y === 5 || y === 6 || y === 7) &&
            ((b === 6 && a === 2) || (a === 6 && b === 4));
          put(
            "tower",
            x + a,
            y,
            12 + b,
            window ? "black" : y === 2 || y === 9 ? "tan" : "gray",
          );
        }
    }
    if (y === 3) stage("双塔基座");
    if (y === 7) stage("塔身与窗");
  }
  stage("塔顶平台");
  for (let y = 0; y < 8; y++)
    for (const z of [14, 16]) {
      for (const x of [10, 20]) put("wall", x, y, z, y === 2 ? "tan" : "gray");
      if (y === 5) {
        for (const x of [12, 16]) put("lintel", x, y, z, "tan", "2x4", 90);
      } else
        for (const x of [12, 14, 16, 18]) {
          if (y >= 6 || x === 12 || x === 18)
            put("wall", x, y, z, y < 5 ? "tan" : "gray");
        }
    }
  for (const x of [10, 14, 18]) put("battlement", x, 8, 16);
  stage("城墙与贯通城门");
  for (const x of [2, 22]) {
    for (const a of [0, 2, 5, 7])
      for (const b of [0, 7]) put("merlon", x + a, 11, 12 + b, "tan", "1x1");
    for (const a of [0, 7])
      for (const b of [2, 5]) put("merlon", x + a, 11, 12 + b, "tan", "1x1");
  }
  stage("塔顶垛口");
  for (let inset = 1; inset <= 3; inset++) {
    for (const x of [2, 22])
      for (let a = inset; a < 8 - inset; a += 2)
        for (let b = inset; b < 8 - inset; b += 2)
          for (const y of [9 + 2 * inset, 10 + 2 * inset])
            put("roof", x + a, y, 12 + b, "red");
  }
  for (const x of [5, 25]) put("finial", x, 17, 15, "yellow", "1x1");
  stage("阶梯红顶与金色塔尖");
  return stages;
}
