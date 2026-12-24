import {
  shapes,
  size,
  type Brick,
  type Issue,
  type RequestData,
} from "../protocol";
export function footprint(b: Brick) {
  const [w, d] = shapes[b.type];
  return b.rotation % 180 ? [d, w] : [w, d];
}
export function validate(blocks: Brick[]) {
  const errors: Issue[] = [],
    ids = new Set<string>(),
    cells = new Map<string, string>();
  const valid: Brick[] = [];
  for (const b of blocks) {
    const { id, x, y, z } = b,
      at = [x, y, z],
      [w, d] = footprint(b);
    if (ids.has(id))
      errors.push({ id, at, code: "DUPLICATE", reason: "ID 已存在，请更换" });
    ids.add(id);
    if (Math.min(x, y, z) < 0 || x + w > size || z + d > size || y >= size) {
      errors.push({
        id,
        at,
        code: "BOUNDS",
        reason: "旋转后所有格必须位于 0..31",
      });
      continue;
    }
    valid.push(b);
    let hit = false;
    for (let i = x; i < x + w; i++)
      for (let j = z; j < z + d; j++) {
        const key = [i, y, j].join(),
          other = cells.get(key);
        if (!other) cells.set(key, id);
        else if (!hit) {
          errors.push({
            id,
            at: [i, y, j],
            other,
            code: "COLLISION",
            reason: "格子已被占用，请移动或移除冲突件",
          });
          hit = true;
        }
      }
  }
  for (const b of valid) {
    const { id, x, y, z } = b,
      [w, d] = footprint(b);
    let supported = y === 0;
    for (let i = x; i < x + w; i++)
      for (let j = z; j < z + d; j++)
        if (cells.has([i, y - 1, j].join())) supported = true;
    if (!supported)
      errors.push({
        id,
        at: [x, y, z],
        code: "UNSUPPORTED",
        reason: "至少一格正下方需要支撑",
      });
  }
  return errors;
}
export function apply(current: Brick[], req: RequestData) {
  let next = current.slice();
  const rejected = (errors: Issue[]) => ({ ok: false, scene: current, errors });
  switch (req.op) {
    case "reset":
      next = [];
      break;
    case "import":
      next = req.scene;
      break;
    case "place":
    case "remove":
    case "batch":
      for (const e of req.op === "batch" ? req.edits : [req]) {
        if (e.op === "place") next.push(e.brick);
        else {
          const i = next.findIndex((b) => b.id === e.id);
          if (i < 0)
            return rejected([
              {
                id: e.id,
                code: "MISSING",
                reason: "未找到，请 inspect 核对 ID",
              },
            ]);
          next.splice(i, 1);
        }
      }
      break;
    default: {
      const errors = validate(current);
      return {
        scene: current,
        errors,
        ok: req.op !== "validate" || !errors.length,
      };
    }
  }
  if (next.length > 4096)
    return rejected([
      { id: next[4096].id, code: "LIMIT", reason: "最多 4096 块" },
    ]);
  const errors = validate(next);
  if (
    errors.length &&
    !(
      req.op === "import" &&
      req.diagnostic &&
      errors.every((e) => e.code === "UNSUPPORTED")
    )
  )
    return rejected(errors);
  return { ok: true, scene: next, errors };
}
