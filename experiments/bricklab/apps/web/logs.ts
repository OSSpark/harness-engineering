import type { Entry, RequestData } from "../../packages/protocol";

export const operations = {
  inspect: [
    "查询场景",
    "读取全部积木和几何问题。任务检查 check 也会发起这次查询。",
  ],
  catalog: ["查询零件", "查看可用尺寸、颜色和网格边界。"],
  place: ["放置积木", "添加一件，详情显示积木 ID。"],
  remove: ["删除积木", "移除指定 ID 的积木，若造成悬空则拒绝。"],
  batch: [
    "批量编辑",
    "一次提交多次放置或删除。按最终结果校验，失败则整批回滚。",
  ],
  validate: [
    "几何检查",
    "检查重复 ID、越界、重叠和悬空。通过后仍需核对任务要求。",
  ],
  snapshot: ["记录快照", "读取当前场景与日志，供试次开始或结束时归档。"],
  render: ["渲染快照", "为截图读取场景。图片是否保存成功需查看 CLI 结果。"],
  export: ["导出场景", "读取场景用于保存 JSON。保存结果由客户端确认。"],
  import: ["导入场景", "用传入的数据替换场景。诊断模式允许悬空。"],
  reset: ["清空场景", "移除场景中的所有积木。"],
} satisfies Record<RequestData["op"], [string, string]>;

export function describe(op: string) {
  return Object.hasOwn(operations, op)
    ? operations[op as keyof typeof operations][0]
    : "其他操作";
}
export function detail(entry: Entry) {
  if (!entry.ok) {
    try {
      const { id, at, reason, code } = JSON.parse(entry.detail);
      if (reason)
        return [id, at && "(" + at.join(", ") + ")", reason, code]
          .filter(Boolean)
          .join(" · ");
    } catch {
      /* 兼容旧的纯文本日志 */
    }
    return entry.detail;
  }
  if (entry.op === "place" || entry.op === "remove") return entry.detail;
  return entry.detail
    .replace(/^(\d+) bricks$/, "场景共 $1 件")
    .replace(/^(\d+) edits$/, "$1 次编辑");
}
