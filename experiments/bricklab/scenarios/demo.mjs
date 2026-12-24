// Generate a batch on stdout. Coordinates face +Z.
const edits = [];
function add(x, y, z, color, type = "1x1", rotation = 0) {
  edits.push({
    op: "place",
    brick: { id: "p" + edits.length, type, color, x, y, z, rotation },
  });
}
for (let y = 0; y < 6; y++) {
  for (let x = 9; x <= 22; x++) {
    add(x, y, 10, "tan");
    if (y === 4 && x >= 10 && x < 22) {
      if ((x - 10) % 4 === 0) add(x, y, 19, "white", "1x4", 90);
      continue;
    }
    if (y < 4 && x >= 15 && x <= 16) continue;
    if (y >= 2 && y <= 3 && [11, 12, 19, 20].includes(x)) continue;
    add(x, y, 19, y === 0 ? "gray" : y === 5 ? "white" : "yellow");
  }
  for (let z = 11; z < 19; z += 2) {
    add(9, y, z, "tan", "1x2");
    if (y === 4 && z >= 13 && z < 17) {
      if (z === 13) add(22, y, z, "white", "1x4");
      continue;
    }
    if (y >= 2 && y <= 3 && z === 15) continue;
    add(22, y, z, y === 5 ? "white" : "yellow", "1x2");
  }
}
for (let i = 0; i < 5; i++) {
  for (let x = 8; x < 24; x += 4) {
    for (const z of [9 + i, 19 - i]) add(x, 6 + i, z, "red", "2x4", 90);
  }
  for (let z = 11 + i; z < 19 - i; z++)
    for (const x of [9, 22]) add(x, 6 + i, z, "white");
}
for (let x = 8; x < 24; x += 4) add(x, 11, 14, "orange", "2x4", 90);
for (let z = 20; z < 30; z += 2) add(15, 0, z, "gray", "2x2");
for (const [x, z] of [
  [5, 17],
  [26, 12],
  [28, 20],
]) {
  for (let y = 0; y < 3; y++) add(x, y, z, "tan", "2x2");
  for (let y = 3; y < 6; y++)
    for (let i = -1; i <= 1; i += 2) add(x + i, y, z - 1, "green", "2x4");
  add(x, 6, z, "green", "2x2");
}
console.log(JSON.stringify(edits));
