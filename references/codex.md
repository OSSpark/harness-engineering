# Codex 证据索引

访问日 2026-12-23。官方网页为滚动版本，以下结论按访问时内容记录，不能据此假定本机 0.144.4 拥有后续所有特性。

|原始来源|核查位置及用途|
|---|---|
|[Non-interactive mode](https://developers.openai.com/codex/noninteractive/)|JSONL、默认只读、复用 CLI 登录、resume 指定线程|
|[Authentication](https://developers.openai.com/codex/auth/) · [Pricing](https://developers.openai.com/codex/pricing/)|ChatGPT 工作区与 API 组织的身份、额度和计费边界，未查个人账单|
|[SDK](https://developers.openai.com/codex/sdk/)|自动化任务与自定义客户端定位，注意区分 Python 与 TypeScript 实现|
|[codex.ts](https://github.com/openai/codex/blob/main/sdk/typescript/src/codex.ts) · [thread.ts](https://github.com/openai/codex/blob/main/sdk/typescript/src/thread.ts) · [exec.ts](https://github.com/openai/codex/blob/main/sdk/typescript/src/exec.ts)|main 源码快照，startThread、resumeThread、runStreamed、signal、spawn、exec --experimental-json、可选 Key 与审批配置。未固定 npm 发布版，选型落地前需锁定 SDK 和 CLI 配对|
|[App Server](https://developers.openai.com/codex/app-server/)|initialize、线程与回合、双向请求、事件、interrupt 后等待 interrupted|
|[Hooks](https://developers.openai.com/codex/hooks/)|Stop 输入 stop_hook_active，决定 block 和 reason 触发续跑，continue=false 有优先级|

**本地协议**　运行 codex --version、codex exec --help、codex app-server generate-ts --out 临时目录，核对 v2/ThreadStartParams.ts、SandboxPolicy.ts、TurnInterruptParams.ts、UserInput.ts。interrupt 参数要求 threadId 和 turnId。运行证据见[探针](../experiments/codex-integration/README.md)。生成类型未入库。
