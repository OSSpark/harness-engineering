/* Vector SVG Architecture & Diagram Builders (native inline SVG, zero Mermaid runtime) */
(function () {
  window.DECK_VISUALS = {};

  /* Shared isometric brick motif used in eyebrows */
  window.DECK_VISUALS.brickIcon = function (color) {
    color = color || "currentColor";
    return `<svg class="brick-ico" viewBox="0 0 36 28" aria-hidden="true">
      <polygon points="18,4 33,11 18,18 3,11" fill="${color}" fill-opacity="0.28" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="3,11 18,18 18,26 3,19" fill="${color}" fill-opacity="0.52" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="33,11 18,18 18,26 33,19" fill="${color}" fill-opacity="0.82" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="18" cy="10" rx="5.2" ry="2.6" fill="${color}" fill-opacity="0.95"/>
    </svg>`;
  };

  /* Unified 4-column architecture blueprint shared by Extend (10) & Embed (13) */
  window.DECK_VISUALS.unifiedArch = function (stage) {
    // stage: "extend" | "embed" | "customize"
    const isExt = stage === "extend";
    const isEmb = stage === "embed";
    const isCus = stage === "customize";

    const cLight = {
      ink: "#131B24", muted: "#5A6B7E", bg: "#FFFFFF", dimBg: "#ECEAE3",
      dimStroke: "#CBD2DA", cyan: "#0E7490", cyanBg: "#E6F4F7",
      green: "#047857", greenBg: "#E6F5EF", amber: "#B45309", amberBg: "#FDF3E2",
    };
    const p = cLight;

    const box = (x, y, w, h, title, sub, active, accent) => {
      const stroke = active ? (accent === "amber" ? p.amber : accent === "green" ? p.green : p.cyan) : p.dimStroke;
      const fill = active ? (accent === "amber" ? p.amberBg : accent === "green" ? p.greenBg : p.cyanBg) : p.bg;
      const sw = active ? 3.2 : 1.6;
      const tCol = active ? p.ink : p.muted;
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
        ${active ? `<rect x="${x}" y="${y}" width="8" height="${h}" rx="4" fill="${stroke}"/>` : ""}
        <text x="${x + w / 2}" y="${y + (sub ? h * 0.42 : h * 0.56)}" text-anchor="middle" font-size="22" font-weight="720" fill="${tCol}">${title}</text>
        ${sub ? `<text x="${x + w / 2}" y="${y + h * 0.72}" text-anchor="middle" font-size="16" fill="${p.muted}">${sub}</text>` : ""}
      </g>`;
    };

    const arrow = (d, active, color, label, lx, ly, dashed) => {
      const col = active ? color : "#BCC5CF";
      const sw = active ? 3.6 : 1.8;
      const mark = active ? (color === p.amber ? "arr-amber" : color === p.green ? "arr-green" : "arr-cyan") : "arr-dim";
      return `<g>
        <path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" ${dashed ? 'stroke-dasharray="8 6"' : ""} marker-end="url(#${mark})"/>
        ${label ? `<rect x="${lx - label.length * 6.4 - 10}" y="${ly - 15}" width="${label.length * 12.8 + 20}" height="24" rx="5" fill="#F6F4EF"/>
        <text x="${lx}" y="${ly + 3}" text-anchor="middle" font-size="16" font-weight="700" fill="${active ? color : p.muted}">${label}</text>` : ""}
      </g>`;
    };

    const colHeaders = [
      { x: 40, w: 300, t: "1 · 入口与交互" },
      { x: 420, w: 320, t: "2 · 执行循环与模型" },
      { x: 820, w: 350, t: "3 · 领域工具与协议" },
      { x: 1250, w: 340, t: "4 · 状态、验收与界面" },
    ];

    let inner = colHeaders.map(c =>
      `<rect x="${c.x}" y="12" width="${c.w}" height="480" rx="16" fill="rgba(19,27,36,0.025)" stroke="rgba(19,27,36,0.10)" stroke-dasharray="6 6"/>
       <text x="${c.x + c.w / 2}" y="46" text-anchor="middle" font-size="18" font-weight="700" fill="${p.muted}" letter-spacing="0.04em">${c.t}</text>`
    ).join("");

    // Column 1: Entry
    inner += box(65, 86, 250, 96, isEmb ? "BrickLab Studio" : "终端 / AGENTS.md", isEmb ? "三维选件 ID + 对话" : "搭建指南与自然语言", true, "cyan");
    inner += box(65, 224, 250, 96, isEmb ? "本机 Node 宿主" : "BrickLab 网页", isEmb ? "会话 · 任务 · 取消" : "Vue + Three.js 观察", isEmb || isExt, isEmb ? "cyan" : "green");
    inner += box(65, 360, 250, 88, isEmb ? "独立 Studio 存档" : "阶段一存档", isEmb ? "studio.json" : "state.json", isEmb, "green");

    // Column 2: Loop & Model
    inner += box(448, 92, 264, 118, isCus ? "dsh Agent Loop" : isEmb ? "Codex App Server" : "Codex 执行循环", isCus ? "Cordis 插件驱动" : isEmb ? "stdio JSON-RPC 双向" : "规划 · 写脚本 · 调终端", true, "cyan");
    inner += box(448, 258, 264, 108, isCus ? "turn-stopping 钩子" : "模型推理层", isCus ? "停止前监听 + steer" : "提出下一步工具请求", isCus, isCus ? "amber" : "");

    // Column 3: Domain Tools
    inner += box(850, 86, 290, 96, isExt ? "BrickLab CLI" : isEmb ? "dynamicTools (5)" : "dsh 插件工具 (4)", isExt ? "catalog/inspect/batch" : isEmb ? "item/tool/call 回调" : "drawing/inspect/batch/accept", true, "cyan");
    inner += box(850, 224, 290, 96, "Protocol + Zod", "32³ 网格 · 输入契约", isExt, isExt ? "cyan" : "");
    inner += box(850, 356, 290, 92, "Core 纯几何引擎", "碰撞 / 支撑 / 原子回滚", isExt || isEmb, "green");

    // Column 4: State, Gate & UI
    inner += box(1280, 86, 280, 96, "场景服务（唯一写入）", "POST /api · seq 计数", true, "green");
    inner += box(1280, 224, 280, 96, isCus ? "assessInset 验收" : "render / validate", isCus ? "图纸 v2 + 原件保护" : "Playwright PNG / 几何检查", true, isCus ? "amber" : isExt ? "cyan" : "");
    inner += box(1280, 356, 280, 92, "SSE /events 广播", "推送最新场景与日志", true, "green");

    // Connections
    if (isExt) {
      inner += arrow("M315 134 L448 151", true, p.cyan, "指南/任务", 381, 124, true);
      inner += arrow("M712 138 L850 124", true, p.cyan, "执行命令", 781, 114, false);
      inner += arrow("M995 182 L995 224", true, p.cyan, "", 0, 0, false);
      inner += arrow("M995 320 L995 356", true, p.green, "", 0, 0, false);
      inner += arrow("M1140 134 L1280 134", true, p.green, "HTTP POST", 1210, 116, false);
      inner += arrow("M1420 182 L1420 224", true, p.cyan, "", 0, 0, false);
      inner += arrow("M1420 320 L1420 356", true, p.green, "", 0, 0, false);
      inner += arrow("M1320 448 Q840 508 315 288", true, p.green, "SSE 全量场景推送", 820, 486, false);
      inner += arrow("M850 156 L712 172", true, p.cyan, "JSON/退出码", 781, 186, true);
    } else if (isEmb) {
      inner += arrow("M190 182 L190 224", true, p.cyan, "选中 ID", 240, 206, false);
      inner += arrow("M315 256 L448 148", true, p.cyan, "JSON-RPC", 382, 178, false);
      inner += arrow("M448 182 L315 282", true, p.amber, "tool/call", 386, 254, false);
      inner += arrow("M712 151 L850 134", true, p.cyan, "宿主分派", 781, 124, false);
      inner += arrow("M1140 134 L1280 134", true, p.green, "写入", 1210, 116, false);
      inner += arrow("M1420 182 L1420 356", true, p.green, "", 0, 0, false);
      inner += arrow("M1320 448 Q840 510 315 294", true, p.green, "SSE 场景 + 执行记录", 820, 488, false);
      inner += arrow("M190 320 L190 360", true, p.green, "", 0, 0, false);
    } else {
      inner += arrow("M315 134 L448 164", true, p.cyan, "需求+规范", 381, 132, false);
      inner += arrow("M712 164 L850 134", true, p.cyan, "工具调用", 781, 132, false);
      inner += arrow("M1140 134 L1280 134", true, p.green, "副本写入", 1210, 118, false);
      inner += arrow("M580 238 L580 286", true, p.amber, "停止前", 626, 265, false);
      inner += arrow("M712 340 L1280 278", true, p.amber, "独立验收", 1015, 294, false);
      inner += arrow("M1280 256 L712 316", true, p.amber, "失败 → steer", 1015, 256, true);
    }

    return `<svg viewBox="0 0 1630 508" role="img" aria-label="系统架构图">
      <defs>
        <marker id="arr-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${p.cyan}"/></marker>
        <marker id="arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${p.green}"/></marker>
        <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${p.amber}"/></marker>
        <marker id="arr-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#BCC5CF"/></marker>
      </defs>
      ${inner}
    </svg>`;
  };

  /* Slide 6: Model vs Harness dynamic sequence diagram */
  window.DECK_VISUALS.agentLoopSeq = function () {
    return `<svg viewBox="0 0 1680 540" role="img" aria-label="模型提出调用与 Harness 执行的边界时序图">
      <defs>
        <marker id="s-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#22D3EE"/></marker>
        <marker id="s-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#F59E0B"/></marker>
        <marker id="s-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#10B981"/></marker>
      </defs>
      <!-- Two sides background -->
      <rect x="30" y="16" width="600" height="500" rx="18" fill="rgba(148,163,184,0.06)" stroke="rgba(148,163,184,0.28)" stroke-width="2"/>
      <text x="330" y="64" text-anchor="middle" font-size="28" font-weight="750" fill="#F1F5F9">模型侧（无状态推理）</text>
      <text x="330" y="96" text-anchor="middle" font-size="19" fill="#9EB0C6">只读当前输入 · 不直接碰文件系统或终端</text>

      <rect x="690" y="16" width="960" height="500" rx="18" fill="rgba(34,211,238,0.07)" stroke="#22D3EE" stroke-width="2.5"/>
      <text x="1170" y="64" text-anchor="middle" font-size="28" font-weight="750" fill="#67E8F9">Harness 运行机制（执行与控制边界）</text>
      <text x="1170" y="96" text-anchor="middle" font-size="19" fill="#9EB0C6">上下文装配 · 权限与沙箱 · 工具执行 · 状态 · 预算 · 结束条件</text>

      <!-- Divider line -->
      <line x1="660" y1="20" x2="660" y2="516" stroke="#F59E0B" stroke-width="3" stroke-dasharray="10 8"/>
      <rect x="596" y="476" width="128" height="32" rx="6" fill="#0E1319" stroke="#F59E0B" stroke-width="1.5"/>
      <text x="660" y="498" text-anchor="middle" font-size="16" font-weight="700" fill="#FCD34D">通信协议边界</text>

      <!-- Step 1 -->
      <g data-step="1" class="revealed">
        <rect x="760" y="130" width="810" height="60" rx="10" fill="#18212C" stroke="#22D3EE" stroke-width="2"/>
        <text x="1165" y="168" text-anchor="middle" font-size="23" font-weight="650" fill="#F1F5F9">① 装配任务、规范、历史与工具 Schema → 发起请求</text>
        <path d="M760 160 L540 160" stroke="#22D3EE" stroke-width="4" marker-end="url(#s-cyan)"/>
      </g>

      <!-- Step 2 -->
      <g data-step="2">
        <rect x="90" y="210" width="450" height="60" rx="10" fill="#18212C" stroke="rgba(226,232,240,0.4)" stroke-width="2"/>
        <text x="315" y="248" text-anchor="middle" font-size="23" font-weight="650" fill="#F1F5F9">② 提出下一步工具调用建议</text>
        <path d="M540 240 L760 240" stroke="#F59E0B" stroke-width="4" marker-end="url(#s-amber)"/>
      </g>

      <!-- Step 3 -->
      <g data-step="3">
        <rect x="760" y="290" width="810" height="60" rx="10" fill="#18212C" stroke="#F59E0B" stroke-width="2"/>
        <text x="1165" y="328" text-anchor="middle" font-size="23" font-weight="650" fill="#FDE68A">③ 权限 / 沙箱 / 预算校验 → 真实执行工具（读写/测试/截图）</text>
      </g>

      <!-- Step 4 -->
      <g data-step="4">
        <path d="M760 398 L540 398" stroke="#22D3EE" stroke-width="4" marker-end="url(#s-cyan)"/>
        <rect x="760" y="368" width="810" height="60" rx="10" fill="#18212C" stroke="#22D3EE" stroke-width="2"/>
        <text x="1165" y="406" text-anchor="middle" font-size="23" font-weight="650" fill="#F1F5F9">④ 结构化结果 / 错误回填 → 再次请求模型（循环推进）</text>
        <rect x="90" y="368" width="450" height="60" rx="10" fill="#18212C" stroke="rgba(226,232,240,0.4)" stroke-width="2"/>
        <text x="315" y="406" text-anchor="middle" font-size="23" font-weight="650" fill="#F1F5F9">依据新证据继续决策</text>
      </g>

      <!-- Step 5 -->
      <g data-step="5">
        <rect x="760" y="444" width="810" height="54" rx="10" fill="rgba(16,185,129,0.16)" stroke="#10B981" stroke-width="2.5"/>
        <text x="1165" y="479" text-anchor="middle" font-size="23" font-weight="700" fill="#6EE7B7">⑤ 停止判据：验收通过 / 预算耗尽 / 用户取消 → 结束回合</text>
      </g>
    </svg>`;
  };

  /* Slide 8: Single brick illuminated 4 layers */
  window.DECK_VISUALS.fourLayerBrick = function () {
    return `<svg viewBox="0 0 640 520" role="img" aria-label="四层能力概念示意">
      <!-- Baseplate shadow -->
      <polygon points="320,470 560,360 320,250 80,360" fill="rgba(148,163,184,0.10)"/>
      <!-- Layer 1: Model -->
      <g data-step="1" class="revealed">
        <polygon points="320,420 510,334 320,248 130,334" fill="#1E293B" stroke="#94A3B8" stroke-width="2.5"/>
        <polygon points="130,334 320,420 320,464 130,378" fill="#152030" stroke="#94A3B8" stroke-width="2.5"/>
        <polygon points="510,334 320,420 320,464 510,378" fill="#243347" stroke="#94A3B8" stroke-width="2.5"/>
        <text x="320" y="346" text-anchor="middle" font-size="26" font-weight="750" fill="#F1F5F9">Model</text>
        <text x="530" y="410" font-size="19" fill="#9EB0C6">提出候选</text>
      </g>
      <!-- Layer 2: Tools -->
      <g data-step="2">
        <polygon points="320,336 510,250 320,164 130,250" fill="#0E3E4C" stroke="#22D3EE" stroke-width="2.8"/>
        <polygon points="130,250 320,336 320,380 130,294" fill="#092C36" stroke="#22D3EE" stroke-width="2.8"/>
        <polygon points="510,250 320,336 320,380 510,294" fill="#114C5C" stroke="#22D3EE" stroke-width="2.8"/>
        <text x="320" y="262" text-anchor="middle" font-size="26" font-weight="750" fill="#67E8F9">Tools</text>
        <text x="530" y="326" font-size="19" fill="#67E8F9">改变环境</text>
      </g>
      <!-- Layer 3: Feedback -->
      <g data-step="3">
        <polygon points="320,252 510,166 320,80 130,166" fill="#4A320A" stroke="#F59E0B" stroke-width="2.8"/>
        <polygon points="130,166 320,252 320,296 130,210" fill="#352406" stroke="#F59E0B" stroke-width="2.8"/>
        <polygon points="510,166 320,252 320,296 510,210" fill="#5E400E" stroke="#F59E0B" stroke-width="2.8"/>
        <text x="320" y="178" text-anchor="middle" font-size="26" font-weight="750" fill="#FCD34D">Feedback</text>
        <text x="530" y="242" font-size="19" fill="#FCD34D">暴露差异</text>
      </g>
      <!-- Layer 4: Guardrails -->
      <g data-step="4">
        <polygon points="320,168 510,82 320,-4 130,82" transform="translate(0,12)" fill="#073D2D" stroke="#10B981" stroke-width="3"/>
        <polygon points="130,82 320,168 320,212 130,126" transform="translate(0,12)" fill="#052C20" stroke="#10B981" stroke-width="3"/>
        <polygon points="510,82 320,168 320,212 510,126" transform="translate(0,12)" fill="#0B503B" stroke="#10B981" stroke-width="3"/>
        <!-- Studs -->
        <ellipse cx="260" cy="94" rx="22" ry="11" fill="#10B981" fill-opacity="0.8"/>
        <ellipse cx="380" cy="94" rx="22" ry="11" fill="#10B981" fill-opacity="0.8"/>
        <ellipse cx="320" cy="66" rx="22" ry="11" fill="#10B981" fill-opacity="0.8"/>
        <ellipse cx="320" cy="122" rx="22" ry="11" fill="#10B981" fill-opacity="0.8"/>
        <text x="320" y="106" text-anchor="middle" font-size="25" font-weight="800" fill="#ECFDF5">Guardrails</text>
        <text x="530" y="158" font-size="19" fill="#6EE7B7">判断交付</text>
      </g>
    </svg>`;
  };

  /* Slide 20: turn-stopping sequence animation SVG */
  window.DECK_VISUALS.stoppingFlow = function () {
    return `<svg viewBox="0 0 1120 620" role="img" aria-label="agent/turn-stopping 拦截与同回合续跑时序">
      <defs>
        <marker id="t-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#22D3EE"/></marker>
        <marker id="t-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#F59E0B"/></marker>
        <marker id="t-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#10B981"/></marker>
        <marker id="t-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#F43F5E"/></marker>
      </defs>

      <!-- Step 1 -->
      <g data-step="1" class="revealed">
        <rect x="40" y="34" width="420" height="74" rx="12" fill="#18212C" stroke="#22D3EE" stroke-width="2.5"/>
        <text x="250" y="68" text-anchor="middle" font-size="22" font-weight="720" fill="#F1F5F9">① 循环准备结束回合</text>
        <text x="250" y="95" text-anchor="middle" font-size="16" font-family="SF Mono, Menlo, monospace" fill="#9EB0C6">turnEnds &amp;&amp; inbox.nextStep.length === 0</text>
        <path d="M250 108 L250 156" stroke="#22D3EE" stroke-width="3.5" marker-end="url(#t-cyan)"/>
      </g>

      <!-- Step 2 -->
      <g data-step="2">
        <rect x="40" y="160" width="420" height="78" rx="12" fill="#18212C" stroke="#F59E0B" stroke-width="2.5"/>
        <text x="250" y="196" text-anchor="middle" font-size="22" font-weight="720" fill="#FCD34D">② 串行派发 agent/turn-stopping</text>
        <text x="250" y="224" text-anchor="middle" font-size="16" fill="#E2E8F0">插件调用 assessInset(scene) 独立验收</text>
      </g>

      <!-- Pass branch (Step 3) -->
      <g data-step="3">
        <path d="M460 199 L630 199" stroke="#10B981" stroke-width="3.5" marker-end="url(#t-green)"/>
        <text x="545" y="186" text-anchor="middle" font-size="17" font-weight="700" fill="#6EE7B7">通过</text>
        <rect x="636" y="160" width="430" height="78" rx="12" fill="rgba(16,185,129,0.14)" stroke="#10B981" stroke-width="2.5"/>
        <text x="851" y="195" text-anchor="middle" font-size="22" font-weight="720" fill="#6EE7B7">允许结束 → turn/end</text>
        <text x="851" y="223" text-anchor="middle" font-size="16" fill="#D1FAE5">仍须检查 reason.kind === "completed"</text>
      </g>

      <!-- Fail + Steer branch (Step 4) -->
      <g data-step="4">
        <path d="M250 238 L250 302" stroke="#F59E0B" stroke-width="3.5" marker-end="url(#t-amber)"/>
        <text x="315" y="275" font-size="17" font-weight="700" fill="#FCD34D">失败 &amp; 开关开</text>
        <rect x="40" y="308" width="420" height="84" rx="12" fill="rgba(245,158,11,0.16)" stroke="#F59E0B" stroke-width="2.5"/>
        <text x="250" y="346" text-anchor="middle" font-size="22" font-weight="720" fill="#FCD34D">③ 有预算 → agent.steer(差异)</text>
        <text x="250" y="375" text-anchor="middle" font-size="16" fill="#FEF3C7">注入修复反馈到当前回合待处理队列</text>

        <!-- Fail + Observe/Exhaust (right bottom) -->
        <path d="M460 350 L630 350" stroke="#F43F5E" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#t-red)"/>
        <text x="545" y="337" text-anchor="middle" font-size="16" font-weight="700" fill="#FDA4AF">关 / 耗尽</text>
        <rect x="636" y="308" width="430" height="84" rx="12" fill="rgba(244,63,94,0.14)" stroke="#F43F5E" stroke-width="2"/>
        <text x="851" y="346" text-anchor="middle" font-size="22" font-weight="720" fill="#FDA4AF">放行或取消任务</text>
        <text x="851" y="375" text-anchor="middle" font-size="16" fill="#FFE4E6">记录交付未通过（accepted = false）</text>
      </g>

      <!-- Loop re-check (Step 5) -->
      <g data-step="5">
        <path d="M250 392 L250 458" stroke="#22D3EE" stroke-width="3.5" marker-end="url(#t-cyan)"/>
        <rect x="40" y="464" width="600" height="92" rx="12" fill="rgba(34,211,238,0.14)" stroke="#22D3EE" stroke-width="2.5"/>
        <text x="340" y="502" text-anchor="middle" font-size="22" font-weight="720" fill="#67E8F9">④ 循环复查 inbox.nextStep → 同回合继续！</text>
        <text x="340" y="534" text-anchor="middle" font-size="17" fill="#E2E8F0">无需用户再说“继续”，模型收到反馈后再次修复并复验</text>
        <path d="M640 510 Q1090 510 1090 72 L470 72" fill="none" stroke="#22D3EE" stroke-width="3" stroke-dasharray="9 6" marker-end="url(#t-cyan)"/>
      </g>
    </svg>`;
  };
})();
