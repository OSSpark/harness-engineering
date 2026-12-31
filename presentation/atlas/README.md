# 模型之外 · Atlas

双击 index.html，推荐 Chrome 或 Edge，16∶9 投影。若只带一个文件，使用上级目录 Beyond-the-Model-Atlas.html。两者都包含讲稿、源码、截图和浏览器内可运行的案例。只有第 35 页的外部链接需要联网。播放不调用模型，不需要启动 BrickLab 或提供凭据，也不会改动工作区。

## 主讲路线

34 页正文按讲稿估算约 38 分钟，附录一页。SPEAKER.md 是可单独阅读的逐页讲稿。讲稿浮层与投影同屏，正式演讲时建议另用一台设备看 Markdown。

- 左右键翻页，上下键切换当前页的步骤。M 打开目录，N 查看备注，F 全屏，Esc 关闭浮层。
- 有播放按钮时按 P 播放或暂停，R 回到当前页第一步。截图点标号看局部，点其他区域看整图。源码点“放大”。三维视图可拖动、缩放、重置。浏览器不支持 WebGL 时显示静态参考图，单砖旋转需要 WebGL。
- 1–4 从陶哲轩阅读证明谈到数学工作台。录像和 Open Math OS 是独立材料。官网示例见 [Open Math OS](https://www.openmathmodel.org/)，未认定录像中使用的软件。
- 5–8 看 Harness 如何组织模型和工具。第 7 页直接删除第二行，再按 R、P。停在修改处，比较 sku 与 id 的语义。
- 9–14 看积木领域的接入。第 12 页从规范切到 Core 源码。第 13 页播放七次写入。第 14 页先提交错位批次，再修正重提，观察 933 件如何变成 1,000 件。
- 15–19 看宿主如何提供上下文。第 17 页放大选中件和对话，切换到完成状态。第 19 页播放时序图，再点注册、分派和结果。图中体现逻辑依赖，SSE 与 RPC 的到达顺序可能不同。
- 20–30 看 DSH 客户端、插件装配和验收。第 26 页点验收和反馈看停止事件。第 27 页比较几何和设计要求。第 28 页来回切换两条桌面记录，时间紧可跳过第 29 页。讲到模型能力时再单独看第 29 页。
- 31–34 回到研发项目。第 32 页切换 iOS、Vue、Java，讨论应当怎样复现和检查结果。这些是应用建议。第 35 页提供原始资料链接。

## 实验边界与来源

仓库内路径从项目根目录算起。长文见 research/harness-engineering.md。外部资料链接也在 SPEAKER.md 末尾。

| 页面 | 运行方式与证据 |
| --- | --- |
| 7 | 本次使用 Codex App Server 与 Playwright 完成一次 Vue 受控实验。trial.json 保存模型标识和四次工具结果。实验限定先复现、再读组件、改字段、复测，编辑工具只接受 sku 或 id。页面实际运行本地 Vue 组件并回放该次调用。 |
| 10–14 | 从 assets/extend/sun-villa.json 读取真实作品。演示在内存重建批次，调用 experiments/bricklab/packages/core/index.ts 的 apply。第 14 页以错位数据复现碰撞，重放速度与原任务用时无关。渲染复用 apps/web/world.ts，构建时加演示镜头。 |
| 17–19 | 复用仓库已有 Studio 操作截图。选中件数据来自别墅，前后色值用于说明快照。源码来自 experiments/bricklab/apps/server/studio。 |
| 21–26 | 桌面端与插件列表来自官方客户端历史截图。仓库插件位于 experiments/deepseek-harness/runtime/p5。第 24 页区分平台提供的扩展点与 BrickLab 实际使用情况。 |
| 27 | 构建时调用 experiments/deepseek-harness/p2/gate.ts，原版图纸 v1 要求齐平。对四块立柱积木分别置于 Z=11 和 Z=12 的两份场景进行验收，检查差异数为 8 和 0。 |
| 28 | 两条桌面历史记录有先提交、收到反馈才编辑的约束。关闭时系统仍检查并记失败，开启后才回送差异并续跑。点击开关切换截图，未现场启动 DSH。该对照展示插件行为，不能据此估计模型漏检率。 |
| 29 | 另一组 CLI 任务从缺柱开始，公开的 v2 图纸要求内退一格。数据取自 experiments/deepseek-harness/runtime/drawing/open-evidence.json。第 2 次运行抽取七个关键事件，显示实际相对秒数，等间隔播放。三维画面按事件还原。两组各三次均在首次停止前通过，未触发系统续跑。 |

media/math.png 来自官网示例。其他截图和备用场景图源自 presentation/fieldkit/media。新页面的实时画面由本地引擎生成。NOTICE.txt 保留浏览器依赖许可，单文件也内嵌许可声明。

## 维护

在原仓库内准备 BrickLab 的锁定依赖、Playwright Chromium 或 Chrome。制作环境为 Node 24。解压包可单独播放，重新构建需要上述仓库源码和实验数据。命令从 presentation/atlas 运行。

```sh
node build.mjs
node test.mjs
node test.mjs ../Beyond-the-Model-Atlas.html
```

build.mjs 按固定行号摘录源码，更新项目后应核对高亮、路径和行号。它生成 lab.js、NOTICE.txt 和上级目录单文件。test.mjs 首次无参数运行会刷新 SPEAKER.md，并把检查截图写入 /tmp/atlas-pages。overview.png 是制作时抽取的预览。

trial.mjs 仅用于重新采集联网实验，调用本机登录的 Codex，可能消耗额度并覆盖 trial.json。常规构建和测试均不运行它。若重新采集，须先检查调用顺序和工具返回是否仍适用于第 7 页。
