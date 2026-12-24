<script setup lang="ts">
import { computed } from "vue";
import type { Run, Call } from "../../../packages/protocol/studio";
import Icon from "./Icon.vue";
const props = defineProps<{ run: Run }>();
const titles: Record<string, string> = {
  brick_batch: "批量编辑",
  brick_inspect: "读取场景",
  brick_catalog: "查询零件库",
  brick_render: "渲染场景截图",
  brick_validate: "几何检查",
};
const status = {
  starting: "正在建立会话",
  running: "执行中",
  cancelling: "正在停止",
  completed: "已完成",
  interrupted: "已停止",
  failed: "执行失败",
};
const failed = computed(
  () => props.run.calls.filter((c) => c.status === "failed").length,
);
function metric(c: Call) {
  if (c.status === "running") return "调用中";
  if (c.status === "interrupted") return "已停止";
  if (c.status === "failed") return "失败";
  if (c.name === "brick_validate") return "0 错误";
  if (c.delta) return (c.delta > 0 ? "+" : "") + c.delta + " 件";
  if (c.name === "brick_catalog") return "";
  return c.count != null ? c.count + " 件" : "";
}
</script>
<template>
  <details open class="trace">
    <summary>
      执行过程 <Icon name="down" :size="14" /><span class="spacer"></span
      ><span :class="['run-status', run.status]">{{ status[run.status] }}</span>
    </summary>
    <div v-if="!run.calls.length" class="waiting">
      {{
        run.status === "starting"
          ? "正在连接会话…"
          : run.status === "running"
            ? "等待 Codex 响应…"
            : "本轮未执行积木工具"
      }}
    </div>
    <details v-for="c of run.calls" class="call" :key="c.id">
      <summary>
        <span :class="['mark', c.status]"
          ><Icon
            v-if="c.status !== 'running'"
            :name="c.status === 'ok' ? 'check' : 'close'"
            :size="12"
        /></span>
        <span>{{ titles[c.name] ?? c.name }}</span><small
          v-if="c.seq"
          class="seq"
          >#{{ c.seq }}</small
        >
        <span class="spacer"></span><span class="metric">{{ metric(c) }}</span
        ><Icon name="down" :size="13" />
        <span v-if="c.error" class="issue">{{ c.error }}</span>
      </summary>
      <div class="payload">
        <strong>{{ c.name }}</strong>
        <p>输入</p>
        <pre>{{ c.args }}</pre>
        <p>返回</p>
        <pre>{{ c.output ?? c.error ?? metric(c) }}</pre>
      </div>
    </details>
    <div class="warning" v-if="failed && run.status === 'completed'">
      回合结束，期间有 {{ failed }} 次工具调用失败。请核对最终场景。
    </div>
  </details>
</template>
