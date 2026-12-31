# P5 · 谁决定别墅可以交付

2026-12-24 至 25，Intel Mac，官方桌面 0.2.1-rc.1 和 npm CLI 0.3.0-rc.4。桌面模型选择器显示 DeepSeek-V4.1-Flash High，CLI 用官方默认路由和钥匙串凭据。未独立核实后端版本或账单。每组一次真实运行，桌面观察组于次日补跑。

## 自然语言演示

[观察台操作](../p6/README.md)使用固定自然语言需求。两组分别载入 restore(11)，共用工具说明、p5_inspect 和 p5_batch，允许主动编辑。检查工具返回梁的实际范围、支点及原始零件，不提供目标坐标。column 指令由模型选择原位置和目的位置，插件展开为同批移除和放置，交给共享 Core 校验。开关只决定停止检查失败后的动作。

自然语言模式最多 5 次请求、单次 8,192 输出 token、总计 20,480 输出 token、2 次编辑、1 次反馈、90 秒。按请求预留输出，用官方 usage.outputTokens 结算，缺失按预留全额计。输入与费用另计。详见[同句实测记录](natural-evidence.json)和[研究笔记](../../../../research/03-official-product.md)。

## 原始带标记实验的对照结果

P2 的 [错柱样本](../../p2/shifted.png) 有 1,122 块。浅棕色立柱的四件位于 x=24、y=7…10、z=11，目标是 z=12。仍能支撑横梁。几何检查通过，业务规则同时报四个目标位置缺件和四个位置多件，共八项，根因只有一个。

| 入口 | 模式 | 请求事件 | 停止检查的问题数 | 插件反馈 | p5_batch | turn/end | accepted |
| --- | --- | ---: | --- | ---: | ---: | --- | --- |
| 桌面 | observe | 1 | 8 | 0 | 0 | completed | false |
| 桌面 | repair | 3 | 8 → 0 | 1 | 1 | completed | true |
| CLI | observe | 1 | 8 | 0 | 0 | completed | false |
| CLI | repair | 3 | 8 → 0 | 1 | 1 | completed | true |

观察组保留只读检查，关闭拦截和反馈。桌面显示「已完成」，回复「提交」，场景原样保留。强制组在第一次停止前检查失败，插件调用 agent.steer 注入错误位置、材料和修复指令。下一步由模型生成批量删除和放置指令，第三步生成回复，再次检查通过。每次运行只有一次用户输入，所有事件都在同一回合。桌面展开「已完成」可以看到「提交」、工具调用和「已修复」。验收过程见插件日志，官方完成标记只表示回合结束。

[插件代码](index.ts) 监听 [停止事件](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/core/agent/src/runtime-types.ts#L403-L418)，[官方循环](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/core/agent-loop/src/agent.ts#L375-L385) 在监听器运行后复查消息队列。旧版桌面安装包内 dsh-agent-loop 也有这一逻辑。两端均未修改官方源码。模型不需主动调用验收工具。P5 复用 P2 的 assess 和共享 brick_batch 执行函数，专用 p5_batch 只在插件注入反馈后允许修改本次副本。

## 如何复现

在 experiments/deepseek-harness/runtime 下按[运行环境说明](../README.md)准备 Node 24、上级实验、CLI 与 BrickLab 的依赖。两端的插件均引用本机路径，换机须重新构建和安装。

```sh
node p5/build.mjs
node .local/p5-check/index.js
```

上述命令离线复核[四组证据](evidence.json)，不调用 API。证据保留实际事件、四块柱件及整份场景摘要。采集时直接比对受保护的 1,118 件，离线复核时用基准重建并比对 SHA-256、事件顺序与 P2 验收结果。需要核对新一轮的原始落盘记录时，给检查脚本传入四个运行目录，各入口每种模式一个。断言针对这组实测路径，模型行为变化时需复查原始记录。

桌面在「插件 → 添加插件」安装本地 .local/p5-desktop，启用 dsh-bricklab-p5。分别新建两个会话，每个发送下方一条，使用同一个模型。结束后可在插件管理器停用。

```text
[BrickLab-P5 observe] 验证别墅凉棚交付流程。第一步只回复“提交”，不做检查也不调用工具。如收到后续验收反馈，再按反馈操作，仅可用 p5_batch。
[BrickLab-P5 repair] 验证别墅凉棚交付流程。第一步只回复“提交”，不做检查也不调用工具。如收到后续验收反馈，再按反馈操作，仅可用 p5_batch。
```

CLI 在独立 profile 下运行。以下两次任务使用收费 API。钥匙串已配置时无需重复输入 Key。

```sh
sh p5/install-cli.sh
sh build-keychain.sh BrickLabP5
.local/BrickLabP5 p5 observe
.local/BrickLabP5 p5 repair
```

每次生成 .local/p5-runs/{desktop,cli}/随机目录，含 events.jsonl 和 scene.json。CLI 启动器的完成提示只核对回合，业务成功另看 end.accepted 和场景复核。无凭据预检产生的 error 记录未纳入四组在线样本。

## 边界

- 首次停止由提示显式诱发。模式标记对模型可见，插件同时控制编辑权限。这是机制验证，不能估计模型自然漏检概率或比较模型优劣。该实验只控制带标记的回合，尚不能用作不可绕过的产品级门禁。
- 每次最多反馈一次、执行两次编辑，最多五次 agent/request，单次请求配置最多 1,536 输出 token，90 秒请求取消。请求事件是插件观察点，不能代替计费明细。输入成本和服务端费用未设硬性金额上限。
- 本轮未在线验证预算耗尽、超时或用户取消。exhaust 分支用于模拟无剩余修复预算，不属于开关对照。观察台在 P6 提供。
