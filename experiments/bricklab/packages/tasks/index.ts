import { footprint, validate } from "../core";
import { scene, size, type Brick } from "../protocol";
import broken from "../../scenarios/broken.json";

export const tasks = {
  bridge: "修复门架，保留原三件，补齐两柱并保留中间通道。",
  castle: "搭建一座带有双塔、城门和红色屋顶的中世纪城堡。",
};
export type Task = keyof typeof tasks;
type Problem = { code: string; reason: string; at?: number[]; id?: string };
const range = (start: number, end: number) =>
  Array.from({ length: end - start }, (_, i) => start + i);
const axis = range(0, size);
function grid(blocks: Brick[]) {
  const cells = new Map<number, Brick>();
  const key = (x: number, y: number, z: number) => (y * size + z) * size + x;
  for (const b of blocks) {
    const [w, d] = footprint(b);
    for (const x of range(b.x, b.x + w))
      for (const z of range(b.z, b.z + d)) cells.set(key(x, b.y, z), b);
  }
  return (x: number, y: number, z: number) => cells.get(key(x, y, z));
}
type Grid = ReturnType<typeof grid>;
const originals = scene.parse(broken);
function bridge(cell: Grid, issues: Problem[]) {
  for (const b of originals) {
    const a = cell(b.x, b.y, b.z);
    if (
      !a ||
      a.id !== b.id ||
      a.x !== b.x ||
      a.y !== b.y ||
      a.z !== b.z ||
      a.type !== b.type ||
      a.color !== b.color ||
      a.rotation !== b.rotation
    )
      issues.push({
        code: "ORIGINAL",
        id: b.id,
        at: [b.x, b.y, b.z],
        reason: "恢复原件的 ID、位置、尺寸、朝向与颜色",
      });
  }
  for (const z of [16, 17]) {
    for (const x of [13, 16])
      if (!cell(x, 1, z))
        issues.push({
          code: "POST",
          at: [x, 1, z],
          reason: "补齐柱顶至横梁之间的支撑",
        });
    for (const x of [14, 15])
      for (const y of [0, 1]) {
        const b = cell(x, y, z);
        if (b)
          issues.push({
            code: "PASSAGE",
            id: b.id,
            at: [x, y, z],
            reason: "门架中间两格必须通行",
          });
      }
  }
}

// +Z 正面。用格子测量轮廓，允许平移、换 ID 和等效拼法。
function castle(cell: Grid, issues: Problem[]) {
  const height = axis.map((x) =>
    axis.reduce((h, y) => (axis.some((z) => cell(x, y, z)) ? y + 1 : h), 0),
  );
  const xs = axis.filter((x) => height[x]);
  const left = xs[0],
    right = xs.at(-1) ?? -1;
  if (!xs.length || right - left + 1 < 12) {
    issues.push({
      code: "SPAN",
      reason: "需要两座至少四格宽的塔和中间门墙，总宽至少十二格",
    });
    return;
  }
  const center = Math.floor((left + right - 1) / 2);
  const gate = [center, center + 1];
  for (const x of gate)
    for (const y of [0, 1, 2]) {
      const z = axis.find((z) => cell(x, y, z));
      if (z !== undefined)
        issues.push({
          code: "GATE",
          at: [x, y, z],
          id: cell(x, y, z)?.id,
          reason: "中央两列从地面起至少三层须前后贯通",
        });
    }
  const wall = Math.max(...gate.map((x) => height[x]));
  const span = range(left, right + 1);
  const firstWall = span.find((x) => height[x] <= wall)!;
  const lastWall = [...span].reverse().find((x) => height[x] <= wall)!;
  const connection = range(
    Math.max(left, firstWall - 1),
    Math.min(right, lastWall + 1) + 1,
  );
  if (
    !axis.some(
      (y) => y >= 3 && axis.some((z) => connection.every((x) => cell(x, y, z))),
    )
  )
    issues.push({
      code: "LINTEL",
      reason: "门上方需要同一层、同一深度连续连通两塔内侧的墙体",
    });
  for (const side of ["左", "右"]) {
    const order = side === "左" ? span : [...span].reverse();
    const end = order.findIndex((x) => height[x] <= wall);
    const tower = order.slice(0, end);
    const fail = (code: string, reason: string) =>
      issues.push({ code, reason: side + "塔" + reason });
    const layer = (y: number) =>
      tower.flatMap((x) =>
        axis
          .filter((z) => cell(x, y, z))
          .map((z) => ({ x, z, b: cell(x, y, z)! })),
      );
    const broad = (cells: ReturnType<typeof layer>) =>
      new Set(cells.map((c) => c.x)).size >= 4 &&
      new Set(cells.map((c) => c.z)).size >= 4;
    if (
      tower.length < 4 ||
      !range(0, Math.max(8, wall + 1)).every((y) => broad(layer(y)))
    ) {
      fail("TOWER", "需有至少八层、宽深各至少四格且高于中央墙的塔身");
      continue;
    }
    const top = Math.max(...tower.map((x) => height[x]));
    const roof = range(8, top).filter(
      (y) => layer(y).filter((c) => c.b.color === "red").length >= 4,
    );
    if (!roof.some((y) => roof.includes(y + 1) && y + 1 >= top - 2))
      fail("ROOF", "顶部需连续两层红顶，每层至少四个红色格");
    const front = Math.max(...layer(7).map((c) => c.z));
    if (
      !range(8, top).some((y) => {
        const row = tower.map((x) => !!cell(x, y, front));
        return row.some(
          (v, i) =>
            !v &&
            row.slice(0, i).some(Boolean) &&
            row.slice(i + 1).some(Boolean),
        );
      })
    )
      fail("MERLON", "正面上沿需有两处凸起和中间缺口");
  }
}

export function assess(task: Task, blocks: Brick[]) {
  const errors = validate(blocks),
    issues: Problem[] = [];
  if (!errors.length) ({ bridge, castle })[task](grid(blocks), issues);
  return {
    task,
    version: 1,
    ok: !errors.length && !issues.length,
    errors,
    issues,
    visual: "pending",
  };
}
