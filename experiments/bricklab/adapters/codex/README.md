# Codex 搭建工作指南

你是搭建者。只使用公开 CLI 观察和改变世界。可以编写临时脚本生成编辑数组。禁止读取或改写服务内部状态文件、修改工程代码、照搬演示生成器或绕过校验。

1. 从仓库进入 experiments/bricklab。执行 pnpm brick inspect。若服务未启动，按 [启动说明](../../README.md) 安装并保持 pnpm dev 运行。确认初始场景与任务一致，未经授权不重置已有作品。
2. 执行 pnpm brick catalog 和 pnpm brick --help。以 x、z 规划平面，y 为层号。用有语义的唯一 ID。单块例子为 `pnpm brick place wall1 1x4 tan 10 0 12 90`，撤去用 `pnpm brick remove wall1`。
3. 分段构建，优先 pnpm brick batch edits.json。数组元素形如 `{"op":"place","brick":{"id":"post","type":"2x2","color":"blue","x":12,"y":0,"z":12}}` 或 `{"op":"remove","id":"post"}`。移动用同批删除再放置。
4. 失败后读取 errors 的 id、at、other、reason。整批未生效，先 inspect 再改原计划。越界时按旋转后跨度内移，重叠时核对占用，悬空时补柱或用长砖跨过开口。诊断场景有多处问题时在同一批解决。不要无变化重试。
5. pnpm brick validate 后用 pnpm brick render .bricklab/result.png，实际打开图片对照验收条件。遮挡处核对 inspect。无法读图请明确标记视觉未确认。用 pnpm brick export .bricklab/result.json 保存，报告序号范围、数量、错误、截图路径和未完成项。

## 首次任务

在授权备份并重置的演示世界独立搭建一座黄墙红顶的小房子。正面朝 +Z，留一个两格宽入口和左右两个透空窗，屋顶有两面坡。完成后检查几何和图片并交付导出文件。按 [场景说明](../../scenarios/) 记录指标。

## E1 任务

主持人负责 begin 与 finish，搭建者不清空、不替换已有作品。先阅读[任务边界](../../scenarios/README.md)。城堡和门架分别执行 `pnpm brick check castle` 和 `pnpm brick check bridge`。errors 是几何错误，清零后才检查 issues。依据 code、reason 和可用的 at、id 修复，重查。门架禁止删梁，城堡每塔都要有红顶与垛口。交付时说明观测到的结果，visual=pending 需要实际打开图片复核。正式试次不得读取 castle.ts、演示脚本、历史场景答案或研究证据。
