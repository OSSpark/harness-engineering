# Embed · Studio 怎样接管交互

**建议**　本机单用户演示首选 App Server stdio。选择依据是[实测](../experiments/codex-integration/README.md)能从同一线程收取命令事件、续写同一世界并中断任务，且[官方协议](../references/codex.md)有审批通道。若只需后台生成一次结果，exec 更省维护。没有测三者性能。

```mermaid
flowchart LR
  subgraph Studio
    Chat["对话与取消"]
    Trace["执行事件"]
    View["三维工作区"]
  end
  Chat --> Host["本机应用服务 · 会话与任务"]
  Host <-->|stdio| A["Codex App Server"]
  A -->|item/tool/call| Host
  Host -->|brick_*| Server["Studio 独立场景 + 共用 Core"]
  Server -->|SSE| View
  Host --> Trace
  View -->|手动编辑| Server
  Server -->|结果及截图| Host
```

2026-12-24 实现图。[早期探针](../experiments/codex-integration/)通过命令调用 CLI。当前 [Studio](../experiments/bricklab/apps/server/studio/) 用本机 CLI 0.144.4 生成的实验协议核对了 thread/start 的 dynamicTools 和 item/tool/call。宿主直接把工具请求转换成场景协议，避免解析终端文本，调用结果能关联具体操作号，也避免误写阶段一。用 `codex app-server generate-ts --experimental --out <临时目录>` 可复查本机协议。升级 CLI 后应重新跑浏览器测试。

连接按需启动，使用临时目录、ephemeral 线程、空 environments、read-only 和 never 审批设置。仅处理积木动态工具请求。宿主对编辑执行原有几何规则，失败整批回滚。每个对话对应一条线程，每条消息发起一个回合，只有一个活动回合，执行期间禁止人工改写。10 分钟后请求中断，15 秒仍未确认会关闭连接。工具入参展示最多 24,000 字符，查询每页 120 件，问题返回前 12 条。聊天和工具历史在本机服务内存中全量广播，适合短时单人分享。页面只展示积木工具与公开回复，无完整模型请求日志。回合结束不代表通过任务验收。详见[实测记录](../experiments/bricklab/docs/verification.md)。

## 接入差异

依据[官方文档与 TS 源码](../references/codex.md)。末行是本项目工程估计。

|问题|CLI 非交互|TypeScript SDK|App Server|
|---|---|---|---|
|运行形态|每次 spawn codex exec|所查 TS 实现包装本地 exec，暴露类型和异步迭代|长驻子进程、双向 JSON-RPC|
|本机身份|官方说明默认复用 CLI 登录|源码可选注入 Key，沿用本机 CLI 环境预计可复用，未实跑|本机 login status 和 account/read 均确认 ChatGPT，不提供单独 Key 已跑通|
|续聊|exec resume 指定 ID，多项目避免 --last|startThread、resumeThread|thread/start、turn/start，持久线程可研究 thread/resume；仅实测临时线程内续聊|
|流式展示|--json 行流，解析 item、turn 和错误|runStreamed 返回 events，解析类型化命令项|item/started、item/completed、命令输出增量等；已见命令起止，未测每种增量|
|取消|宿主发进程信号并回收，需验证子进程|AbortSignal 传给子进程，需实测清理|turn/interrupt 后等终态，实测 interrupted|
|权限|默认只读，明确配置 sandbox 与审批策略|sandboxMode、approvalPolicy 等传 CLI|按线程和回合配置，可接审批请求；探针不处理审批|
|领域接入|允许命令执行时调用同一 CLI|同左，类型封装不改变领域协议|探针走 CLI，Studio 使用动态积木工具|
|建设及维护|低，需处理进程、JSONL、退出码|低至中，SDK 与底层 CLI 需配对|中至高，管理握手、请求路由、取消竞态、重连、版本漂移|

**费用边界**　三者的认证与费用取决于实际运行身份。ChatGPT 登录按计划、工作区和可用额度管理，可能消耗额外积分。使用 API Key 则按对应 Platform 组织的 API 费率计量。不能从 SDK 名称、一次调用成功或未显式传 Key 推算账单。本次未购买服务，金额 NA。企业服务需单独核实服务条款、组织授权、数据留存和预算，不能共享个人登录。官方建议程序化 CI 使用 API Key。多用户应独立身份、工作区与执行进程，浏览器只访问受鉴权的业务接口，不直接暴露命令入口。

**失败策略**　开始前核对可用模型，明确拒绝时提示更换，避免无提示切换影响比较。区分 RPC 参数失败、模型失败、CLI 退出非零与业务拒收。取消时冻结新写入，等待终态，再取实际快照。超时或断线标记状态未知，先对账再决定是否重试，不能重复回放已落地的 batch。文件只读仍能经 HTTP 改变场景，这是本次实测暴露的权限边界。
