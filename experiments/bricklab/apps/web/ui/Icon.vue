<script setup lang="ts">
defineProps<{ name: string; size?: number }>();
const paths: Record<string, string> = {
  cube: "M12 2 2.5 7v10l9.5 5 9.5-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9.5 5",
  chat: "M5 18H3V4h18v14H10l-5 4v-4ZM7 10h.1M12 10h.1M17 10h.1",
  history: "M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v5l3 2",
  layers: "M12 2 2 7l10 5 10-5L12 2ZM2 12l10 5 10-5M2 17l10 5 10-5",
  log: "M4 4h16v16H4ZM8 9h8M8 13h8M8 17h4",
  upload: "M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5",
  download: "M12 3v13m-5-5 5 5 5-5M3 16v5h18v-5",
  check: "M5 12l4 4L19 6",
  shield: "M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 12l3 3 5-6",
  spark:
    "M10 4Q11 13 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 1v7m-3.5-3.5h7M19 18v4m-2-2h4",
  fit: "M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  close: "M6 6l12 12M18 6 6 18",
  arrow: "M12 20V4M5 11l7-7 7 7",
  down: "m6 9 6 6 6-6",
  select: "M4 3l16 9-7 1 4 7-3 2-4-8-5 5Z",
  pan: "M7 11V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-3 0-5-2-7-5l-3-5q0-3 3-1l2 2Z",
  orbit:
    "M5 9c-5 2-4 6 1 7s12 1 15-2 0-5-3-5M8 9c1-8 7-9 8 0s-1 13-5 12m-2-7-3 2 2 3",
  settings: "M4 7h6m4 0h6M4 17h10m4 0h2M10 4h4v6h-4ZM14 14h4v6h-4Z",
  trash: "M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7",
  stop: "M6 6h12v12H6Z",
  alert: "M12 3 2 21h20ZM12 10v4m0 3h.01",
  saved: "M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1-1 9M9 14l3 3 5-5",
};
</script>
<template>
  <svg
    :width="size ?? 18"
    :height="size ?? 18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="paths[name]" />
  </svg>
</template>
