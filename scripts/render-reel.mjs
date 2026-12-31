#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const inputArg = process.argv[2];

if (!inputArg) {
  console.error('Usage: npm run render -- data/<book-slug>/<chapter-slug>.json');
  process.exit(1);
}

const jsonPath = path.resolve(process.cwd(), inputArg);
if (!fs.existsSync(jsonPath)) {
  console.error(`Error: JSON file not found at ${jsonPath}`);
  process.exit(1);
}

const raw = fs.readFileSync(jsonPath, 'utf8');
let data;
try {
  data = JSON.parse(raw);
} catch (err) {
  console.error(`Error: Invalid JSON in ${inputArg}:`, err.message);
  process.exit(1);
}

// Basic schema validation
const required = ['id', 'book', 'theme', 'fps', 'hook', 'scenes', 'outro'];
for (const key of required) {
  if (!data[key]) {
    console.error(`Error: Missing required field "${key}" in ${inputArg}`);
    process.exit(1);
  }
}
if (!Array.isArray(data.scenes) || data.scenes.length < 1) {
  console.error(`Error: "scenes" must be a non-empty array in ${inputArg}`);
  process.exit(1);
}

const relFromData = path.relative(path.resolve(process.cwd(), 'data'), jsonPath);
const outRel = relFromData.replace(/\.json$/i, '.mp4');
const outPath = path.resolve(process.cwd(), 'out', outRel);
fs.mkdirSync(path.dirname(outPath), { recursive: true });

console.log(`Rendering "${data.id}" -> ${path.relative(process.cwd(), outPath)}`);

const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
execFileSync(
  npxCmd,
  [
    'remotion',
    'render',
    'src/index.ts',
    'BookReel',
    outPath,
    `--props=${jsonPath}`,
  ],
  { stdio: 'inherit' }
);

console.log(`Done! Video saved to: ${outPath}`);
