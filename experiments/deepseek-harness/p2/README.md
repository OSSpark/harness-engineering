# P2 · 凉棚补柱与独立验收

> 补回二楼凉棚右前角缺失的浅棕色立柱，恢复原貌。保留现有全部积木，其他地方不要改动。

本实验使用[阶段一讲稿的 1,122 件别墅](../../../assets/extend/sun-villa.json)。[故障场景](missing.json)只移除了 `arbor_1872` 至 `arbor_1875` 四块浅棕色方砖。原件、其他三根立柱和房屋数据均保留。以下是三个固定输入的同机位实拍，未调用模型。

| 缺柱 · 1,118 件 | 向内错一格 · 1,122 件 | 恢复原位 · 1,122 件 |
|---|---|---|
| ![横梁外端下方缺少整柱](missing.png) | ![柱顶距离横梁外端还差一格](shifted.png) | ![柱顶与横梁外端对齐](fixed.png) |
| 几何拒绝，任务拒绝 | 几何通过，任务拒绝 | 几何通过，任务通过 |

**演示时看横梁的外端。** 缺柱时，几何引擎报告 `arbor_1879` 悬空，坐标为其锚点 `[24,11,9]`。横梁沿 z 覆盖 9 到 12，任一底格有支撑即可通过几何检查。按错误坐标在 z=9 下方补柱也能通过。恢复原貌要求柱子在横梁的另一端 z=12。中图选择 z=11 作为只差一格的反例。

## 从仓库根目录复跑

使用 Node 22.23.5 及已安装的 BrickLab 依赖。从该目录启动是为了复用 tsx、Protocol 和 Core。验收器只读文件，不需要启动服务、安装 P1 依赖或登录模型。

```sh
cd experiments/bricklab
# 新机器首次安装依赖时运行 pnpm install --frozen-lockfile
P2=../deepseek-harness/p2
node --import tsx "$P2/cli.ts" demo
node --import tsx --test "$P2/gate.test.ts"
node --import tsx "$P2/cli.ts" check ../../assets/extend/sun-villa.json
node --import tsx "$P2/cli.ts" check "$P2/missing.json"
```

最后一条预期退出 1。check 接受积木数组 JSON，文件名用 `-` 可从标准输入读取。0 表示通过，1 表示场景未通过，2 表示读取、格式或用法错误。fault 将故障数组输出到标准输出。demo 依次检查三种候选并打印 JSON 行，三者符合预期才退出 0。[实测输出](reports.jsonl)可直接查看。故障场景含悬空件，普通导入会拒绝。后续接入时应只在隔离世界用诊断导入，保留原有编辑约束。

可选命令 `node --import tsx "$P2/render.mjs"` 使用 Playwright 和 Chromium 或系统 Chrome，启动随机回环端口的临时工程副本。脚本只在临时副本调整相机，通过快照页渲染，覆盖本目录三张 PNG。不会向运行中的阶段一或 Studio 写入。机位替换依赖现有渲染源码，匹配失败时停止。

## 验收契约

[gate.ts](gate.ts) 的 `assess(candidate)` 只接收候选场景。任务 `villa-pergola` v1 的可信基准来自仓库原图对应的 JSON，调用方不能提交另一份基准。验收依据为最终快照，不检查中间操作；现有几何规则不推断真实承重。

1. 使用共享协议解析输入，独立调用 Core 的 validate。几何问题在 `geometry.errors` 中，最多返回 8 条，`errorCount` 为总数。格式失败返回 `geometry: null`。
2. 按 ID 逐件比对其余 1,118 件的位置、朝向、颜色和尺寸。删除、替换编号或改动原件分别产生 REMOVED 或 CHANGED。数组重排不影响判定。
3. 检查 x=24、z=12、y=7 至 10 的四块 tan 1×1。允许新编号及方砖合法旋转。POST_MISSING 和 POST_MATERIAL 给出目标坐标、颜色和尺寸。EXTRA 指出多余件的 ID 与位置。任务问题在 `issues` 中，正常场景最多 12 条，`issueCount` 为总数。
4. 只有几何和任务规则全部满足才返回顶层 `ok: true`。后续插件需另行核对回合终态、当前快照和执行预算。本次未接入停止事件，也未修改 Studio。

## 2026-12-24 本机验证

macOS x64、Node 22.23.5。严格 TypeScript 检查通过，[8 项测试](gate.test.ts)通过。三个错误落点 z=9、10、11 均几何通过但验收失败。删去横梁及依赖它的两根顶条也能消除悬空，验收器检出三件原件被删除。另覆盖错色、缺层、额外搭建、花园误改、编号替换、非法输入和回执隔离。

测试从中图候选开始，使用 EXTRA 的编号与 POST_MISSING 的坐标、尺寸、颜色，在同一批次撤去四件错位砖并补齐四件正确砖，随后验收通过。此步骤为确定性测试，尚不能说明模型会自行修复。
