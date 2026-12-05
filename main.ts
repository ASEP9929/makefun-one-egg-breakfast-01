// One Egg, One Legendary Breakfast — make.fun entry
// Writes the finished breakfast photograph (1024x1024 JPEG, one egg
// in a crispy potato nest) to /output/entry.png. The image is shipped
// in the repo as entry.jpg and copied unchanged on every run, so the
// output is byte-identical across runs.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1024 * 1024; // 1 MiB entry limit

// Resolve the image relative to this file, not the process cwd:
// the grader runs main.ts with cwd `/`.
const here = dirname(fileURLToPath(import.meta.url));
const bytes = readFileSync(join(here, "entry.jpg"));

if (bytes.length === 0 || bytes.length > MAX_BYTES) {
  throw new Error(`entry.jpg is ${bytes.length} bytes, expected 1..${MAX_BYTES}`);
}
if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
  throw new Error("entry.jpg is not a JPEG (missing FF D8 FF magic bytes)");
}

// Walk JPEG markers to the SOF0 frame header and verify the dimensions
// are exactly 1024x1024 instead of trusting size alone.
let offset = 2;
let width = 0;
let height = 0;
while (offset + 9 < bytes.length) {
  if (bytes[offset] !== 0xff) throw new Error("entry.jpg: malformed JPEG marker");
  const marker = bytes[offset + 1];
  const length = bytes.readUInt16BE(offset + 2);
  if (marker === 0xc0) {
    height = bytes.readUInt16BE(offset + 5);
    width = bytes.readUInt16BE(offset + 7);
    break;
  }
  if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7)) {
    offset += 2;
  } else {
    offset += 2 + length;
  }
}
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.jpg is ${width}x${height}, expected 1024x1024`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.png", bytes);
console.log(`wrote /output/entry.png (${bytes.length} bytes)`);
