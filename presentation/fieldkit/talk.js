const pages = [];
const add = (title, source, body, notes, theme = "", time = 55) =>
  pages.push({ title, source, body, notes, theme, time });
const asset = (id) => globalThis.localImages?.[id] ?? "media/" + id + ".png";
const img = (id, css = "") =>
  '<img data-zoom src="' +
  asset(id) +
  '" alt="' +
  id +
  '" style="' +
  css +
  '">';
const fig = (id, boxes = [], w = 880) =>
  '<figure style="width:' +
  w +
  'px;max-width:100%">' +
  img(id, "width:100%;max-height:none;box-shadow:0 15px 48px #06153224") +
  boxes
    .map(
      ([l, t, x, y], i) =>
        '<div class="callout" data-crop="' +
        [l, t, x, y] +
        '" style="left:' +
        l +
        "%;top:" +
        t +
        "%;width:" +
        x +
        "%;height:" +
        y +
        '%"><b>' +
        (i + 1) +
        "</b></div>",
    )
    .join("") +
  "</figure>";
const split = (a, b, w = 51) =>
  '<div class="split" style="--left:' +
  w +
  '%"><div>' +
  a +
  "</div><div>" +
  b +
  "</div></div>";
const rows = (...rs) =>
  rs
    .map(
      ([a, b]) => '<div class="rule"><h3>' + a + "</h3><p>" + b + "</p></div>",
    )
    .join("");
const bands = (...rs) =>
  rs
    .map(
      ([a, b]) =>
        '<div class="band"><b>' + a + "</b><div>" + b + "</div></div>",
    )
    .join("");
const table = (...rs) =>
  '<table class="table">' +
  rs
    .map(
      (r, i) =>
        "<tr>" +
        r
          .split("|")
          .map((v) => (i ? "<td>" + v + "</td>" : "<th>" + v + "</th>"))
          .join("") +
        "</tr>",
    )
    .join("") +
  "</table>";
const box = (html) => "<pre>" + html + "</pre>";
const ctrl = (names, i, play = false) =>
  '<div class="controls">' +
  (play ? '<button class="play" data-c="play">▶ 播放</button>' : "") +
  names
    .map(
      (n, j) =>
        '<button class="' +
        (i === j ? "on" : "") +
        '" data-i="' +
        j +
        '">' +
        n +
        "</button>",
    )
    .join("") +
  "</div>";
const flow = (nodes, i, returnPath) =>
  '<div class="rail">' +
  nodes
    .map(
      (n, j) =>
        '<div class="node ' +
        (j === i ? "hot" : "") +
        '">' +
        n[0] +
        "<span>" +
        n[1] +
        "</span></div>",
    )
    .join("<em>→</em>") +
  '</div><div class="back"><b>' +
  (returnPath.startsWith("仅") || returnPath.startsWith("同") ? "" : "↑　") +
  returnPath +
  "</b></div>";
const note = (t) => '<div class="fine">' + t + "</div>";
const part = (a, b) => "<small>" + a + "</small><h2>" + b + "</h2>";
const seq = (n, f, init = 0) => ({ n, f, init });
add(
  "Beyond the Model",
  "产品研发部　·　技术分享",
  '<div class="cover"><div class="big">Beyond<br>the Model<span style="color:var(--accent)">.</span></div><h2>模型之外</h2><p style="font-size:31px">从一块积木开始，探索<br><b>Harness Engineering</b></p></div><img class="hero" src="' +
    asset("hero") +
    '"  alt="现代别墅">',
  "这座别墅由 1,122 件积木组成。今天拆开来看，模型靠什么把一句话变成可以操作、可以检查的东西。先看一个更难判断对错的例子。",
  "blue",
  30,
);
add(
  "读懂五页证明，花了多久？",
  "2026.12　／　Terence Tao 本人后记",
  split(
    '<div style="font:italic 292px/.98 Georgia;color:var(--accent)">5<span style="font:44px system-ui"> 页</span></div><p>AI 生成的不变子空间问题否定解</p>',
    '<small>TERENCE TAO　／　阅读录像</small><h2>接近一小时</h2><p>才理清证明的基本策略。</p><div class="rule"></div><h2>35 页</h2><p>陶哲轩随后写出的解释，把关键构造的动机补了回来。</p>',
    47,
  ),
  "陶哲轩把自己读这篇证明的过程录了下来。五页是原证明的长度，一小时是理解策略的时间，三十五页是他后来写的说明。数学工作还包括试算、核对和整理。下面独立看一个专门为这些环节设计的产品案例。",
  "dark",
);

add(
  "Open Math OS 给数学家准备了哪些工具？",
  "Open Math Model　／　平台能力",
  "<h3>每个研究项目有独立的云端计算环境，预装 100 多种数学和科学计算工具。</h3>" +
    '<div style="height:28px"></div>' +
    bands(
      [
        "研究资料",
        "研究者和 AI 共享项目文件、论文和讨论记录，能接着已有工作往下做。",
      ],
      [
        "计算与验证",
        "Python 运行数值实验，Lean 检查形式化证明，分别回答“样例对吗”和“证明成立吗”。",
      ],
      [
        "写作与协作",
        "用 LaTeX 修改论文源文件，团队成员能审阅公式、证明和对应的修改。",
      ],
      [
        "模型与分工",
        "按任务选择模型和推理深度，多个 Agent 可以并行探索不同解法。",
      ],
    ),
  "Open Math Model 是项目名，Open Math OS 是研究工作台。这里独立介绍官网列出的工具。数学家把材料放进同一个项目，模型可以运行计算、检查证明、修改论文，研究者仍要确认命题是否写对。把这些工具换成编辑器和测试，就很像我们的开发环境。",
  "",
  60,
);
add(
  "模型提出下一步，Harness 组织执行",
  "Codex　／　逻辑架构",
  '<div class="architecture"><div class="entry">用户在 Codex 提交任务 <em>↓</em> <span>修复页面上的删除功能</span></div>' +
    '<div class="runtime"><h2>Harness</h2><span>管理会话和执行循环</span><div><b>上下文</b>项目指令、代码、上一步结果</div><div><b>工具调度</b>检查权限，执行调用，收集反馈</div><div><b>结束条件</b>判断继续、完成或中断</div></div>' +
    '<div class="wire modelWire"><span>上下文与工具说明</span><i></i><i></i><span>回答或调用请求</span></div><div class="endpoint modelBox"><h3>模型</h3>建议修改代码、运行测试</div>' +
    '<div class="wire toolWire"><span>允许执行的操作</span><i></i><i></i><span>代码差异、测试结果</span></div><div class="endpoint toolBox"><h3>工作区与工具</h3>文件、终端、浏览器</div></div>' +
    note(
      "一次测试失败后，Harness 把断言结果交还给模型。模型据此提出下一次修改。",
    ),
  "从左边开始读。Codex 是用户使用的产品，里面的 Harness 把任务、项目规则和可用工具发给模型。模型返回的是调用请求。Harness 核对权限并在工作区执行，再把工具结果带回下一次请求。右上角负责提出动作，右下角才真正改动文件。",
  "dark",
  80,
);
add(
  "同一套工作方式，换成研发工具",
  "工作流类比　／　数学 → 编程",
  table(
    "环节|数学工作台|Codex 工作区",
    "读取材料|论文、文献和定理库|代码、组件库和 AGENTS.md",
    "执行操作|运行 Python 脚本|修改 Vue 组件并启动浏览器",
    "核对结果|Lean 检查形式化证明|断言 DOM 中保留的行",
    "交付变更|论文与证明文件|代码差异与回归测试",
  ) + note("检查的保证范围不同。浏览器用例通过，只说明这条路径符合预期。"),
  "对应来看，数学家会保留证明文件，开发者会保留可重跑的用例。它们都让下一位接手者有机会复核。我们拿一个很小的 Vue 问题试一次。",
  "",
  40,
);
const cart = ["cart", "sku", "id"];

add(
  "Vue 采购清单有个误删问题",
  "编程案例　／　独立浏览器实测",
  seq(2, (i) =>
    split(
      fig(cart[i], i ? [] : [[81, 53, 14, 17]], 820),
      part(
        "场景　／　给积木店维护采购页面",
        i ? "删了 B，A 也没了。" : "两笔采购，买了同款积木。",
      ) +
        "<p>采购员分两次添加同款积木。商品编码都是 TAN，清单用 A、B 区分两笔记录。</p>" +
        "<h3>" +
        (i ? "交给 Codex 的修复要求" : "采购员只想取消第二笔。") +
        "</h3>" +
        "<p>" +
        (i
          ? "只删除点中的那一行。用浏览器验证，同款的另一行必须保留。"
          : "点击 B 行的删除按钮，A 行应该保留。") +
        "</p>" +
        ctrl(["原始清单", "点击删除 B"], i),
      56,
    ),
  ),
  "假设我们负责一家积木店的 Vue 采购系统。采购员报了一个问题，同一款商品买两次，取消一笔会把另一笔也删掉。点删除 B 看复现。这里是专门构造的浏览器案例。下一页把这条需求变成能重复运行的断言。",
  "",
  55,
);
add(
  "把“别删错”写成一条浏览器断言",
  "Playwright　／　同一用例，两次运行",
  seq(2, (i) =>
    split(
      "<small>①　点击 B，再读出剩下的行</small>" +
        box(
          "await page.locator('button').nth(1).click()\nconst rows = await page.locator('code')\nassert.deepEqual(await rows.allTextContents(),\n  ['TAN / A'])",
        ) +
        '<div style="height:34px"></div><small>②　' +
        (i ? "按行号过滤，只移除 B" : "按商品过滤，A 和 B 一起被移除") +
        "</small>" +
        box(
          '<span class="red">− rows.filter(r => r.sku !== row.sku)</span>' +
            (i
              ? '\n<span class="lime">+ rows.filter(r => r.id  !== row.id)</span>'
              : ""),
        ),
      fig(cart[i + 1], [], 635) +
        '<h3 style="margin-top:23px"><em>' +
        (i ? '通过　[ "TAN / A" ]' : "失败　实际读到 [ ]") +
        "</em></h3>" +
        ctrl(["复现错误", "改一行，再测"], i) +
        note("Harness 负责执行用例、回传差异。模型据此改代码。"),
      53,
    ),
  ),
  "先读第一行代码，强调点击由浏览器真实执行。把预期和实际数组交还给编程 Agent，它就有依据检查过滤条件。点改一行，原用例再次运行，只剩 A。代码为等价节选，页面来自两次浏览器操作，这段没有声称由模型自主修复。下一步把同样的方法移到三维场景。",
  "dark",
  80,
);
const levels = [
  ["Model", "生成积木数据", "给出一块蓝色 2×4 的坐标。"],
  ["Tools", "写入场景", "调用放置工具，世界状态发生变化。"],
  ["Feedback", "读取反馈", "拿到碰撞位置，修正坐标再提交。"],
  ["Guardrails", "约束交付", "独立验收未通过，任务不能标成成功。"],
];
add(
  "把代码换成积木，执行循环仍然适用",
  "概念示意　／　四层能力",
  seq(4, (i) =>
    split(
      img("single"),
      levels
        .map(
          ([k, a, b], j) =>
            '<div class="rule" style="opacity:' +
            (j > i ? 0.45 : 1) +
            '"><h3><em>' +
            k +
            "</em>　" +
            a +
            "</h3>" +
            (j === i ? "<p>" + b + "</p>" : "") +
            "</div>",
        )
        .join("") + ctrl(["生成", "操作", "观察", "验收"], i, true),
      48,
    ),
  ),
  "播放四层能力。零件库对应组件，场景查询对应 DOM，截图对应浏览器，几何检查像基础测试，图纸还要靠业务用例。接下来有三次实际工程改动，分别改了领域环境、产品入口和停止流程。",
  "",
  45,
);

function bridge(title, from, to, prior, request, build, notes) {
  add(
    title,
    from + "　→　" + to,
    '<div class="handover"><div><small>已经做到　／　' +
      from +
      "</small><h3>" +
      prior +
      "</h3></div><div><small>新的需求</small><h2>" +
      request +
      "</h2></div><div><small>接下来　／　" +
      to +
      "</small><h3>" +
      build +
      "</h3></div></div>",
    notes,
    "blue",
    40,
  );
}
bridge(
  "第一阶段　让 Codex 学会搭积木",
  "编程工作区",
  "Extend",
  "有了代码、浏览器和测试，Agent 能修改页面，也能检查结果。",
  "换到三维世界，怎样让它实际搭出一座别墅？",
  "把零件库、场景操作和结构检查接给 Codex，在网页里看搭建过程。",
  "延续采购清单的例子，先给 Agent 一个真正可操作的对象。积木有位置和支撑规则。我们先在 Codex 外围建设这个世界，再看它搭起来是什么样。",
);
const counts = [0, 236, 466, 664, 933, 1000, 1018, 1122],
  phases = [
    "空场地",
    "场地、步道与泳池",
    "一层门窗和外墙",
    "内墙与露台楼板",
    "二层与屋顶",
    "修正后的露台细部",
    "泳池设施与躺椅",
    "花坛、树木与绿篱",
  ];
add(
  "从空地搭起一座现代别墅",
  "EXTEND　／　按实测批次重绘",
  seq(8, (i) =>
    split(
      img("v" + counts[i]),
      '<small>CODEX　×　BRICKLAB CLI</small><h3>“帮我搭建一座带花园和<br>游泳池的现代别墅。”</h3><div class="digits" style="margin:30px 0 10px">' +
        counts[i].toLocaleString("en-US") +
        ' <span style="font-size:36px">件</span></div>' +
        phases[i] +
        ctrl(counts, i, true) +
        note("场景快照等间隔回放，可点件数定位。"),
      53,
    ),
  ),
  "点播放，让大家先看建筑长出来。每一步对应一批已经落地的积木。Codex 可以自己写生成脚本，并不需要为每块请求一次模型。停在 933 件，这里其实遇到过一次错误。",
  "",
  60,
);
const arch = (k) =>
  flow(
    [
      [
        ["Codex", "读取 AGENTS.md"],
        ["CLI", "batch · inspect"],
        ["场景服务", "执行 Core 规则"],
        ["Web", "渲染最新场景"],
      ],
      [
        ["Studio", "输入与选中件"],
        ["App Server", "Codex 循环"],
        ["产品宿主", "执行领域工具"],
        ["场景服务", "写入 Studio 场景"],
      ],
      [
        ["官方入口", "桌面或 dsh"],
        ["Cordis", "装配所选插件"],
        ["Agent Loop", "请求与工具调度"],
        ["P5 插件", "监听停止事件"],
      ],
    ][k],
    [1, 2, 3][k],
    [
      "CLI 将结构化结果返回 Codex　·　场景服务通过 SSE 通知 Web",
      "工具结果经 JSON-RPC 返回循环　·　Studio 订阅 SSE",
      "验收失败时把差异放回同一回合，官方循环再检查队列",
    ][k],
  );

add(
  "我们给 Codex 接上了一个积木世界",
  "Extend　／　命令与源码节选",
  seq(
    2,
    (i) =>
      arch(0) +
      split(
        '<div class="sourceTabs">' +
          ctrl(["CLI 工具", "Core 源码"], i) +
          "</div><h3>" +
          (i ? "先改副本，失败就返回原场景" : "把操作写成 Codex 可调用的命令") +
          "</h3><p>" +
          (i
            ? "整批编辑落在 next 上。发现碰撞时，返回原来的 current 和具体错误。"
            : "AGENTS.md 指向搭建指南。Codex 查询场景、批量提交，再检查结构和截图。") +
          "</p>",
        i
          ? box(
              'let next = current.slice();\nconst rejected = (errors: Issue[]) =>\n  ({ ok: false, <span class="lime">scene: current</span>, errors });\n// … 应用编辑后检查最终状态\nconst errors = validate(next);\n// … 进入拒绝分支\nreturn rejected(errors);',
            ) + note("packages/core/index.ts　·　apply 函数节选，省略分支条件")
          : box(
              'pnpm -s brick catalog\npnpm -s brick inspect\n<span class="lime">pnpm -s brick batch terrace.json</span>\npnpm -s brick validate\npnpm -s brick render villa.png',
            ) + note("packages/cli/main.ts　·　命令示例，批量输入为编辑数组"),
        43,
      ),
  ),
  "先看工具。指南解释坐标和支撑，CLI 提供命令，场景服务把结果返回给 Codex，同时通过 SSE 通知网页。点 Core 源码。注意 current 和 next。只在副本里试改，普通批量编辑碰撞时返回旧场景，错误列表仍会带回冲突 ID 和格点。下一页看这条分支在真实服务里如何发生。",
  "dark",
  80,
);
add(
  "四处碰撞，整批 67 件都没有写入",
  "EXTEND　／　场景服务复现",
  seq(2, (i) =>
    split(
      fig(i ? "web" : "rejected", i ? [] : [[78.5, 28, 21, 12]], 875),
      part(
        i ? "复现　／　最终画面" : "复现　／　第五批",
        "" + (i ? "933 → 1,000 → 1,122" : "933 → 933"),
      ) +
        "<p>" +
        (i
          ? "把横条沿 X 轴外移一格，整批写入。再添泳池设施与绿化，几何检查通过。"
          : "露台横条与屋顶重叠。检查返回冲突对象与格点，旧场景保持完整。") +
        "</p>" +
        box(
          i
            ? "batch   +67   →  1,000\n         +18   →  1,018\n        +104   →  1,122"
            : "COLLISION   slat_1892\n[18, 12, 5]  ×  roof_1800",
        ) +
        ctrl(["查看拒绝", "修正后"], i),
      60,
    ),
  ),
  "放大日志。新采集按原来的偏移复现了碰撞，操作序号与原始会话不同。原记录里 Codex 用 inspect 核对仍有 933 件，再改脚本重提。工具把具体格点带回来，比一句搭建失败有用得多。",
  "",
  65,
);

bridge(
  "第二阶段　把 Codex 接进积木工作区",
  "Extend",
  "Embed",
  "在 Codex 里说出需求，网页能实时显示积木怎样搭起来。",
  "用户想直接点中一朵花，说“把这朵换成紫色”。",
  "Studio 把选中件的编号交给 Codex，在原页面显示修改结果。",
  "上一阶段人要在 Codex 和网页之间切换。这次产品自己知道用户点中了什么，可以直接把这个信息随请求交给 Agent。执行循环依然由 Codex 提供。",
);
add(
  "在 Studio 里，用户只说“这朵花”",
  "EMBED　／　真实 Codex 任务",
  seq(2, (i) =>
    split(
      fig(
        i ? "turn" : "pick",
        [
          [6, 79, 16, 11],
          [67, 7, 32, 86],
        ],
        880,
      ),
      part("场景选择　→　对话上下文", "“把这朵花换成紫色。”") +
        "<p>① 点选花坛中的红色积木，工作区取得 <code>flower_1972</code>。</p><p>② 发送时，Studio 把选中件交给 Codex。执行过程就在对话旁边。</p>" +
        ctrl(["点选与输入", "任务完成"], i),
      60,
    ),
  ),
  "指向左下角选中件，再点任务完成。实际输入还要求保留位置和编号、其他地方不动并检查结构。用户不用把坐标抄给 Agent。这里是一轮刚在隔离场景上跑过的 App Server 任务。",
  "",
  55,
);
add(
  "1,122 件里，只改了选中的那一件",
  "EMBED　／　同回合结果与局部重绘",
  seq(3, (i) =>
    split(
      i === 2
        ? fig("inspect", [[70, 46, 28, 39]], 853)
        : img(i ? "purple" : "red", "height:580px"),
      "<small>flower_1972　／　[2, 2, 30]</small>" +
        rows(
          ["01　读取场景", "确认编号、颜色和原位置。"],
          ["02　批量编辑", "同批移除并放回同编号紫色件，总件数不变。"],
          ["03　几何检查", "0 个错误。另比对前后数据，其余 1,121 件未变。"],
        ) +
        ctrl(["改前", "改后", "展开真实调用"], i),
      59,
    ),
  ),
  "点改后，看左侧红花。再点展开真实调用，点图放大读 remove 和 place。单看数量不变无法证明只改了一件，所以另外按 ID 比对了前后场景。局部图是把实际变更在同一机位重绘的结果。",
  "dark",
  65,
);
add(
  "App Server 管循环，Studio 执行积木工具",
  "EMBED　／　系统结构",
  arch(1) +
    bands(
      [
        "传入工具定义",
        "宿主用 dynamicTools 描述工具。模型选择调用，App Server 发出 item/tool/call。",
      ],
      [
        "回传执行结果",
        "宿主调用 brick_batch 等领域工具，经标准输入输出上的 JSON-RPC 应答。",
      ],
      [
        "保留两种状态",
        "线程保存对话，场景保存积木。取消会中断后续执行，已写入的编辑仍然保留。",
      ],
    ),
  "顺着第二个箭头读。服务端进程接到工具调用，去操作 Studio 的独立场景，并把结果交回 Codex。浏览器收到的执行事件和场景更新走 SSE。产品掌握交互和工具，但还没改变何时结束。",
  "",
  75,
);

bridge(
  "第三阶段　让系统在交付前检查一次",
  "Embed",
  "Customize",
  "Studio 能把选中件交给 Agent，展示它调用了哪些工具、改了什么。",
  "如果模型说“完成了”，但其实漏了一步检查呢？",
  "在 DeepSeek Harness 里装入插件。每次准备结束时，系统都检查现场，失败时可以要求继续修复。",
  "工具已经在了，但调用验收工具依赖模型的选择。我们这次改变的是检查的触发时机。这里选 DSH 来验证同一回合的停止监听，Codex 也能研究外部编排。",
);
add(
  "DeepSeek Harness 是什么？",
  "CUSTOMIZE　／　官方桌面端实拍",
  split(
    fig(
      "desktop",
      [
        [1, 18, 18, 8],
        [32, 7, 57, 32],
        [35, 90, 54, 6.5],
      ],
      912,
    ),
    '<small>DSH　／　开源 Agent 运行环境</small><h3>桌面端与 dsh 命令行<br>都能启动 Agent。</h3><div style="height:22px"></div>' +
      rows(
        ["①　插件", "给循环增加工具和规则。"],
        ["②　会话", "循环调模型、执行工具、回传结果。"],
        ["③　模型与权限", "模型提议动作，访问模式限定范围。"],
      ),
    62.5,
  ),
  "点黄色标注放大对应区域，点图可看整张截图。看左侧插件、中央任务、下方模型选择，三者是不同的东西。DeepSeek Harness 是开源 Agent 运行环境，模型只是它调用的服务之一。这张图来自早期桌面受控测试，当时特意要求模型直接提交。看一下桌面里装了什么。",
  "",
  80,
);
add(
  "两个 BrickLab 插件，各自解决一个问题",
  "DSH 桌面端　／　插件页实拍",
  split(
    fig(
      "plugins",
      [
        [25, 81, 72, 9],
        [25, 90, 72, 9],
      ],
      903,
    ),
    "<small>已安装插件　／　点黄框看局部</small>" +
      rows(
        [
          "①　dsh-bricklab-p5",
          "注册领域工具，额外监听停止事件。任务各用一份场景副本。",
        ],
        [
          "②　dsh-bricklab-villa",
          "早期插件。接入独立积木世界和渲染，模型可以调用 brick_accept。",
        ],
      ) +
      note("桌面端 0.2.1-rc.1 验证早期机制。下一页看 P5 怎样接到官方循环。"),
    62,
  ),
  "把图放大，定位底部两项。上面还可以调 Agent 循环、终端等官方能力。我们先用 villa 验证工具能工作，然后用 P5 介入停止。这次演示只关注 P5。",
  "dark",
  65,
);
add(
  "插件怎样进入官方执行循环",
  "DSH　／　固定源码 9e7a095",
  arch(2) +
    bands(
      [
        "加载",
        "profile 选择配置。插件包用 dsh.bundle.patch 指向 cordis.patch.yml，声明插入项。",
      ],
      [
        "装配",
        "Cordis 按依赖提供服务。插件在 apply(ctx) 里注册工具和事件监听器。",
      ],
      [
        "运行",
        "Agent Loop 调用模型适配器，调度工具，把结果写入会话，并在准备结束时通知插件。",
      ],
    ),
  "官方循环本身也按插件组织。桌面在插件页添加本地目录并启用，CLI 要装入目标 profile。安装依赖和启用插件是两步。Cordis 的 Context 是连接服务的对象，接下来讲的模型上下文是另一件事。",
  "dark",
  75,
);

add(
  "P5 插件在任务结束前做三件事",
  "dsh-bricklab-p5　／　停止回调",
  bands(
    [
      "01　检查现场",
      "DSH 发出 agent/turn-stopping 事件。插件读取当前场景，对照设计要求检查立柱位置。",
    ],
    [
      "02　处理失败",
      "关闭时只记录问题。开启时，插件用 agent.steer 把错位信息交给模型。",
    ],
    [
      "03　复核结果",
      "模型用 p5_batch 移柱后再次提交。复验合格且回合正常结束才算交付。",
    ],
  ) +
    '<div class="keyline">两种模式都会检查。<em>开关只决定发现错误后要不要继续修。</em></div>',
  "先看是谁发起检查。模型可以选择不用工具，但 DSH 准备结束时仍会通知我们的插件。插件只负责验收和反馈，修复由模型调用工具完成。本次对照最多反馈一次。",
  "",
  70,
);
add(
  "演示场景　凉棚的柱子往里偏了一格",
  "桌面端受控测试　／　同机位重绘",
  split(
    img("inset"),
    part("验收规则", "右前柱要和横梁末端齐平。") +
      "<p>现在，横梁比柱子多伸出一格。结构检查通过，立柱位置却不符合设计。</p>" +
      '<div class="postSketch"><b>当前</b><span class="beam insetPost"></span><b>要求</b><span class="beam"></span></div>' +
      note("演示中，两次都要求模型先提交，让插件遇到同一个错误。"),
    49,
  ),
  "看右前角的横梁。柱子支撑着它，只是往里缩了一格。下方侧视图标出正确位置。为了稳定观察插件，我们让模型先提交，收到反馈再修。这是一组受控机制验证。",
  "",
  50,
);
add(
  "强制验收开关改变了什么？",
  "DSH 桌面端　／　两次真实记录",
  seq(2, (i) =>
    split(
      fig(i ? "observer" : "off", [[66, 1, 33, 96]], 950),
      "<small>强制验收　／　切换历史结果</small>" +
        ctrl(["关闭", "开启"], i) +
        "<h2>" +
        (i ? "反馈一次，修复通过" : "回合结束，错柱保留") +
        "</h2><p>" +
        (i
          ? "插件把错位信息交给模型。模型移柱，插件复验通过，用户没有再发消息。"
          : "插件查出柱子偏了一格，记录失败后允许回合结束。模型没有再调用工具。") +
        "</p>" +
        '<div class="verdict">' +
        (i ? "✓　交付通过" : "×　交付未通过") +
        "</div>" +
        note("12 月 25 日 " + (i ? "10:40" : "10:30") + "　·　受控测试"),
      65.2,
    ),
  ),
  "先看关闭。看到右侧的验收失败，回合已经结束，立柱没动。再点开启，观察柱子移回横梁末端，右侧多了反馈、编辑和再次验收。点击黄框可放大。两张图来自同一天的桌面记录。这里只证明插件能在失败时把任务接回来，不能据此推断模型平时一定会漏检。",
  "dark",
  85,
);
add(
  "把“不能改坏什么”交给系统检查",
  "研发落点　／　设计建议",
  table(
    "工作区|让 Agent 看到|交付前独立检查",
    "iOS|模拟器截图和运行日志|切后台再回来，未提交的表单仍在",
    "Vue|浏览器与 DOM 中的行号|删除 B，同款的 A 仍然存在",
    "Java|接口响应和持久化记录|同一请求重试两次，只生成一笔订单",
  ) +
    '<div style="margin-top:50px"><h2>Extend 给工具。Embed 接产品。<br><em>Customize 把验收放进结束流程。</em></h2></div>',
  "回到开头的删除案例。先给 Agent 可操作的环境，再让它拿到可修正的反馈，最后把不能改坏的行为写成独立检查。工具、产品、运行机制可以按需要选择。主讲到这里结束，后面是技术附录。",
  "blue",
  60,
);

const platform = [
  [
    "上下文与会话",
    "工作区指令、@file 路径补全、其他会话的有界快照进入工作流。",
    "会话历史可以持久化、投影给界面，压缩插件为后续请求腾出空间。",
    "项目问答台能定位材料，保留查询与修改记录。",
  ],
  [
    "工具与文件",
    "read、edit 和 apply_patch 通过文件服务工作，后端可选本地或沙箱。",
    "编辑前读取策略检查内容是否仍然新鲜。审批策略决定工具是否放行。",
    "研发助手提交补丁前，可要求重新读取已被他人修改的文件。",
  ],
  [
    "执行与保护",
    "模型适配器连接 Provider，重试组件处理请求错误。",
    "可配置重复调用提醒、工具超时与取消。目标驱动插件可协调后续回合。",
    "修复助手可限制重复尝试，遇到冲突转人工。",
  ],
  [
    "接入与协作",
    "MCP 接外部工具，SDK 管理会话并订阅事件。",
    "团队与调度模块支持拆分任务、安排工作。能力取决于具体 profile。",
    "可以把观察台接到内部研发平台，定期运行只读巡检。",
  ],
];
add(
  "同一套插件机制还能接到哪里？",
  "附录 A　／　官方源码与产品设想",
  seq(
    4,
    (i) =>
      ctrl(["上下文", "文件修改", "执行保护", "外部集成"], i) +
      part("DSH PACKAGES　／　0" + (i + 1), platform[i][0]) +
      '<div style="height:30px"></div>' +
      bands(
        ["接入点", platform[i][1]],
        ["可配置机制", platform[i][2]],
        ["产品设想", platform[i][3]],
      ) +
      note(
        "以固定源码为准。组件存在不代表默认启用，BrickLab 只接入其中一部分。",
      ),
  ),
  "依次点上下文和文件修改。一个改变模型看到的消息，另一个会写入磁盘。再看执行保护和外部接入。这里展示的是组合空间，BrickLab 只做了领域工具、注入、验收和观察。",
  "",
  75,
);
add(
  "场景修好后，回合仍可能中断",
  "附录 B　／　独立实验的中断与预算",
  split(
    part("桌面早期实测　／　单步上限 4,096", "验收差异　8 → 0") +
      "<p>停止前拦截一次，修复后复验通过。最终回合仍以 <code>max-tokens</code> 中断。</p>" +
      box('accepted = passed && !failed\n        && reason === "completed"'),
    rows(
      [
        "图纸实验的执行预算",
        "最多 8 次模型请求、3 次编辑、1 次反馈，90 秒触发取消。",
      ],
      [
        "输出预算",
        "每次至多 8,192 token，整轮 20,480。输出上限无法约束全部费用。",
      ],
      [
        "失败处理",
        "请求重试处理调用错误。业务修复要重新编辑并验收，耗尽预算就停止。",
      ],
    ),
    48,
  ),
  "旧记录确认 4096 配置已生效，但没有完整逐步用量，不能断言具体耗在哪里。图纸组使用不同预算。即便几何合格，回合中断也不能向用户报告正常完成。",
  "",
  55,
);
const score = (rs) => rs.filter((r) => r.accepted).length + " / " + rs.length;
add(
  "公开图纸后，六次都在首次停止前修好了",
  "附录 C　／　独立 CLI 图纸实验",
  table(
    "同一句需求|关闭强制验收 · 交付|开启强制验收 · 交付|开启组续跑",
    ...runs.map((rs, k) =>
      [
        k ? "公开图纸、规范和自检工具" : "首次停止前只有现场",
        ...["observe", "repair"].map((m) =>
          score(rs.filter((r) => r.mode === m)),
        ),
        rs
          .filter((r) => r.mode === "repair")
          .reduce(
            (s, r) => s + r.steps.filter((v) => v[0] === "steer").length,
            0,
          ) + " 次",
      ].join("|"),
    ),
  ) +
    '<div style="margin-top:55px">' +
    part("样本边界　／　每格仅三次", "模型主动自检，系统独立复核。") +
    "<p>公开组没有观察到开关改变交付结果。若模型漏检，强制反馈是否足以修好，仍待验证。</p></div>",
  "这是另一次 CLI 实验。拿掉右前柱，另定内退一格的图纸。两组都让模型自行修复，不要求先提交。先读第二行。六次都在编辑前看图，最后一次成功编辑后主动复验。第一行的拦截成立，但额外信息是混杂因素。不能用这十二次运行估算成功率，也不能把 Codex 与 DeepSeek 的模型差异说成 Harness 差异。",
  "dark",
  65,
);
add(
  "停止回调如何影响同一回合",
  "附录 D　／　P5 源码节选，省略日志与构造细节",
  split(
    box(
      'ctx.on("agent/turn-stopping",\n  ({ agent, turn, signal }) => {\n    // … 过滤无效回合，生成 report\n    if (report.ok || run.mode === "observe") return;\n    if (run.mode === "exhaust" ||\n        run.steers >= limits.steers)\n      return stop(agent, "repair-limit");\n    // … 将差异组成反馈消息\n    agent.steer(/* … */);\n  });',
    ),
    rows(
      [
        "循环内",
        "官方循环触发停止事件后，再查一次 inbox.nextStep。新消息让同一回合继续。",
      ],
      [
        "循环外",
        "也可以在 Codex 宿主外复验，再向同一线程发起新回合。需自行维护预算、取消和状态。",
      ],
      ["兼容性", "具体 Hooks 能否拦截要按目标版本验证。这里不作等价承诺。"],
    ),
    56,
  ),
  "按需要展开。源码在 runtime/p5/index.ts。对比两种扩展位置，功能可部分重叠，但状态管理的责任不同。",
  "dark",
  50,
);
add(
  "从一个工具名追到运行记录",
  "附录 E　／　源码索引",
  table(
    "入口|仓库相对路径",
    "领域引擎|experiments/bricklab/packages/core/index.ts",
    "插件配置|experiments/deepseek-harness/runtime/p5/cordis.patch.yml",
    "注册与监听|experiments/deepseek-harness/runtime/p5/index.ts",
    "独立验收|experiments/deepseek-harness/p2/gate.ts",
    "两轮记录|experiments/deepseek-harness/runtime/drawing/",
    "离线演示|presentation/fieldkit/events.js",
  ) + note("events.js 只保留演示所需字段。完整记录和校验脚本留在仓库。"),
  "需要追溯时打开原始证据。网页离线运行，不连接模型和本地服务。",
  "",
  25,
);
const sources = [
  ["陶哲轩　阅读录像", "https://www.youtube.com/watch?v=uMrZxpr8gWE"],
  [
    "陶哲轩　证明后记",
    "https://terrytao.wordpress.com/2026/12/15/a-motivated-explanation-of-the-negative-solution-to-the-invariant-subspace-problem/",
  ],
  ["Open Math Model　研究工作台", "https://www.openmathmodel.org/"],
  [
    "OpenAI　Codex 执行循环",
    "https://openai.com/index/unrolling-the-codex-agent-loop/",
  ],
  [
    "OpenAI　Harness engineering",
    "https://openai.com/index/harness-engineering/",
  ],
  ["DeepSeek　官方产品", "https://www.deepseek.com/en/harness/"],
  [
    "DSH　固定版本源码",
    "https://github.com/deepseek-ai/deepseek-harness/tree/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b",
  ],
  [
    "DSH　停止事件与队列检查",
    "https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/core/agent-loop/src/agent.ts#L375-L385",
  ],
];
const links = (items) =>
  items
    .map(
      ([a, b]) =>
        '<a target="_blank" rel="noopener noreferrer" href="' +
        b +
        '">' +
        a +
        "</a>",
    )
    .join("");
add(
  "原始资料与延伸阅读",
  "附录 F　／　外链需联网",
  split(links(sources.slice(0, 4)), links(sources.slice(4)), 47) +
    '<h2 style="margin-top:90px"><em>BrickLab</em>　／　Beyond the Model</h2>' +
    note("离线讲稿与素材说明见随包文件。按 Home 回封面，按 M 选页。"),
  "按需查阅原始出处。按 Home 返回封面。",
  "dark",
  15,
);
