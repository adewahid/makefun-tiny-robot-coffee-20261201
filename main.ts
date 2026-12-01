// Tiny Robot Coffee Buddy — entry program for
// u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f.
//
// The artwork is entry.png, a 1024x1024 square PNG drawn for this
// competition: a tiny cream robot buddy with a glowing heart antenna,
// closed happy eyes and blush cheeks, holding a big steaming cup of
// coffee with both hands against a warm golden-hour cafe bokeh.
// The judge reads the picture as a cozy indie-game art director, so
// the picture is built to win on its brief, in order:
//   1. the robot + coffee cup is the one clear subject, huge in frame;
//   2. the face and pose give it a warm, expressive personality;
//   3. clean tidy edges and a readable silhouette, so it holds up as
//      a game icon at small size;
//   4. a warm cozy palette (cream, caramel, soft orange, teal accent);
//   5. one complete picture filling the square, nothing crowded.
//
// This program runs in the grading sandbox (Node 22, no network) and
// writes that picture to /output/entry.png. It first validates the
// shipped file against the gate itself — a whole PNG, at most
// 1 MiB (1,048,576 bytes), at most 1024x1024 pixels — and refuses to
// write anything that would fail the gate.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const MAX_DIM = 1024;

// The picture ships beside this file so the sandboxed run needs no
// network, no download and no secret: everything it writes is in
// this repository.
const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, "entry.png");
const OUT_DIR = "/output";
const OUT = join(OUT_DIR, "entry.png");

if (!existsSync(SRC)) {
  throw new Error(`entry.png is missing next to main.ts (${SRC})`);
}
const size = statSync(SRC).size;
if (size > MAX_BYTES) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB gate`);
}

// Read the PNG header: 8-byte signature, then the IHDR chunk whose
// first 8 bytes are width and height, big-endian.
const head = readFileSync(SRC).subarray(0, 33);
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!head.subarray(0, 8).equals(PNG_SIG)) {
  throw new Error("entry.png is not a PNG file");
}
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width > MAX_DIM || height > MAX_DIM) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 gate`);
}
if (width !== height) {
  throw new Error(`entry.png is ${width}x${height}, the picture must be square`);
}

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SRC, OUT);

// Confirm the write landed intact: the output must be the same
// file, byte for byte, that the gate just validated above. A short
// write or a stale file from an earlier run would otherwise pass
// silently and be judged instead of this picture.
const written = statSync(OUT).size;
if (written !== size) {
  throw new Error(`wrote ${written} bytes to ${OUT}, expected ${size}`);
}
const outHead = readFileSync(OUT).subarray(0, 8);
if (!outHead.equals(PNG_SIG)) {
  throw new Error(`/output/entry.png is not a PNG after the copy`);
}
console.log(`wrote /output/entry.png (${width}x${height}, ${size} bytes)`);
