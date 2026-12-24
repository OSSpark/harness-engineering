# 隔离探针与实测记录

2026-12-23，macOS，Node 22.23.5、pnpm 12.23.0、codex-cli 0.144.4。先按 [BrickLab 说明](../bricklab/README.md)准备依赖和浏览器。以下命令从仓库根目录单独运行。

```sh
# 不使用模型
node experiments/codex-integration/gate.mjs --live
node experiments/codex-integration/replay.mjs
# 使用真实 ChatGPT Codex 额度，限本人可信本机，运行前确认可用额度
node experiments/codex-integration/probe.mjs
```

[world.mjs](world.mjs) 在系统临时目录新建空世界，仅复制运行所需项目目录，链接已安装依赖。在副本替换三处端口，监听随机回环端口，等待 Vite 就绪。退出关闭服务，保留打印的临时目录供核查。未复制原 .bricklab。端口冲突或就绪超时会失败。仅隔离演示数据，不能当作安全边界。沙箱内监听报 EPERM，本次经审查在沙箱外启动本机探针。

## 本地联调和任务验收

[gate.mjs](gate.mjs) 的 --live 先运行原 tests/live.mjs。实测网页点击删除后导入故障门架，seq 5 验出悬空，7 补柱后通过，导出重置再导入保留 5 件。seq 12 加载示例房，13 验证，14 渲染 307 件，已目视确认黄墙红顶。随后独立断言如下，省略 --live 可单跑，序号随之变化。

|seq|动作后的场景|几何检查|任务判定|
|---|---|---|---|
|18|3 件原场景|UNSUPPORTED，beam [13,2,16]|geometry|
|21|删除横梁，2 件|通过|missing|
|25|重新导入，只补左柱，4 件|通过|posts|
|28|补齐两柱，5 件|通过|accepted|

这是对固定夹具的严格判定，要求三件原物完整、两处指定朝向的 1×2 延长件且无额外件。可能拒绝等效拼法。结果来自真实 CLI，动作由测试驱动，没有模型修复。城堡回放见[研究记录](../../research/01-extend.md)。

## App Server 试验

可证伪条件为没有真实命令事件、场景未按两轮变化、无法中断或错误被当成功。任一发生即不能宣布全链路通过。

[probe.mjs](probe.mjs) 直接以 stdio 启动本机 codex app-server。只传基础环境变量，不传 API Key。用 login status 和 account/read（refreshToken=false）检查登录类型，不访问凭据文件，不记录账号详情、原始事件、模型文本或命令输出。探针要求 ChatGPT 登录。使用临时线程，approvalPolicy=never，文件系统只读。为让 CLI 访问本地 HTTP，回合设置 networkAccess=true，这也可能允许外网，严禁接收不可信输入。模型命令来自固定指令，未以系统策略限制为仅 CLI。超时 150 秒退出，未试验强杀后的进程树清理。

实测经历以下路径，摘录来自终端白名单输出，多轮在同一进程同一 threadId 完成。

1. 认证返回 chatgpt。初次沿用默认 gpt-6.3-astra，收到 turn/started、userMessage、error（willRetry=false）、turn/completed failed。复测错误类别为 HTTP 400，当前账号不支持该模型。登录成功不能证明默认模型可用。
2. 启动后立即 interrupt 的一次尝试得到 -32600。后续在 start 响应后等 900 ms，收到 turn/started → turn/completed interrupted。另发缺少 turnId 的请求收到 -32600，之后线程仍可用。延时是本次实验条件，未证明前次失败的唯一原因。产品需按活动 turn 处理取消与自然完成竞态。
3. 最终使用 model/list 返回的首项 gpt-5.6-luna（该次只列此项）。先执行上述取消和无效请求，再执行两轮搭建。每轮真实收到 item/started 与 item/completed，包括 commandExecution（退出 0）、agentMessage，以及 turn/completed completed。脚本核对命令含 CLI 入口和场景变化。

|轮次|给模型的明确操作|宿主独立 inspect|
|---|---|---|
|1|place base 2x2 blue 4 0 4|seq 2，仅 base|
|2|place roof 2x2 red 4 1 4|seq 4，base 和 roof|

最终 validate 通过。宿主额外尝试重叠放置，CLI 退出 1，COLLISION，复查仍为两件。最终脚本退出 0。模型名称仅是当次环境返回值，不承诺其他账号可用。探针按列表顺序选择，仅用于探索；正式演示需固定获准模型并预检。

证据覆盖同线程增量写入，第二轮已给出完整命令，不能推出模型独立记忆或自主规划。取消发生在生成任务，尚未验证执行中的写入、断线恢复、进程重启续聊、交互审批、额度扣减金额或多租户。没有运行其他两种客户端的模型任务。
