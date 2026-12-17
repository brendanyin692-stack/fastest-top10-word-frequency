import fs from 'node:fs';
import path from 'node:path';

const inputDir = process.env.INPUT_DIR || '/input';
const outputDir = process.env.OUTPUT_DIR || '/output';

const files = fs.readdirSync(inputDir);
const inputFile = files[0];
if (!inputFile) {
  throw new Error(`No input file found in ${inputDir}`);
}

const id = inputFile.endsWith('.in') ? inputFile.slice(0, -3) : inputFile;
const buf = fs.readFileSync(path.join(inputDir, inputFile));
const len = buf.length;

const counts = new Map<string, number>();

let i = 0;
while (i < len) {
  while (i < len && buf[i] <= 32) {
    i++;
  }
  if (i >= len) break;
  const start = i;
  i++;
  while (i < len && buf[i] > 32) {
    i++;
  }
  const word = buf.toString('latin1', start, i);
  const prev = counts.get(word);
  counts.set(word, prev === undefined ? 1 : prev + 1);
}

const topWords: string[] = [];
const topCounts: number[] = [];

counts.forEach((count: number, word: string) => {
  const n = topWords.length;
  if (n === 10) {
    const lastCount = topCounts[9];
    if (count < lastCount || (count === lastCount && word >= topWords[9])) {
      return;
    }
  }

  let pos = n < 10 ? n : 9;
  while (pos > 0) {
    const prevCount = topCounts[pos - 1];
    const prevWord = topWords[pos - 1];
    if (count > prevCount || (count === prevCount && word < prevWord)) {
      topCounts[pos] = prevCount;
      topWords[pos] = prevWord;
      pos--;
    } else {
      break;
    }
  }
  topCounts[pos] = count;
  topWords[pos] = word;
});

let out = '';
for (let j = 0; j < topWords.length; j++) {
  out += `${topWords[j]} ${topCounts[j]}\n`;
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, `${id}.out`), out);
