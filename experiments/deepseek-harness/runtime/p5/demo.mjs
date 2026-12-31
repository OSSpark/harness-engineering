// Shared by the desktop plugin and the observer. No control flags in the user text.
export const prompt = "帮我检查一下别墅二楼凉棚的结构，有问题就修好。";
const normalize = (text) => text.replace(/[\s，,。.!！?？]/gu, "");
export const matches = (text) => normalize(text) === normalize(prompt);
export const context =
  "当前任务使用独立的 BrickLab 凉棚场景。只检查现有梁柱的支撑和排列。用 p5_inspect 查看，Y 为高度，beams 给出梁的 Z 范围和下方支点的 Z 坐标。若需平移整柱，使用 p5_batch 的 column 指令。仅移动现有材料。简短说明检查结果，无需推测其他建筑设计。其他 brick_ 工具属于另一份建筑。不要使用文件或终端。";

// A column is moved as one atomic batch, with no knowledge of its target.
export function expandColumn(lines, scene) {
  if (lines.length !== 1) return lines;
  const match = /^column (\d+) (\d+) (\d+) (\d+)$/.exec(lines[0].trim());
  if (!match) return lines;
  const [x, z, toX, toZ] = match.slice(1).map(Number);
  const parts = scene.filter(b => b.x === x && b.z === z && b.type === "1x1" && b.y >= 7 && b.y <= 10);
  if (parts.length !== 4) throw Error("该位置没有完整凉棚立柱，请核对 X Z");
  return [
    ...parts.map(b => "remove " + b.id),
    ...parts.map(b => ["place", b.id, b.type, b.color, toX, b.y, toZ, b.rotation].join(" ")),
  ];
}
