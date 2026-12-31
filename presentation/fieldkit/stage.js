const $ = (q) => document.querySelector(q),
  main = $("main"),
  panel = $("aside"),
  article = $("article");
let at = 0,
  step = 0,
  timer;
const pad = (n) => String(n).padStart(2, "0");
const chapter = (i) =>
  i < 8
    ? "FOUNDATIONS"
    : i < 12
      ? "01　EXTEND"
      : i < 16
        ? "02　EMBED"
        : i < 23
          ? "03　CUSTOMIZE"
          : i === 23
            ? "SYNTHESIS"
            : "APPENDIX";
function fit() {
  main.style.transform =
    "translate(-50%,-50%) scale(" +
    Math.min(innerWidth / 1600, innerHeight / 900) +
    ")";
}
function pause() {
  clearInterval(timer);
  timer = null;
  if ($(".play")) $(".play").textContent = "▶ 播放";
}
function hide() {
  panel.hidden = true;
  panel.innerHTML = "";
}
function render() {
  const { title, body, source, theme } = pages[at];
  main.className = theme;
  article.innerHTML =
    "<header><strong>BrickLab</strong>　/　" +
    chapter(at) +
    "<span>" +
    source +
    "</span></header>" +
    (at
      ? "<h1>" +
        title +
        "</h1><section>" +
        (body.f ? body.f(step) : body) +
        "</section>"
      : body);
  $("#number").textContent = pad(at + 1) + " / " + pages.length;
  $("#progress").style.setProperty(
    "--pct",
    (100 * (at + 1)) / pages.length + "%",
  );
  if (timer && $(".play")) $(".play").textContent = "Ⅱ 暂停";
}
function go(i, k) {
  pause();
  hide();
  at = Math.min(pages.length - 1, Math.max(0, i));
  step = k ?? (pages[at].body.init || 0);
  render();
  if (location.hash !== "#" + (at + 1))
    history.replaceState(null, "", "#" + (at + 1));
  article.style.animation = "none";
  void article.offsetWidth;
  article.style.animation = "";
}
function show(content) {
  pause();
  panel.hidden = false;
  panel.innerHTML =
    '<button class="close" data-c="close" aria-label="关闭">×</button>' +
    content;
}
function play() {
  if (timer) return pause();
  const n = pages[at].body.n;
  if (!n || !$(".play")) return;
  if (step === n - 1) step = 0;
  timer = setInterval(
    () => {
      step++;
      render();
      if (step === n - 1) pause();
    },
    at === 9 ? 900 : 2200,
  );
  render();
}
function action(c) {
  const p = pages[at];
  if (c === "full")
    return document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
  if (!panel.hidden) return hide();
  switch (c) {
    case "prev":
      return go(at - 1);
    case "next":
      return go(at + 1);
    case "home":
      return go(0);
    case "end":
      return go(pages.length - 1);
    case "reset":
      return go(at, 0);
    case "notes":
      return show(
        '<div class="notes"><small>' +
          pad(at + 1) +
          "　／　约 " +
          p.time +
          " 秒</small><h2>" +
          p.title +
          "</h2><p>" +
          p.notes +
          "</p><small>下一页　" +
          (pages[at + 1]?.title || "结束") +
          "</small></div>",
      );
    case "index":
      return show(
        '<h3>目录　<small style="display:inline">← → 翻页　P 播放　R 复位　N 讲稿　F 全屏　Esc 关闭</small></h3><div class="toc">' +
          pages
            .map(
              (p, i) =>
                '<button data-g="' +
                i +
                '"><em>' +
                pad(i + 1) +
                "</em>　" +
                p.title +
                "</button>",
            )
            .join("") +
          "</div>",
      );
    case "play":
      return play();
    case "backstep":
    case "step":
      if (p.body.n) {
        pause();
        step = Math.min(
          p.body.n - 1,
          Math.max(0, step + (c === "step" ? 1 : -1)),
        );
        render();
      }
      break;
  }
}
document.onclick = (e) => {
  const crop = e.target.closest("[data-crop]");
  if (crop) {
    const [l, t, w, h] = crop.dataset.crop.split(",").map(Number);
    const source = crop.parentElement.querySelector("img");
    const ratio = source.naturalHeight / source.naturalWidth;
    const x = Math.max(0, l - 2),
      y = Math.max(0, t - 2),
      width = Math.min(100 - x, w + 4),
      height = Math.min(100 - y, h + 4);
    const scale = Math.min(1370 / width, 600 / height / ratio);
    show(
      '<div class="detail"><small>' +
        pages[at].title +
        "　／　局部 " +
        crop.innerText +
        '</small><div style="width:' +
        width * scale +
        "px;height:" +
        height * scale * ratio +
        'px;overflow:hidden;border-radius:12px"><img alt="局部" style="max-height:none;max-width:none;width:' +
        100 * scale +
        "px;height:auto;transform:translate(-" +
        x +
        "%,-" +
        y +
        '%)" src="' +
        source.src +
        '"></div></div>',
    );
    return;
  }
  const el = e.target.closest("button,img,aside");
  if (!el) return;
  const d = el.dataset;
  if (d.g != null) return go(+d.g);
  if (d.i != null) {
    pause();
    step = +d.i;
    return render();
  }
  if (el.closest("aside") && !el.closest("button")) return hide();
  if (d.zoom != null) return show(img(el.alt));
  if (d.c) action(d.c);
};
document.onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const cmd = {
    arrowleft: "prev",
    arrowright: "next",
    " ": "next",
    pagedown: "next",
    pageup: "prev",
    arrowup: "backstep",
    arrowdown: "step",
    m: "index",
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
    action(cmd);
  }
};
const route = () => go((parseInt(location.hash.slice(1)) || 1) - 1);
window.onhashchange = route;
window.onresize = fit;
fit();
route();
