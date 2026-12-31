# 在官方应用中修复别墅

本机开发包，禁止发布。桌面和 CLI 分别在 runtime/.local 下保存 desktop-villa.json 和 cli-villa.json。两者首次加载都从 P2 的 brokenScene() 开始。每个入口只支持一个活动任务，桌面端不同会话共享同一个副本。新建对话不会重置场景。勿并发运行相同入口。

## 首次准备

以下命令在 experiments/deepseek-harness/runtime 下执行。先按[运行说明](../README.md)准备 Node 24.22.3、官方 CLI 和钥匙串，安装上级实验的锁定依赖和 BrickLab 依赖。本机已有这些依赖。构建读取现有领域源码，不启动前两阶段的服务。

```sh
node bricklab/build.mjs
sh bricklab/install-cli.sh
```

打包器从上级实验依赖加载 rolldown，处理 @bricklab 别名、TypeScript 和基准 JSON。生成的本机包引用当前目录的官方 dsh-tools 及 BrickLab Playwright 绝对路径，换机或移动仓库后必须重建并重新安装。仅供可信本地环境使用。安装 CLI 需要 pnpm，本次为 12.23.0。新机器按需执行 sh build-keychain.sh。已有本地签名启动器时无需反复编译。

- CLI 使用独立 HOME、DSH_HOME 和 headless profile。运行 `.local/BrickLabKeyNext villa` 会调用收费 API。固定提示限制为六次调用，程序在结束后核对次数及结果，120 秒发出终止请求。次数是事后检查，没有硬性费用上限。禁止无人值守循环运行。
- 桌面打开「插件 → 添加插件」，粘贴 `pwd` 输出加上 `/.local/desktop-bundle`，安装后点「立即启用」，确认开关开启，再新建会话。插件以本机用户权限运行，已启用时其他会话也可见。默认工作区无需指向仓库。

本次桌面提示词如下。

> 只用 brick_ 工具修复别墅二楼凉棚右前角缺失的浅棕色立柱。先用 brick_accept 诊断，brick_inspect 查看 arbor_，再用 brick_batch 一次搭建，保留其余全部积木。最后用 brick_validate 和 brick_accept 验收。最多六次工具调用，不要截图、访问文件或用终端。工具不可用就停止。简要汇报前后数量和验收结果。

## 复核与复演

```sh
node .local/check-bundle/index.js baseline  # 预期返回 1，缺四件
node .local/check-bundle/index.js desktop
node .local/check-bundle/index.js cli
```

后两条直接读取持久化场景并运行 P2，成功返回 0。判据包含原有件保护、四个指定位置和材质、无额外件、几何通过。验收工具只读，不进入 World 操作日志。见[本次实测摘要](evidence.json)。独立复核与插件内验收使用同一规则实现。

要从故障状态重演，先在桌面停用插件并退出应用，等待 CLI 结束。将相应的 .local/*-villa.json 改名备份，再启用插件或运行新 CLI 任务。保留其他文件。完整移除时，桌面通过插件管理器停用并卸载。CLI 使用以下命令。

```sh
COREPACK_HOME="${COREPACK_HOME:-$HOME/.cache/node/corepack}" HOME="$PWD/.local/brick-home" DSH_HOME="$PWD/.local/brick-home/.dsh" ./dsh plugin --profile headless remove dsh-bricklab-villa
```

插件注册 P3 的五个工具，新增只读 brick_accept。仅渲染工具依赖现有 apps/web/dist、Playwright 浏览器和回环静态服务。两个真实任务均未调用 brick_render，截图由事后独立渲染得到。当前实验不提供多用户隔离，不向外开放主场景服务。
