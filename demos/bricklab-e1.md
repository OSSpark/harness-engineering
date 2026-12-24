# E1 现场演示 · 从一块积木到双塔城堡

在仓库根目录执行，依赖准备见[工程说明](../experiments/bricklab/README.md)。

```sh
cd experiments/bricklab
pnpm demo:castle
```

打开 http://127.0.0.1:5174/ ，确认连接且世界为空。说明这是可重复的领域工具演示，现场没有模型推理。回到终端按回车，观察基座、窗、平台、城门、垛口与屋顶六次真实写入。每批之间留 900 ms 便于观看。旋转看通道，必要时复位视角。不要点击删除或导入。检查终端 check 和 finish，打开打印目录内的 scene.png 和 report.json。按 Ctrl+C 退出。端口占用时先确认旧实例，演示不会接管已有世界。

![城堡实测](../research/evidence/e1/demo.png)

**讲解重点**　六次操作通过批量工具提交 413 件。结构无错后，任务规则仍要确认通道、双塔与红顶。展示[另一种拼法的真实失败记录](../research/evidence/e1/report.json)，seq 6 悬空被拒，7 查询确认仍为 108 件，8 长砖过梁修正。门架删梁与单柱反例见[验证记录](../experiments/bricklab/docs/verification.md)。

**现场改用 Codex**　另用 5173 的 pnpm dev，在主持人已确认的空世界 begin castle，将任务原文交给 Codex，要求按搭建指南从空世界构建。主持人 finish 后查图。禁止复用回放文件。现场无法联网时只演示上述固定脚本，并标明区别。
