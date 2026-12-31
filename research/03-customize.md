# Customize · 怎样让业务决定任务成功

**2026-12-24 · P1 已运行**　使用独立 Node 24.22.3、官方生产 AgentLoop 和 MockAdapter 完成[插件实验](../experiments/deepseek-harness/README.md)。83 项官方循环测试与 7 项自定义测试通过。一次输入可在同一回合内触发两次请求，第二次请求确实包含插件反馈。两次续跑仍缺少工具执行记录时，框架给出 completed，实验判定拒绝交付。截断后即使补齐记录，结束原因仍是 max-tokens。以下框架能力表来自源码，后文积木验收和产品接入仍为方案。

**2026-12-24 · P2 已运行**　[独立凉棚验收器与实拍](../experiments/deepseek-harness/p2/README.md)采用讲稿的 1,122 件别墅。三个错位落点都能消除悬空，全部未通过恢复原貌的任务规则。用返回的错误详情在测试中构造修正批次，复验通过。下图早期设想中的门架案例改用别墅凉棚。P1 与 P2 尚未串联。

**2026-12-24 · P3 已运行**　[五个积木工具](../experiments/deepseek-harness/p3/README.md)已通过 Cordis 注册，使用官方适配器和本机 Messages 测试端点验证实际工具分派、失败回传、批量回滚和图片附件。修复与非法调用两组回合均正常结束，P2 只接受前者。响应为固定脚本，真实模型、P4 停止前验收和 Studio 接入待验证。

## 源码与官方说明

|环节|固定版本中的观察|对 BrickLab 的含义|
|---|---|---|
|组合|profile 叠加 bundles 和补丁。Cordis 插件向共享上下文注册服务、事件和可撤销效果，循环也由插件提供|先以独立 profile 挂载小插件，锁提交，避免污染其他会话|
|模型|registerDeepSeekProvider 调 ctx.llm.registerAdapter。循环通过 preparedCall 或 llm.stream 消费流，模型在 step 准备时确定|可研究适配器替换，不能推断其他模型具备相同工具语义或支持 Codex 登录|
|执行|inbox 输入 → agent/pre-step → step/start → agent/request → 模型流 → 记录消息 → tools.execute → step/end。工具结果可附加下一步上下文；无工具或工具声明结束时进入停止判断|构建批次应串行写，同步读取可另评估|
|工具与权限|defineTool、工具注册、原生或 PTC 分派、pre-execute、allow/deny/ask、审批与 guard。ask 缺审批通道会被拒绝。另有进程沙箱|按阶段收窄可见工具并在服务端复核。隐藏工具无法阻止任意 shell 调 HTTP|
|会话和上下文|session.append 写事件，持久化可选 JSONL、SQLite。compaction-basic 监听 pre-step 和请求错误等。上下文可压缩|将场景和预算留在模型历史之外，压缩后按需重取目标和局部错误|
|可观测性|agent/status、agent/assistant-stream、session/event 和 SDK subscribeSessionTree 等处于不同层|只有已接出的事件才能显示。内部模型请求需插件采集，未证明 SDK 自动转发全部内部事件|
|错误|请求异常交给 agent/request-error，llm-retry 读取 Provider 策略并做可取消等待。循环区分 error、aborted、max-tokens，后者具有黏性|网络重试和业务修复分别计数，共享总预算。输出截断不能直接当成功|
|产品接入|TS 客户端可启动 stdio JSON-RPC 子进程，session、resumeSession、订阅事件。client.ts 标明请求超时仅放弃等待|适合后端桥接自有 Web 的候选。先验证关闭运行时、残留子进程和最后写入，不把请求超时显示为已取消|

## 最重要的停止条件

[agent.ts 378–384](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/core/agent-loop/src/agent.ts#L378-L384) 在有结束结果且 nextStep 为空时串行派发 agent/turn-stopping，检查取消信号，再读一次 nextStep。监听器返回值本身不决定是否成功。[loop.spec.ts](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/core/agent-loop/tests/loop.spec.ts#L1251-L1273) 的 MockAdapter 示例由监听器调用 subject.steer 注入消息，断言三步三请求。该上游用例在 P1 中已执行通过。

**拟议架构**　复用 Studio。把门架判定从测试整理为共享任务规则，插件仅在对应会话启用。异常和取消路径可能直接离开循环，应用层必须独立核实终态。

```mermaid
flowchart TD
  Studio["Studio · 对话 / 事件 / 3D"] <--> Host["任务服务与 dsh 适配器"]
  Host <-->|stdio| Loop["Cordis + Agent Loop"]
  Loop --> Tools["领域工具插件"] --> S["同一 BrickLab Server"]
  S -->|SSE| Studio
  Loop -->|turn-stopping| Gate["按场景快照验收"]
  S --> Gate
  Gate -->|失败且有预算| Feedback["steer 诊断到 nextStep"] --> Loop
  Gate -->|通过或耗尽| Host
  Host --> Final{"正常终态且当前版本通过？"}
  Final -->|是| OK["交付"]
  Final -->|否| Fail["失败 / 取消 / 状态待核实"]
```

**工作流设想**　需求分析只读目标和原始快照。方案设计读取尺寸与约束。库存检查用 catalog 验证种类，数量限制需另建清单。执行允许 batch，验收只读冻结版本，修复仅允许相关区域且保留原件，交付只开放 render、export。每次切换记录理由、工具范围和剩余预算。第一版只做执行、验收、修复三步，验证价值再细分。

**预算设想**　单任务演示初值最多两次修复、120 秒、8 次模型请求及 20 次领域调用，所有重试计入。每次请求前按获准费率和最大输入输出预留成本，设置独立的项目金额上限，额度模式使用可执行的硬配额。缺少价格、配额或上限控制时禁用无人值守续跑。超时立即撤销写权限，停止新请求并中断运行时。验证不可用、预算耗尽、连续两次场景与错误无变化均拒收并保留快照。P1 仅对脚本化请求限制次数和运行时间，未开启真实模型自动修复。

## Codex 能否做到类似的事

|路径|可控制的部分|成本与边界|
|---|---|---|
|共享工具|Core 拒绝非法候选，领域服务拦截交付|已有基础，仍需检查任务语义|
|[Codex Stop Hook](../references/codex.md)|官方说明支持返回 decision=block 和 reason 生成继续提示。检查 stop_hook_active 并另存次数|较低，需本机验证版本、信任配置、冲突和异常路径，不能只靠 Hook 判成功|
|应用外部编排|在 turn/completed 后重新验收，失败时同线程发起下一回合|中等，跨 Harness 复用，增加回合、状态协调与续跑成本|
|dsh 插件|在同一 turn 内追加 step，结合工具策略、请求和会话事件|较高，需要维护插件、版本兼容、停止和预算语义|

只要求交付门禁时优先共享验收加外部编排。要研究同一回合内如何决定下一步、动态限制工具和观测请求，再引入 dsh。对照应固定同一模型与 Harness、初始 JSON、提示、工具权限及预算，仅切换是否自动反馈续跑。两组都记录独立验收，关闭续跑也不能把失败标为成功。若都一次通过，照实展示，用独立负例解释门禁。
