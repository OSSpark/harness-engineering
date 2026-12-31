const { villa, source, trial, samples, reports } = DATA;
const pages = [],
  page = (title, evidence, n, body, notes, theme = "", seconds = 60) =>
    pages.push({ title, evidence, n, body, notes, theme, seconds });
const pad = (x) => ("0" + x).slice(-2);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const url = (id) => window.PHOTOS?.[id] || "media/" + id + ".png";
const photo = (id, marks = [], w = 100) =>
  '<figure class="ui" style="width:' +
  w +
  '%"><img data-photo="' +
  id +
  '" src="' +
  url(id) +
  '" alt="' +
  id +
  '">' +
  marks
    .map(
      ([l, t, x, y], j) =>
        '<button aria-label="放大局部 ' +
        (j + 1) +
        '" class="pin" style="left:' +
        l +
        "%;top:" +
        t +
        "%;width:" +
        x +
        "%;height:" +
        y +
        '%" data-crop="' +
        [l, t, x, y] +
        '"><b>' +
        (j + 1) +
        "</b></button>",
    )
    .join("") +
  "</figure>";
const split = (a, b, w = 50) =>
  '<div class="split" style="--a:' +
  w +
  '%"><div>' +
  a +
  "</div><div>" +
  b +
  "</div></div>";
const rule = (title, p) =>
  '<div class="rule"><h3>' + title + "</h3><p>" + p + "</p></div>";
const lines = (...rs) =>
  rs
    .map(
      ([a, b]) =>
        '<div class="line"><b>' + a + "</b><div>" + b + "</div></div>",
    )
    .join("");
const grid = (...rs) =>
  "<table>" +
  rs
    .map(
      (r, j) =>
        "<tr>" +
        r
          .split("|")
          .map((x) => (j ? "<td>" + x + "</td>" : "<th>" + x + "</th>"))
          .join("") +
        "</tr>",
    )
    .join("") +
  "</table>";
const tabs = (i, names, play = false) =>
  '<div class="tabs">' +
  (play ? '<button class="play" data-do="play">▶ 播放</button>' : "") +
  names
    .map(
      (x, j) =>
        '<button class="' +
        (i === j ? "active" : "") +
        '" data-step="' +
        j +
        '">' +
        x +
        "</button>",
    )
    .join("") +
  "</div>";
const hint = (s) => '<div class="fine">' + s + "</div>";
const lead = (a, b, c = "") =>
  "<small>" + a + "</small><h2>" + b + "</h2>" + (c ? "<p>" + c + "</p>" : "");
const result = (s, ok = true) =>
  '<div class="result ' + (ok ? "ok" : "accent") + '">' + s + "</div>";
const code = (s) => "<pre>" + esc(s) + "</pre>";
function src(key, big = false) {
  const { path, rows } = source[key];
  const indent = Math.min(
    ...rows.map((r) => r[1].search(/\S/)).filter((x) => x >= 0),
  );
  return (
    '<div class="panel"><div class="file"><span>' +
    path +
    "</span>" +
    (big ? "" : '<button data-src="' + key + '">放大 ↗</button>') +
    '</div><pre class="src">' +
    rows
      .map(
        ([n, s, h], j) =>
          (j && n > rows[j - 1][0] + 1
            ? '<div class="omit"><i>⋯</i></div>'
            : "") +
          '<div class="' +
          (h ? "hi" : "") +
          '"><i>' +
          n +
          "</i><span>" +
          esc(s.slice(indent)) +
          "</span></div>",
      )
      .join("") +
    "</pre></div>"
  );
}
const lens = (name, fallback) =>
  '<div class="lens" data-view="' +
  name +
  '"><img src="' +
  url(fallback) +
  '" alt="场景参考图"><span>场景快照</span><button data-do="resetCamera" hidden>视角复位</button></div>';
const textAt = (
  x,
  y,
  t,
  size = 26,
  c = "var(--ink)",
  bold = 500,
  align = "middle",
) =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="' +
  align +
  '" style="font-size:' +
  size +
  "px;font-weight:" +
  bold +
  ";fill:" +
  c +
  '">' +
  esc(t) +
  "</text>";
const rect = (x, y, w, h, fill = "var(--fill)", line = "var(--line)", r = 9) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  fill +
  '" stroke="' +
  line +
  '" stroke-width="2"/>';
const arrow = (x, y, X, Y, on = false) =>
  '<path class="' +
  (on ? "hotpath" : "") +
  '" stroke="' +
  (on ? "var(--spot)" : "var(--mute)") +
  '" stroke-width="' +
  (on ? 4 : 2) +
  '" fill="none" d="M' +
  x +
  " " +
  y +
  "H" +
  X +
  "V" +
  Y +
  " l" +
  (X > x ? -11 : 11) +
  " -7 m" +
  (X > x ? 11 : -11) +
  " 7 l" +
  (X > x ? -11 : 11) +
  ' 7"/>';
const svg = (body, h = 458, cls = "map") =>
  '<svg class="diagram ' +
  cls +
  '" viewBox="0 0 1456 ' +
  h +
  '" role="img" aria-label="架构与数据流">' +
  body +
  "</svg>";
const maps = [
  [
    "产品入口",
    "用户目标与选择",
    "请求任务",
    "状态与进度",
    "Harness",
    "会话与上下文",
    "Agent Loop",
    "权限、预算与停止",
    "模型",
    "理解输入，建议动作",
    "工具与环境",
    "执行、保存、验证",
  ],
  [
    "Codex 客户端",
    "自然语言与项目",
    "发起搭建",
    "回复与说明",
    "Codex Harness",
    "AGENTS.md 与搭建指南",
    "Agent Loop",
    "命令执行与结果回填",
    "模型",
    "生成脚本与编辑方案",
    "BrickLab CLI",
    "场景服务 → Core → Web",
  ],
  [
    "BrickLab Studio",
    "选择对象与对话",
    "启动回合",
    "执行事件",
    "Codex App Server",
    "线程与动态工具定义",
    "Agent Loop",
    "工具请求与回合状态",
    "模型",
    "根据选中件提出调用",
    "Studio 宿主",
    "brick_* → 独立场景",
  ],
  [
    "DSH 客户端",
    "桌面端或 CLI",
    "发起任务",
    "会话事件",
    "DeepSeek Harness",
    "插件提供修复规范",
    "Agent Loop",
    "P5 停止前验收",
    "模型",
    "读图、编辑、主动检查",
    "BrickLab 插件",
    "场景副本与独立验收器",
  ],
];
function architecture(k) {
  const a = maps[k],
    dim = "var(--mute)",
    hot = "var(--spot)";
  function node(x, y, w, title, desc, lit) {
    return (
      rect(x, y, w, 143, "var(--fill)", lit ? hot : "var(--line)") +
      textAt(x + w / 2, y + 57, title, 32, lit ? hot : "var(--ink)", 670) +
      textAt(x + w / 2, y + 104, desc, 23, dim)
    );
  }
  function pair(x, X, y, u, v, lit) {
    return (
      arrow(x, y - 13, X, y - 13, lit) +
      arrow(X, y + 13, x, y + 13, lit) +
      textAt((x + X) / 2, y - 34, u, 22, lit ? hot : dim) +
      textAt((x + X) / 2, y + 52, v, 22, lit ? hot : dim)
    );
  }
  return svg(
    node(8, 151, 308, a[0], a[1], k === 2) +
      pair(316, 488, 222, a[2], a[3], k === 2) +
      rect(489, 24, 399, 397, "var(--paper)", hot, 13) +
      textAt(688, 88, a[4], 32, hot, 700) +
      [a[5], a[6], a[7]]
        .map(
          (s, i) =>
            rect(
              513,
              120 + i * 93,
              350,
              72,
              k === 3 && i === 2 ? hot : "var(--fill)",
              "none",
              5,
            ) +
            textAt(
              688,
              166 + i * 93,
              s,
              25,
              k === 3 && i === 2 ? "var(--paper)" : "var(--ink)",
              600,
            ),
        )
        .join("") +
      pair(889, 1100, 115, "上下文与工具", "回答或调用请求", k === 0) +
      node(1101, 44, 347, a[8], a[9], false) +
      pair(
        889,
        1100,
        330,
        k === 2 ? "item/tool/call" : "执行操作",
        k === 3 ? "结果与验收反馈" : "工具结果",
        k > 0,
      ) +
      node(1101, 259, 347, a[10], a[11], k > 0),
    445,
  );
}
const flow = (actors, events, i) => {
  const positions = actors.map(
    (_, j) => 142 + j * (1170 / (actors.length - 1)),
  );
  const row = 342 / events.length;
  return svg(
    actors
      .map(
        (a, j) =>
          rect(positions[j] - 129, 6, 258, 54) +
          textAt(positions[j], 42, a, 25, "var(--ink)", 600) +
          '<path d="M' +
          positions[j] +
          ' 60V426" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 6"/>',
      )
      .join("") +
      events
        .map(([a, b, s], j) => {
          const x = positions[a],
            X = positions[b],
            y = 77 + (j + 0.64) * row,
            w = Math.min(
              Math.abs(x - X) - 35,
              Math.max(170, s.length * 19 + 34),
            );
          return (
            '<g opacity="' +
            (j <= i ? 1 : 0.36) +
            '">' +
            arrow(x, y, X, y, j === i) +
            rect((x + X - w) / 2, y - 18, w, 36, "var(--paper)", "none", 0) +
            textAt(
              (x + X) / 2,
              y + 8,
              s,
              22,
              i === j ? "var(--spot)" : "var(--ink)",
              600,
            ) +
            "</g>"
          );
        })
        .join(""),
    440,
    "seq",
  );
};
function sequence(title, tag, actors, events, notes, theme = "night") {
  page(
    title,
    tag,
    events.length,
    (i) =>
      flow(actors, events, i) +
      '<div class="row"><div style="flex:0 0 auto">' +
      tabs(
        i,
        events.map((_, j) => pad(j + 1)),
        true,
      ) +
      '</div><h3 style="font-size:27px;padding-left:12px">' +
      events[i][3] +
      "</h3></div>",
    notes,
    theme,
    85,
  );
}
function intro(title, tag, k, what, need, build, notes) {
  page(
    title,
    tag,
    2,
    (i) =>
      i
        ? architecture(k) + tabs(i, ["需求", "接入位置"])
        : '<div class="intro"><small>已具备</small><h3>' +
          what +
          '</h3><h2 class="headline">' +
          need +
          "</h2><p>" +
          build +
          "</p></div>" +
          tabs(i, ["需求", "接入位置"]),
    notes,
    "night",
    55,
  );
}
function book(title, tag, items, notes) {
  page(
    title,
    tag,
    items.length,
    (i) =>
      split(
        '<div class="indexList">' +
          items
            .map(
              ([a], j) =>
                '<button data-step="' +
                j +
                '" class="' +
                (i === j ? "active" : "") +
                '"><em>' +
                pad(j + 1) +
                "</em>" +
                a +
                "</button>",
            )
            .join("") +
          '</div><p style="font-size:25px;margin:28px 0 0">' +
          items[i][2] +
          "</p>",
        items[i][1]
          .split("+")
          .map((x) => src(x))
          .join('<div style="height:17px"></div>'),
        30,
      ),
    notes,
    "night",
    90,
  );
}
const introText =
  "围绕同一座别墅，我们在三个地方写了代码。第一处让 Agent 能动手，第二处让产品知道用户指的是哪一件，第三处在它说完工前检查现场。";
page(
  "Beyond the Model",
  "产品研发部　/　技术分享",
  1,
  () =>
    '<div class="hero">' +
    lens("cover", "v1122") +
    '</div><div class="title"><small>BRICKLAB　 /　 HARNESS ENGINEERING</small><div class="big">Beyond<br>the Model<em>.</em></div><h2>模型之外</h2><p>从一块积木开始，探索 Harness Engineering</p></div>',
  introText,
  "",
  30,
);
page(
  "理解一篇五页的证明",
  "Terence Tao　/　2026.12　本人后记",
  1,
  () =>
    split(
      '<div class="paperStack">' +
        Array.from(
          { length: 5 },
          (_, i) =>
            '<div style="transform:rotate(' +
            (i * 5 - 11) +
            'deg)"><b>0' +
            (i + 1) +
            "</b><i></i><i></i><i></i><i></i><i></i><i></i><strong>∃ M ⊂ H</strong><i></i><i></i><i></i></div>",
        ).join("") +
        "</div>" +
        hint("概念图　·　AI 生成的不变子空间问题否定解"),
      "<small>数学家怎样核对一项 AI 成果</small>" +
        lead(
          "阅读原文",
          "接近一小时",
          "陶哲轩读到这个时候，才理清证明的基本策略。",
        ) +
        '<div class="rule"></div>' +
        lead("写下解释", "35 页", "他把构造背后的动机和中间步骤重新展开。"),
      46,
    ),
  "陶哲轩把读证明的过程录了下来。他在后记里说，五页原文非常紧凑。判断一个专业结果，需要看定义、推导和证据。接下来独立看一个为数学研究准备的工作台。没有把录像里的具体软件认定为 Open Math OS。",
  "",
  50,
);
page(
  "数学家的 AI 工作台准备了什么？",
  "Open Math OS　/　官网产品示例",
  1,
  () =>
    split(
      photo("math", [
        [25, 23, 49, 34],
        [75, 3, 22, 39],
      ]) + hint("Open Math Model 项目　·　团队共享文件、对话和计算环境。"),
      lead("每个项目都有云端计算环境", "100 多种预装工具") +
        '<div style="height:28px"></div>' +
        rule("Python · SageMath", "计算样本，寻找反例。") +
        rule("Lean · Mathlib", "检查形式化证明，定位尚未完成的证明目标。") +
        rule("LaTeX", "把结论和证明写进可审阅的论文源文件。"),
      58,
    ),
  "点黄框看计算脚本、证明文件和论文修改。工作台允许选择模型和推理深度，也支持多个 Agent 并行探索。举出很多样例仍不能证明一个一般结论，形式化命题是否写对也需要人判断。",
  "",
  70,
);
page(
  "开发者需要的也是一套工作环境",
  "数学研究　→　软件研发",
  1,
  () =>
    grid(
      "工作环节|Open Math OS|Codex 工作区",
      "读取材料|论文、笔记和定义|代码库、组件和 AGENTS.md",
      "改变对象|修改证明文件|编辑源文件、应用补丁",
      "执行与观察|运行 Python|运行终端命令、打开浏览器",
      "复核结果|Lean 检查形式化证明|编译、测试、检查界面行为",
    ) + result("一次 Codex 任务，可能包含多次模型请求和多次工具执行。"),
  "把同一项专业工作拆成材料、动作、反馈和检查。数学证明与软件测试的保证范围不同，能迁移的是组织工作的思路。下一页把 Codex 产品内部的角色拆开。",
  "",
  45,
);
page(
  "模型提出下一步，Harness 组织执行",
  "逻辑架构　/　01",
  1,
  () =>
    architecture(0) +
    hint(
      "Agent 是模型在这套运行机制和工作环境中，围绕目标反复行动形成的执行主体。",
    ),
  "从左侧的产品入口走到中间。Harness 组装上下文，模型返回回答或调用意图。下方的工作区接到允许执行的操作，产生真实结果。接下来三个阶段都会回到这张图，观察我们把代码加在哪里。",
  "night",
  70,
);
sequence(
  "一条用户消息，怎样变成多次执行？",
  "Agent Loop　/　概念时序",
  ["产品", "Harness", "模型", "工具与环境"],
  [
    [0, 1, "提交修复需求", "产品传入用户目标和当前项目。"],
    [1, 2, "组装上下文", "加入项目指令、工具定义和现场信息。"],
    [2, 1, "请求运行测试", "模型返回调用意图，测试还没有执行。"],
    [1, 3, "核对权限并执行", "宿主检查权限和参数，启动浏览器。"],
    [3, 1, "返回实际值", "浏览器读到空数组，预期应保留 A。"],
    [1, 2, "带上失败信息", "同一回合里，模型有了修正方案的依据。"],
    [2, 1, "提出修改方案", "有新调用则继续，准备结束时再检查终态。"],
  ],
  "点播放。这里每行是一个公开消息或程序动作，时序是概念图。真正有价值的反馈是期望保留 A、实际却为空。下一页看刚做过的真实任务。",
);
const diagnosis = [
  "浏览器复现：删掉 B，列表变空。",
  "组件按商品编码比较，两行都是 TAN。",
  "把匹配条件改成行号，保留同款的另一行。",
  "浏览器重跑，读到的剩余行只有 A。",
];
page(
  "Vue 采购清单，为什么删一行会丢两行？",
  "Codex App Server　/　真实受控回合",
  5,
  (i) =>
    split(
      '<div id="cart"></div>' +
        hint(
          "Vue 组件在本页运行。可直接点 B 行删除，再用下方步骤还原本次实验。",
        ) +
        tabs(i, ["原始", "复现", "读代码", "修改", "复测"], true),
      lead(
        "同款商品 TAN　·　两笔采购 A 和 B",
        i ? diagnosis[i - 1] : "采购员想取消第二笔。",
        i ? "" : "任务要求只删除 B，并用浏览器确认 A 还在。",
      ) +
        (i
          ? code(
              i === 2 || i === 3
                ? trial.log[i - 1].result.split("\n")[3].trim()
                : 'expected  ["A"]\nactual    ' +
                    JSON.stringify(trial.log[i - 1].result.actual),
            )
          : "") +
        '<div class="logs" style="margin-top:24px">' +
        trial.log
          .map(
            (e, j) =>
              '<button data-step="' +
              (j + 1) +
              '" class="' +
              (i === j + 1 ? "active" : "") +
              '"><code>' +
              pad(j + 1) +
              "</code>" +
              e.tool +
              '<b style="margin-left:auto">' +
              ["FAIL", "读取组件", "sku → id", "PASS"][j] +
              "</b></button>",
          )
          .join("") +
        "</div>" +
        hint("受控工具只允许读取、切换比较字段和浏览器测试。"),
      47,
    ),
  "先点 B 的删除按钮，观察 A 一起消失。按 R 后播放。真实 App Server 回合里，Codex 按要求先复现再修复，编辑工具只允许选择 sku 或 id。四条记录来自 trial.json。这里重放结果并实际运行本地组件，不访问模型。",
  "",
  95,
);
page(
  "从生成方案到可靠交付",
  "四层能力　/　概念模型",
  4,
  (i) =>
    split(
      '<div class="stack">' +
        ["Model", "Tools", "Feedback", "Guardrails"]
          .map(
            (x, j) =>
              '<button class="' +
              (j === i ? "active" : "") +
              '" style="width:' +
              (100 - 9 * j) +
              '%" data-step="' +
              j +
              '">' +
              pad(j + 1) +
              "　" +
              x +
              "</button>",
          )
          .reverse()
          .join("") +
        "</div>",
      lead(
        "能力层　" + pad(i + 1),
        [
          "提出一个修改",
          "让修改真正生效",
          "取得可以定位的反馈",
          "独立决定能否交付",
        ][i],
        [
          "模型建议把过滤条件从商品编码换成行号。",
          "编辑器实际写入改动，浏览器执行点击。",
          "预期留下 A，实际为空。这条差异进入下一次请求。",
          "在最新版本上重跑检查，失败就拒绝交付或要求修复。",
        ][i],
      ) + tabs(i, ["生成", "操作", "反馈", "约束"], true),
      50,
    ),
  "四层说的是能力。后面的三个阶段说工程师从哪里介入。比如在第一阶段，工具层已经能拒绝不合法的写入。",
  "",
  55,
);

intro(
  "01　Extend　让 Codex 学会搭积木",
  "编程工作区　→　专业领域",
  1,
  "Codex 会改代码、运行命令，也能根据报错调整方案。",
  "把代码仓库换成积木世界，它要怎样动手？",
  "给它零件库、编辑工具、真实场景和结构规则。",
  "点接入位置。右下角换成 BrickLab，原有循环可以照常工作。积木既有可见的形状，也有逐件可查的数据，适合观察工具和反馈。",
);
const one = {
  id: "base_01",
  type: "2x4",
  color: "blue",
  x: 15,
  y: 0,
  z: 14,
  rotation: 0,
};
page(
  "一块积木在程序里是什么？",
  "Domain Core　/　实际渲染",
  2,
  (i) =>
    split(
      lens("single", "single"),
      lead(
        "32 × 32 × 32　整数网格",
        "五种尺寸，十种颜色。",
        "Y 轴向上，坐标取占地的最小角。旋转 90° 后，宽和深互换。",
      ) +
        code(
          "id        base_01\ntype      2x4     blue\nposition  [15, 0, 14]\nrotation  " +
            i * 90 +
            "°     占地 " +
            (i ? "4 × 2" : "2 × 4"),
        ) +
        tabs(i, ["原方向", "旋转 90°"]),
      54,
    ),
  "用鼠标拖动看凸点，切换朝向。引擎有精确的占用格，既可以交给程序检查，也能把三维画面给人看。几何检查只要求非底层至少一格下方有支撑，不计算真实承重。",
  "",
  50,
);
page(
  "Codex 怎样操作这个世界？",
  "Extend　/　领域接入",
  2,
  (i) =>
    i
      ? lines(
          ["领域知识", "AGENTS.md 指向搭建指南，约定坐标、编号和保留规则。"],
          [
            "操作工具",
            "catalog 查零件，batch 提交成组编辑，inspect 返回当前状态。",
          ],
          [
            "工作环境",
            "场景服务保存状态，Web 订阅 SSE，CLI 和网页看到同一座建筑。",
          ],
          [
            "观察与约束",
            "render 看外观，validate 查几何。非法编辑由 Core 拒绝。",
          ],
        ) + tabs(i, ["系统结构", "领域能力"])
      : architecture(1) + tabs(i, ["系统结构", "领域能力"]),
  "Codex 可以自己写生成脚本。指南有助于选工具，真正的写入约束在服务端。选第二项看底层安排。网页的 SSE 是给界面的，模型要通过结果或截图观察。",
  "",
  60,
);
book(
  "一条搭建规范，怎样变成可执行的约束？",
  "Extend　/　仓库源码节选",
  [
    [
      "项目约定",
      "rules+guide",
      "项目入口指向搭建指南。失败后先确认现场，重复提交同样的错误没有意义。",
    ],
    ["命令行入口", "cli", "batch 接收编辑数组，再向本地场景服务提交协议请求。"],
    [
      "碰撞定位",
      "collision",
      "用格点查占用者，错误返回两件积木的编号和冲突坐标。",
    ],
    [
      "批量回滚",
      "core",
      "先改候选数组 next。校验失败就返回 current，原来的场景保持完整。",
    ],
  ],
  "按顺序切换，点放大看行号。省略号代表跨过的分支。批量编辑按最终候选状态验证，允许同批先拆后放。诊断导入另有悬空例外。",
);
const counts = [0, 236, 466, 664, 933, 1000, 1018, 1122],
  names = [
    "空地",
    "场地、步道和水面",
    "一层外墙和门窗",
    "内墙与露台楼板",
    "二层和屋顶",
    "修正后的露台细部",
    "泳池设施与躺椅",
    "树木、花坛和绿篱",
  ];
const place = (brick) => ({ op: "place", brick });
function buildVilla(i) {
  let current = [];
  for (let j = 1; j <= i; j++) {
    const out = Lab.apply(current, {
      op: "batch",
      edits: villa.slice(counts[j - 1], counts[j]).map(place),
    });
    if (!out.ok) throw Error("invalid demo batch");
    current = out.scene;
  }
  return current;
}
page(
  "“帮我搭一座带花园和游泳池的现代别墅。”",
  "七次写入　/　Core 本地重放",
  8,
  (i) =>
    split(
      lens("villa", "v" + counts[i]),
      "<small>场景快照　/　" +
        pad(i) +
        "　" +
        names[i] +
        '</small><div class="stat">' +
        counts[i].toLocaleString("en-US") +
        '<span style="font-size:38px"> 件</span></div><div class="meter">' +
        counts
          .slice(1)
          .map(
            (n, j) =>
              '<i style="height:' +
              n / 9 +
              "px;background:" +
              (j < i ? "var(--hot)" : "var(--line)") +
              '"></i>',
          )
          .join("") +
        "</div>" +
        tabs(i, counts, true) +
        hint("按原始成功批次调用 Core。拖动查看场景，点击件数跳转。"),
      56,
    ),
  "按 P 播放。七批数据来自导出的别墅，播放用原有 Core 计算，按等间隔展示。候选失败没有进入累计数。下一页回到 933 件，专门看那次拒绝。",
  "",
  65,
);
function collide(i) {
  const edits = villa
    .slice(933, 1000)
    .map((b) =>
      place(i === 1 && b.id.startsWith("slat_") ? { ...b, x: b.x - 1 } : b),
    );
  return Lab.apply(villa.slice(0, 933), { op: "batch", edits });
}
page(
  "一次碰撞，为什么 67 件都没写进去？",
  "本地复现　/　同一批露台编辑",
  3,
  (i) => {
    const out = collide(i === 2 ? 0 : 1);
    return split(
      i === 0
        ? photo("rejected", [[78, 28, 21, 12]])
        : lens("terrace", "v" + out.scene.length),
      lead(
        "从 933 件的副本开始",
        i === 0
          ? "露台横条压住了屋顶。"
          : i === 1
            ? "四处碰撞，整批拒绝。"
            : "外移一格，67 件写入成功。",
      ) +
        tabs(i, ["原始记录", "提交错位批次", "修正后重提"]) +
        (i === 0
          ? "<p>把一排横条沿 X 轴向内错放一格，看看服务为什么拒绝它。</p>"
          : code(
              i === 1
                ? JSON.stringify(out.errors[0], null, 2).replace(
                    /\[\s+([0-9,\s]+)\s+\]/g,
                    (s) => s.replace(/\s/g, ""),
                  )
                : "ok      true\ncount   " +
                    out.scene.length +
                    "\nerrors  " +
                    out.errors.length,
            )) +
        hint(
          i === 1
            ? "本次候选失败，保留场景仍为 933 件。"
            : "复用真实搭建数据。右侧按钮在内存副本运行，无外部写入。",
        ),
      56,
    );
  },
  "先放大复现截图里的操作日志。点提交，Core 返回 slat_1892 和 roof_1800 的冲突。点修正，把横条沿 X 轴外移一格。这里是原记录对应的确定性复现，不保证下一次模型仍会犯同样错误。",
  "",
  80,
);
intro(
  "02　Embed　把 Codex 接入积木产品",
  "领域工具　→　产品交互",
  2,
  "用户在 Codex 提出要求，网页实时显示搭建过程。",
  "用户想直接点一朵花，说“把这朵换成紫色”。",
  "Studio 把选中件交给 Codex，在同一界面显示对话、工具结果和作品。",
  "点接入位置。产品知道用户选择了什么，App Server 仍负责自动执行。工具调用由宿主响应。",
);
page(
  "为什么 Studio 选择 App Server？",
  "Codex 接入方式　/　文档、源码与本机验证",
  1,
  () =>
    grid(
      "集成问题|CLI exec|TypeScript SDK|App Server",
      "运行方式|启动一次进程|封装本地 exec|常驻子进程",
      "多轮会话|exec resume|resumeThread|thread 与 turn",
      "流式反馈|JSONL|runStreamed|双向 JSON-RPC",
      "取消|进程信号与回收|AbortSignal|turn/interrupt",
      "典型用途|批处理任务|应用自动化|宿主应答工具请求",
    ) +
    hint(
      "本机验证了 App Server 复用 ChatGPT 登录。SDK 与 exec 依据资料比较，未做性能或费用对照。",
    ),
  "Studio 需要在同一条线程里继续、取消和响应工具请求。App Server 适合这个目标，代价是要处理握手、协议升级和断线。能用当前登录不能推算免费额度，企业部署要另外核对身份和计费。",
  "",
  65,
);
page(
  "在三维工作区里指给 AI 看",
  "BrickLab Studio　/　真实会话截图",
  2,
  (i) =>
    split(
      photo(i ? "turn" : "pick", [
        [6, 79, 16, 11],
        [67, 8, 32, 84],
      ]),
      lead("一座别墅　·　1,122 件", "“把这朵花换成紫色。”") +
        rule("①　三维工作区", "点选后，界面保存具体积木的 ID。") +
        rule("②　AI 对话", "发出需求，查看工具调用和检查结果。") +
        tabs(i, ["发送前", "任务完成"]),
      60,
    ),
  "点两个黄框，先看左下的选中件，然后看右边输入框。实际任务还要求保留编号与位置。切任务完成，注意场景没有重建。",
  "",
  55,
);
page(
  "“这朵”在请求里变成了什么？",
  "Studio　/　上下文注入",
  2,
  (i) =>
    split(
      photo(i ? "purple" : "red") + tabs(i, ["选中红花", "换成紫色"]),
      src("select") +
        '<div style="height:23px"></div>' +
        code(
          JSON.stringify({
            ...villa.find((b) => b.id === "flower_1972"),
            color: i ? "purple" : "red",
          }),
        ) +
        hint(
          "发送时按选中 ID 查当前对象，再把快照附在用户消息后。下方数据随前后状态切换。",
        ),
      42,
    ),
  "打开源码。宿主在发送时重新查找积木，无需用户手输坐标。右下展示的是场景前后数据。界面可能被手动编辑过，旧的聊天消息无法替代当前状态。",
  "night",
  65,
);
const rpcEvents = [
  [0, 1, "输入与选择", "工作区把提示和选中件 ID 传给宿主。"],
  [1, 2, "turn/start", "首次会话先注册工具，后续沿用同一线程。"],
  [2, 3, "模型请求", "带上任务、选中件和工具定义。"],
  [3, 2, "选择工具", "模型选择读取、编辑或检查。"],
  [2, 1, "工具请求", "item/tool/call 由宿主应答。"],
  [1, 4, "brick_batch", "Core 校验，服务提交到 Studio 独立场景。"],
  [4, 1, "返回结果", "把状态、错误和操作号交回宿主。"],
  [1, 2, "RPC 应答", "工具结果回到 Codex 循环，决定下一步。"],
  [1, 0, "SSE 更新", "网页收到场景和任务事件，更新三维视图。"],
];
page(
  "一次换色，跨过了哪些系统边界？",
  "Studio　/　消息路径与源码",
  12,
  (i) =>
    i < 9
      ? flow(
          ["Studio", "宿主", "App Server", "模型", "场景与 Core"],
          rpcEvents,
          i,
        ) +
        tabs(
          i,
          ["1", "2", "3", "4", "5", "6", "7", "8", "9", "注册", "分派", "结果"],
          true,
        ) +
        '<div class="fine">' +
        rpcEvents[i][3] +
        "</div>"
      : split(
          i === 9
            ? src("thread")
            : i === 10
              ? src("rpc")
              : photo("inspect", [[70, 46, 28, 39]]),
          lead(
            "实现细节",
            ["注册动态工具", "接收服务端调用", "同批移除，再原位放回"][i - 9],
            [
              "thread/start 传入 dynamicTools，临时线程维护对话。",
              "工具调用带请求 ID，宿主执行后对应答。其他双向请求按不支持处理。",
              "读取、批量编辑、几何检查。额外对比前后数据，只有花的颜色改变。",
            ][i - 9],
          ) +
            tabs(i, [
              "1",
              "2",
              "3",
              "4",
              "5",
              "6",
              "7",
              "8",
              "9",
              "注册",
              "分派",
              "结果",
            ]),
          58,
        ),
  "按 P 走一遍示意链路，SSE 与 RPC 应答的相对顺序不作保证。然后点注册和分派看真实代码，点结果放大查看 remove 与 place。回合取消不撤销已经生效的修改。",
  "night",
  105,
);
intro(
  "03　Customize　把验收写进运行机制",
  "产品宿主　→　运行时插件",
  3,
  "有了领域工具，模型可以主动检查，产品也能看见它执行了什么。",
  "模型已经说完成了，谁来查最后一次修改？",
  "在官方循环准备停止时，插件读取实际现场，核验结果，必要时反馈一次。",
  "切到接入位置。新变化在停止条件。模型依然自己决定后续怎么修复，插件决定是否给一次继续执行的机会。",
);
page(
  "DeepSeek Harness 是一套 Agent 运行环境",
  "官方桌面端　/　0.2.1-rc.1",
  1,
  () =>
    split(
      photo("desktop", [
        [1, 18, 18, 8],
        [32, 7, 57, 32],
        [35, 90, 54, 6.5],
      ]),
      rule("①　插件", "在已安装的应用里加载工具和运行规则。") +
        rule("②　会话", "桌面端接收任务，运行时组织多步执行。") +
        rule("③　模型和权限", "模型提供推理，访问模式约束可做的操作。") +
        hint("另有 dsh 命令行、Web 和 SDK 入口。"),
      61,
    ),
  "点标注看三个地方。DeepSeek 模型、桌面产品和 DSH 运行时承担的工作不同。图中是早期桌面受控验证，要求先提交，便于观察停止拦截。",
  "",
  65,
);
function dshMap(i) {
  let s = "";
  const levels = [
    ["Desktop", "Web", "dsh headless", "SDK"],
    ["Profile　选择配置", "Bundle　声明扩展"],
    ["Cordis　按服务依赖装配插件"],
    ["Agent Loop", "Session", "Context", "LLM Provider"],
    ["Tools", "Guard", "Sandbox", "MCP / Team"],
  ];
  levels.forEach((r, j) => {
    const y = j * 91,
      w = 1392 / r.length,
      lit = i === 0 ? j === 0 : i === 1 ? j === 1 || j === 2 : j >= 3;
    r.forEach(
      (t, k) =>
        (s +=
          rect(
            32 + k * w,
            y + 6,
            w - 14,
            65,
            lit ? "var(--spot)" : "var(--fill)",
            "none",
          ) +
          textAt(
            32 + k * w + w / 2 - 7,
            y + 48,
            t,
            26,
            lit ? "var(--paper)" : "var(--ink)",
            630,
          )),
    );
    if (j < 3) s += textAt(725, y + 92, "↓", 24, "var(--mute)");
  });
  return svg(s);
}
page(
  "同一套运行机制，按入口装配",
  "DSH　/　固定源码 9e7a095　·　逻辑分层",
  3,
  (i) =>
    dshMap(i) +
    tabs(i, ["产品入口", "装配配置", "运行组件"], true) +
    hint(
      [
        "桌面与 CLI 均已实测。进程、凭据、插件和会话不假定互通。",
        "Profile 选定当前组合。Bundle 提供补丁，Cordis 解析依赖并挂载服务。",
        "循环组织请求，模型适配器转换消息，工具执行由策略和权限约束。",
      ][i],
    ),
  "从入口向下读。桌面界面连接 Web Host，headless 直接执行任务，SDK 支持外部程序。底部两排是同层模块，箭头只表示装配关系。我们核对了固定提交，不能推断旧桌面默认启用全部插件。",
  "night",
  70,
);
book(
  "Everything is a Plugin",
  "Cordis　/　BrickLab 插件源码",
  [
    [
      "声明扩展包",
      "pkg+patch",
      "package.json 指向配置补丁。补丁指定要加载的插件。安装依赖之后还需启用。",
    ],
    [
      "挂载能力",
      "plugin",
      "apply(ctx) 拿到 Cordis 服务上下文，注册工具并订阅事件。Agent Loop 也以插件形式提供。",
    ],
    [
      "约束请求",
      "budget",
      "每次请求前检查预算。Cordis 的 ctx 是程序对象，模型上下文是发给模型的消息。",
    ],
  ],
  "先看清单、补丁，再看入口。服务上下文让插件能访问工具注册表和事件，模型可见消息只含被明确注入的内容。工具注册和停止监听发生在不同的时间。",
);
const capabilities = [
  [
    "Context · Compaction",
    "改变模型可以看到的材料",
    "工作区指令、文件引用、会话快照和长历史压缩。",
    "P5 在 pre-step 注入规范，压缩策略未另行改写。",
  ],
  [
    "Tools · File System",
    "改变可执行的操作",
    "注册工具、读取与写入文件、应用补丁。可组合先读后写与新鲜度检查。",
    "BrickLab 注册积木操作，文件工具属于平台能力。",
  ],
  [
    "Permission · Sandbox",
    "约束谁能改什么",
    "审批策略与沙箱分别处理调用授权和执行环境。",
    "文件只读仍可能通过业务接口写入，服务还要核验资源权限。",
  ],
  [
    "Model · Session",
    "适配模型，保留执行状态",
    "Provider 转换请求和响应，会话保存历史并向界面提供状态。",
    "本项目使用官方适配器，监听公开会话事件。",
  ],
  [
    "Agent Loop · Guard",
    "决定继续、结束或中断",
    "循环可监听停止事件，Guard 提供重复调用提醒与工具超时策略。",
    "P5 实测同回合反馈，另设请求、时间和输出预算。",
  ],
  [
    "MCP · SDK",
    "对接外部能力和产品",
    "MCP 连接外部工具，SDK 允许应用驱动会话、接收事件。",
    "可用于内部研发工作台。未完成该产品接入。",
  ],
  [
    "Team · Schedule",
    "协作与任务调度",
    "团队与调度组件允许探索任务分工和周期运行。",
    "可用于定期巡检。属于设计设想，当前没有接入。",
  ],
];
page(
  "哪些能力可以通过插件组合？",
  "DSH　/　源码能力与实测边界",
  7,
  (i) =>
    '<div class="matrix"><div class="indexList">' +
    capabilities
      .map(
        ([k], j) =>
          '<button data-step="' +
          j +
          '" class="' +
          (i === j ? "active" : "") +
          '"><em>' +
          pad(j + 1) +
          "</em>" +
          k +
          "</button>",
      )
      .join("") +
    '</div><div style="align-self:center">' +
    lead("平台能力　/　" + pad(i + 1), capabilities[i][1], capabilities[i][2]) +
    rule("BrickLab 的使用范围", capabilities[i][3]) +
    hint("组件来自固定版本源码。是否启用取决于当前入口和配置。") +
    "</div></div>",
  "点左边模块查看。重点对比注入模型上下文、编辑实际文件和控制结束三件事。平台提供模块不等于每个 profile 都已加载。",
  "",
  85,
);
page(
  "我们装进官方客户端的两个插件",
  "DSH　/　已安装插件实拍",
  1,
  () =>
    split(
      photo("plugins", [
        [25, 81, 72, 9],
        [25, 90, 72, 9],
      ]),
      rule(
        "①　dsh-bricklab-p5",
        "监听停止事件。模型漏查时，插件仍会读取现场、执行验收。",
      ) +
        rule(
          "②　dsh-bricklab-villa",
          "让模型可以检查现场、编辑和调用 brick_accept 验收。",
        ) +
        result("关键区别在于谁来发起检查。"),
      61,
    ),
  "点黄框确认底部的本地插件。villa 验证真实工具调用，P5 让程序在特定事件上触发检查。公开图纸是 P5 的构建选项，P6 是外部观察台。",
  "",
  60,
);

page(
  "当模型准备结束，插件再查一次现场",
  "P5　/　生命周期与真实源码",
  3,
  (i) =>
    i === 0
      ? architecture(3) +
        tabs(i, ["接入点", "验收", "反馈"]) +
        hint(
          "pre-step 加入规范，request 检查预算，turn-stopping 在结束前执行验收。",
        )
      : split(
          src(i === 1 ? "gate" : "feedback"),
          lead(
            "运行机制　/　" + pad(i + 1),
            ["停止前有一次检查机会", "读取最后写入的场景", "差异回到同一回合"][
              i
            ],
            [
              "pre-step 加入规范，request 检查预算。turn-stopping 让插件在结束前执行验收。",
              "通过时允许结束。观察模式保留失败记录。强制模式检查反馈预算。",
              "agent.steer 注入修复要求。循环再查待处理消息，模型可继续调用工具。",
            ][i],
          ) +
            tabs(i, ["接入点", "验收", "反馈"]) +
            hint("交付还要求回合正常完成。中断和预算耗尽都不能记为成功。"),
          65,
        ),
  "点击验收和反馈。插件不直接移动柱子，它读状态、决定是否反馈。模型提出批量移动后，工具才真正修改。最终在 turn/end 合并两个判断。",
  "night",
  90,
);
page(
  "柱子能支撑横梁，却偏了一格",
  "原版设计 v1　/　独立验收器",
  2,
  (i) =>
    split(
      lens("post", i ? "flush" : "inset"),
      lead(
        "右前立柱　·　四块浅棕色积木",
        i ? "柱子与横梁末端齐平" : "横梁多伸出了一格",
        "两种位置都能提供支撑。原版设计要求柱子和横梁末端齐平。",
      ) +
        '<div class="beam"><i style="right:' +
        (i ? 0 : 55) +
        'px"></i></div>' +
        tabs(i, ["当前位置", "设计要求"]) +
        result(
          "几何通过　/　" + (reports[i].ok ? "设计通过" : "设计未通过"),
          reports[i].ok,
        ) +
        hint("程序按件比较。四件缺失、四件多出，根因只有一根柱子错位。"),
      52,
    ),
  "切换前后位置，看横梁末端。两份场景由 P2 的 assess 分别校验，图示为侧视简图。原件保护要求其余 1,118 件不动。这里只讨论原版设计。",
  "",
  60,
);
page(
  "同一根错柱，开关改变了什么？",
  "P5 桌面端　/　两次受控任务实录",
  2,
  (i) =>
    split(
      photo(i ? "observer" : "off", [[66, 1, 33, 96]]) +
        hint(
          "两次都要求先提交，收到反馈后才允许编辑。点击黄框放大观察台记录。",
        ),
      '<small>强制验收　/　历史结果</small><div class="switch">' +
        tabs(i, ["关闭", "开启"]) +
        "</div><h2>" +
        (i ? "一次反馈，修复通过" : "回合结束，错柱保留") +
        "</h2><p>" +
        (i
          ? "插件报告位置偏差。模型调用 p5_batch 移柱，系统再次检查通过。"
          : "插件照常检查并记录失败，允许回合结束。柱子没有移动。") +
        "</p>" +
        result(i ? "✓　交付通过" : "×　交付未通过", !!i) +
        hint("12 月 25 日　" + (i ? "10:40" : "10:30") + "　/　同一回合内"),
      65,
    ),
  "从关闭切换到开启。观察右侧多出的反馈、编辑和复核。实际记录使用了不同模式标记，且要求首次直接提交。这组验证控制路径，不能推断自然任务的成功率。",
  "night",
  70,
);
const opened = samples[1];
const traceSteps = opened[1].events.filter((e, j) => e[0] !== "inspect");
page(
  "图纸公开后，模型自己发现了错位",
  "另一组 CLI 实验　/　内退图纸 v2",
  7,
  (i) =>
    split(
      lens("trace", i === 0 ? "gap" : i < 3 ? "flush" : "inset"),
      '<small>不同任务　/　这次要求向内退一格</small><div class="logs">' +
        traceSteps
          .map(
            (r, j) =>
              '<button class="' +
              (i === j ? "active" : "") +
              '" data-step="' +
              j +
              '"><code>' +
              r[1].toFixed(2) +
              " s</code>" +
              [
                "读图，现场缺柱",
                "首次写入，位置齐平",
                "模型自检发现错位",
                "模型把立柱内移一格",
                "主动复验通过",
                "插件独立复验通过",
                "回合结束，续跑 0 次",
              ][j] +
              "</button>",
          )
          .join("") +
        '</div><div class="tabs"><button class="play" data-do="play">▶ 播放</button>六次均主动验收，系统续跑 0 次</div>',
      48,
    ),
  "换一个实验，恢复到缺柱起点，改用内退图纸。图纸、规范和自检工具都开放。这里选第 2 次主动修正的关键事件。六次都在首次停止前合格，开关各三次，系统续跑为零。不能把自检归功于拦截。",
  "",
  85,
);
page(
  "Codex 也能把验收接到结束流程吗？",
  "接入位置　/　能力边界",
  1,
  () =>
    grid(
      "控制点|谁来触发|工程代价与证据",
      "领域工具|每次写入前检查|已实现。能拒绝非法编辑，不能发现漏做的步骤。",
      "Codex Stop Hook|尝试停止时|官方支持 block 与 reason，项目未作等价实测。",
      "Studio 外部编排|宿主取得回合终态|可复验再发新回合。需要管理预算、取消和状态。",
      "DSH 原生插件|循环发出停止事件|已实测同回合反馈。需要跟踪事件和版本变化。",
      "CI 门禁|合并或发布前|独立核验指定版本，依赖受保护的发布权限。",
    ) +
    hint(
      "选择控制位置时，先区分要阻止非法写入、要求继续修复，还是拒绝正式交付。",
    ),
  "Codex Stop Hook 的 block 让任务继续处理，不代表应用已拒绝发布。要检查 stop_hook_active 防止重复续跑。不同模型、不同配置没有做性能或成功率排名。",
  "",
  65,
);
page(
  "积木世界里的每个动作，都能在研发中找到对应",
  "研发映射　/　类比边界",
  1,
  () =>
    grid(
      "工作目的|BrickLab|软件研发",
      "认识对象|零件库、搭建指南|代码库、组件、AGENTS.md",
      "改变状态|批量放置与移除|应用补丁、编辑文件",
      "读取现场|inspect、三维截图|DOM、接口、模拟器与日志",
      "检查合法性|碰撞、边界和支撑|编译、Lint、类型检查",
      "验证需求|图纸与原件保护|业务测试、兼容性回归",
      "决定交付|停止验收、失败反馈|独立复核、CI 必需检查",
    ),
  "对应关系有边界。几何通过无法保证真实承重，编译通过也无法说明订单只创建一次。关键是指定用户关心的结果。",
  "",
  50,
);
const apps = [
  [
    "iOS",
    "回到前台，表单内容不能丢",
    "准备已登录模拟器，填写未提交的地址。",
    "切到后台，再恢复应用。读取字段内容并截图。",
    "断言地址保持不变。进程被杀后的恢复另设用例。",
  ],
  [
    "Vue",
    "取消 B 行，同款的 A 仍在",
    "准备两行同 SKU、不同 ID 的清单。",
    "点击 B 的删除按钮，读取剩余行，再刷新页面。",
    "断言 A 的数量、价格和 ID 不变，后端也只剩 A。",
  ],
  [
    "Java",
    "同一请求重试，只创建一笔订单",
    "准备隔离数据库、幂等请求标识和测试账户。",
    "重放同一请求，检查订单表和下游事件。",
    "断言只创建一笔订单，只有一次下游副作用。",
  ],
];
page(
  "把“不能改坏什么”写成一条检查",
  "工程设计建议　/　未接入生产",
  3,
  (i) =>
    tabs(
      i,
      apps.map((x) => x[0]),
    ) +
    '<h2 style="margin:12px 0 42px">' +
    apps[i][1] +
    "</h2>" +
    lines(
      ["准备工作区", apps[i][2]],
      ["运行和观察", apps[i][3]],
      ["交付条件", apps[i][4]],
    ),
  "分别切换三个项目。让 Agent 知道如何建立初始状态，给它操作工具和检查结果，最后对最新修改再独立验收。",
  "night",
  75,
);
page(
  "从一条能重复复现的错误开始",
  "研发工作区　/　建设顺序",
  1,
  () =>
    lines(
      ["01　项目知识", "在 AGENTS.md 写明入口、关键约束和复现命令。"],
      ["02　工作环境", "固定依赖、测试数据和启动方式，提供可恢复的隔离副本。"],
      ["03　操作工具", "把高频动作封装成可重复调用的命令，明确输入和副作用。"],
      [
        "04　观察反馈",
        "保留期望值、实际值、运行日志和必要截图，帮助模型定位问题。",
      ],
      [
        "05　独立验收",
        "在正确的版本上运行检查，限制重试、时间和费用，保留失败原因。",
      ],
    ) + hint("先看一次修复能否完成闭环，再决定是否需要新的运行时扩展点。"),
  "以自己的项目为例，找一条真正反复发生的故障。从能重跑的检查开始，比先决定选哪个框架更有用。",
  "",
  55,
);
page(
  "模型之外，我们建设了什么？",
  "Beyond the Model　/　结语",
  1,
  () =>
    split(
      '<div class="headline">让模型看见现场，<br>让工具改变现场，<br><em>让结果可以复核。</em></div><div style="height:38px"></div>' +
        lines(
          ["Extend", "把领域能力接给 Agent。"],
          ["Embed", "把 Agent 接进产品。"],
          ["Customize", "把规则接到执行时机。"],
        ),
      lens("cover", "v1122"),
      51,
    ),
  introText +
    " 模型可以选择如何解决问题，工程环境决定它能看到什么、能够执行什么，以及什么证据足以交付。",
  "",
  40,
);
const links = [
  ["陶哲轩 · 阅读录像", "https://www.youtube.com/watch?v=uMrZxpr8gWE"],
  [
    "陶哲轩 · 证明后记",
    "https://terrytao.wordpress.com/2026/12/15/a-motivated-explanation-of-the-negative-solution-to-the-invariant-subspace-problem/",
  ],
  ["Open Math OS · 产品官网", "https://www.openmathmodel.org/"],
  [
    "OpenAI · Codex agent loop",
    "https://openai.com/index/unrolling-the-codex-agent-loop/",
  ],
  [
    "Codex · CLI 非交互模式",
    "https://developers.openai.com/codex/noninteractive/",
  ],
  [
    "Codex · TypeScript SDK",
    "https://github.com/openai/codex/tree/main/sdk/typescript",
  ],
  ["Codex · App Server", "https://developers.openai.com/codex/app-server/"],
  ["Codex · Hooks", "https://developers.openai.com/codex/hooks/"],
  [
    "DSH · 固定版本源码",
    "https://github.com/deepseek-ai/deepseek-harness/tree/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b",
  ],
  [
    "DSH · 停止事件与队列",
    "https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/core/agent-loop/src/agent.ts#L375-L385",
  ],
];
const refs = (xs) =>
  '<div class="links">' +
  xs
    .map(
      ([t, u]) =>
        '<a target="_blank" rel="noopener" href="' + u + '">' + t + "</a>",
    )
    .join("") +
  "</div>";
page(
  "原始资料与实验边界",
  "附录　/　外部链接需要网络",
  1,
  () =>
    split(refs(links.slice(0, 5)), refs(links.slice(5)), 48) +
    hint(
      "本机 Codex CLI 0.144.4　·　DSH 桌面端 0.2.1-rc.1　·　DSH CLI 0.3.0-rc.4。<br>受控案例说明机制可行，未比较模型优劣。逐项证据与复现条件见随包说明。",
    ),
  "相关实验记录保存在仓库内。按 Home 返回开头。",
  "night",
  0,
);
