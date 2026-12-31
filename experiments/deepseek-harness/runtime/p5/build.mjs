import { rolldown } from "rolldown";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const openDrawing = process.argv.includes("--open-drawing");
const drawing = openDrawing || process.argv.includes("--drawing");
for (const target of drawing
  ? ["cli", "verify"]
  : ["cli", "desktop", "check"]) {
  const dir = resolve("../.local/" + (drawing ? "drawing-" : "p5-") + target);
  await mkdir(dir, { recursive: true });
  if (target !== "check" && target !== "verify")
    for (const file of ["package.json", "cordis.patch.yml"])
      await copyFile(file, resolve(dir, file));
  const bundle = await rolldown({
    input:
      target === "verify"
        ? "../drawing/verify.ts"
        : target === "check"
          ? "check.ts"
          : "index.ts",
    platform: "node",
    resolve: { alias: { "@bricklab": resolve("../../../bricklab") } },
    transform: {
      define: {
        OPEN_DRAWING: String(openDrawing),
        DRAWING: String(drawing),
        RUNS: JSON.stringify(
          resolve(
            openDrawing
              ? "../.local/open-drawing-runs"
              : drawing
                ? "../.local/drawing-runs"
                : "../.local/p5-runs",
            target,
          ),
        ),
      },
    },
    plugins: [
      {
        name: "p5-local",
        resolveId(id) {
          if (["@deepseek-ai/dsh-tools", "@deepseek-ai/dsh-llm"].includes(id))
            return {
              id: resolve("../node_modules", id, "lib/index.js"),
              external: true,
            };
          if (id === "playwright")
            return {
              id: resolve(
                "../../../bricklab/node_modules/playwright/index.mjs",
              ),
              external: true,
            };
        },
      },
    ],
    onLog(level, log, handler) {
      if (log.code === "UNRESOLVED_IMPORT") throw Error(log.message);
      handler(level, log);
    },
  });
  await bundle.write({
    file: resolve(dir, "index.js"),
    format: "esm",
    codeSplitting: false,
  });
  await bundle.close();
}
