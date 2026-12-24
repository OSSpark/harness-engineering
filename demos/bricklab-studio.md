# BrickLab Studio · 笔记本演示

## 换机准备

演示前一天在笔记本验证。同步完整仓库，保留目录关系。源机器用 `git status --short -uall` 检查未跟踪的源码和素材。只有提交并推送到目标分支的文件才能通过 GitHub 拉取。拉取后在仓库根目录检查关键文件。

```sh
git ls-files --error-unmatch experiments/bricklab/pnpm-lock.yaml experiments/bricklab/apps/web/App.vue experiments/bricklab/apps/web/ui/Studio.vue experiments/bricklab/apps/server/studio/rpc.ts assets/extend/sun-villa.json assets/extend/sun-villa.png presentation/01-extend.md
node --version
pnpm --version
codex --version
codex login status
```

本机验证版本为 macOS、Node 22.23.5、pnpm 12.23.0、Codex CLI 0.144.4。Studio 用到实验协议，现场优先匹配已测版本。笔记本要有可从终端直接启动的 codex。若没登录，在笔记本运行 `codex login`，选择 ChatGPT。不要同步认证文件、环境变量或 .bricklab。检查网络和可用额度，发送真实任务会使用账号额度。

```sh
cd experiments/bricklab
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm test
pnpm dev
```

有系统 Chrome 时可跳过 Chromium 安装。首次安装需要可访问的依赖源。保留服务终端，另开终端执行 CLI。只在可信本机使用，不对公网开放。单独部署 dist 无法连接本机服务。

## 两个入口

|入口|演示操作|存档|
|---|---|---|
|[阶段一](http://127.0.0.1:5173/)|Codex 客户端操作 BrickLab CLI，浏览器观察|.bricklab/state.json|
|[阶段二](http://127.0.0.1:5173/studio)|在网页右栏发起任务，展开工具详情|.bricklab/studio.json|

两边共用引擎、校验、渲染和 JSON 格式，各自保存积木和日志。CLI 只操作阶段一。讲稿采用 [1,122 件别墅](../assets/extend/sun-villa.json)，早期讨论稿里的 823 件别墅是另一份作品。Git 不同步当前场景。自制作品请另行导出并保管。

- 阶段一可以从空世界按[讲稿](../presentation/01-extend.md)搭建。需要打开已有成品时先备份，再用原页面导入上述 JSON，或在 experiments/bricklab 执行 `pnpm brick import ../../assets/extend/sun-villa.json`。另有 [5174 城堡固定回放](bricklab-e1.md)。
- 阶段二在空场景点击“载入别墅示例”，或从左侧场景管理载入。会替换 Studio 现有作品。等 Codex 绿灯亮起。示例为预存成品，明确区分载入和本轮 AI 搭建。
- 第一轮可以发“只观察，不修改。用 brick_render 看花园和泳池，再用 brick_validate 检查结构。”展开执行过程，按 #序号对照左侧操作日志。截图发给模型，详情展示结构化结果。
- 第二轮选中一朵花的顶砖，发“仅把选中这块换成紫色，保留 ID 和位置，最后检查结构。”核对编辑参数、画面和几何结果。换色时总件数可以不变。以上为演示建议，模型的实际工具顺序可能不同。
- 新建对话保留当前建筑。不同对话共享同一个 Studio 场景。刷新同一页面可以继续，重启服务只恢复场景和场景日志。停止任务会保留已提交的修改，新的写入被拒。断线后先检查实际场景再续做。

## 故障与复查

没有绿灯时点右上角 Codex 看连接状态，检查终端 PATH、账号和模型权限。需要指定模型时用 `BRICKLAB_MODEL=模型名 pnpm dev`，名称须出现在该账号的模型列表。截图失败先检查浏览器安装和 WebGL。网络或账号不可用时仍可手动操作和展示已有成品，不能将其称为现场模型执行。

在 experiments/bricklab 可选运行 `node --import tsx tests/studio-agent.mjs` 检查真实多轮和取消，或 `node tests/studio-live.mjs` 检查浏览器跨刷新续聊。两项会发起真实模型请求，使用临时场景，不包含在 pnpm test 中。阶段一的 tests/live.mjs 会改变场景，只对独立空世界运行。

[实现与验证记录](../experiments/bricklab/docs/verification.md)
