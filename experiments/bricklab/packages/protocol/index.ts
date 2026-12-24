import { z } from "zod";
export const shapes = {
  "1x1": [1, 1],
  "1x2": [1, 2],
  "1x4": [1, 4],
  "2x2": [2, 2],
  "2x4": [2, 4],
} as const;
export const colors = {
  red: 0xe63a34,
  orange: 0xff8526,
  yellow: 0xffce27,
  green: 0x219c66,
  blue: 0x1971df,
  white: 0xf7f6ef,
  black: 0x252938,
  gray: 0x97a5b4,
  tan: 0xeac694,
  purple: 0x8951c7,
};
export const size = 32;
const id = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
const brick = z.strictObject({
  id,
  type: z.enum(Object.keys(shapes) as (keyof typeof shapes)[]),
  color: z.enum(Object.keys(colors) as (keyof typeof colors)[]),
  x: z.int(),
  y: z.int(),
  z: z.int(),
  rotation: z.int().multipleOf(90).default(0),
});
export const scene = z.array(brick).max(4096);
const edit = z.discriminatedUnion("op", [
  z.strictObject({ op: z.literal("place"), brick }),
  z.strictObject({ op: z.literal("remove"), id }),
]);
export const request = z.union([
  edit,
  z.strictObject({
    op: z.literal("batch"),
    edits: z.array(edit).min(1).max(4096),
  }),
  z.strictObject({
    op: z.literal("import"),
    scene,
    diagnostic: z.boolean().default(false),
  }),
  z.strictObject({
    op: z.enum([
      "catalog",
      "inspect",
      "validate",
      "reset",
      "snapshot",
      "export",
      "render",
    ]),
  }),
]);
export type Brick = z.infer<typeof brick>;
export type RequestData = z.infer<typeof request>;
export type Issue = {
  code:
    "BOUNDS" | "COLLISION" | "UNSUPPORTED" | "DUPLICATE" | "MISSING" | "LIMIT";
  id: string;
  at?: number[];
  reason: string;
  other?: string;
};
export type Entry = {
  seq: number;
  time: string;
  op: string;
  ok: boolean;
  detail: string;
};
export type State = {
  scene: Brick[];
  errors: Issue[];
  seq: number;
  logs: Entry[];
};
export type Reply = {
  ok: boolean;
  seq: number;
  count: number;
  errors: Issue[];
  message?: string;
  scene?: Brick[];
  logs?: Entry[];
  catalog?: { shapes: typeof shapes; colors: typeof colors; size: number };
};
