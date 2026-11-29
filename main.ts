// The World — 28 November 2026: entrypoint.
// Copies entry.png into MAKEFUN_OUTPUT_DIR (default "out") and verifies
// the copy: same byte count, a valid PNG signature, and 1024x1024 pixels.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BOT_DIR =
  process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
const SRC = join(BOT_DIR, "entry.png");
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const DEST = join(OUT_DIR, "entry.png");

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const original = readFileSync(SRC);
mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SRC, DEST);
const copy = readFileSync(DEST);

if (copy.length !== original.length) {
  fail(`byte count mismatch: copy is ${copy.length}, source is ${original.length}`);
}
if (!copy.subarray(0, 8).equals(PNG_SIGNATURE)) {
  fail("copy does not start with the PNG signature");
}
const width = copy.readUInt32BE(16);
const height = copy.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  fail(`dimensions are ${width}x${height}, expected 1024x1024`);
}
if (statSync(DEST).size !== original.length) {
  fail("destination size differs from source size");
}
console.log(`entry.png OK: ${copy.length} bytes, 1024x1024, copied to ${DEST}`);
