# BrickLab 开发规范

本文件面向工程开发。执行搭建任务请读 [Codex 指南](adapters/codex/)。

- TypeScript 严格模式。Protocol 管理输入校验、数据结构和错误契约，Core 只做纯几何运算和状态转换。不得引入网络、文件、UI 和框架依赖到 Core。
- Server 独占场景写入和广播。CLI、Web 和未来适配器复用同一协议与服务。Web 复用 footprint，不复制碰撞规则。扩展工具前提供真实用例。
- 变更规则覆盖正常与失败路径、边界和批量回滚。协议变化同时更新帮助、搭建指南和实验输入。运行 pnpm test、pnpm typecheck、pnpm build。涉及接入或渲染时额外在空世界运行 node tests/live.mjs 与真实 render，检查图片。
- 重要功能同步 README、验证记录和限制。中文文档，英文标识符。实验固定输入与预算，隔离试次。区分实测、设想与假设，未知指标填 NA。不得将几何通过等同于真实稳定或任务成功。
