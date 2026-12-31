import { assess, brokenScene } from "../../p2/gate.ts";
import { restore } from "../../p2/examples.ts";
import natural from "../p5/natural-evidence.json";
import evidence from "../p5/evidence.json";
import { createHash } from "node:crypto";
export const initial = restore(11);
export { assess };
export const records = [...evidence, ...natural].map(({ host, events, post, sha256 }) => {
  const scene = brokenScene().concat(post as typeof initial);
  if (
    createHash("sha256").update(JSON.stringify(scene)).digest("hex") !== sha256
  )
    throw Error("P5 场景摘要不匹配");
  return { host, events, scene };
});
