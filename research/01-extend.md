# Extend · 领域工具能让通用 Agent 做到什么

2026-12-23。问题是给出领域说明和通用 CLI 后，能否只经公开接口搭出双塔、城门和红顶，并对不合格结果作出可复查的判断？

```mermaid
flowchart LR
  Guide["AGENTS.md → 搭建指南"] -.-> Codex
  User["用户"] --> Codex --> CLI
  CLI -->|JSON| Server --> Protocol --> Core
  Server -->|SSE| Web["Vue + Three.js"]
  Web -->|点击删除| Server
  Server -->|状态与错误| CLI --> Codex
  CLI -->|Playwright 快照| Web
```

**源码确认**　[开发规范](../experiments/bricklab/AGENTS.md)指向[操作指南](../experiments/bricklab/adapters/codex/README.md)。前者规定工程边界，后者要求先检查再分批构建、读错误、看图和导出。说明依赖 Agent 遵循。真正拒绝非法编辑的是 [Core](../experiments/bricklab/packages/core/index.ts) 与 [Protocol](../experiments/bricklab/packages/protocol/index.ts)。32³、五种尺寸、10 色、每批至多 4096 次编辑。catalog 只描述可用种类，未管理有限库存。batch 最终统一校验，失败保留旧世界。诊断导入允许悬空。支撑只需一个底格有直接支撑，不模拟承重。

[Server](../experiments/bricklab/apps/server/main.ts)独占写入，SSE 推全量，最近 100 条摘要。被拒候选的错误与保留世界的错误有别。seq 包括查询，不能用作模型调用数或场景内容版本。[CLI](../experiments/bricklab/packages/cli/main.ts) 可由 node --import tsx packages/cli/main.ts 直接调用，JSON 加退出码。inspect 返回全量，render 通过独立浏览器复用画布，视角不跟随用户。服务记录快照请求后客户端仍可能截图失败。

**运行验证**　与[探针](../experiments/codex-integration/README.md)同环境。原工程 pnpm test 6/6、pnpm typecheck、pnpm build 通过。有 Zod 注释和 668.17 kB 前端包警告。浏览器联调与两种门架假成功已复现。

## 城堡实物记录

本轮 Codex 依据[任务](../experiments/bricklab/scenarios/README.md)另加红顶要求，临时编写生成脚本，通过隔离 CLI 执行。seq 1–2 inspect 空场景和 catalog，3–6 四次 batch 后分别 90、180、209、247 件，7 validate 零错误，8 render，9 export。已读真实截图。独立 [replay](../experiments/codex-integration/replay.mjs) 再从空世界按四批写入，逐件比对[导出](evidence/castle.json)，验证通过并重新截图。回放是已知答案，正式试次应隔离证据目录。

![双塔城堡实际渲染](evidence/castle.png)

从导出与图像核对，塔身占 x=4–9 和 22–27，各十层，墙体六层，正中 x=14–17、y=0–3 为四格宽四层高通道，y=4 两块旋转长砖搭桥。两塔有红顶与角垛。只有正面塔墙，未建围合庭院，风格由观众判断。此为工程搭建，未做盲测，耗时、模型工具总数和成本记 NA，不推断自主成功率。

**待验证**　大场景下全量 inspect、重复启动 Node 与全量广播可能成为瓶颈。先记录响应字节、耗时、失败批次及误修，再决定是否加摘要、按区域查询和第二视角。四批可见分段变化，一次超大批处理只显示最终状态。禁止把人为延迟动画当真实执行过程。

## E1 实施补充

[现场流程](../demos/bricklab-e1.md)提供独立世界的 413 件固定脚本演示。[154 件试次](evidence/e1/review.md)记录另一种拼法及失败恢复。与上文 247 件基线分开记录。门架现已支持等效支撑拼法，详见[任务规则](../experiments/bricklab/scenarios/README.md)。
