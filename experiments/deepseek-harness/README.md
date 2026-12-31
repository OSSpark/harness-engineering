# DeepSeek Harness · 阶段三实验

当前优先体验[官方桌面版和 CLI](runtime/README.md)，见[产品研究记录](../../research/03-official-product.md)。P1～P3 保留，暂停新增底层实验。

[P2 · 凉棚故障场景、三张实拍和独立任务验收器](p2/README.md)

[P3 · 原生领域工具、Messages 联调与在线模型接入条件](p3/README.md)

## P1 · 停止与续跑验证

**目标**　用一次用户输入验证插件能否在回合结束前检查外部事实、把失败原因送入下一次请求，并在预算用完时停止。实验仅涉及第三阶段，无需启动 BrickLab 或登录模型服务。

## 复现

需要 Git、npm 和独立的 Node 24.22.3 环境。先用自己的版本管理器在当前终端切换 Node，保留前两个阶段的 Node 22 环境。不要把认证信息放入此目录。

```sh
cd experiments/deepseek-harness
node -v
npm ci --ignore-scripts --legacy-peer-deps --no-audit --no-fund
npm test
```

初次安装从 npm 获取锁定依赖。首次测试从 [DeepSeek 官方仓库](https://github.com/deepseek-ai/deepseek-harness) 拉取提交 `9e7a0955611d0ce6ad198b8b750cbb90ee1d120b` 到忽略目录 `.p1/upstream`，核对版本和已跟踪文件。再次测试使用缓存。若缓存不匹配，先移走 .p1 再运行。上游版本 0.3.0-rc.4，MIT，详见[来源与许可](../../references/deepseek.md)。

[启动脚本](run.mjs) 将本地用例和 Vitest 配置复制到该缓存，使用上游 tsconfig 路径与装饰器转换，直接加载官方源码。只安装本实验所用依赖，未构建整套 CLI、桌面端或 Web 产品。单项测试超时 8 秒，测试子进程上限 5 分钟，源码下载另计。使用 Vitest 转译执行，未对上游整个仓库做类型检查。

## 实验设计

- **实际运行**　Cordis Context、官方测试装配器挂载的生产 AgentLoop、会话、原生工具分派、插件注册和卸载、停止事件、steer、取消和最终状态。
- **受控输入**　官方 MockAdapter 代替远程模型。初次输出可以是文本“done”。只有后续请求带有插件注入的诊断标识时，恢复用例才返回读取工具的请求。耗尽用例则持续返回“done”。每例最多提供三次响应，最多两次反馈，不存在付费请求。
- **独立判据**　插件注册只读工具 probe_read，执行时读取固定样本并留下执行标记。停止前检查标记，缺失时按预算注入消息。工具调用后使用 concludeTurn，避免普通工具的默认后续请求干扰观察。成功须同时满足停止检查通过和回合正常结束。每例使用独立 Context、一个 Agent、一次 followup，收尾释放 Context。

[实验代码](p1.spec.ts) 断言只有一次 turn/start 和 turn/end，核对 step/end、工具结果、实际请求中的反馈文本及最终状态。trace 是测试在回调处采集的简记，request 表示 MockAdapter 收到请求。stop:pass 只代表检查通过，accepted 才是实验的最终判定。

## 2026-12-24 实测

macOS x64，Node 24.22.3、Vitest 4.1.11。固定运行两个测试文件，官方 [loop.spec.ts](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/core/agent-loop/tests/loop.spec.ts#L1251-L1273) 83 项，P1 7 项。下表只统计 P1。停止列为本插件收到的事件次数。

| 场景 | 适配器请求 | 停止 | steer | 回合结束原因 | 接受交付 |
|---|---:|---:|---:|---|---|
| unmounted 卸载插件 | 1 | 0 | 0 | completed | 否 |
| observe 只观察 | 1 | 1 | 0 | completed | 否 |
| recover 反馈后读取 | 2 | 2 | 1 | completed | 是 |
| first 首次即读取 | 1 | 1 | 0 | completed | 是 |
| exhaust 两次反馈仍不读取 | 3 | 3 | 2 | completed | 否 |
| cancel 停止事件内取消 | 1 | 1 | 0 | aborted | 否 |
| truncated 首次输出截断，随后读取 | 2 | 2 | 1 | max-tokens | 否 |

**关键发现**　[循环源码](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/core/agent-loop/src/agent.ts#L378-L384) 在停止事件后再次检查下一步队列。recover 中额外请求仍在同一回合。exhaust 说明框架没有替应用判断业务成功。truncated 中即使后来拿到了工具执行标记，回合也保留截断状态。

**边界**　未调用 DeepSeek 在线模型，未验证真实模型是否听从反馈、实际费用、网络超时、SDK 进程取消或多会话隔离。未接入积木工具、凉棚判定或 Studio。下一步可将实验中的执行标记换成独立的场景验收结果，仍须在交付前核对最终状态和场景版本。

[七组事件摘要](trace.jsonl) 取自仓库内复跑输出，每行一例。另从空目录执行 npm ci、获取固定提交并运行 npm test，两次均为 2 个文件、90 项通过。曾遇到本机 Node 冷启动导致原 120 秒进程超时，已将测试子进程超时放宽至 300 秒。演示前建议先跑一次，避免现场下载。安装提示 tsconfck 已弃用，Vite 提示可以迁移到原生路径解析，本次沿用上游使用的 vite-tsconfig-paths。

[P5 · 官方桌面和 CLI 强制验收对照](runtime/p5/README.md)

[P6 · 启动三维观察台、验收开关与执行回放](runtime/p6/README.md)
