import { prompt } from "../p5/demo.mjs";
import { world } from "../../../bricklab/apps/web/world.ts";
const $ = (id: string) => document.getElementById(id)!;
const paths = {
  back: "M5 5v14M19 5l-10 7 10 7",
  next: "M19 5v14M5 5l10 7-10 7",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01",
  radio:
    "M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  history: "M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l4 2",
  cube: "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10",
  focus:
    "M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  reset: "M3 10a9 9 0 1 1 2 8M3 4v6h6",
  x: "M6 6l12 12M6 18 18 6",
  activity: "M2 12h5l3-9 4 18 3-9h5",
  code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  shield: "M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 12l3 3 5-6",
  repeat: "M4 10V8q0-3 3-3h13l-3-3M20 5l-3 3M20 14v2q0 3-3 3H4l3 3M4 19l3-3",
  play: "M6 4l13 8-13 8z",
  pause: "M7 5v14M17 5v14",
  check: "M4 12l5 5L20 6",
  stop: "M8 2h8l6 6v8l-6 6H8l-6-6V8zM12 7v6m0 4h.01",
  tool: "M21 5l-5 5-3-3 5-5a6 6 0 0 0-8 7L3 16a3 3 0 1 0 5 5l7-7a6 6 0 0 0 6-9Z",
};
function icon(name, size = 17) {
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="' +
    (name === "play" ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) =>
    el.insertAdjacentHTML(
      "afterbegin",
      icon(el.dataset.icon, el.closest(".metrics") ? 21 : 17),
    ),
  );
const palette = {
  blue: ["#245ee9", "#eaf1ff"],
  gray: ["#536887", "#eef2f8"],
  amber: ["#b95812", "#fff1dc"],
  green: ["#008261", "#dff8ee"],
  red: ["#c33e32", "#ffede9"],
};
function tone(el, key) {
  el.style.setProperty("--tone", palette[key][0]);
  el.style.setProperty("--tint", palette[key][1]);
}
function modal(title, body, code = false) {
  $("title").textContent = title;
  $("body").textContent = body;
  $("body").classList.toggle("code", code);
  document.querySelector("dialog").showModal();
  $("body").scrollTop = 0;
}
$("dismiss").onclick = () => document.querySelector("dialog").close();
$("help").onclick = () =>
  modal(
    "如何观察 Harness",
    "在官方 DeepSeek Harness 中启用 dsh-bricklab-p5。开启「跟随最新」后，新任务会自动切入。实时监听只表示页面与本机服务已连接。\n\n在观察台切换「强制验收」，复制页面上的自然语言需求，到 DeepSeek 桌面端新会话发送。也可在 runtime 目录运行 .local/BrickLabNatural p5 natural，无需使用剪贴板。两组用相同文本，开关只影响之后发起的同句任务，不改变已开始的运行或历史记录。关闭时检查后放行，开启时失败将触发反馈和续跑。\n\n拖动模型旋转，滚轮缩放，点击立柱标签切换特写。点击执行节点查看事件。回放按钮右侧可逐个查看停止检查、反馈与修复节点。回放只读取历史记录，不会调用模型。",
  );
const canvas = $("world") as HTMLCanvasElement;
let view,
  lastScene,
  close = false;
canvas.addEventListener("anchor", ({ detail: [x, y, z] }) => {
  const el = $("anchor");
  el.hidden = !z || Math.abs(x) > 0.86 || y > 0.69 || y < -0.96;
  el.style.left = (x + 1) * 50 + "%";
  el.style.top = (1 - y) * 50 + "%";
  el.style.color = z === 12 ? "#008261" : "#bf570c";
  el.style.setProperty("--pin", el.style.color);
  $("pin").textContent =
    (z === 12 ? "立柱已归位" : "立柱偏移 1 格") + " · Z " + z;
});
try {
  view = world(
    canvas,
    () => {},
    undefined,
    () => {},
  );
} catch {
  $("unavailable").hidden = false;
}
function camera(focus) {
  close = focus;
  $("wide").classList.toggle("chosen", !focus);
  $("closeup").classList.toggle("chosen", focus);
  if (focus) view?.focus();
  else view?.home();
}
$("pin").onclick = () => camera(!close);
$("wide").onclick = $("reset").onclick = () => camera(false);
$("closeup").onclick = () => camera(true);
$("plus").onclick = () => view?.zoom(1.22);
$("minus").onclick = () => view?.zoom(1 / 1.22);
const history = $("history") as HTMLSelectElement,
  seek = $("seek") as HTMLInputElement;
const initial = await fetch("/initial").then((r) => r.json());
let rows = [],
  current,
  data,
  shown = [],
  follow = true,
  playing = false,
  elapsed = 0,
  duration = 0,
  start = 0,
  lastIndex = -1,
  pending = 0,
  live = false;
const ms = (e) => Date.parse(e.time) - start;
const sec = (n) => (n / 1000).toFixed(2) + "s";
const date = (r) => new Date(r.time).toLocaleString("sv-SE", { hour12: false });
const mode = (r) =>
  ({ observe: "仅观察", repair: "强制验收", exhaust: "预算耗尽" })[r.mode] ||
  "未知";
const source = (r) => (r.host === "desktop" ? "桌面端" : "CLI");
const result = (r) =>
  !r.ended
    ? "进行中"
    : r.accepted
      ? "已通过"
      : r.reason === "completed"
        ? "未通过"
        : "已中断";
function listening(on) {
  follow = on;
  $("follow").setAttribute("aria-pressed", String(on));
}
listening(true);
function updatePlay() {
  $("play").innerHTML =
    icon(playing ? "pause" : "play") +
    (playing ? "暂停" : elapsed > 0 && elapsed < duration ? "继续" : "回放");
  $("play").disabled = !current?.ended || !duration;
  seek.disabled = !current?.ended || !duration;
}
function node(e, title, detail, color, pic) {
  const el = document.createElement("button");
  el.className = "row" + (color === "gray" ? "" : " emph");
  tone(el, color);
  el.innerHTML =
    "<i>" +
    icon(pic) +
    "</i><span><b><span></span><time></time></b><small></small></span>";
  el.querySelector("b span").textContent = title;
  el.querySelector("time").textContent = "+" + sec(ms(e));
  el.querySelector("small").textContent = detail;
  el.onclick = () => {
    const explanation =
      e.event === "stop-check" &&
      !e.ok &&
      e.issues === 8 &&
      !shown.some((b) => b.event === "batch" && b.ok && ms(b) <= ms(e)) &&
      shown.find((x) => x.event === "stop-check") === e
        ? "\n\n错柱场景的 8 项问题来自同一根立柱。四件位于 Z=11，目标 Z=12 的四个位置空缺。横梁仍有支撑，所以几何检查通过。"
        : e.event === "steer"
          ? "\n\n插件在 agent/turn-stopping 中调用 agent.steer，将诊断送入下一步。用户没有再次发送消息。"
          : "";
    modal(
      title,
      detail + explanation + "\n\n" + JSON.stringify(e, null, 2),
      true,
    );
  };
  $("timeline").append(el);
}
function paint(until?: number) {
  seek.value = String(duration ? Math.round((elapsed / duration) * 1000) : 0);
  $("time").textContent = sec(elapsed) + " / " + sec(duration);
  const events =
    until === undefined
      ? data.events.filter((e) => ms(e) <= elapsed)
      : data.events.slice(0, until + 1);
  if (events.length === lastIndex) return;
  lastIndex = events.length;
  shown = events;
  $("back").disabled = live || events.length <= 1;
  $("next").disabled = live || events.length === data.events.length;
  const allEdits = data.events.filter((e) => e.event === "batch" && e.ok);
  const edit = events.filter((e) => e.event === "batch" && e.ok);
  const gap = edit.length > 0 && edit.length < allEdits.length;
  const state = edit.length === allEdits.length ? data : initial;
  if (lastScene !== state.scene) {
    lastScene = state.scene;
    view?.update(lastScene, "");
  }
  $("pieces").textContent = gap
    ? "中间快照缺失 · 显示初始场景"
    : state.scene.length.toLocaleString("en-US") + " 块积木";
  const checks = events.filter((e) => e.event === "stop-check");
  const gate = checks.at(-1);
  const steers = events.filter((e) => e.event === "steer").length;
  const end = events.find((e) => e.event === "end");
  const verdict = end?.accepted && data.report.ok;
  const reason = end?.reason;
  const status = end
    ? verdict
      ? "验收通过"
      : reason === "completed"
        ? "验收未通过"
        : "回合中断"
    : gate?.ok
      ? "复验通过"
      : events.at(-1).event === "stop-check"
        ? current.mode === "observe"
          ? "仅观察"
          : "已拦截"
        : steers
          ? "修复中"
          : "执行中";
  $("status").textContent = status;
  tone($("status"), end ? (verdict ? "green" : "red") : "blue");
  $("geometry").textContent = gap
    ? "待确认"
    : state.report.geometry?.ok
      ? "通过"
      : "未通过";
  $("geometry").style.color = gap
    ? ""
    : state.report.geometry?.ok
      ? "var(--green)"
      : "var(--amber)";
  const rechecking =
    events.findLastIndex((e) => e.event === "batch" && e.ok) >
    events.lastIndexOf(gate);
  $("gate").textContent = rechecking
    ? "待复验"
    : !gate
      ? "待验收"
      : gate.ok
        ? "通过"
        : gate.issues + " 项问题";
  if (gate?.ok && checks.length > 1)
    $("gate").innerHTML = "通过 <small>(" + checks[0].issues + " → 0)</small>";
  $("gate").style.color =
    rechecking || !gate ? "" : gate.ok ? "var(--green)" : "var(--amber)";
  $("retry").textContent = steers + " 次";
  $("summary").textContent =
    "第 " +
    events[0].turn +
    " 回合　·　" +
    events.filter((e) => e.event === "request").length +
    " 次模型请求　·　" +
    events.filter((e) => e.event === "tool").length +
    " 次工具调用";
  const list = $("timeline");
  list.replaceChildren();
  for (const e of events) {
    switch (e.event) {
      case "start":
        node(e, "任务开始", "载入错柱场景 · " + mode(current), "gray", "cube");
        break;
      case "stop-check":
        if (e.ok)
          node(
            e,
            checks.indexOf(e) ? "再次验收通过" : "验收通过",
            "结构与立柱位置均符合要求",
            "green",
            "shield",
          );
        else
          node(
            e,
            current.mode === "observe"
              ? "验收失败 · 放行"
              : "停止拦截 · 验收失败",
            (e.geometry ? "几何通过" : "几何异常") +
              "，" +
              e.issues +
              " 项任务问题" +
              (checks.indexOf(e) === 0 &&
              !events.some((b) => b.event === "batch" && b.ok && ms(b) <= ms(e))
                ? " · 立柱偏移 1 格"
                : ""),
            "amber",
            "stop",
          );
        break;
      case "steer":
        node(
          e,
          "注入反馈 · 自动续跑",
          "将错位诊断送回当前回合，继续修复",
          "blue",
          "repeat",
        );
        break;
      case "inspect":
        node(
          e,
          "模型检查凉棚",
          "p5_inspect · " +
            e.parts +
            " 件，几何" +
            (e.geometry ? "通过" : "异常"),
          "gray",
          "layers",
        );
        break;
      case "tool":
        if (
          e.name === "p5_inspect" &&
          events.some((b) => b.event === "inspect" && ms(b) >= ms(e))
        )
          break;
        if (
          e.name !== "p5_batch" ||
          !events.find((b) => b.event === "batch" && ms(b) >= ms(e))
        )
          node(e, "调用工具", e.name, "blue", "tool");
        break;
      case "batch":
        node(
          e,
          e.ok
            ? events.some((b) => b.event === "steer" && ms(b) <= ms(e))
              ? "执行自动修复"
              : "模型主动修改"
            : "修复操作失败",
          "p5_batch · " + (e.ok ? "批量编辑已提交" : "编辑已回滚"),
          e.ok ? "blue" : "amber",
          "tool",
        );
        break;
      case "cancel":
        node(e, "请求终止", e.why, "red", "stop");
        break;
      case "end":
        node(
          e,
          reason === "completed" ? "回合完成" : "回合中断",
          reason + " · " + (verdict ? "业务验收通过" : gate?.ok && data.report.ok && reason !== "completed" ? "复验通过，回合未完成" : "业务未通过"),
          verdict ? "green" : "red",
          verdict ? "check" : "stop",
        );
    }
  }
  if (playing || live || until !== undefined)
    list.scrollTop = list.scrollHeight;
  else list.scrollTop = 0;
}
$("raw").onclick = () =>
  modal(
    "P5 原始事件 · 当前进度",
    shown.map((e) => JSON.stringify(e, null, 2)).join("\n\n"),
    true,
  );
function step(dir) {
  if (!data || live) return;
  listening(false);
  pause();
  let i = lastIndex - 1;
  do {
    i += dir;
  } while (
    i > 0 &&
    i < data.events.length - 1 &&
    !["steer", "stop-check", "batch", "cancel"].includes(data.events[i].event)
  );
  i = Math.min(data.events.length - 1, Math.max(0, i));
  elapsed = ms(data.events[i]);
  $("where").textContent = "逐步查看";
  paint(i);
  updatePlay();
}
$("back").onclick = () => step(-1);
$("next").onclick = () => step(1);
function jump(t) {
  elapsed = Math.max(0, Math.min(duration, t));
  paint();
}
let timer;
function pause() {
  playing = false;
  cancelAnimationFrame(timer);
  updatePlay();
}
$("play").onclick = () => {
  if (playing) return pause();
  listening(false);
  if (lastIndex === data.events.length) jump(0);
  playing = true;
  updatePlay();
  $("where").textContent = "历史回放";
  let last = performance.now();
  function tick(now) {
    const delta = now - last;
    last = now;
    jump(elapsed + delta * Number($("speed").value));
    if (elapsed >= duration) pause();
    else timer = requestAnimationFrame(tick);
  }
  timer = requestAnimationFrame(tick);
};
seek.oninput = () => {
  listening(false);
  pause();
  $("where").textContent = "历史回放";
  jump((duration * Number(seek.value)) / 1000);
  updatePlay();
};
async function load(row) {
  if (!row) return;
  if (current?.id === row.id && current?.revision === row.revision) {
    ++pending;
    return;
  }
  const request = ++pending;
  const response = await fetch("/run/" + row.id);
  if (request !== pending || !response.ok) return;
  const value = await response.json();
  if (request !== pending) return;
  pause();
  live = !row.ended;
  current = row;
  data = value;
  lastIndex = -1;
  start = Date.parse(row.time);
  duration = ms(data.events.at(-1));
  history.value = row.id;
  $("host").textContent = "DeepSeek Harness · " + source(row);
  $("date").textContent = date(row).slice(5);
  $("mode").textContent = mode(row);
  $("where").textContent = live
    ? "实时运行"
    : row.disk
      ? "运行记录"
      : "归档记录";
  jump(duration);
  updatePlay();
}
history.onchange = () => {
  listening(false);
  load(rows.find((r) => r.id === history.value));
};
$("follow").onclick = () => {
  listening(!follow);
  if (follow) {
    pause();
    if (current) {
      jump(duration);
      updatePlay();
      $("where").textContent = live ? "实时运行" : "运行记录";
    }
    load(rows[0]);
  }
};
$("prompt").textContent = prompt;
const toggle = $("policy") as HTMLButtonElement;
function followDemo() {
  listening(true);
  if (playing) pause();
}
$("copy").onclick = async () => {
  followDemo();
  try {
    await navigator.clipboard.writeText(prompt);
    $("copy").textContent = "已复制";
    setTimeout(() => ($("copy").textContent = "复制需求"), 1600);
  } catch {
    modal("复制到 DeepSeek 新会话", prompt);
  }
};
function syncPolicy(mode) {
  const enabled = mode === "repair";
  toggle.setAttribute("aria-checked", String(enabled));
  $("policyState").textContent = enabled ? "开" : "关";
  toggle.disabled = false;
}
toggle.onclick = async () => {
  const mode =
    toggle.getAttribute("aria-checked") === "true" ? "observe" : "repair";
  toggle.disabled = true;
  try {
    const r = await fetch("/policy/" + mode, {
      method: "POST",
      headers: { "X-BrickLab": "demo" },
    });
    if (!r.ok) throw Error();
    syncPolicy(mode);
    followDemo();
  } catch {
    toggle.disabled = false;
    modal("切换失败", "请检查观察服务连接，刷新页面后重试。");
  }
};
const stream = new EventSource("/stream");
stream.addEventListener("policy", (e) => syncPolicy(e.data));
stream.onopen = () => {
  $("connection").className = "online";
  $("connection").textContent = "实时监听中";
};
stream.onerror = () => {
  toggle.disabled = true;
  $("policyState").textContent = "离线";
  $("connection").className = "";
  $("connection").textContent = "断线重连中";
};
stream.onmessage = (msg) => {
  const previous = rows[0]?.id;
  rows = JSON.parse(msg.data);
  history.replaceChildren(
    ...rows.map(
      (r) =>
        new Option(
          source(r) +
            (r.natural ? " · 自然语言 · " : " · ") +
            mode(r) +
            " · " +
            result(r) +
            "　" +
            date(r).slice(5, 16),
          r.id,
        ),
    ),
  );
  const same = rows.find((r) => r.id === current?.id);
  history.value = current?.id ?? "";
  const latest = rows[0];
  const active = latest && !latest.ended;
  const preferred =
    !current && !active
      ? rows.find((r) => r.accepted)
      : null;
  load(
    preferred ??
      (follow && (previous !== latest?.id || active)
        ? latest
        : (same ?? latest)),
  );
};
