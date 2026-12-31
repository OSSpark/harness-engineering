import { readFileSync, writeFileSync } from "node:fs";
const base = new URL(
  "../../experiments/deepseek-harness/runtime/drawing/",
  import.meta.url,
);
const runs = ["", "open-"].map((f) =>
  JSON.parse(readFileSync(new URL(f + "evidence.json", base))).map(
    ({ events: e }) => ({
      mode: e[0].mode,
      prompt: e[0].prompt,
      accepted: e.at(-1).accepted,
      steps: e
        .filter((x) => !["tool", "assistant", "request"].includes(x.event))
        .map((x) => [
          x.event,
          (Date.parse(x.time) - Date.parse(e[0].time)) / 1000,
          x.issues ?? null,
          x.additions?.[0]?.z ?? null,
        ]),
    }),
  ),
);
writeFileSync(
  new URL("../fieldkit/events.js", import.meta.url),
  "const runs=" + JSON.stringify(runs, null, 1),
);
console.log(runs[1][1], runs[0][0]);
