# 取材与检查

默认在仓库根目录执行，使用已有的 BrickLab Playwright、Vue 与 DeepSeek 实验的 sharp 依赖。播放无需这些依赖。

- node presentation/fieldkit-source/vue.mjs 在隔离页面运行采购清单两个版本并验证实际 DOM。可选 --desktop 仅用于制作时处理刚采集的 macOS 本地窗口，要求脚本中的两张临时原图和相同尺寸，需手动检查脱敏区域。原始窗口未随包分发。
- node presentation/fieldkit-source/shoot.mjs 在临时项目副本重放搭建并出图。studio 模式只取点选画面。额外指定 turn 会实际向本机 Codex App Server 提交任务，可能消耗额度，仅在得到授权后运行。场景写入隔离目录，模型执行不保证相同。
- 在此目录运行 node observer.mjs 连接本地 5186 的 P6 观察台，截取 10:30 和 10:40 两条桌面端历史任务的观察台区域。需要原机器已保存记录。
- node presentation/fieldkit-source/events.mjs 提取历史事件。原始记录由 CLI 实验生成。替换记录时需同步审核 talk.js 的节点选择和讲稿。
- node presentation/fieldkit-source/test.mjs 在离线 Chromium 检查尺寸和交互，生成 SPEAKER.md 与临时逐页截图。执行 node presentation/fieldkit-source/sheet.mjs /tmp/brick-revision 4 480 '^[0-9]+\.png$' 后将 /tmp/field-sheet.png 复制为 presentation/fieldkit/overview.png。
- node presentation/fieldkit-source/standalone.mjs 生成可独立打开的单文件。node presentation/fieldkit-source/test.mjs presentation Beyond-the-Model.html 可复查。ZIP 只需包含 fieldkit 目录。

roof.png 是取材时的备用机位，不属于正片。
