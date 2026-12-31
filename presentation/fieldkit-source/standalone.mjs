import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const root = new URL("../fieldkit/", import.meta.url);
const get = (name) => readFileSync(new URL(name, root), "utf8");
const images = Object.fromEntries(
  readdirSync(new URL("media/", root))
    .filter((n) => n.endsWith(".png") && n !== "roof.png")
    .map((n) => [
      n.slice(0, -4),
      "data:image/png;base64," +
        readFileSync(new URL("media/" + n, root)).toString("base64"),
    ]),
);
const html = get("index.html")
  .replace(/<link [^>]+>/, () => "<style>" + get("stage.css") + "</style>")
  .replace(
    /<script src="(.*?)"><\/script>/g,
    (_, n) =>
      "<script>" +
      (n === "events.js"
        ? "globalThis.localImages=" + JSON.stringify(images) + ";"
        : "") +
      get(n) +
      "</script>",
  );
writeFileSync(new URL("../Beyond-the-Model.html", import.meta.url), html);
