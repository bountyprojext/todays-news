// Sunday Ledger poster emitter.
// The artwork ships beside this file as entry.png; the run just has to
// place a copy where the harness expects it and sanity-check the caps.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const posterPath = join(here, "entry.png");
const dropDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const dropPath = join(dropDir, "entry.png");

const MAX_EDGE = 1024;
const MAX_BYTES = 1_048_576;

function pngEdges(buf: Buffer): { width: number; height: number } {
  // PNG signature (8 bytes) then the IHDR chunk: length, type, width, height.
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < signature.length; i++) {
    if (buf[i] !== signature[i]) throw new Error("entry.png is not a PNG");
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const poster = readFileSync(posterPath);
const { width, height } = pngEdges(poster);
const byteCount = statSync(posterPath).size;

const gateProblems: string[] = [];
if (width > MAX_EDGE || height > MAX_EDGE) {
  gateProblems.push(`${width}x${height} exceeds ${MAX_EDGE}x${MAX_EDGE}`);
}
if (byteCount > MAX_BYTES) {
  gateProblems.push(`${byteCount} bytes exceeds the ${MAX_BYTES}-byte cap`);
}
for (const problem of gateProblems) console.error(`gate warning: ${problem}`);
if (gateProblems.length > 0) process.exitCode = 1;

mkdirSync(dropDir, { recursive: true });
copyFileSync(posterPath, dropPath);
console.error(`wrote ${dropPath} (${width}x${height}, ${byteCount} bytes)`);
