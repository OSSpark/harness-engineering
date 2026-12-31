# 第三阶段 · 先使用官方产品

2026-12-24，Intel Mac，macOS 15.7。[安装与复现](../experiments/deepseek-harness/runtime/README.md) · [官方来源与版本](../references/deepseek.md#官方应用补查--2026-12-24)

研究问题是用户能否在官方产品里完成一项可核查的任务，以及哪些扩展可以保留官方运行环境。保留 P1～P3，暂缓 Studio 选型。

## 桌面实测 · 0.2.1-rc.1

安装在 ~/Applications，实际打开 dsh-app://app/。安装包内 primary-runtime/runtime.json 标明 x64、Node 24.21.0。界面提示有新版本，本次未升级。应用可直接发起任务，未查看账号凭据或确认计费归属。

在默认工作区、标准模式、工作区内修改权限下，模型选择器显示 DeepSeek-V4.1-Flash，High。会话名为「BrickLab 示例核算砖块总数」。

| 操作 | 产品内可复核的证据 | 结论 |
| --- | --- | --- |
| 输入花园 12、泳池 8，指定调用一次终端核算，不访问文件 | 会话显示进行中、停止生成，随后已完成。展开「已完成 → 执行了命令 → 运行命令」，命令为 `printf "%s\n" "$((12+8))"`，工具输出 20，回答 20 块 | 真实会话完成一次指定工具调用，可以独立查看工具输出 |
| 同一会话只说泳池减 3 块，全部转给花园，不调用工具 | 返回花园 15 块、泳池 5 块、合计 20 块 | 同一会话能沿用前文。未证明跨重启恢复或感知实际场景 |

这是内置终端任务。没有调用积木插件、修改场景、触发强制验收或测试取消。模型身份依据界面，未截取网络流量。指定命令也不能说明模型会自主选择正确工具。

「插件 → 添加插件」下拉菜单明确列出 npm 包、Git 仓库、本地目录以及让 Agent 创建插件。内置配置涵盖子智能体、网页搜索、Agent 循环的工具派发和终端限制。开发者工具、自动授权审查等列为实验项。只查看入口，没有启用、安装或更改配置。工具派发选项本身无法证明能配置任务验收。

## CLI 实测 · npm 0.3.0-rc.4，Node 24.22.3

- 项目内安装，版本和帮助可用。帮助示例中的 tui 在干净环境报 profile 不存在。Web 绑定本机回环地址成功，未认证首页返回 HTTP 401，已停止。未进行浏览器登录。
- 配置钥匙串之前的两次 headless --json 分别用空环境和继承当前环境，均隔离 HOME 和 DSH_HOME。前者要求短回复，后者要求只读 sample.txt。均见 session、4 次 status、final，错误 MISSING_CREDENTIAL。未发生成功工具调用。不能据此推断机器上没有 Key。
- 源码确认 headless 禁用 credentials、authorization 和 deepseek-account 交互服务，默认 API Key 变量为 DEEPSEEK_API_KEY。桌面会话成功不能推出 headless 能复用登录，更不能外推到全部 profile。

### 2026-12-24 补测 · 真实 API 通过

用户在本机安全输入框完成配置。钥匙串保存返回 0。通过 [本机启动器](../experiments/deepseek-harness/runtime/Keychain.m) 仅向官方 CLI 子进程注入 Key，使用默认模型配置、独立 HOME 和工作目录、只读权限、禁止审批。提示只给出 sample.txt 文件名及求和要求，没有提供两项数值。

脱敏结果为 session → tool_call → tool_result（sample matched）→ final（20），dsh 退出码 0。核对了仅一次调用，参数中出现 sample.txt，同一调用 ID 对应的成功结果包含「花园 12」和「泳池 8」。这次验证覆盖官方 CLI 在线任务与内置工具，未加载 P3 插件，也未独立确认服务端模型版本或实际费用。

## 应用和运行时的关系

以下依据 0.3.0-rc.4 官方文档与源码。桌面实测仅确认旧版界面及上述行为。

```mermaid
flowchart LR
  A[Electron 内的 Web 界面] <-->|HTTP / WebSocket| B[桌面子进程中的 Web Host]
  C[dsh web] --> D[浏览器对应的 Web Host]
  E[dsh headless] --> F[一次任务和 JSON 事件]
  G[外部应用] <-->|stdio JSON-RPC| H[dsh sdk]
  B & D & F & H --> I[各进程按自己的 profile 装配 Cordis 插件]
  I --> J[会话、模型、Agent 循环、工具与权限]
```

Electron 通过 Node IPC 管理子进程启动、就绪和关闭。桌面 Host 的认证绑定应用窗口。图中共享的是运行机制，各入口启动的进程、登录、插件集合和会话存储不能假定互通。

## 复用和定制边界

| 目标 | 官方已有路径 | 仍需处理 |
| --- | --- | --- |
| 使用完整产品 | 桌面工作区、模型选择、权限入口、会话和工具详情已见 | 验证审批、失败与重试体验 |
| 向已有 Agent 增加工具 | MCP 客户端可发现 stdio 或 Streamable HTTP 服务工具。原生插件可注入 tools，调用 ctx.tools.register 和 defineTool | 领域工具实现、参数与输出、权限及场景归属。MCP 工具本身不掌控回合结束 |
| 分发原生插件 | CLI 用 --patch 叠加本地配置，正式包通过 dsh.bundle 声明配置层，再用 dsh plugin --profile 指定目标并 add 包 | 安装普通依赖不等于注册成功。[P3](../experiments/deepseek-harness/p3/brick-plugin.ts) 依赖测试别名、World、渲染器和附件服务，尚不能直接导入桌面 |
| 外部程序驱动 | headless 支持 --session-id。SDK 的 TS/Python 客户端经 stdio JSON-RPC 驱动子进程，支持会话、提示和事件。ACP 面向支持该协议的客户端 | 尚未实测 SDK、ACP 与账号兼容性。桌面内部 HTTP 接口不作为稳定公开契约 |
| 控制结束 | [P1](../experiments/deepseek-harness/README.md) 已在固定源码环境验证 turn-stopping 和续跑 | 需要写验收插件或外部控制逻辑，并独立约束时间、次数和费用。桌面应用是否加载同一钩子待验证 |

目前没有证据表明必须修改官方核心源码。只有公开插件、配置和外部协议都无法覆盖的行为，例如必须改变内部停止判定顺序且不存在相应扩展点，才进入源码改造评估。

下一步在独立工作区体验审批与取消，分别记录用户操作、工具结果和最终状态。之后再讨论插件兼容性验证与 Studio 产品架构。

## 本地插件双端实测

2026-12-24，沿用上面的 Intel Mac 与两个官方版本。[复现](../experiments/deepseek-harness/runtime/bricklab/README.md) · [实测摘要](../experiments/deepseek-harness/runtime/bricklab/evidence.json) · [官方依据](../references/deepseek.md)

**安装结论**　P3 工厂本身不含安装清单，也不负责创建场景。保留原代码，用本地包提供 package.json 的 dsh.bundle、Cordis patch、apply 入口、独立 World 和渲染地址。工具定义引用 npm 0.3.0-rc.4 的 dsh-tools。桌面 0.2.1-rc.1 在本次任务中可接受这些定义。该结果仅适用于实测组合，不承诺通用跨版本兼容。

| 证据 | 桌面 | CLI |
| --- | --- | --- |
| 加载 | 添加本地目录后单独启用，开关 on | dsh plugin 安装，独立 headless 清单出现 dsh-bricklab-villa |
| 模型 | 界面选择 DeepSeek-V4.1-Flash High | 官方默认路由，钥匙串注入 API Key，未独立确认服务端版本 |
| 真实任务 | 会话「修复别墅凉棚缺失立柱」，6 次领域调用 | headless JSON 事件，5 次领域调用，final PASS，退出 0 |
| 验收 | 1,118 → 1,122，0 个几何错误，0 个任务问题 | 1,118 → 1,122，0 个几何错误，0 个任务问题 |

两端均按提示先 brick_accept、brick_inspect，再 brick_batch 补建，最后 brick_validate 和 brick_accept。未给出坐标、积木编号或具体指令。验收器会在诊断中返回预期坐标和材料。模型按反馈编排操作，不代表独立推断出了故障位置。

桌面首次批量重复使用 arbor_post，三处 DUPLICATE，增量 0。模型随后采用 arbor_1880 至 arbor_1883，第二次提交四块 tan 1x1，位置 x=24、z=12、y=7…10。CLI 一次提交即成功。重复编号由模型实际产生，复演时未必发生。只有单次样本，不做能力排名。

两个落盘场景分别经另一进程调用 P2 assess，均通过，深度比较一致。通过 P2 临时渲染环境分别出图，PNG 哈希与[已有正确参考图](../experiments/deepseek-harness/p2/fixed.png)一致。前两阶段 state.json 与 studio.json 的 SHA-256 前后一致。

**边界**　本轮搭建范围是补回四件立柱。两个入口由提示引导验收，CLI 启动器另外检查事件和终态。桌面重试发生在模型收到工具错误之后，没有安装 P1 的停止钩子。尚未证明遗漏验收时官方应用会阻止结束，也未在本轮实现自动续跑或改造 Studio。

## P5 · 官方双端停止验收对照

2026-12-24 至 25，[实测与复现](../experiments/deepseek-harness/runtime/p5/README.md)及[四组事件和场景证据](../experiments/deepseek-harness/runtime/p5/evidence.json)。桌面和 CLI 的观察组都在第一次停止检查后结束，回合 completed，错柱未修复。强制组均在同一回合注入一次验收反馈，模型执行一次批量编辑，复查通过。四组最终都是 1,122 块、几何通过，只有强制组位置正确。此处验证了插件介入运行循环的能力。触发标记和首次提交均为受控条件，尚未实测预算耗尽分支。

### 2026-12-25 · 相同需求与验收开关

需求为「帮我检查一下别墅二楼凉棚的结构，有问题就修好。」记录见 [六次自然语言运行](../experiments/deepseek-harness/runtime/p5/natural-evidence.json)。仅保存插件事件、柱件和摘要，不保存模型推理、会话或凭据。

- 桌面 0.2.1-rc.1 选择器为 DeepSeek-V4.1-Flash High。关闭时模型主动修好。开启时，1,536 和 4,096 两种单步上限均出现停止检查 8 项、反馈一次、修复后 0 项、最终 max-tokens。4,096 组三次请求都记录了该配置。旧记录没有逐步用量，无法还原确切消耗。
- 核对本机官方 app.asar 内 dsh-llm-deepseek 和 dsh-agent-loop 的 lib/index.js。适配器将 maxTokens 写入 max_tokens。循环一旦获得 max-tokens，后续 stepEnd 不会覆盖该原因，即使 steer 后场景已修好。观察台保留中断判定。参见[官方循环源码](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/core/agent-loop/src/agent.ts)。
- 新版补充梁柱实际支撑关系，单步最多 8,192，五步总输出仍限制在 20,480。后台首次 CLI 试跑发生两次编辑回滚，达到请求上限，未计成功。随后补充原子整柱移动指令，保留通用编辑方式。
- 正式复测使用官方 CLI 0.3.0-rc.4，插件记录模型 deepseek-flash。两次均用相同启动器参数、独立场景和同一工具集，仅切换观察台策略。13:18 关闭用时 13.31 秒，输出合计 2,623，单步峰值 2,354。13:19 开启用时 16.42 秒，输出合计 3,118，峰值 2,662。均为检查、主动修改、再检查，4 次请求，首次验收 0 项，0 次反馈，completed，独立复验通过，1,118 件受保护积木未改动。
- 两次均无漏检，不能据此推算开关收益或保证不再截断。最终版没有在桌面 High 上重跑，CLI 模型路由与桌面不可视为等同。演示拦截可回放早期受控实验，须标明提示差异。
