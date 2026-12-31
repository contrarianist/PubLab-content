#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const args = process.argv.slice(2);
const noTts = args.includes('--no-tts');
const forceTts = args.includes('--force-tts');
const inputArg = args.find((a) => !a.startsWith('--'));

if (!inputArg) {
  console.error('Usage: npm run render -- data/<book-slug>/<chapter-slug>.json [--no-tts] [--force-tts]');
  process.exit(1);
}

const rootDir = process.cwd();
const jsonPath = path.resolve(rootDir, inputArg);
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

const relFromData = path.relative(path.resolve(rootDir, 'data'), jsonPath);
const slugRel = relFromData.replace(/\.json$/i, '');
const outPath = path.resolve(rootDir, 'out', `${slugRel}.mp4`);
fs.mkdirSync(path.dirname(outPath), { recursive: true });

// Detect free, zero-API local edge-tts binary (Python CLI)
function detectEdgeTts() {
  const candidates = [
    { cmd: 'edge-tts', prefix: [] },
    { cmd: 'python', prefix: ['-m', 'edge_tts'] },
    { cmd: 'py', prefix: ['-m', 'edge_tts'] },
    { cmd: 'python3', prefix: ['-m', 'edge_tts'] },
  ];
  for (const c of candidates) {
    const res = spawnSync(c.cmd, [...c.prefix, '--version'], { stdio: 'ignore' });
    if (res.status === 0) return c;
  }
  return null;
}

function timestampToSec(h, m, s, ms) {
  return Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
}

// Parse .vtt / .srt subtitle file from edge-tts into word-level caption timings
function parseSubtitlesToWords(subPath) {
  if (!fs.existsSync(subPath)) return [];
  const content = fs.readFileSync(subPath, 'utf8').replace(/\r\n/g, '\n');
  const blocks = content.split(/\n{2,}/);
  const words = [];

  const tsRegex = /(\d{2}):(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[.,](\d{3})/;

  for (const block of blocks) {
    const lines = block.trim().split('\n').filter(Boolean);
    const tsIdx = lines.findIndex((l) => tsRegex.test(l));
    if (tsIdx === -1) continue;

    const match = lines[tsIdx].match(tsRegex);
    if (!match) continue;

    const startSec = timestampToSec(match[1], match[2], match[3], match[4]);
    const endSec = timestampToSec(match[5], match[6], match[7], match[8]);
    const text = lines
      .slice(tsIdx + 1)
      .join(' ')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!text) continue;

    const tokens = text.split(' ').filter(Boolean);
    if (tokens.length === 1) {
      words.push({
        text: tokens[0],
        startSec: Number(startSec.toFixed(3)),
        endSec: Number(Math.max(startSec + 0.08, endSec).toFixed(3)),
      });
    } else {
      // Split multi-word cue proportionally by character length for crisp word-by-word highlighting
      const span = Math.max(0.15, endSec - startSec);
      const weights = tokens.map((t) => Math.max(2, t.length));
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      let cursor = startSec;
      for (let i = 0; i < tokens.length; i++) {
        const wSpan = (weights[i] / totalWeight) * span;
        words.push({
          text: tokens[i],
          startSec: Number(cursor.toFixed(3)),
          endSec: Number((cursor + wSpan).toFixed(3)),
        });
        cursor += wSpan;
      }
    }
  }

  return words;
}

// Deep-clone data so we can enrich audioPath + synced captions + durationSec without mutating source JSON
const resolvedData = JSON.parse(JSON.stringify(data));
const publicDir = path.resolve(rootDir, 'public');
const voice = resolvedData.voice || 'fa-IR-FaridNeural';

const slides = [
  { key: 'hook', obj: resolvedData.hook },
  ...resolvedData.scenes.map((scene, idx) => ({
    key: `scene-${String(idx + 1).padStart(2, '0')}`,
    obj: scene,
  })),
  { key: 'outro', obj: resolvedData.outro },
];

const hasPerSlideNarration = slides.some(
  (s) => typeof s.obj.narration === 'string' && s.obj.narration.trim().length > 0
);

if (!noTts && hasPerSlideNarration) {
  const ttsBin = detectEdgeTts();
  const audioRelDir = path.posix.join('audio', slugRel.split(path.sep).join('/'));
  const audioAbsDir = path.resolve(publicDir, audioRelDir);

  if (!ttsBin) {
    console.warn(
      '\n[Voiceover] Free local "edge-tts" was not found (zero API key required).\n' +
        '            Install once with: pip install edge-tts\n' +
        '            Continuing render with estimated viral caption timings...\n'
    );
  } else {
    fs.mkdirSync(audioAbsDir, { recursive: true });
    console.log(`[Voiceover] Using free local edge-tts (${voice}) + viral word-level captions...`);

    for (const slide of slides) {
      const text = slide.obj.narration?.trim();
      if (!text) continue;

      if (slide.obj.audioPath && fs.existsSync(path.resolve(publicDir, slide.obj.audioPath))) {
        continue;
      }

      const relMp3 = path.posix.join(audioRelDir, `${slide.key}.mp3`);
      const absMp3 = path.resolve(publicDir, relMp3);
      const absSub = path.resolve(audioAbsDir, `${slide.key}.vtt`);

      if (forceTts || !fs.existsSync(absMp3) || !fs.existsSync(absSub)) {
        const res = spawnSync(
          ttsBin.cmd,
          [
            ...ttsBin.prefix,
            '--voice',
            voice,
            '--text',
            text,
            '--write-media',
            absMp3,
            '--write-subtitles',
            absSub,
          ],
          { stdio: 'pipe', encoding: 'utf8' }
        );

        if (res.status !== 0) {
          console.warn(
            `[Voiceover] Could not synthesize "${slide.key}" (${res.stderr?.trim() || 'network/CLI error'}). Skipping audio for this slide.`
          );
          continue;
        }
      }

      if (fs.existsSync(absMp3)) {
        slide.obj.audioPath = relMp3;
        const captionWords = parseSubtitlesToWords(absSub);
        if (captionWords.length > 0) {
          slide.obj.captions = captionWords;
          const endSec = captionWords[captionWords.length - 1].endSec;
          slide.obj.durationSec = Number(Math.max(2.5, endSec + 0.65).toFixed(2));
        }
      }
    }
  }
}

// Verify declared images exist; warn cleanly if missing so render still succeeds with backdrop fallback
for (const slide of slides) {
  if (slide.obj.image && !fs.existsSync(path.resolve(publicDir, slide.obj.image))) {
    console.warn(`[Visual] Image not found at public/${slide.obj.image} — using gradient fallback.`);
    delete slide.obj.image;
  }
}

// Write resolved props to out/.tmp/
const tmpDir = path.resolve(rootDir, 'out', '.tmp');
fs.mkdirSync(tmpDir, { recursive: true });
const resolvedPropsPath = path.resolve(tmpDir, `${resolvedData.id}.resolved.json`);
fs.writeFileSync(resolvedPropsPath, JSON.stringify(resolvedData, null, 2), 'utf8');

console.log(`Rendering "${resolvedData.id}" -> ${path.relative(rootDir, outPath)}`);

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
    `--props=${resolvedPropsPath}`,
  ],
  { stdio: 'inherit' }
);

console.log(`Done! Video saved to: ${outPath}`);
