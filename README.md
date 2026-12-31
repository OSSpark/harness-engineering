# harness-engineering

私人研究仓库，服务于组内分享《模型之外：Beyond the Model —— 从一块积木开始，探索 Harness Engineering》。

从一个可观察的任务出发，研究工具粒度、环境反馈和验证机制怎样影响 Agent 的执行。[BrickLab](experiments/bricklab/README.md) 提供 CLI、Web 和 Codex Studio。[DeepSeek Harness 实验](experiments/deepseek-harness/) 在独立副本中验证了官方客户端插件、停止验收和自动续跑。

**技术长文**　[模型之外：从 BrickLab 理解 Harness Engineering](research/harness-engineering.md) · [离线阅读版](research/harness-engineering.html)

## 启动演示

[阶段二 Studio 与换机清单](demos/bricklab-studio.md) · 同一服务下，原页面 `/` 保留阶段一，`/studio` 独立保存第二阶段作品。使用 AI 需在演示机另行安装 Codex CLI 并使用 ChatGPT 登录。

使用 Node 22.23 和 pnpm 12，在仓库根目录执行

```sh
cd experiments/bricklab
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

打开 http://127.0.0.1:5173/ ，在第二个终端从仓库根目录执行以下命令。先检查当前场景，示例需要空场景。已有作品可先导出再重置，详见 [使用说明](experiments/bricklab/README.md)。

```sh
cd experiments/bricklab
pnpm brick inspect
node scenarios/demo.mjs | pnpm brick batch -
pnpm brick validate
pnpm brick render .bricklab/demo.png
```

[搭建指南](experiments/bricklab/adapters/codex/) · [实验任务](experiments/bricklab/scenarios/) · [验证记录](experiments/bricklab/docs/verification.md) · [目录与规范](AGENTS.md)

## 三阶段研究

[研究结论与分阶段验收计划](research/README.md) · [隔离 PoC](experiments/codex-integration/README.md) · [真实城堡截图](research/evidence/castle.png)

[第一阶段讲稿 · Extend](presentation/01-extend.md) · [第二阶段讲稿 · Embed](presentation/02-embed.md) · [E1 现代别墅演示讨论稿](demos/extend-goals.md) · [城堡备用回放](demos/bricklab-e1.md) · [任务验收和试次归档](experiments/bricklab/README.md)

## 演示版本定位

| 本地提交 | 可复现内容 |
|---|---|
| `3014570` | 阶段一独立工程及验收测试 |
| `eef1dad` | 阶段一完整演示，包含讲稿、别墅素材和城堡指南 |
| `7916fda` | 隔离的 Codex 验证探针 |
| `07b34a0` | 阶段一与 Studio 共存，两个入口分别存档 |

日常演示用最新版本即可。若要单独排练阶段一，可在仓库根目录运行 `git worktree add --detach ../bricklab-e1 eef1dad`，在新目录的 experiments/bricklab 中按上文安装依赖。两个版本默认使用相同端口，请分开启动。
