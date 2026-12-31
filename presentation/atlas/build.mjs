import {
  readFileSync as read,
  writeFileSync as write,
  existsSync,
} from "node:fs";
import { build } from "../../experiments/bricklab/node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild/lib/main.js";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const text = (f) => read(f, "utf8"),
  json = (f) => JSON.parse(text(f));
const root = "../../experiments/",
  b = root + "bricklab/",
  d = root + "deepseek-harness/",
  runtime = d + "runtime/";
const source = {};
function excerpt(key, path, lines, hi = []) {
  const file = text(path).split("\n");
  source[key] = {
    path: path.replace(root, ""),
    rows: lines
      .flatMap((v) =>
        typeof v === "number"
          ? [v]
          : Array.from({ length: v[1] - v[0] + 1 }, (_, i) => v[0] + i),
      )
      .map((n) => [n, file[n - 1], hi.includes(n)]),
  };
}
const host = b + "apps/server/studio/",
  plugin = runtime + "p5/";
excerpt("rules", b + "AGENTS.md", [3], [3]);
excerpt("guide", b + "adapters/codex/README.md", [7, 8], [8]);
excerpt("cli", b + "packages/cli/main.ts", [72, [79, 85]], [72, 83]);
excerpt(
  "core",
  b + "packages/core/index.ts",
  [[69, 71], [81, 83], 111, 120, 121],
  [71, 111, 120],
);
excerpt(
  "collision",
  b + "packages/core/index.ts",
  [[37, 48]],
  [38, 43, 44, 45],
);
excerpt("select", host + "agent.ts", [107, [125, 130]], [107, 128]);
excerpt("thread", host + "agent.ts", [[138, 146]], [144, 145]);
excerpt("rpc", host + "rpc.ts", [[59, 66]], [60, 62]);
excerpt("dispatch", host + "agent.ts", [[268, 277]], [272, 273, 275]);
excerpt("execute", host + "agent.ts", [[287, 294]], [287, 290, 291]);
excerpt("pkg", plugin + "package.json", [2, 6, 7, 8], [8]);
excerpt("patch", plugin + "cordis.patch.yml", [1, 2, 3], [3]);
excerpt(
  "plugin",
  plugin + "index.ts",
  [97, 106, 152, [217, 219], 319],
  [106, 217, 319],
);
excerpt(
  "gate",
  plugin + "index.ts",
  [[319, 323], [331, 333], 346, 351, 383],
  [319, 322, 331, 346, 383],
);
excerpt("feedback", plugin + "index.ts", [[346, 352]], [346, 349]);
excerpt("budget", plugin + "index.ts", [[152, 164]], [156, 160]);
const villa = json("../../assets/extend/sun-villa.json");
const samples = ["", "open-"].map((prefix) =>
  json(runtime + "drawing/" + prefix + "evidence.json").map(
    ({ events: e }) => ({
      mode: e[0].mode,
      ok: e.at(-1).accepted,
      feedback: e.filter((x) => x.event === "steer").length,
      events: e
        .filter((x) =>
          [
            "drawing",
            "inspect",
            "batch",
            "self-check",
            "stop-check",
            "end",
          ].includes(x.event),
        )
        .map((x) => [
          x.event,
          Math.round((Date.parse(x.time) - Date.parse(e[0].time)) / 10) / 100,
          x.issues,
          x.additions?.[0]?.z,
        ]),
    }),
  ),
);
const assess = await build({
  entryPoints: [d + "p2/gate.ts"],
  platform: "node",
  bundle: true,
  format: "esm",
  write: false,
});
const gate = await import(
  "data:text/javascript;base64," +
    Buffer.from(assess.outputFiles[0].contents).toString("base64")
);
const scene = (z) =>
  villa.map((b) => (/^arbor_187[2-5]$/.test(b.id) ? { ...b, z } : b));
const reports = [11, 12].map((z) => gate.assess(scene(z)));
assert.deepEqual(
  reports.map((x) => x.issueCount),
  [8, 0],
);
const data = {
  source,
  samples,
  villa,
  reports,
  trial: existsSync("trial.json") ? json("trial.json") : null,
};
const bundle = await build({
  stdin: {
    contents: `import {apply,validate} from "./packages/core/index.ts";import {world} from "./apps/web/world.ts";import {createApp,h} from "vue";window.Lab={apply,validate,world,createApp,h}`,
    resolveDir: b,
  },
  platform: "browser",
  bundle: true,
  define: {
    "process.env.NODE_ENV": '"production"',
    __VUE_OPTIONS_API__: "true",
    __VUE_PROD_DEVTOOLS__: "false",
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
  },
  minify: true,
  write: false,
  plugins: [
    {
      name: "projection-camera",
      setup(api) {
        api.onLoad({ filter: /world\.ts$/ }, (a) => ({
          loader: "ts",
          contents: text(a.path).replace(
            "  return {\n    home,",
            `  return {
    aim(t,dir,z,bg){autoFrame=false;controls.target.set(...t);camera.position.copy(controls.target).add(new T.Vector3(...dir));camera.zoom=z;scene.background=new T.Color(bg);controls.update();resize()},
    home,`,
          ),
        }));
      },
    },
  ],
});
const notice = ["vue", "three", "zod"]
  .map((x) => x + "\n" + text(b + "node_modules/" + x + "/LICENSE"))
  .join("\n");
write("NOTICE.txt", notice);
write(
  "lab.js",
  "/*" +
    notice +
    "*/\n" +
    bundle.outputFiles[0].text +
    "\nwindow.DATA=" +
    JSON.stringify(data) +
    ";",
);
if (existsSync("index.html")) {
  const html = text("index.html")
    .replace(
      '<link rel="stylesheet" href="atlas.css">',
      () => "<style>" + text("atlas.css") + "</style>",
    )
    .replace(
      /<script src="(.*?)"><\/script>/g,
      (_, f) =>
        "<script>" + text(f).replace(/<\/script/gi, "<\\/script") + "</script>",
    );
  const assets = Object.fromEntries(
    (await import("node:fs"))
      .readdirSync("media")
      .filter((f) => f.endsWith(".png"))
      .map((f) => [
        f.slice(0, -4),
        "data:image/png;base64," + read("media/" + f).toString("base64"),
      ]),
  );
  write(
    "../Beyond-the-Model-Atlas.html",
    html.replace(
      "<body>",
      () =>
        "<body><script>window.PHOTOS=" + JSON.stringify(assets) + "</script>",
    ),
  );
}
