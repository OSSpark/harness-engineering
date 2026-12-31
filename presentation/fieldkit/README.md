# Beyond the Model — 模型之外

从一块积木开始，探索 Harness Engineering。产品研发部内部技术分享，2026-12-25。

解压后用 Chrome 打开 index.html。所有素材、事件和字体回退配置都在本地，播放不需要登录或启动服务。仓库里另有一份可单独携带的 presentation/Beyond-the-Model.html。建议开场前用外接投影试按 F。讲者备注会显示在当前投影上，需要私下阅读可在第二台设备打开 SPEAKER.md。

| 操作 | 按键 |
| --- | --- |
| 前后翻页 | ← → 或空格前进 |
| 当前页逐步切换 | ↑ ↓ 或点页内按钮 |
| 播放、暂停、复位 | P 播放或暂停，R 回到第一步 |
| 放大原图或局部 | 点截图或橙黄色框，Esc 或再点画面收起 |
| 目录、讲稿、全屏 | M、N、F |
| 封面、末页 | Home、End |

## 走台

主讲 01–24 页约 24 分钟，另留 2–3 分钟互动。25–30 为技术附录。短讲可用 M 选 01、03–04、06–07、09–15、17–19、21–24。外链只供延伸阅读，播放时无需联网。

- 03–04　从 Open Math OS 的研究环境切到架构图。左侧 Harness 请求模型，调用工具，把结果带回下一步。
- 06–07　先介绍采购场景，再点删除 B。下一页点“改一行，再测”，对比浏览器实际读到的剩余行。
- 09、13、17　每阶段的引入页都先讲已有能力和新需求。
- 10–12　按 P 回放搭建。11 页点“Core 源码”对照 current 和 next。12 页看一次真实整批拒绝。
- 14–15　切“任务完成”，对比改前改后，再放大真实调用。
- 18–20　点桌面客户端黄框看模型和权限、插件管理，再看官方循环如何装配插件。
- 21–23　先讲插件检查、反馈和复核，再用侧视图说明柱子偏了一格。第 23 页点“开启”对比两次历史验收结果，点黄框放大事件记录。开关仅展示已存记录，不修改客户端设置。
- 24　回到实际研发。需要讨论能力边界时再看附录，尤其是第 27 页的独立自然语言实验。

## 素材与证据

所有投影截图与图像为本版重新采集或重绘。演示用可控关键帧，未嵌入录屏、预录语音或在线模型。以下路径相对仓库根目录。

| 页 | 取材与边界 |
| --- | --- |
| 02–05 | 外部链接见 SPEAKER.md。以陶哲轩后记说明读证明的过程。未确认视频画面中具体使用的客户端，Open Math OS 为独立官网案例。第 3 页能力按 [Open Math OS 官网](https://www.openmathmodel.org/) 整理，未本地运行其工具。 |
| 06–07 | 自建 Vue 页面，Playwright 点击第二行并读取 DOM。相同断言在 sku 版失败、id 版通过。两组截图为 cart、sku、id。缺陷是教学构造，修改由制作者完成。 |
| 01、08–12 | assets/extend/sun-villa.json 和 presentation/01-extend.md 给出模型与批次。隔离副本实际调用场景服务，偏移横条重新复现四处碰撞，截图 rejected 和 web。hero、single 与 v 系列用原三维渲染器调整机位。按批次回放，非现场生成。 |
| 13–16 | 隔离 Studio 对接本机 Codex App Server。点选 flower_1972 后发送换色要求，pick、turn、inspect 来自该回合。读取场景、批量编辑、几何检查对应 #2、#3、#4。前后场景按编号比较只有该件变化。red、purple 按结果同机位重绘。实现见 experiments/bricklab/apps/server/studio 与 presentation/02-embed.md。 |
| 17–23 | desktop、plugins 为官方 macOS 客户端截图。inset 按原版错柱场景重绘。两条 P5 受控测试都明确要求模型先提交，模式标记不同。P6 观察台分别选择 2026-12-25 10:30（off）和 10:40（observer）桌面记录后截取场景和事件区域。开启时 1.89 秒失败并反馈，3.51 秒批量修复，4.08 秒通过，4.09 秒回合结束。关闭时 2.37 秒检查失败后结束。详见 experiments/deepseek-harness/runtime/p5/README.md 的带标记实验说明。历史截图来自本机 P6，仓库 p5/evidence.json 收录的开启例是另一条记录。 |
| 24–27 | 研发应用为建议。能力地图、独立中断记录与 CLI 图纸实验依据 presentation/03-customize.md、research/03-official-product.md、references/deepseek.md。附录实验采用内退版图纸，与主讲中要求齐平的桌面实验分开统计。本轮没有重跑模型对照。 |
| 28–30 | 官方源码 9e7a0955611d0ce6ad198b8b750cbb90ee1d120b。查看 docs/architecture.md 与 packages 下 core/agent-loop、context、compaction、session、fs、guard、llm、sandbox、sdk、mcp、team、goal、schedule 等模块。平台组件不代表实测客户端默认全部启用。 |

公开资料查阅与本地采集截至 2026-12-25。Codex、DSH 版本依据仓库 references/codex.md 和 references/deepseek.md 的 2026-12-23 调研及本地实验记录。源码与网页会更新，演示结论仅对应记录条件。

## 编辑

talk.js 是逐页内容、讲稿与分镜，stage.js 和 stage.css 管交互与排版。events.js 由仓库 presentation/fieldkit-source/events.mjs 提取两份原始文件的关键字段，条目依次为事件、相对秒数、差异数、首个新增件 Z 坐标。仅第 27 页使用这两份 CLI 记录汇总结果。每次改稿后运行仓库检查脚本刷新 SPEAKER.md，并重新生成单文件版。
