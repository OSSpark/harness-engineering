# BrickLab

用同一个三维世界研究 Agent 的观察、执行与修复。第一阶段使用本机 CLI 接入 Codex。第二阶段在 [Studio](http://127.0.0.1:5173/studio) 内接入本机 Codex App Server，见[换机与演示指南](../../demos/bricklab-studio.md)。两个入口使用独立场景，以下 CLI 命令仅面向阶段一。DeepSeek 和 MCP 均未接入。

## 从零启动

在仓库根目录使用 Node 22.23、pnpm 12。首次安装依赖与 Chromium 需要网络。已有系统 Chrome 时可跳过浏览器安装，CLI 会在内置 Chromium 启动失败后尝试 Chrome。

```sh
cd experiments/bricklab
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

保持终端运行，打开 http://127.0.0.1:5173/ 。端口固定，若占用请先确认是否已有实例。左键旋转、右键平移、滚轮缩放，点击积木可删除。复位视角重新取景。导入和重置会替换场景。右侧显示当前几何状态及最近 100 次请求，被拒绝的操作在日志中显示原因，当前错误数仅反映实际保留的积木。

以下命令在第二个终端的 experiments/bricklab 目录执行。示例要求空场景。已有内容请先执行 `pnpm brick export .bricklab/backup.json`，确认备份成功且允许清空后执行 `pnpm brick reset`。输出文件会覆盖同名文件。

```sh
pnpm brick --help
pnpm brick catalog
pnpm brick inspect
pnpm brick place first 2x4 blue 14 0 15 90
pnpm brick remove first
node scenarios/demo.mjs | pnpm brick batch -
pnpm brick validate
pnpm brick render .bricklab/house.png
pnpm brick export .bricklab/house.json
```

## 演示发现和修复问题

先保存已有作品。下列导入会替换当前世界。第一条 validate 应退出 1，报告 beam 在 [13,2,16] 悬空。补齐两侧后再次检查。最后一行恢复先前导出的小房子。

```sh
pnpm brick import scenarios/broken.json --diagnostic
pnpm brick validate
echo '[{"op":"place","brick":{"id":"L","x":13,"y":1,"z":16,"type":"1x2","color":"yellow"}},{"op":"place","brick":{"id":"R","x":16,"y":1,"z":16,"type":"1x2","color":"yellow"}}]' | pnpm brick batch -
pnpm brick validate
pnpm brick import .bricklab/house.json
```

## 接口与约束

- 机器调用可用 `node --import tsx packages/cli/main.ts inspect` 避免包管理器额外信息。CLI 默认 stdout 一行 JSON，支持 --json，成功退出 0，失败退出 1。帮助为文本。
- POST /api 使用 application/json，例如 `{"op":"inspect"}`、`{"op":"remove","id":"first"}`。place 使用 brick，batch 使用 edits 数组，import 使用 scene 数组与可选 diagnostic。其余操作传 op。文件读写由客户端负责。GET /events 为 SSE 全量状态。见 [协议](packages/protocol/index.ts)。
- 响应 ok 表示请求是否成功，seq 为累计操作号，count 为实际积木数，errors 给出候选结果的问题。被拒绝的更改不落入世界。诊断导入只放宽悬空检查，inspect 可成功返回问题场景。格式错误看 message，未进入操作计数。render 的 seq 记录服务端快照请求，文件成功与否以 CLI 退出码为准。
- 32³ 网格，整数 0 到 31，y 向上。每块高一层。type 为 x × z，绕竖轴旋转 90 度奇数倍时交换跨度，锚点始终是最小坐标角。每块 ID 唯一。batch 顺序执行编辑，最终整体校验，失败整批回滚。最多 4096 块或每批 4096 次编辑。
- y=0 或至少一个底格正下方有积木即可。未模拟重心、咬合力和承重，不能保证实体可搭建。
- Node 服务嵌入 Vite，Vue + Three.js 通过 SSE 同步。服务单进程使用 .bricklab/state.json，临时文件重命名保存，重启时读取。仅限可信本机使用。render 以返回的场景快照驱动同一 WebGL 画布，用 Playwright 截取 PNG，采用默认视角，不读取已打开页面的相机。

## 开发与实验

```sh
pnpm test
pnpm typecheck
pnpm build
```

build 只构建前端，实际演示用 pnpm dev。可在服务运行且场景为空时执行 `node tests/live.mjs`，会操作世界并留下示例房屋，随后运行 `pnpm brick render .bricklab/demo.png`。

[Codex 搭建指南](adapters/codex/) · [实验场景](scenarios/) · [验证与计划](docs/verification.md) · [DeepSeek 设计](adapters/deepseek/)

## E1 城堡演示与任务验收

完成上方依赖准备后，直接运行 `pnpm demo:castle`。打开 http://127.0.0.1:5174/ ，回到终端按回车，六次真实 batch 搭建 413 件城堡。Ctrl+C 退出。每次使用新的 .bricklab/demo-*，不触碰日常 5173 世界。无交互自检使用 `pnpm demo:castle --once`，结束自动关闭服务。两种模式均为固定脚本回放，无模型调用。详见[现场流程](../../demos/bricklab-e1.md)。

日常世界运行 pnpm dev 后可独立验收。以下命令默认连接 5173，验收不会修改积木。

```sh
pnpm brick check castle
pnpm brick check bridge
```

validate 仍只报告几何问题。check 读取 inspect，在 CLI 对快照运行[任务规则](packages/tasks/index.ts)。先看 errors，再看 issues，退出码 1 表示未通过或执行失败。视觉判定保留 pending。只支持两个指定任务，其他任务继续按场景说明人工复核。

### 记录一次试次

1. 主持人确认世界为空后执行 `pnpm brick begin castle`。门架任务需在允许替换的独立世界按上文诊断导入，再用 `pnpm brick begin bridge`。初始条件不符会拒绝记录。
2. 保存返回的 run 和 dir，先记录试次约束，交给搭建者执行。允许反复 check 和修复，不允许 reset 或 import。
3. 主持人用 `pnpm brick finish run-XXXXXX` 收尾，替换为实际 ID。成功和不合格结果都留证，不能重复覆盖。请在确认试次结束时才调用。
4. 查看 .bricklab/runs/ 对应目录。start.json 记录初始现场，scene.json、scene.png 和 report.json 来自同一终场快照。打开真实图片，补填 review.md，未知指标保留 NA。若截图失败，报告标记 screenshot=false，检查浏览器与 WebGL 后另建试次。

新增只读积木操作 `{"op":"snapshot"}`，响应包含 scene 和最近 100 条 logs，包括此次请求。begin 与 finish 各占一条，期间至多 98 条请求可完整关联。检查快照时刻之间的已解析请求，计入查询和失败批次，排除起止标记。check 在服务日志中是 inspect。durationMs 不含终场截图耗时。起始标记丢失或发生替换不能判通过。日志区分不了不同客户端，须独占试次。report.ok 只表示任务自动规则与归档检查通过，仍需目视确认。

## 查看积木与读日志

点击可见的砖身或凸点，主画布会压暗背景，用亮粉色透视显示整件，包括被相邻积木遮挡的部分。侧栏展示原色单件，拖动预览可独立旋转。规格按零件原始尺寸显示，占地按旋转后 x × z 显示，坐标是最小角。点击空白或「×」取消选择。预览显示当前模型的砖身与凸点，不模拟真实积木的内部空腔。

操作日志旁的「日志说明」可查命令、序号、计数和状态。日志按最新在上排列，记录已解析的服务请求，包括 CLI 和网页操作。红色拒绝行会显示首个错误的对象、位置和原因，顶部错误数只计当前世界。选中、预览、离线生成和写入前的本地校验不会进入日志。
