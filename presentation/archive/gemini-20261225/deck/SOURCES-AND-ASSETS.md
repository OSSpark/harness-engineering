# 素材、证据分级与来源出处清单

核查日期：2026-12-23 至 2026-12-25。所有仓库路径均相对仓库根目录。

## 一、外部官方资料

| 条目 | URL | 访问 / 发布信息 | 在演示稿中的使用与边界 |
|---|---|---|---|
| 陶哲轩阅读录像 | https://www.youtube.com/watch?v=uMrZxpr8gWE | 2026-12，标题 *Reading the negative answer to the invariant subspace problem* | 第 02 页仅引用公开标题与事件背景，未仿真未核实界面 |
| 陶哲轩本人后记 | https://terrytao.wordpress.com/2026/12/15/a-motivated-explanation-of-the-negative-solution-to-the-invariant-subspace-problem/ | 2026-12-15（配套 arXiv:2612.21477） | 5 页 AI 生成证明、理解约 1 小时、后写 35 页解释 |
| Open Math Model / OS | https://www.openmathmodel.org/ | 2026-12 核查 | 第 03–04 页官网工作台能力与前 n 个奇数之和产品示例（非本项目实测） |
| SAIR 访谈 | https://www.youtube.com/watch?v=TjeCcDkuyao | Terence Tao & Yu Deng | 第 03 页区分倡议与 OS 工作台背景 |
| OpenAI Codex Loop & Harness Engineering | https://openai.com/index/unrolling-the-codex-agent-loop/ · https://openai.com/index/harness-engineering/ | 2026-12 核查 | 第 07 页概念参考；本地协议以 Codex CLI `0.144.4` 实测为准 |
| DeepSeek Harness 固定提交 | https://github.com/deepseek-ai/deepseek-harness/tree/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b | 2026-12-17 提交，根清单 `0.3.0-rc.4` | 第 16–24 页源码结构、能力地图与 `agent.ts#L375-L385` |

## 二、仓库证据与版本

- **Extend**：`assets/extend/sun-villa.png`、`assets/extend/sun-villa.json`（1,122 件）、`experiments/bricklab/packages/{core,protocol,cli}`、`experiments/bricklab/apps/server/main.ts`（Node 22.23.5，2026-12-24）。未混入城堡或 823 件早期别墅。
- **Embed**：`research/evidence/e2/studio.png`（Codex CLI `0.144.4` 只读会话实拍）、`experiments/bricklab/apps/server/studio/{rpc,agent,tools}.ts`、`demos/bricklab-studio.md`。换花色演示为确定性工具验证，未与两轮小场景拼成一次在线会话。
- **Customize**：`experiments/deepseek-harness/runtime/drawing/{open-evidence,evidence}.json`（Intel Mac，官方 dsh CLI `0.3.0-rc.4`，请求记录 `deepseek-flash`）、`experiments/deepseek-harness/runtime/p5/{index.ts,package.json,cordis.patch.yml,build.mjs}`、`experiments/deepseek-harness/p2/{gate.ts,missing.png,fixed.png,shifted.png}`、`research/03-official-product.md`（桌面端 `0.2.1-rc.1` 与 `max-tokens` 反例）。

## 三、本地媒体清单（`assets/`）

| 文件 | 类型与来源 | 证据标注 |
|---|---|---|
| `sun-villa.png` | 复制自 `assets/extend/sun-villa.png` | 项目实测成品 |
| `extend-00.png` ~ `extend-07.png` | 隔离临时副本以 `sun-villa.json` 固定机位渲染（0/236/466/664/933/1,000/1,018/1,122 件） | 数据回放（实测切片） |
| `extend-growth.webm` | 隔离临时副本用 Playwright 连续切换真实切片录制的无声短片（1,287,866 字节） | 数据回放（非模型实时录屏） |
| `extend-collision.png` | 隔离渲染器将 `slat_1892` 还原到碰撞坐标 `[18,12,5]` 与 `roof_1800` 交界特写 | 碰撞复现示意 |
| `studio-real.png` | 复制自 `research/evidence/e2/studio.png` | 项目实测（真实只读会话） |
| `embed-flower-sel.png` / `embed-flower-purp.png` | 隔离 Studio 网格渲染选中 `flower_1972` 及同批换色后画面 | 确定性工具实测复现 |
| `p2-missing.png` / `p2-fixed.png` / `p2-shifted.png` | 复制自 `experiments/deepseek-harness/p2/` | 项目实测 / P2 同机位参考图 |

## 四、不含项核查

本目录及离线压缩包不包含：API Key、认证文件、`.local/` 目录、用户私有工作区存档、`node_modules` 或开发机绝对路径。
