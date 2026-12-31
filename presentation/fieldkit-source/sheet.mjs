import { createRequire } from "node:module";
const sharp = createRequire(
  new URL("../../experiments/deepseek-harness/package.json", import.meta.url),
)("sharp");
import { readdirSync } from "node:fs";
const [dir, cols = "3", size = "340", sel = "."] = process.argv.slice(2),
  w = +size,
  h = dir.includes("media") ? Math.round(w * 0.77) : Math.round(w * 0.563);
const files = readdirSync(dir)
  .filter((v) => v.endsWith(".png") && v.match(sel))
  .sort();
console.log(files.join(" "));
const images = await Promise.all(
  files.map(async (v, i) => ({
    left: (i % cols) * (w + 6),
    top: Math.floor(i / cols) * (h + 6),
    input: await sharp(dir + "/" + v)
      .resize(w, h, { fit: "contain", background: "#bbb" })
      .png()
      .toBuffer(),
  })),
);
await sharp({
  create: {
    width: (w + 6) * cols,
    height: (h + 6) * Math.ceil(files.length / cols),
    channels: 3,
    background: "#aaa",
  },
})
  .composite(images)
  .png()
  .toFile("/tmp/field-sheet.png");
