#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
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

// Resolve @remotion/cli JS entrypoint directly and invoke via Node
// (avoids Windows Node.js 22+ EINVAL when spawning .cmd files without a shell)
const require = createRequire(import.meta.url);
let remotionBin;
try {
  const cliPkgPath = require.resolve('@remotion/cli/package.json');
  const cliPkg = JSON.parse(fs.readFileSync(cliPkgPath, 'utf8'));
  const binRel = typeof cliPkg.bin === 'string' ? cliPkg.bin : cliPkg.bin?.remotion;
  if (!binRel) {
    throw new Error('Could not find remotion bin in @remotion/cli/package.json');
  }
  remotionBin = path.resolve(path.dirname(cliPkgPath), binRel);
} catch (err) {
  console.error('Error: Could not resolve @remotion/cli. Did you run "npm install"?', err.message);
  process.exit(1);
}

execFileSync(
  process.execPath,
  [
    remotionBin,
    'render',
    'src/index.ts',
    'BookReel',
    outPath,
    `--props=${jsonPath}`,
  ],
  { stdio: 'inherit' }
);

console.log(`Done! Video saved to: ${outPath}`);
