# Beyond the Model — 离线 HTML 演讲稿使用说明

本目录是一套**可双击打开、完全离线运行**的中文 16:9 主题演讲 HTML 演示稿，共 **26 张主讲页 + 6 个技术附录页 + 全页中文讲者备注**。

## 快速播放

1. **推荐方式（直接双击）**：在文件管理器中直接双击打开 `index.html`（零 CDN、零 `fetch`、零 ES Module，可在 `file://` 下直接全屏播放）。
2. **可选本地 HTTP 方式**：
   ```sh
   cd presentation/deck
   python3 -m http.server 8080
   ```
   浏览器打开 `http://127.0.0.1:8080/`。

## 快捷键

| 按键 | 功能 |
|---|---|
| `→` / `Space` / `PageDown` | 推进当前页步骤或进入下一页 |
| `←` / `PageUp` | 回退步骤或返回上一页 |
| `Home` / `End` | 跳至封面 / 尾声 |
| `O` | 打开 / 关闭 26 页缩略图总览 |
| `N` | 打开 / 关闭当前页中文讲者备注抽屉 |
| `A` | 打开 / 关闭技术附录（A1–A6） |
| `F` | 进入 / 退出全屏 |
| `R` | 复位当前页交互状态 / 视频 |
| `Esc` | 关闭当前浮层、备注或总览 |

> 第 9 页视频播放器、第 12 页热点按钮、第 14 页换花色演示与第 21 页交互回放器均已隔离键盘事件，点击内部控件不会误触翻页。离开第 9 页时视频会自动暂停。

## 目录结构

- `index.html`：主演示文件（1920×1080 等比自适应缩放画布）
- `styles/tokens.css` / `styles/deck.css`：石墨深色 × 暖白工程图视觉系统
- `scripts/data-replay.js`：从仓库真实证据 JSON 提取的离线回放与批次数据
- `scripts/data-notes.js`：26 页中文口播备注、点击时机、精简路线与备用方案
- `scripts/data-appendix.js`：6 个技术附录标签页内容
- `scripts/visuals.js`：原生矢量 SVG 架构图与时序动画
- `scripts/deck.js`：翻页、缩放、浮层与交互回放控制器
- `assets/`：全部本地实测截图、同机位关键帧与无声 WebM 短片
- `SPEAKER-NOTES.md`：可打印/手机查看的完整讲者备注
- `SOURCES-AND-ASSETS.md`：来源 URL、版本、提交哈希、访问日期与证据边界清单
