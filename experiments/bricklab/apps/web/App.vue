<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import type { State, Reply } from "../../packages/protocol";
import { operations, describe, detail } from "./logs";
import { footprint } from "../../packages/core";
import { world } from "./world";
const help = ref<HTMLDialogElement>(),
  preview = ref<HTMLCanvasElement>();
const snapshot = location.search === "?render";
const canvas = ref<HTMLCanvasElement>(),
  input = ref<HTMLInputElement>();
const state = ref<State>({ scene: [], seq: 0, errors: [], logs: [] }),
  online = ref(false),
  selected = ref(""),
  message = ref("");
const active = computed(() =>
  state.value.scene.find((b) => b.id === selected.value),
);
let view: ReturnType<typeof world>;
function select(id: string) {
  selected.value = id;
  view.update(state.value.scene, id);
}
onMounted(async () => {
  view = world(canvas.value!, select, preview.value);
  function load(s: State) {
    const first = !canvas.value!.hasAttribute("data-ready");
    state.value = s;
    select(active.value?.id ?? "");
    if (first) view.home();
    canvas.value!.dataset.ready = String(s.seq);
  }
  if (snapshot) {
    load(await (await fetch("/snapshot")).json());
    return;
  }
  const events = new EventSource("/events");
  events.onmessage = (e) => {
    online.value = true;
    load(JSON.parse(e.data));
  };
  events.onerror = () => (online.value = false);
});
async function send(op: string) {
  message.value = "";
  try {
    if (op === "reset" && !confirm("清空当前场景？")) return;
    const body: any = { op };
    if (op === "remove") body.id = selected.value;
    if (op === "import") {
      const file = input.value!.files?.[0];
      if (!file) return;
      input.value!.value = "";
      if (!confirm("用导入文件替换当前场景？")) return;
      body.scene = JSON.parse(await file.text());
    }
    const r: Reply = await (
      await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
    ).json();
    if (!r.ok) message.value = r.message || JSON.stringify(r.errors[0]);
    if (op === "export" && r.ok) {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(r.scene, null, 2)]),
      );
      link.download = "bricklab-" + r.seq + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
  } catch (e) {
    message.value = String(e);
  }
}
</script>
<template>
  <header v-if="!snapshot">
    <b><i>◈</i> BrickLab</b
    ><span class="live">{{ online ? "●  已连接" : "○  连接中" }}</span>
    <div class="space"></div>
    <input
      hidden
      type="file"
      accept=".json"
      ref="input"
      @change="send('import')"
    />
    <button @click="input?.click()">导入</button
    ><button @click="send('export')">导出</button
    ><button @click="send('reset')">重置</button
    ><button class="primary" @click="send('validate')">结构验证</button>
  </header>
  <main>
    <section>
      <canvas ref="canvas"></canvas>
      <template v-if="!snapshot"
        ><div class="tag">WORLD 01　/　32 × 32</div>
        <button class="home" @click="view.home()">⌖　复位视角</button>
        <div v-if="!active" class="hint">
          左键旋转　 ·　右键平移　 ·　滚轮缩放　 ·　点击选中
        </div>
        <button class="notice" v-if="message" @click="message = ''">
          {{ message }} ×
        </button></template
      >
    </section>
    <aside v-if="!snapshot">
      <article>
        <strong>场景概览</strong
        ><span class="badge" :class="{ bad: state.errors.length }">{{
          !online
            ? "等待同步"
            : state.errors.length
              ? "需要修复"
              : "✓ 几何检查通过"
        }}</span>
        <div class="metrics">
          <div>
            积木<b>{{ state.scene.length }}</b>
          </div>
          <div>
            操作<b>{{ state.seq }}</b>
          </div>
          <div>
            错误<b>{{ state.errors.length }}</b>
          </div>
        </div>
        <div class="issues">
          <div class="bad" v-for="e in state.errors">
            {{ e.id }} @ {{ e.at }} · {{ e.reason }}
          </div>
        </div>
      </article>
      <div v-show="active" class="selection">
        <canvas
          class="preview"
          ref="preview"
          aria-label="原色单件预览，拖动旋转"
        ></canvas>
        <div v-if="active" class="part">
          <button class="close" aria-label="取消选中" @click="select('')">
            ×
          </button>
          <strong>已选中 · {{ active.type.replace("x", " × ") }}</strong>
          <div class="identity">{{ active.id }}</div>
          <div>坐标 {{ active.x }}, {{ active.y }}, {{ active.z }}</div>
          <div>
            占地 {{ footprint(active).join(" × ") }} ·
            {{ ((active.rotation % 360) + 360) % 360 }}°
          </div>
          <button class="remove" @click="send('remove')">删除积木</button>
        </div>
        <span>原色预览 · 拖动旋转</span>
      </div>
      <footer>
        操作日志
        <button class="guide" @click="help?.showModal()">ⓘ 日志说明</button>
      </footer>
      <dialog
        ref="help"
        aria-labelledby="log-title"
        @click.self="help?.close()"
      >
        <div class="manual">
          <button class="close" aria-label="关闭说明" @click="help?.close()">
            ×
          </button>
          <h2 id="log-title">如何读操作日志</h2>
          <div>
            最近 100 条服务请求，最新在上。时间按本机显示，#
            是累计请求序号。查询和失败也计数，一批只计一次。
          </div>
          <div class="legend">
            <strong>✓ 请求成功</strong>　<span>× 请求失败</span
            ><br />失败行展示首个问题。被拒的修改不会留在场景里，顶部「错误」只统计当前积木的几何问题。
          </div>
          <div>
            日志包含网页和 CLI
            的请求。选中、转动视角和本地计算不产生请求，模型的思考过程也不在这里。
          </div>
          <dl>
            <template v-for="([name, info], op) in operations" :key="op">
              <dt>
                {{ name }} <code>{{ op }}</code>
              </dt>
              <dd>{{ info }}</dd>
            </template>
          </dl>
        </div>
      </dialog>
      <div class="logs">
        <div v-if="!state.logs.length">等待 CLI 操作…</div>
        <div v-for="l in state.logs" :key="l.seq">
          <time>{{
            new Date(l.time).toLocaleTimeString("zh-CN", { hour12: false })
          }}</time><em :class="{ bad: !l.ok }"
            >{{ l.ok ? "✓" : "×" }} {{ describe(l.op) }}</em
          ><small>#{{ l.seq }}</small>
          <p>
            <code>{{ l.op }}</code> · {{ detail(l) }}
          </p>
        </div>
      </div>
    </aside>
  </main>
</template>
<style>
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  font: 14px system-ui;
  color: #1a2539;
}
#app {
  display: flex;
  flex-direction: column;
  height: 100dvh;
}
header,
footer,
.metrics,
b,
main,
article {
  display: flex;
}
header,
b,
footer {
  align-items: center;
  gap: 10px;
}
header {
  padding: 15px 22px;
  border-bottom: 1px solid #dae0e7;
}
b {
  font-size: 22px;
  letter-spacing: -1px;
}
i,
.primary {
  background: #255bea;
  color: white;
  border: none;
}
i {
  padding: 3px 9px;
  border-radius: 9px;
  font-style: normal;
}
.live,
.badge {
  font-size: 12px;
  color: #07825c;
  background: #e6f8f0;
  padding: 5px 9px;
  border-radius: 6px;
  margin-left: 10px;
}
.space,
main,
section {
  flex: 1;
  min-height: 0;
  min-width: 0;
}
button,
.hint {
  background: white;
  border: 1px solid #dfe4ec;
  padding: 8px 14px;
  border-radius: 8px;
  color: inherit;
  cursor: pointer;
}
button:hover {
  box-shadow: 0 2px 10px #23335230;
  border-color: #8aaeff;
}
section {
  position: relative;
}
section canvas {
  position: absolute;
  width: 100%;
  height: 100%;
}
.tag,
.home,
.hint,
.notice {
  position: absolute;
}
.tag {
  top: 28px;
  left: 24px;
  font: bold 12px monospace;
  letter-spacing: 1px;
  color: #53637d;
}
.home {
  right: 20px;
  top: 18px;
}
.hint,
.notice {
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  width: max-content;
  max-width: 90%;
  color: #52627b;
  overflow-wrap: anywhere;
}
.notice {
  bottom: 88px;
  max-height: 50%;
  overflow: auto;
}
aside {
  width: 320px;
  display: flex;
  flex-direction: column;
}
article {
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
}
.metrics {
  width: 100%;
  margin-top: 24px;
  justify-content: space-between;
  color: #708099;
  font-size: 12px;
}
.metrics b {
  font-size: 26px;
  color: #16243b;
  margin-top: 4px;
}
.issues {
  max-height: 110px;
  overflow: auto;
  font-size: 12px;
}
footer,
.logs {
  background: #131c2c;
  color: #eef4ff;
  padding: 18px 22px;
}
footer {
  justify-content: space-between;
  border-bottom: 1px solid #293448;
}
small,
time {
  color: #889bb7;
  font: 12px monospace;
}
small {
  float: right;
}
.logs {
  overflow: auto;
  flex: 1;
  font: 13px monospace;
  padding-top: 0;
}
.logs > div {
  padding: 16px 0;
  border-bottom: 1px solid #273247;
}
em {
  margin-left: 14px;
  font-style: normal;
  color: #6de6c1;
}
p {
  margin: 7px 0 0 70px;
  color: #aabbd6;
  overflow-wrap: anywhere;
}
.bad,
.notice {
  color: #e44c42;
}

.selection {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  grid-template-rows: 1fr auto;
  gap: 2px 14px;
  position: relative;
  margin: 0 16px 16px;
  padding: 12px;
  border-radius: 12px;
  background: #f1f5fb;
  border: 1px solid #e2e8f3;
  color: #53637d;
  font-size: 12px;
}
.preview {
  width: 100%;
  height: 100px;
  cursor: grab;
  touch-action: none;
  align-self: center;
}
.preview:active {
  cursor: grabbing;
}
.selection span {
  text-align: center;
  font-size: 11px;
}
.part {
  grid-row: 1/3;
  grid-column: 2;
  line-height: 1.65;
  overflow-wrap: anywhere;
}
.part strong {
  color: #bd174e;
  display: block;
  padding-right: 14px;
}
.identity {
  font: 12px monospace;
  color: #182b46;
  margin: 4px 0;
  max-height: 45px;
  overflow: auto;
}
.close {
  position: absolute;
  right: 5px;
  top: 4px;
  font-size: 20px;
  line-height: 1;
  padding: 4px 7px;
  background: transparent;
  border: none;
}
.remove {
  color: #be3232;
  padding: 4px 10px;
  margin-top: 6px;
  font-size: 12px;
}
.guide {
  background: #202f46;
  border: 1px solid #354763;
  color: #d5e5ff;
  font-size: 12px;
  padding: 5px 9px;
}
.logs code {
  color: #c0d7fa;
}
dialog {
  border: 0;
  border-radius: 16px;
  width: min(480px, 92vw);
  padding: 0;
  color: inherit;
  box-shadow: 0 16px 70px #0c193844;
}
dialog::backdrop {
  background: #0d1f4466;
}
.manual {
  position: relative;
  padding: 24px;
  line-height: 1.6;
  font-size: 13px;
  color: #425473;
}
.manual h2 {
  margin: 0 0 12px;
  color: #16243b;
  font-size: 18px;
}
.manual .close {
  right: 14px;
  top: 14px;
}
.legend {
  background: #f3f6fb;
  padding: 10px 12px;
  border-radius: 8px;
  margin: 12px 0;
}
.legend strong {
  color: #087754;
}
.legend span {
  color: #c62d39;
}
dl {
  margin: 14px 0 0;
}
dt {
  padding-top: 9px;
  border-top: 1px solid #e2e8f2;
  font-weight: 600;
  color: #182b46;
}
dt code {
  font-weight: 400;
  color: #2956bd;
  margin-left: 4px;
}
dd {
  margin: 3px 0 9px;
}
@media (max-height: 600px) and (min-width: 781px) {
  article,
  footer {
    padding: 10px 16px;
  }
  .metrics {
    margin-top: 8px;
  }
}
@media (max-width: 780px) {
  .selection {
    position: absolute;
    left: 6px;
    bottom: calc((100dvh - 48px) * 0.36 + 6px);
    margin: 0;
    width: min(288px, 95vw);
    padding: 7px;
    max-height: 34dvh;
    overflow: auto;
  }
  .preview {
    height: 90px;
  }

  main {
    flex-direction: column;
  }
  aside {
    width: 100%;
    height: 36%;
  }
  article,
  footer,
  header {
    padding: 8px;
  }
  .metrics {
    margin-top: 4px;
  }
  .live,
  .tag {
    display: none;
  }
  button {
    padding: 6px;
  }
  header {
    gap: 4px;
  }
  b {
    font-size: 16px;
  }
}
</style>
