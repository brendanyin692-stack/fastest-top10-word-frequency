import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir: string = process.env.INPUT_DIR || '/input';
const outputDir: string = process.env.OUTPUT_DIR || '/output';

const files: string[] = readdirSync(inputDir);
let inputFile = '';
for (let i = 0; i < files.length; i++) {
  if (files[i].endsWith('.in')) {
    inputFile = files[i];
    break;
  }
}
if (!inputFile && files.length > 0) {
  inputFile = files[0];
}
if (!inputFile) {
  throw new Error(`No input file found in ${inputDir}`);
}

const id: string = inputFile.endsWith('.in') ? inputFile.slice(0, -3) : inputFile;
const buf: Buffer = readFileSync(join(inputDir, inputFile));
const len: number = buf.length;

const counts: Map<string, number> = new Map();
let i = 0;

while (i < len) {
  while (i < len && buf[i] <= 32) {
    i++;
  }
  if (i >= len) {
    break;
  }
  const start = i;
  i++;
  while (i < len && buf[i] > 32) {
    i++;
  }
  const word: string = buf.toString('latin1', start, i);
  counts.set(word, (counts.get(word) || 0) + 1);
}

const entries: [string, number][] = Array.from(counts.entries());
entries.sort((a: [string, number], b: [string, number]): number => {
  if (a[1] !== b[1]) {
    return b[1] - a[1];
  }
  return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
});

const limit: number = entries.length < 10 ? entries.length : 10;
let out = '';
for (let k = 0; k < limit; k++) {
  out += entries[k][0] + ' ' + entries[k][1] + '\n';
}

writeFileSync(join(outputDir, `${id}.out`), out);
