import { isDeepStrictEqual } from "node:util";
import { validate } from "../../bricklab/packages/core/index.ts";
import { scene, type Brick } from "../../bricklab/packages/protocol/index.ts";
import villa from "../../../assets/extend/sun-villa.json";

export const task = {
  id: "villa-pergola",
  version: 1,
  prompt:
    "补回二楼凉棚右前角缺失的浅棕色立柱，恢复原貌。保留现有全部积木，其他地方不要改动。",
} as const;

// Only this trusted reference defines the protected pieces and the missing post.
const reference = scene.parse(villa);
const postIds = new Set([
  "arbor_1872",
  "arbor_1873",
  "arbor_1874",
  "arbor_1875",
]);
const post = reference.filter((b) => postIds.has(b.id));
const retained = reference.filter((b) => !postIds.has(b.id));
const byId = new Map(retained.map((b) => [b.id, b]));
const at = (b: Brick) => [b.x, b.y, b.z];
const fault = validate(retained);
if (
  reference.length !== 1122 ||
  validate(reference).length ||
  post.length !== 4 ||
  post.some(
    (b, i) =>
      b.type !== "1x1" ||
      b.color !== "tan" ||
      b.x !== 24 ||
      b.y !== 7 + i ||
      b.z !== 12,
  ) ||
  fault.length !== 1 ||
  fault[0].code !== "UNSUPPORTED" ||
  fault[0].id !== "arbor_1879"
) {
  throw Error("别墅基准与任务 v1 不符，停止验收");
}

export function brokenScene() {
  return structuredClone(retained);
}

interface Problem {
  code: string;
  reason: string;
  id?: string;
  at?: number[];
  actual?: Brick;
  expected?: Brick | Pick<Brick, "type" | "color">;
}
export function assess(input: unknown) {
  return compare(input, post, task.version);
}

// Separate drawing for the CLI experiment. The original villa remains unchanged.
const inset = post.map(b => ({ ...b, z: 11 }));
export function insetDrawing() {
  return structuredClone([...retained.filter(b => b.id.startsWith("arbor_")), ...inset]);
}
export function assessInset(input: unknown) {
  return compare(input, inset, 2);
}

function compare(input: unknown, target: Brick[], version: number) {
  const parsed = scene.safeParse(input);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return {
      task: task.id,
      version,
      ok: false,
      count: null,
      geometry: null,
      issueCount: parsed.error.issues.length,
      issues: [
        { code: "FORMAT", reason: first.path.join(".") + " " + first.message },
      ],
    };
  }
  const blocks = parsed.data;
  const errors = validate(blocks);
  const actual = new Map(blocks.map((b) => [b.id, b]));
  const additions = blocks.filter((b) => !byId.has(b.id));
  const issues: Problem[] = [];
  for (const b of retained) {
    const candidate = actual.get(b.id);
    if (!isDeepStrictEqual(candidate, b)) {
      issues.push({
        code: candidate ? "CHANGED" : "REMOVED",
        id: b.id,
        at: at(b),
        reason: "恢复原有积木，保持编号和属性不变",
        expected: { ...b },
        actual: candidate,
      });
    }
  }
  // A square replacement can rotate. Its ID is chosen by the builder.
  const unmatched = new Set(additions);
  for (const expected of target) {
    const found = additions.find(
      (b) => b.x === expected.x && b.y === expected.y && b.z === expected.z,
    );
    if (found) unmatched.delete(found);
    if (
      !found ||
      found.type !== expected.type ||
      found.color !== expected.color
    ) {
      issues.push({
        code: found ? "POST_MATERIAL" : "POST_MISSING",
        at: at(expected),
        expected: { type: expected.type, color: expected.color },
        actual: found,
        reason: "在右前角该坐标补齐 tan 1x1 立柱，不要移动横梁",
      });
    }
  }
  for (const b of unmatched)
    issues.push({
      code: "EXTRA",
      id: b.id,
      at: at(b),
      reason: "移除修复区域之外的新增件",
    });
  return {
    task: task.id,
    version,
    ok: !errors.length && !issues.length,
    count: blocks.length,
    geometry: {
      ok: !errors.length,
      errorCount: errors.length,
      errors: errors.slice(0, 8),
    },
    issueCount: issues.length,
    issues: issues.slice(0, 12),
  };
}
