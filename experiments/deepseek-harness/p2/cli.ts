import { readFileSync } from "node:fs";
import { assess, brokenScene } from "./gate.ts";
import { examples } from "./examples.ts";

const [cmd, file, ...rest] = process.argv.slice(2);
try {
  if (cmd === "check" && file && !rest.length) {
    const result = assess(
      JSON.parse(readFileSync(file === "-" ? 0 : file, "utf8")),
    );
    console.log(JSON.stringify(result));
    process.exitCode = result.ok ? 0 : result.geometry === null ? 2 : 1;
  } else if (cmd === "fault" && !file) {
    console.log(
      "[\n" +
        brokenScene()
          .map((b) => "  " + JSON.stringify(b))
          .join(",\n") +
        "\n]",
    );
  } else if (cmd === "demo" && !file) {
    for (const [name, blocks] of Object.entries(examples())) {
      const report = assess(blocks);
      console.log(JSON.stringify({ name, ...report }));
      if (
        report.ok !== (name === "fixed") ||
        report.geometry?.ok !== (name !== "missing")
      )
        process.exitCode = 1;
    }
  } else throw Error("用法：fault | demo | check <场景.json 或 ->");
} catch (e) {
  console.log(
    JSON.stringify({
      ok: false,
      code: "INPUT",
      reason: e instanceof Error ? e.message : "无法读取场景",
    }),
  );
  process.exitCode = 2;
}
