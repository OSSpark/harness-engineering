/* 技术附录（6 个独立标签页，按 A 键随时打开/关闭） */
window.DECK_DATA = window.DECK_DATA || {};
window.DECK_DATA.appendix = [
  {
    id: "A1",
    title: "A1 · 证据与出处",
    subtitle: "官方资料、源码固定提交、项目实测与访问日期（2026-12-23 至 2026-12-25）",
    html: `
      <p class="appx-lead">本演示严格区分：<strong>官方示例</strong>、<strong>源码确认</strong>、<strong>项目实测</strong>、<strong>数据回放</strong>、<strong>机制推演</strong>、<strong>迁移建议</strong>。所有仓库路径均相对仓库根目录。</p>
      <table class="appx-table">
        <thead><tr><th>类别</th><th>条目 / 版本</th><th>来源 URL 或仓库路径</th><th>核查边界</th></tr></thead>
        <tbody>
          <tr><td><span class="tag tag-info">官方资料</span></td><td>陶哲轩阅读录像（2026-12）</td><td>https://www.youtube.com/watch?v=uMrZxpr8gWE</td><td>仅引用标题与事件背景，未截取/仿真未核实界面</td></tr>
          <tr><td><span class="tag tag-info">官方资料</span></td><td>陶哲轩后记（2026-12-15）</td><td>https://terrytao.wordpress.com/2026/12/15/a-motivated-explanation-of-the-negative-solution-to-the-invariant-subspace-problem/</td><td>5 页 AI 生成证明、理解约 1 小时、后写 35 页解释</td></tr>
          <tr><td><span class="tag tag-info">官方资料</span></td><td>Open Math Model / OS</td><td>https://www.openmathmodel.org/</td><td>官网前 n 个奇数之和产品示例（非本项目实测）</td></tr>
          <tr><td><span class="tag tag-info">官方资料</span></td><td>SAIR 访谈（Tao &amp; Yu Deng）</td><td>https://www.youtube.com/watch?v=TjeCcDkuyao</td><td>项目背景参考，区分倡议与 OS 工作台</td></tr>
          <tr><td><span class="tag tag-info">官方资料</span></td><td>OpenAI Codex 循环与工程实践</td><td>https://openai.com/index/unrolling-the-codex-agent-loop/ · https://openai.com/index/harness-engineering/</td><td>概念与工程实践参考，协议以本机实测 0.144.4 为准</td></tr>
          <tr><td><span class="tag tag-ok">源码确认</span></td><td>Codex 协议与资料索引</td><td><code>references/codex.md</code> · <code>experiments/codex-integration/</code></td><td>本机 CLI <code>0.144.4</code>，<code>dynamicTools</code> 为实验协议</td></tr>
          <tr><td><span class="tag tag-ok">源码确认</span></td><td>DSH 固定提交源码</td><td><code>github.com/deepseek-ai/deepseek-harness</code> @ <code>9e7a0955611d0ce6ad198b8b750cbb90ee1d120b</code></td><td>提交日期 2026-12-17；实测 CLI <code>0.3.0-rc.4</code> 与桌面 <code>0.2.1-rc.1</code></td></tr>
          <tr><td><span class="tag tag-ok">项目实测</span></td><td>Extend 别墅实测与数据</td><td><code>assets/extend/sun-villa.png</code> · <code>assets/extend/sun-villa.json</code></td><td>1,122 件，7 批成功 + 1 批碰撞拒收；勿混用 823 件早期稿或城堡</td></tr>
          <tr><td><span class="tag tag-ok">项目实测</span></td><td>Embed Studio 实拍与源码</td><td><code>research/evidence/e2/studio.png</code> · <code>experiments/bricklab/apps/server/studio/</code></td><td>只读对话实拍 + 确定性换花色工具验证 + 两轮小场景实测</td></tr>
          <tr><td><span class="tag tag-ok">项目实测</span></td><td>Customize 图纸两轮实验</td><td><code>experiments/deepseek-harness/runtime/drawing/open-evidence.json</code> · <code>evidence.json</code></td><td>Intel Mac，CLI <code>0.3.0-rc.4</code>，请求记录 <code>deepseek-flash</code></td></tr>
        </tbody>
      </table>
    `
  },
  {
    id: "A2",
    title: "A2 · Extend 批次",
    subtitle: "请求序号 1–21 完整记录与 Core 原子回滚核查（2026-12-24 · macOS · Node 22.23.5）",
    html: `
      <p class="appx-lead">序号为 BrickLab 服务累计请求号（含查询），并非模型调用次数。导出 JSON 顺序与七个成功批次一致。</p>
      <table class="appx-table">
        <thead><tr><th>请求序号</th><th>观察或操作</th><th style="text-align:right">增量</th><th style="text-align:right">累计件数</th><th>结果与备注</th></tr></thead>
        <tbody>
          <tr><td>1–3</td><td>空场景检查、零件库查询</td><td style="text-align:right">0</td><td style="text-align:right">0</td><td>初始化（5 尺寸 × 10 颜色）</td></tr>
          <tr><td>4</td><td>铺设场地、步道和水面</td><td style="text-align:right">+236</td><td style="text-align:right">236</td><td>通过</td></tr>
          <tr><td>6</td><td>一层外墙、门窗</td><td style="text-align:right">+230</td><td style="text-align:right">466</td><td>通过</td></tr>
          <tr><td>8</td><td>内墙与露台楼板</td><td style="text-align:right">+198</td><td style="text-align:right">664</td><td>通过</td></tr>
          <tr><td>10</td><td>二层与屋顶</td><td style="text-align:right">+269</td><td style="text-align:right">933</td><td>通过</td></tr>
          <tr class="row-warn"><td>12</td><td>露台细部首次提交</td><td style="text-align:right">0</td><td style="text-align:right">933</td><td><strong>4 处碰撞，整批拒绝</strong>（slat_1892 与 roof_1800 @ [18,12,5]）</td></tr>
          <tr><td>13</td><td>inspect 复核场景</td><td style="text-align:right">0</td><td style="text-align:right">933</td><td>确认原场景未被局部写入</td></tr>
          <tr><td>14</td><td>修正后重新提交露台细部</td><td style="text-align:right">+67</td><td style="text-align:right">1,000</td><td>8 段横条沿 x 轴外移 1 格</td></tr>
          <tr><td>16</td><td>泳池扶梯、躺椅和遮阳伞</td><td style="text-align:right">+18</td><td style="text-align:right">1,018</td><td>通过</td></tr>
          <tr><td>18</td><td>树木、花坛与绿篱</td><td style="text-align:right">+104</td><td style="text-align:right">1,122</td><td>通过</td></tr>
          <tr><td>19–21</td><td>几何检查、导出、渲染</td><td style="text-align:right">0</td><td style="text-align:right">1,122</td><td>validate 零错；已复核 Core 回放一致</td></tr>
        </tbody>
      </table>
      <p class="appx-note">冲突复现位置：<code>x=18, y=12</code>，<code>z ∈ {5, 7, 9, 11}</code>。源码入口：<code>experiments/bricklab/packages/core/index.ts</code>。</p>
    `
  },
  {
    id: "A3",
    title: "A3 · Embed 方案对照",
    subtitle: "Codex 三种接入形态对照（依据 references/codex.md 与 research/02-embed.md）",
    html: `
      <table class="appx-table">
        <thead><tr><th>维度</th><th>CLI 非交互（exec）</th><th>TypeScript SDK</th><th>App Server（Studio 选用）</th></tr></thead>
        <tbody>
          <tr><td>运行形态</td><td>每次 spawn <code>codex exec</code></td><td>包装本地 exec，暴露类型与异步迭代</td><td>长驻子进程、双向 stdio JSON-RPC</td></tr>
          <tr><td>续聊</td><td><code>exec resume</code> 指定 ID</td><td><code>startThread</code> / <code>resumeThread</code></td><td><code>thread/start</code>、<code>turn/start</code>（实测临时线程）</td></tr>
          <tr><td>流式展示</td><td><code>--json</code> 行流</td><td><code>runStreamed</code> 事件流</td><td><code>item/started</code>、<code>item/completed</code>、工具请求</td></tr>
          <tr><td>取消机制</td><td>发进程信号并回收子进程</td><td>传 AbortSignal</td><td><code>turn/interrupt</code> 后等 <code>interrupted</code> 终态</td></tr>
          <tr><td>领域工具回调</td><td>通过命令调用 CLI</td><td>同左</td><td><code>dynamicTools</code> + <code>item/tool/call</code> 直接回调宿主</td></tr>
          <tr><td>维护代价</td><td>低</td><td>低至中（需锁定 SDK/CLI 配对）</td><td>中至高（握手、取消竞态、协议版本漂移）</td></tr>
        </tbody>
      </table>
      <p class="appx-note"><strong>权限与费用边界：</strong>文件只读仍可能经 HTTP 改写场景；ChatGPT 登录额度与 API Key 组织计费不同，CI 建议独立 Key。</p>
    `
  },
  {
    id: "A4",
    title: "A4 · DSH 能力全表",
    subtitle: "固定提交 9e7a0955611d0ce6ad198b8b750cbb90ee1d120b（已核实本地 packages/ README）",
    html: `
      <p class="appx-lead"><strong>重要边界：</strong>下表仅确认该固定提交存在对应包与接口契约。<em>组件存在 ≠ 某 profile 默认开启 ≠ BrickLab 已集成。</em></p>
      <table class="appx-table compact">
        <thead><tr><th>能力域</th><th>代表包</th><th>何时介入 / 读改什么</th><th>可构建的产品能力</th></tr></thead>
        <tbody>
          <tr><td>上下文注入</td><td><code>context/agent-instructions</code><br><code>session-reference</code> · <code>file-reference</code></td><td>请求前加载 AGENTS.md、<code>@file</code> 与跨会话快照</td><td>懂仓库规范与历史上下文的研发助手</td></tr>
          <tr><td>上下文压缩</td><td><code>compaction/compaction-basic</code><br><code>tool-result-pruner</code> · <code>image-offload</code></td><td>token 压力或超限时摘要、裁剪工具输出、替换超预算图片</td><td>长程调试不轻易爆窗口</td></tr>
          <tr><td>会话与投影</td><td><code>session-persistence-jsonl</code> · <code>sqlite</code><br><code>session-projection</code> · <code>checkpoint-policy</code></td><td>追加式事件日志持久化、只读折叠视图、崩溃前检查点</td><td>可审计、可回放的研发工作台</td></tr>
          <tr><td>文件与策略</td><td><code>fs/fs-observation-policy</code><br><code>fs-sandbox</code> · <code>fs-patch</code> · <code>tool-fs</code></td><td>记录读状态实现“编辑前必读”，补丁应用与沙箱模式围栏</td><td>防盲改、受边界约束的代码修改器</td></tr>
          <tr><td>沙箱与审批</td><td><code>sandbox/sandbox-local</code><br><code>core/tools/pipeline.ts</code></td><td>bwrap/Landlock/Seatbelt/ACL 限制进程；allow/deny/ask</td><td>安全运行构建与测试命令（ask 缺通道会拒绝）</td></tr>
          <tr><td>护栏与重试</td><td><code>guard/repeat-tool-reminder</code><br><code>timeout-policy</code> · <code>llm-retry</code></td><td>重复调用提醒、单工具超时、模型请求失败重试</td><td>防死循环、防挂死（需与业务修复分开计数）</td></tr>
          <tr><td>外部接入</td><td><code>mcp/mcp-client</code> · <code>mcp-manager</code><br><code>sdk/protocol</code> · <code>client</code> · <code>server</code></td><td>将外部 MCP 服务映射为工具；stdio JSON-RPC 外部驱动</td><td>嵌入自有 Web/IDE、连入工单与日志平台</td></tr>
          <tr><td>长程与协作</td><td><code>goal/goal-round-driver</code> · <code>schedule</code><br><code>subagent/*</code> · <code>team/agent-team</code></td><td>跨轮目标续跑、定时任务、子 Agent（含 Codex/ACP）、共享任务板</td><td>多阶段巡检、并行调研与任务分工</td></tr>
        </tbody>
      </table>
    `
  },
  {
    id: "A5",
    title: "A5 · 跨框架停止对照",
    subtitle: "Codex Stop Hook / 外部编排 vs DSH 插件（research/03-customize.md）",
    html: `
      <table class="appx-table">
        <thead><tr><th>路径</th><th>可控制部分</th><th>成本与边界</th></tr></thead>
        <tbody>
          <tr><td>共享领域工具</td><td>Core 拒绝非法候选，服务端拦截交付</td><td>已有基础，仍需独立检查业务语义</td></tr>
          <tr><td>Codex Stop Hook</td><td>官方说明支持返回 <code>decision=block</code> 与 <code>reason</code> 触发续跑，需检查 <code>stop_hook_active</code></td><td>较低；需本机核对 CLI 版本、信任配置与异常路径，不单靠 Hook 判成功</td></tr>
          <tr><td>应用外部编排</td><td><code>turn/completed</code> 后重新验收，失败则在同线程发起下一回合</td><td>中等；跨 Harness 复用性最好，增加多回合协调成本</td></tr>
          <tr><td>DSH 原生插件</td><td>在同一 turn 内监听 <code>agent/turn-stopping</code> 并 <code>agent.steer</code>，可结合工具策略和预算</td><td>较高；需维护插件、预发布版本兼容及 <code>max-tokens</code> 黏性等语义</td></tr>
        </tbody>
      </table>
      <p class="appx-note">选择原则：只要求交付门禁时优先共享验收 + 外部编排；要研究单回合内部决策、动态工具集和细粒度观测时再引入 DSH 插件。</p>
    `
  },
  {
    id: "A6",
    title: "A6 · 路线与应急",
    subtitle: "15 分钟精简路线、演示快捷键与断网备用预案",
    html: `
      <div class="appx-grid2">
        <div class="appx-card">
          <h4>快捷键</h4>
          <ul class="appx-list">
            <li><code>→</code> / <code>Space</code>：下一步（逐步揭示）或下一页</li>
            <li><code>←</code>：上一步或上一页</li>
            <li><code>O</code>：打开 / 关闭 26 页缩略图总览</li>
            <li><code>N</code>：打开 / 关闭当前页中文讲者备注</li>
            <li><code>A</code>：打开 / 关闭本技术附录</li>
            <li><code>F</code>：进入 / 退出全屏播放</li>
            <li><code>R</code>：复位当前页交互状态 / 视频</li>
            <li><code>Esc</code>：关闭弹窗、备注或总览</li>
          </ul>
        </div>
        <div class="appx-card">
          <h4>15 分钟精简路线</h4>
          <p>保留 15 页：<code>1, 2, 4, 5, 6, 9, 11, 12, 14, 15, 17, 20, 21, 25, 26</code>。</p>
          <h4>离线与断网预案</h4>
          <ul class="appx-list">
            <li>整包零 CDN、零外网依赖、零后台服务要求。</li>
            <li>第 9 页视频若不可播，直接切换为 8 帧高清关键帧步进。</li>
            <li>第 21 页为离线真实事件回放，无需模型账号或 Key。</li>
            <li>若需本地 HTTP 启动：在 <code>presentation/deck/</code> 运行 <code>python3 -m http.server 8080</code>。</li>
          </ul>
        </div>
      </div>
    `
  }
];
