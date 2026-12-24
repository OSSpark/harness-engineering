import { z } from "zod";
import { colors, shapes, type Brick } from "../../../packages/protocol";
import { footprint } from "../../../packages/core";
import { render } from "../../../packages/cli/render";
import type { World } from "../scene";

function tool(
  name: string,
  description: string,
  properties: Record<string, unknown> = {},
  required: string[] = [],
) {
  return {
    type: "function",
    name: "brick_" + name,
    description,
    inputSchema: {
      type: "object",
      properties,
      required,
      additionalProperties: false,
    },
  };
}
const str = { type: "string" };
const num = { type: "integer" };
export const tools = [
  tool("catalog", "查询积木尺寸、颜色和世界大小。"),
  tool(
    "inspect",
    "读取场景和问题，返回按 [id,type,color,x,y,z,rotation] 排列的积木，最多 120 条。可按 ID 前缀和覆盖区域筛选，offset 翻页。区域为闭区间。",
    {
      prefix: str,
      x0: num,
      x1: num,
      y0: num,
      y1: num,
      z0: num,
      z1: num,
      offset: num,
    },
  ),
  tool(
    "batch",
    "原子编辑，失败整批回滚。lines 每行用空格分隔：remove ID 或 place ID TYPE COLOR X Y Z ROTATION。例 place base 2x4 blue 1 0 1 90。可在 place 行末附加三个正整数 NX NY NZ，沿 x,y,z 各紧密平铺指定件数，按旋转后尺寸自动步进，生成 ID_0_0_0 等后缀。例 place wall 2x2 white 3 0 5 0 4 3 1。",
    { lines: { type: "array", items: str } },
    ["lines"],
  ),
  tool("validate", "对现有场景做完整几何检查。"),
  tool("render", "获取当前场景的真实三维截图，观察造型和颜色。"),
];
const region = z.strictObject({
  prefix: z.string().optional(),
  offset: z.int().nonnegative().default(0),
  x0: z.int().default(0),
  x1: z.int().default(31),
  y0: z.int().default(0),
  y1: z.int().default(31),
  z0: z.int().default(0),
  z1: z.int().default(31),
});
export function expand(input: unknown) {
  const { lines } = z
    .strictObject({ lines: z.array(z.string().max(200)).min(1).max(4096) })
    .parse(input);
  const edits = [];
  for (const line of lines) {
    const fields = line.trim().split(/\s+/);
    const [
      op,
      id,
      type,
      color,
      x,
      y,
      z,
      r = "0",
      nx = "1",
      ny = "1",
      nz = "1",
    ] = fields;
    if (op === "remove" && fields.length === 2) {
      edits.push({ op, id });
      continue;
    }
    const times = [+nx, +ny, +nz];
    if (
      op !== "place" ||
      ![7, 8, 11].includes(fields.length) ||
      !Object.hasOwn(shapes, type) ||
      !Object.hasOwn(colors, color) ||
      !times.every((n) => Number.isInteger(n) && n > 0) ||
      edits.length + +nx * +ny * +nz > 4096
    )
      throw Error("请检查放置格式、尺寸、颜色及平铺数量，最多 4096 次编辑");
    const b = { id, type, color, x: +x, y: +y, z: +z, rotation: +r } as Brick;
    const [w, d] = footprint(b);
    for (let i = 0; i < +nx; i++)
      for (let j = 0; j < +ny; j++)
        for (let k = 0; k < +nz; k++) {
          edits.push({
            op,
            brick: {
              ...b,
              id: fields.length === 11 ? id + "_" + i + "_" + j + "_" + k : id,
              x: b.x + w * i,
              y: b.y + j,
              z: b.z + d * k,
            },
          });
        }
  }
  return edits;
}
export async function executeTool(
  world: World,
  base: string,
  name: string,
  args: unknown,
) {
  const op = tools.find((t) => t.name === name)?.name.slice(6);
  if (!op) throw Error("未知积木工具");
  const filter = op === "inspect" ? region.parse(args) : null;
  const before = world.state.scene.length;
  const r = world.execute(
    op === "batch" ? { op, edits: expand(args) } : { op },
  );
  const result: Record<string, unknown> = {
    ok: r.ok,
    seq: r.seq,
    count: r.count,
    delta: r.count - before,
    errorCount: r.errors.length,
    errors: r.errors.slice(0, 12),
  };
  if (r.catalog) result.catalog = r.catalog;
  if (filter) {
    const f = filter;
    const list = r.scene!.filter((b) => {
      const [w, d] = footprint(b);
      return (
        b.id.startsWith(f.prefix ?? "") &&
        b.x <= f.x1 &&
        b.x + w > f.x0 &&
        b.y >= f.y0 &&
        b.y <= f.y1 &&
        b.z <= f.z1 &&
        b.z + d > f.z0
      );
    });
    result.matched = list.length;
    result.bricks = list
      .slice(f.offset, f.offset + 120)
      .map((b) => [b.id, b.type, b.color, b.x, b.y, b.z, b.rotation]);
  }
  const image = op === "render" ? await render(base, r) : undefined;
  return { result, image };
}
