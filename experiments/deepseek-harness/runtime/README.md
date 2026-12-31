# 官方应用体验环境

[实测和证据边界](../../../research/03-official-product.md)。本目录只安装 npm 发布的 CLI，不运行 P1～P3，也不替换全局 Node 或 dsh。

## 桌面版

本机从访达打开 ~/Applications/DeepSeek Harness.app。在其他电脑按[产品页](https://www.deepseek.com/en/harness/)选择架构。Intel 版来源及签名见[索引](../../../references/deepseek.md)，安装前重新检查版本、签名和公证。桌面版独立于下方 npm 安装。

## CLI

在仓库根目录起步。本机已有隔离的 Node 24.22.3 和依赖，可略过 npm ci。换机先在当前终端选用 Node 24.22.3，再安装。dsh 文件仅为启动脚本，优先使用本目录 .local/bin 下的 Node。

```sh
cd experiments/deepseek-harness/runtime
npm ci --ignore-scripts --no-audit --no-fund
./dsh --version
./dsh headless --help
./dsh plugin --help
```

以下在 runtime 目录运行。Web 入口会启动浏览器，使用后 Ctrl+C 结束。勿转发带认证信息的地址。只需要 CLI 单任务时可跳过此步。

```sh
(
  root="$PWD"
  mkdir -p .local/work .local/home
  cd .local/work || exit 1
  HOME="$root/.local/home" DSH_HOME="$root/.local/home/.dsh" "$root/dsh" web --host 127.0.0.1 --port 0
)
```

## macOS 钥匙串验证

在本目录使用。首次构建需要 Xcode 命令行工具及上面的 Node 版本。已构建时跳过第一条命令，重新编译会改变本地签名，钥匙串可能再次询问访问。

```sh
sh build-keychain.sh
.local/BrickLabKeyNext setup
.local/BrickLabKeyNext verify
```

setup 使用本机安全输入框，保存到当前用户默认钥匙串的 BrickLab.DeepSeek.Harness 条目，账号 headless。不会覆盖同名条目。需要更换时，在“钥匙串访问”中搜索该服务并修改对应密码。不要把 Key 发到聊天或写入命令行。

verify 仅为固定的官方 headless 验证任务注入 DEEPSEEK_API_KEY，普通 ./dsh 命令不自动获取凭据。验证会使用[收费 API](https://api-docs.deepseek.com/zh-cn/quick_start/pricing)。请先确认本地启动器和依赖可信。子进程可访问环境变量，不要在此入口加载不受信任的插件。临时工作区与会话位于忽略目录 .local/verify-home，勿分享原始会话文件。

成功条件为仅一次工具调用，参数指向 sample.txt，对应工具结果包含两项样例数据，最终回答为 20，官方 CLI 退出码为 0。启动器仅打印固定摘要，不返回原始事件。

## 官方插件

[本地安装、复现和移除](bricklab/README.md) · [双端实测](../../../research/03-official-product.md#本地插件双端实测)。不带参数的 dsh 使用自己的配置，不会自动进入本次插件实验环境。

[P5 · 官方桌面和 CLI 强制验收对照](p5/README.md)

[P6 · 三维观察台与执行回放](p6/README.md)

[缺柱与内退版图纸 · 三组真实 CLI 对照及证据边界](drawing/README.md)

[开放图纸和自检工具的对照、离线回放与推演](drawing/README.md#公开图纸验收工具及规范的第二轮对照)
