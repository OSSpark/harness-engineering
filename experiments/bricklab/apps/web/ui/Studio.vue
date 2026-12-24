<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from "vue";
import { world } from "../world";
import { footprint } from "../../../packages/core";
import { type State, type Reply, colors } from "../../../packages/protocol";
import type { StudioState } from "../../../packages/protocol/studio";
import { describe, detail, operations } from "../logs";
import Icon from "./Icon.vue";
import Trace from "./Trace.vue";
import "./studio.css";

const state = ref<State>({ scene: [], errors: [], seq: 0, logs: [] });
const ai = ref<StudioState>({
  connection: "offline",
  model: "",
  problem: "",
  sessions: [],
});
const canvas = ref<HTMLCanvasElement>(),
  preview = ref<HTMLCanvasElement>(),
  file = ref<HTMLInputElement>();
const feed = ref<HTMLDivElement>(),
  dialog = ref<HTMLDialogElement>(),
  promptBox = ref<HTMLTextAreaElement>();
const axes = ref<number[][]>([]),
  zoom = ref(100),
  mode = ref("select");
const panel = ref(""),
  online = ref(false),
  linked = ref(false),
  notice = ref(""),
  selected = ref("");
const sessionId = ref(""),
  draft = ref(""),
  sending = ref(false);
const title = ref(
  localStorage.getItem("bricklab.studio.title") || "我的积木世界",
);
const sidebar = ref(true);
const active = computed(() =>
  state.value.scene.find((b) => b.id === selected.value),
);
const session = computed(() =>
  ai.value.sessions.find((s) => s.id === sessionId.value),
);
const busy = computed(() => !!ai.value.active || sending.value);
const nav = [
  ["chat", "AI 对话"],
  ["cube", "场景管理"],
  ["layers", "零件清单"],
  ["log", "操作日志"],
  ["history", "对话历史"],
  ["settings", "连接设置"],
];
const modes = [
  ["select", "选择积木"],
  ["pan", "平移"],
  ["orbit", "旋转"],
];
const inventory = computed(() => {
  const groups = new Map<string, number>();
  for (const b of state.value.scene) {
    const key = b.type + " " + b.color;
    groups.set(key, (groups.get(key) ?? 0) + 1);
  }
  return Array.from(groups, ([key, count]) => ({
    key,
    count,
    color: colors[key.split(" ")[1] as keyof typeof colors],
  })).sort((a, b) => b.count - a.count);
});
let view: ReturnType<typeof world>;
function select(id: string) {
  selected.value = id;
  view.update(state.value.scene, id);
}
function open(name: string) {
  if (name === "chat") {
    sidebar.value = !sidebar.value;
    return;
  }
  panel.value = name;
  dialog.value?.showModal();
}
function changeMode(name: string) {
  mode.value = name;
  view.mode(name);
}
function nameScene(name: string) {
  title.value = name.trim().slice(0, 38) || "我的积木世界";
  localStorage.setItem("bricklab.studio.title", title.value);
}
let toastTimer: ReturnType<typeof setTimeout>;
function toast(text: string) {
  notice.value = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (notice.value = ""), 6000);
}
async function action(body: unknown) {
  const res = await fetch("/studio-api/action", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-BrickLab": "studio" },
    body: JSON.stringify(body),
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.message || "请求失败");
  return result;
}
async function connect() {
  try {
    await action({ action: "connect" });
  } catch {
    toast("无法连接 Studio 服务");
  }
}
function conversation(id = "") {
  sessionId.value = id;
  sessionStorage.setItem("bricklab-session", id);
  sidebar.value = true;
  dialog.value?.close();
  nextTick(() => {
    promptBox.value?.focus();
    scroll();
  });
}
async function send() {
  const prompt = draft.value.trim();
  if (
    !prompt ||
    busy.value ||
    !online.value ||
    !linked.value ||
    ai.value.connection !== "ready"
  )
    return;
  sending.value = true;
  try {
    const res = await action({
      action: "send",
      prompt,
      sessionId: session.value?.id,
      selected: active.value?.id,
    });
    draft.value = "";
    conversation(res.sessionId);
  } catch (e) {
    toast(String(e));
  } finally {
    sending.value = false;
  }
}
async function cancel() {
  try {
    await action({ action: "cancel", id: ai.value.active });
  } catch (e) {
    toast(String(e));
  }
}
async function sceneAction(op: string) {
  try {
    let data: unknown;
    if (op === "import") {
      const f = file.value?.files?.[0];
      if (!f) return;
      file.value!.value = "";
      data = JSON.parse(await f.text());
    }
    if (
      ["import", "reset", "villa"].includes(op) &&
      state.value.scene.length &&
      !confirm("将替换当前 Studio 场景。请确认已导出需要保留的作品。")
    )
      return;
    const r: Reply = await action(
      op === "villa"
        ? { action: op }
        : {
            action: "scene",
            request: {
              op,
              scene: data,
              id: op === "remove" ? selected.value : undefined,
            },
          },
    );
    if (!r.ok) {
      toast(r.errors[0]?.reason ?? "执行失败");
      return;
    }
    if (op === "validate") toast("几何检查通过 · " + r.count + " 件积木");
    if (op === "export") {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(r.scene, null, 2)], {
          type: "application/json",
        }),
      );
      link.download = title.value + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
    if (["import", "reset", "villa"].includes(op)) {
      nameScene(op === "villa" ? "现代花园别墅" : "我的积木世界");
      select("");
      conversation();
      view.home();
    }
  } catch (e) {
    toast(String(e));
  }
}
function scroll() {
  const el = feed.value;
  if (el) el.scrollTop = el.scrollHeight;
}
function suggest(text: string) {
  draft.value = text;
  promptBox.value?.focus();
}
onMounted(() => {
  view = world(canvas.value!, select, preview.value, (v, a) => {
    zoom.value = v;
    axes.value = a;
  });
  const events = new EventSource("/studio-api/world");
  events.onmessage = (e) => {
    state.value = JSON.parse(e.data);
    online.value = true;
    select(active.value?.id ?? "");
    canvas.value!.dataset.ready = String(state.value.seq);
  };
  events.onerror = () => (online.value = false);
  const stream = new EventSource("/studio-api/events");
  stream.onerror = () => (linked.value = false);
  stream.onmessage = (e) => {
    const data: StudioState = JSON.parse(e.data);
    const el = feed.value;
    const follow = !el || el.scrollHeight - el.scrollTop - el.clientHeight < 64;
    if (!linked.value) {
      const remembered = sessionStorage.getItem("bricklab-session");
      sessionId.value =
        data.sessions.find((s) => s.runs.some((r) => r.id === data.active))
          ?.id ??
        data.sessions.find((s) => s.id === remembered)?.id ??
        (remembered === null ? data.sessions[0]?.id : "") ??
        "";
      if (data.connection === "offline") void connect();
    }
    ai.value = data;
    linked.value = true;
    if (follow) nextTick(scroll);
  };
});
watch(sidebar, () =>
  nextTick(() => {
    window.dispatchEvent(new Event("resize"));
    scroll();
  }),
);
</script>
<template>
  <header>
    <div class="brand"><Icon name="cube" :size="30" />BrickLab Studio</div>
    <button class="title" @click="open('cube')">
      {{ title }}<Icon name="down" :size="15" />
    </button>
    <span class="save"
      ><Icon name="saved" />{{
        online ? (state.seq ? "已保存" : "已连接") : "正在连接"
      }}</span
    >
    <span class="spacer"></span>
    <input
      hidden
      type="file"
      accept=".json"
      ref="file"
      @change="sceneAction('import')"
    />
    <button :disabled="busy" @click="file?.click()">
      <Icon name="upload" />导入
    </button>
    <button @click="sceneAction('export')"><Icon name="download" />导出</button>
    <button class="primary" @click="sceneAction('validate')">
      <Icon name="shield" />结构验证
    </button>
  </header>
  <main>
    <nav>
      <button
        v-for="[key, label] of nav"
        :key="key"
        :aria-label="label"
        :title="label"
        :class="{ here: key === 'cube' }"
        @click="open(key)"
      >
        <Icon :name="key" :size="21" />
      </button>
    </nav>
    <div class="workspace">
      <section>
        <canvas ref="canvas" class="world" :class="mode"></canvas>
        <div class="tools float">
          <button
            v-for="[key, label] of modes"
            :key="key"
            :title="label"
            :aria-label="label"
            :class="{ here: mode === key }"
            @click="changeMode(key)"
          >
            <Icon :name="key" :size="19" />
          </button>
          <button title="复位视角" aria-label="复位视角" @click="view.home()">
            <Icon name="fit" />
          </button>
        </div>
        <svg class="axes" viewBox="-40 -40 80 80" aria-label="坐标方向">
          <g
            v-for="([x, y], i) in axes"
            :key="i"
            :color="['#ed4148', '#149a58', '#155be9'][i]"
          >
            <line
              x1="0"
              y1="0"
              :x2="x"
              :y2="y"
              stroke="currentColor"
              stroke-width="2"
            />
            <circle :cx="x" :cy="y" r="2.5" fill="currentColor" />
            <text
              :x="x * 1.42"
              :y="y * 1.42"
              text-anchor="middle"
              dy="4"
              fill="currentColor"
            >
              {{ "XYZ"[i] }}
            </text>
          </g>
        </svg>
        <div v-if="online && !state.scene.length" class="empty float">
          空白场景
          <button :disabled="busy" @click="sceneAction('villa')">
            载入别墅示例
          </button>
        </div>
        <div v-show="active" class="selection float">
          <canvas
            ref="preview"
            class="preview"
            title="拖动旋转原色预览"
          ></canvas>
          <div v-if="active">
            <b
              >{{ active.type }} · {{ active.color }} ·
              {{ active.rotation }}°</b
            >
            <div>{{ active.id }}</div>
            <div>
              坐标 {{ active.x }}, {{ active.y }}, {{ active.z }} · 占地
              {{ footprint(active).join(" × ") }}
            </div>
            <button
              class="danger"
              :disabled="busy"
              @click="sceneAction('remove')"
            >
              <Icon name="trash" :size="14" />删除积木
            </button>
          </div>
          <button aria-label="取消选中" @click="select('')">
            <Icon name="close" />
          </button>
        </div>
        <div class="zoom float">
          <button aria-label="缩小" @click="view.zoom(0.85)">
            <Icon name="minus" /></button
          ><button @click="view.home()">{{ zoom }}%</button
          ><button aria-label="放大" @click="view.zoom(1 / 0.85)">
            <Icon name="plus" />
          </button>
        </div>
        <button v-if="!sidebar" class="reopen float" @click="sidebar = true">
          <Icon name="spark" />AI 搭建助手
        </button>
      </section>
      <footer>
        <span
          ><Icon name="cube" />{{
            state.scene.length.toLocaleString()
          }}
          件</span
        ><span><Icon name="layers" />32 × 32 × 32</span>
        <button
          :class="state.errors.length ? 'bad' : 'good'"
          @click="open('log')"
        >
          <Icon name="shield" />{{
            !online
              ? "正在重连"
              : state.errors.length
                ? state.errors.length + " 处几何问题"
                : "几何检查通过"
          }}
        </button>
        <button class="log-link" @click="open('log')">操作日志</button>
      </footer>
    </div>
    <aside v-show="sidebar">
      <div class="assistant">
        <Icon name="spark" :size="23" /><b>AI 搭建助手</b
        ><span class="spacer"></span>
        <button class="connection" @click="open('settings')" :title="ai.model">
          <i :class="{ on: linked && ai.connection === 'ready' }"></i>Codex
        </button>
        <button
          title="新建对话"
          aria-label="新建对话"
          :disabled="busy"
          @click="conversation()"
        >
          <Icon name="plus" :size="21" />
        </button>
        <button title="对话历史" aria-label="查看历史" @click="open('history')">
          <Icon name="history" :size="20" />
        </button>
      </div>
      <div class="feed" ref="feed">
        <div class="welcome" v-if="!session">
          <div class="glyph"><Icon name="cube" :size="27" /></div>
          <h2>
            {{ state.scene.length ? "一起完善这个场景" : "从一块积木开始" }}
          </h2>
          <p>
            {{
              state.scene.length
                ? "告诉我需要保留什么、改变什么。也可以选中一块积木，再描述你的想法。"
                : "描述你想搭建的作品，我会在左侧的三维工作区里操作。"
            }}
          </p>
          <button
            v-for="q in state.scene.length
              ? [
                  '检查当前场景的结构',
                  '介绍这座建筑的布局',
                  '在花园里增加一排小花',
                ]
              : [
                  '搭建一座带花园和泳池的现代别墅',
                  '搭建一座红顶小屋',
                  '搭建一座双塔城堡',
                ]"
            @click="suggest(q)"
          >
            {{ q }}<Icon name="arrow" :size="15" />
          </button>
        </div>
        <div v-for="r in session?.runs" :key="r.id" class="run">
          <div class="bubble">
            <small v-if="r.selected">{{ r.selected }}<br /></small
            >{{ r.prompt }}
          </div>
          <div class="author"><Icon name="cube" :size="22" />Codex</div>
          <p
            v-for="m in r.messages.filter((m) => m.phase === 'commentary')"
            :key="m.id"
          >
            {{ m.text }}
          </p>
          <Trace
            v-if="
              r.calls.length ||
              ['running', 'starting', 'cancelling'].includes(r.status)
            "
            :run="r"
          />
          <p
            v-for="m in r.messages.filter((m) => m.phase !== 'commentary')"
            :key="m.id"
          >
            {{ m.text }}
          </p>
          <p v-if="r.error" class="bad">{{ r.error }}</p>
          <p v-if="r.status === 'interrupted'" class="muted">
            任务已停止，已完成的操作保留。
          </p>
        </div>
      </div>
      <div class="composer">
        <div class="connection-note" v-if="!online || !linked">
          服务连接中断，正在重连…
        </div>
        <div class="connection-note" v-else-if="ai.connection === 'error'">
          {{ ai.problem }} <button @click="connect">重新连接</button>
        </div>
        <div class="connection-note" v-else-if="ai.connection !== 'ready'">
          正在连接本机 Codex…
        </div>
        <div class="connection-note" v-else-if="session?.closed">
          会话连接已关闭。<button @click="conversation()">新建对话</button>
        </div>
        <form @submit.prevent="send">
          <textarea
            ref="promptBox"
            v-model="draft"
            :placeholder="
              busy
                ? '任务执行中…'
                : state.scene.length
                  ? '继续修改这座建筑…'
                  : '描述你想搭建的场景…'
            "
            maxlength="6000"
            @keydown.enter.exact="
              !$event.isComposing && ($event.preventDefault(), send())
            "
          ></textarea>
          <div class="compose-row">
            <button type="button" title="选择场景" @click="open('cube')">
              <Icon name="cube" :size="17" />{{
                active ? "选中 · " + active.id : "当前场景"
              }}<Icon name="down" :size="13" />
            </button>
            <span class="spacer"></span>
            <button
              type="button"
              v-if="ai.active"
              class="primary submit"
              aria-label="停止任务"
              @click="cancel"
            >
              <Icon name="stop" :size="21" />
            </button>
            <button
              v-else
              type="submit"
              class="primary submit"
              aria-label="发送"
              :disabled="
                !online ||
                !linked ||
                !draft.trim() ||
                busy ||
                session?.closed ||
                ai.connection !== 'ready'
              "
            >
              <Icon name="arrow" :size="22" />
            </button>
          </div>
        </form>
      </div>
    </aside>
  </main>
  <button class="toast float" v-if="notice" @click="notice = ''">
    {{ notice }}
  </button>
  <dialog ref="dialog" @click.self="dialog?.close()">
    <div class="sheet">
      <div class="sheet-title">
        {{ nav.find(([k]) => k === panel)?.[1] }}<span class="spacer"></span
        ><button @click="dialog?.close()" aria-label="关闭">
          <Icon name="close" />
        </button>
      </div>
      <template v-if="panel === 'cube'">
        <label
          >场景名称<input
            :value="title"
            maxlength="38"
            @change="nameScene(($event.target as HTMLInputElement).value)"
        /></label>
        <p>Studio 使用独立场景。所有对话共享当前作品，新建对话不会清空积木。</p>
        <button :disabled="busy" @click="sceneAction('villa')">
          载入现代花园别墅 · 1,122 件
        </button>
        <button
          :disabled="busy"
          @click="
            dialog?.close();
            file?.click();
          "
        >
          导入 JSON
        </button>
        <button class="danger" :disabled="busy" @click="sceneAction('reset')">
          重置场景
        </button>
      </template>
      <template v-else-if="panel === 'history'">
        <p>会话在本次服务运行期间保留，切换对话不会回退场景。</p>
        <button
          v-for="s in ai.sessions"
          :disabled="busy"
          @click="conversation(s.id)"
        >
          {{ s.title }} · {{ s.runs.length }} 轮
        </button>
        <p v-if="!ai.sessions.length">暂无对话</p>
      </template>
      <template v-else-if="panel === 'settings'">
        <p>本机 Codex App Server · {{ ai.connection }}</p>
        <p>模型　{{ ai.model || "未连接" }}</p>
        <p>
          使用本机 ChatGPT 登录和现有额度。发送后，任务及所需的积木数据将交给
          Codex。
        </p>
        <button @click="connect" :disabled="ai.connection !== 'error'">
          重新连接
        </button>
      </template>
      <template v-else-if="panel === 'layers'">
        <p>当前场景共 {{ state.scene.length }} 件积木</p>
        <div v-for="item in inventory" class="stock">
          <i
            :style="{
              background: '#' + item.color.toString(16).padStart(6, '0'),
            }"
          ></i
          >{{ item.key }}<span class="spacer"></span>{{ item.count }} 件
        </div>
      </template>
      <template v-else>
        <p class="bad" v-for="e in state.errors">
          {{ e.id }} · {{ e.at }} · {{ e.reason }}
        </p>
        <details>
          <summary>日志说明</summary>
          <p>
            最近 100 次请求，查询和失败均计数。每批算一次，拒绝的修改不落地。
          </p>
          <p v-for="([name, info], op) in operations">
            <b>{{ name }} · {{ op }}</b> {{ info }}
          </p>
        </details>
        <div class="entry" v-for="e in state.logs" :class="{ bad: !e.ok }">
          <b>#{{ e.seq }}　{{ describe(e.op) }} · {{ e.op }}</b
          ><small>{{ new Date(e.time).toLocaleTimeString() }}</small>
          <p>{{ detail(e) }}</p>
        </div>
      </template>
    </div>
  </dialog>
</template>
