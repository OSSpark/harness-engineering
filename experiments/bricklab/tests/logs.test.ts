import { expect, it } from "vitest";
import { describe as label, detail } from "../apps/web/logs";
const entry = { op: "batch", seq: 1, time: "", ok: true, detail: "12 edits" };
it("日志保留命令含义、计数单位和原始 ID", () => {
  expect(label("batch")).toBe("批量编辑");
  expect(detail(entry)).toBe("12 次编辑");
  expect(detail({ ...entry, op: "inspect", detail: "42 bricks" })).toBe(
    "场景共 42 件",
  );
  expect(detail({ ...entry, op: "remove", detail: "post_2" })).toBe("post_2");
});
it("拒绝详情显示位置与原因，兼容纯文本", () => {
  const failure = {
    ...entry,
    ok: false,
    detail: JSON.stringify({
      id: "beam",
      at: [13, 2, 16],
      reason: "缺少支撑",
      code: "UNSUPPORTED",
    }),
  };
  expect(detail(failure)).toBe("beam · (13, 2, 16) · 缺少支撑 · UNSUPPORTED");
  expect(detail({ ...failure, detail: "旧日志" })).toBe("旧日志");
});
