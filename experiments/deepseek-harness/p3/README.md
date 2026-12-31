# P3 · 把 BrickLab 工具注册给 DeepSeek Harness

## 验证结论

在固定提交 `9e7a0955611d0ce6ad198b8b750cbb90ee1d120b` 上，五个工具通过 Cordis 插件注册，官方 AgentLoop 分派调用，DeepSeekAdapter 把数据、错误和图片发给本机 Messages 测试端点。**模型响应来自固定脚本**。没有外部推理、在线认证、费用或自主修复成功率数据。P2 只在回合结束后独立检查场景，停止前的强制验收留给 P4。

```mermaid
flowchart LR
  Fixture["本机 Messages 端点 · 固定 SSE 响应"] <-->|HTTP| Adapter["官方 DeepSeekAdapter"]
  Adapter <--> Loop["官方 AgentLoop"]
  Loop <--> Native["原生工具注册表"]
  Native <--> Plugin["bricklab-domain 插件"]
  Plugin <-->|executeTool| World["临时场景 · 共享 Protocol 和 Core"]
  Plugin -->|快照| View["临时 WebGL 页面"]
  View -->|PNG| Store["本地附件服务"]
  Store -->|图片引用与字节| Adapter
  World -->|终场快照| Check["P2 独立验收"]
```

## 复跑

先确认已在 experiments/bricklab 按锁文件安装依赖，系统 Chrome 或 Playwright Chromium 可启动。以下命令从仓库根目录运行，使用独立 Node 24.22.3，不需要 API Key。

```sh
cd experiments/deepseek-harness
npm ci --legacy-peer-deps --ignore-scripts --no-fund --no-audit
npm run p3
```

第一次从 GitHub 拉取固定源码，已有 P1 缓存则复用。启动脚本把实验文件复制进忽略目录 .p1/upstream，复用官方路径解析和测试装配器。在两个本机随机端口运行临时渲染服务和 Messages 测试端点。场景、图片附件保存在日志中 isolated 指向的临时目录，服务结束后保留文件以供核查。测试子进程上限 300 秒，每项 120 秒。此命令即使设置了 Key 也只使用本机测试端点。

- [插件](brick-plugin.ts) 从 [Studio 工具定义和执行函数](../../bricklab/apps/server/studio/tools.ts) 复用名称、描述、参数和操作。将必填数组转为 defineTool 的字段标记，额外拒绝未声明参数。工具按串行方式执行，调用前和异步步骤完成后检查取消信号。已经提交的批次仍保留，截图过程未实现即时中断。
- [本地协议测试](p3.spec.ts) 使用上游测试辅助函数实例化正式适配器，测试权限只覆盖五个积木工具。仅测试端点给出预设模型输出。服务端用诊断导入载入 P2 缺柱场景。每个用例有独立 Context 和场景文件。回合结束后卸载插件并检查注册表为空。
- 工具成功时返回结构化 JSON 文本。几何拒绝时将领域回执作为错误内容交给框架，下一次请求的 tool_result 带有 is_error，文本有框架添加的 Error 前缀。截图工具将真实 PNG 保存成附件，模型请求投影包含文本和图片，避免把图片字节拼进提示词。
- 本实验通过 Vitest 转译执行，未构建完整 dsh 产品或运行全仓类型检查。插件目前在源码实验环境中装配，尚未打包成可安装的 dsh profile。

## 2026-12-24 实测

macOS x64，Node 24.22.3，Vitest 4.1.11。见[两组运行摘要](trace.jsonl)。requests 为发往本地端点的 HTTP 请求数。每个用例的第一条场景日志为宿主导入，未计入模型工具调用。

| 正常修复路径 | 观测结果 |
|---|---|
| #2 brick_catalog | 读取零件库 |
| #3 brick_inspect | 按 arbor_ 前缀命中 16 件 |
| #4 brick_validate | 1,118 件，横梁 arbor_1879 悬空，返回 UNSUPPORTED |
| #5 brick_batch | 故意放两件到同一格，返回 COLLISION，整批回滚 |
| #6 brick_batch | 新编号一次平铺四件，增加到 1,122 件 |
| #7 brick_validate | 零处几何错误 |
| #8 brick_render | 下一次 Messages 请求带 1,440 × 1,000 PNG，原始附件与阶段一别墅 PNG 在本机逐字节一致 |

共 8 次本地请求、7 次工具调用，P2 验收通过。下一批编辑由测试脚本预先指定，未验证在线模型看到错误后能否自行决定怎样修复。

异常用例共 6 次本地请求。缺少 lines、lines 类型错误、额外参数和未注册的 brick_reset 均被拒绝。随后仍可查询横梁，场景保持原有 1,118 件。该回合 completed，P2 验收失败。两项 P3 集成测试、90 项 P1 测试和 8 项 P2 测试均通过。

## 真实模型接入条件

建议首次使用官方 API Key 路径，模型名 `deepseek-flash`。固定版上游的 `deepseek-official` 通过 Messages 协议连接 `https://api.deepseek.com/anthropic`，默认凭据引用名为 `DEEPSEEK_API_KEY`。官方另有 `deepseek-account` 登录路径，账号资格、模型清单和可用额度待本人确认。Codex 的 ChatGPT 登录不提供这两种认证。见[源码和官方文档](../../../references/deepseek.md)。

1. 用户确认允许向 DeepSeek 发送的内容范围和单次预算。建议第一轮只发零件库查询，暂不发送整栋别墅或截图。API 计费以实际账号和官方价格为准。
2. 在运行在线任务的终端或本机凭据服务设置密钥。不在对话、仓库、命令行参数或日志里传值。独立终端中的环境变量不会自动传给已经运行的应用。
3. 后续在线入口需单独装配上游凭据服务和 Provider，保留 P3 本地测试入口。先限制为只读工具，限制请求次数、时间、输入输出和费用，禁止自动重试超出限额。待核对真实结果后再开放写入和截图。当前没有在线启动命令。
