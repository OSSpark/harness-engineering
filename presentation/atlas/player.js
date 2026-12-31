const $ = (q) => document.querySelector(q),
  main = $("main"),
  body = $("article"),
  aside = $("aside");
let at = 0,
  step = 0,
  timer,
  renderer,
  canvas,
  component,
  failed = false;
const chapter = (i) =>
  [
    "01　专业环境",
    "02　运行原理",
    "03　EXTEND",
    "04　EMBED",
    "05　CUSTOMIZE",
    "06　工程实践",
    "参考资料",
  ][[4, 8, 14, 19, 30, 34, 35].findIndex((n) => i < n)];
const logo =
  '<svg width="37" height="38" viewBox="0 0 38 38"><path d="M2 10 19 1 36 10 19 19Z" fill="#ff672b"/><path d="M2 13 18 22V37L2 28Z" fill="#e84a16"/><path d="M21 22 36 13V28L21 37Z" fill="var(--ink)"/></svg>';
function mountWorld() {
  const box = $(".lens");
  if (!box || failed) return;
  const v = box.dataset.view;
  try {
    if (!canvas) {
      canvas = document.createElement("canvas");
      box.append(canvas);
      renderer = Lab.world(canvas, () => {});
      renderer.mode("rotate");
      canvas.addEventListener("webglcontextlost", () => {
        failed = true;
        render();
      });
    }
    box.append(canvas);
    let blocks = villa,
      t = [0, 4, 0],
      d = [36, 36, 64],
      z = 1.02;
    if (v === "single") {
      blocks = [{ ...one, rotation: step * 90 }];
      t = [0, 0.7, 0];
      d = [60, 48, 43];
      z = 6.6;
    }
    if (v === "villa") blocks = buildVilla(step);
    if (v === "terrace") blocks = collide(step).scene;
    if (v === "post" || v === "trace") {
      const pos =
        v === "post" ? (step ? 12 : 11) : !step ? 0 : step < 3 ? 12 : 11;
      const post = (b) => /^arbor_187[2-5]$/.test(b.id);
      blocks = pos
        ? villa.map((b) => (post(b) ? { ...b, z: pos } : b))
        : villa.filter((b) => !post(b));
      t = [6.7, 12, -6];
      d = [65, 18, 35];
      z = 3.5;
    }
    renderer.update(blocks, "");
    renderer.aim(t, d, z, v === "cover" ? 0xf7f6f0 : 0xedeee9);
    box.querySelector("img").hidden = true;
    box.querySelector("span").textContent = "3D　·　拖动旋转　/　滚轮缩放";
    box.querySelector("button").hidden = false;
  } catch (e) {
    console.warn("3D fallback", e.message);
    failed = true;
    canvas?.remove();
  }
}
function cart() {
  const { createApp, h } = Lab;
  if (!$("#cart")) return;
  const rows = [
      { sku: "TAN", id: "A" },
      { sku: "TAN", id: "B" },
    ],
    field = step >= 3 ? "id" : "sku";
  component = createApp({
    data: () => ({ rows, clicked: "" }),
    methods: {
      remove(row) {
        this.rows = this.rows.filter((r) => r[field] !== row[field]);
        this.clicked = row.id;
      },
    },
    mounted() {
      if ([1, 2, 4].includes(step)) this.remove(rows[1]);
    },
    render() {
      return h("div", [
        h("small", "采购清单　/　" + this.rows.length + " 行"),
        ...this.rows.map((b) =>
          h("div", { class: "order" }, [
            h("i"),
            h("b", "浅棕色积木"),
            h("code", "TAN / " + b.id),
            h(
              "button",
              {
                onClick: () => {
                  pause();
                  this.remove(b);
                },
              },
              "删除",
            ),
          ]),
        ),
        h(
          "p",
          this.clicked
            ? "点击 " +
                this.clicked +
                " 后剩余　" +
                JSON.stringify(this.rows.map((x) => x.id))
            : "取消第二笔采购，保留第一笔。",
        ),
      ]);
    },
  });
  component.mount("#cart");
}
function fit() {
  main.style.transform =
    "translate(-50%,-50%) scale(" +
    Math.min(innerWidth / 1600, innerHeight / 900) +
    ")";
}
function render() {
  component?.unmount();
  component = null;
  const p = pages[at];
  main.className = p.theme;
  $("header").innerHTML =
    logo +
    "<b>BrickLab</b> / " +
    chapter(at) +
    "<span>" +
    p.evidence +
    "</span>";
  body.innerHTML = at
    ? "<h1>" + p.title + "</h1><section>" + p.body(step) + "</section>"
    : p.body(step);
  $("#number").textContent = pad(at + 1) + " / " + pages.length;
  $("#progress").style.setProperty(
    "--p",
    (100 * (at + 1)) / pages.length + "%",
  );
  if (timer && $(".play")) $(".play").textContent = "Ⅱ 暂停";
  mountWorld();
  cart();
}
function pause() {
  clearInterval(timer);
  timer = null;
  if ($(".play")) $(".play").textContent = "▶ 播放";
}
function hide() {
  aside.hidden = true;
  aside.innerHTML = "";
}
function go(index) {
  pause();
  hide();
  at = Math.min(pages.length - 1, Math.max(index, 0));
  step = 0;
  render();
  if (location.hash !== "#" + (at + 1))
    history.replaceState(null, "", "#" + (at + 1));
  body.classList.remove("enter");
  void body.offsetWidth;
  body.classList.add("enter");
}
function change(k) {
  pause();
  step = Math.min(pages[at].n - 1, Math.max(0, k));
  render();
}
function play() {
  if (timer) return pause();
  if (!$(".play")) return;
  const end = at === 18 ? 8 : pages[at].n - 1;
  if (step >= end) step = 0;
  timer = setInterval(
    () => {
      step++;
      render();
      if (step >= end) pause();
    },
    at === 12 ? 1300 : 2000,
  );
  render();
}
function show(s) {
  pause();
  aside.hidden = false;
  aside.innerHTML =
    '<button class="close" data-do="close" aria-label="关闭">×</button>' + s;
}
function act(cmd) {
  if (cmd === "full")
    return document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
  if (!aside.hidden) return hide();
  const p = pages[at];
  switch (cmd) {
    case "prev":
      go(at - 1);
      break;
    case "next":
      go(at + 1);
      break;
    case "home":
      go(0);
      break;
    case "end":
      go(pages.length - 1);
      break;
    case "up":
      change(step - 1);
      break;
    case "down":
      change(step + 1);
      break;
    case "reset":
      change(0);
      break;
    case "resetCamera":
      mountWorld();
      break;
    case "play":
      play();
      break;
    case "notes":
      show(
        '<div class="notes"><small>' +
          pad(at + 1) +
          "　/　" +
          p.seconds +
          " s</small><h2>" +
          p.title +
          "</h2><p>" +
          p.notes +
          "</p><small>下一页　" +
          (pages[at + 1]?.title || "结束") +
          "</small></div>",
      );
      break;
    case "menu":
      show(
        '<small>← → 翻页　↑ ↓ 分步　P 播放　R 复位　N 讲稿　F 全屏　Esc 关闭</small><div class="menu">' +
          pages
            .map(
              (p, i) =>
                '<button data-jump="' +
                i +
                '"><em>' +
                pad(i + 1) +
                "</em>" +
                p.title +
                "</button>",
            )
            .join("") +
          "</div>",
      );
      break;
  }
}
document.onclick = (e) => {
  const el = e.target.closest("button,img,aside");
  if (!el) return;
  const d = el.dataset;
  if (d.jump != null) return go(+d.jump);
  if (el.closest("aside")) return hide();
  if (d.step != null) return change(+d.step);
  if (d.do) return act(d.do);
  if (d.src) return show(src(d.src, true));
  if (d.photo) return show('<img src="' + url(d.photo) + '" alt="截图">');
  if (d.crop) {
    const [l, t, w, h] = d.crop.split(",").map(Number),
      im = el.parentElement.querySelector("img"),
      r = im.naturalHeight / im.naturalWidth,
      x = Math.max(0, l - 2),
      y = Math.max(0, t - 2),
      W = Math.min(100 - x, w + 4),
      H = Math.min(100 - y, h + 4),
      k = Math.min(1380 / W, 665 / H / r);
    show(
      '<div class="detail"><small>' +
        pages[at].title +
        "　/　局部 " +
        el.innerText +
        '</small><div style="overflow:hidden;width:' +
        W * k +
        "px;height:" +
        H * r * k +
        'px"><img alt="局部截图" style="max-height:none;width:' +
        100 * k +
        "px;height:auto;transform:translate(-" +
        x +
        "%,-" +
        y +
        '%)" src="' +
        im.src +
        '"></div></div>',
    );
  }
};
document.onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const cmd = {
    arrowleft: "prev",
    arrowright: "next",
    " ": "next",
    pagedown: "next",
    pageup: "prev",
    arrowup: "up",
    arrowdown: "down",
    m: "menu",
    f: "full",
    n: "notes",
    r: "reset",
    p: "play",
    escape: "close",
    home: "home",
    end: "end",
  }[e.key.toLowerCase()];
  if (cmd) {
    e.preventDefault();
    act(cmd);
  }
};
window.onresize = fit;
window.onhashchange = () => go((parseInt(location.hash.slice(1)) || 1) - 1);
fit();
window.onhashchange();
