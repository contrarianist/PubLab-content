# Reel JSON Schema (`docs/REEL_SCHEMA.md`)

Every chapter reel lives at:
`data/<book-slug>/<chapter-slug>.json`

Visual assets live at:
`public/images/<book-slug>/<chapter-slug>/`

## Schema Specification

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Unique slug (e.g. `zero-to-one-ch01`). |
| `book` | `object` | Yes | `{ title, author, chapterLabel, chapterTitle }` in Persian. |
| `theme` | `object` | Yes | `{ background, surface, accent, text, muted }` hex colors. |
| `fps` | `number` | Yes | Must be `30`. |
| `voice` | `string` | No | Free `edge-tts` Persian voice: `"fa-IR-FaridNeural"` (default) or `"fa-IR-DilaraNeural"`. |
| `musicPath` | `string` | No | Optional background music path relative to `public/` (e.g. `music/ambient.mp3`). |
| `musicVolume` | `number` | No | Background music volume `0.0`–`1.0` (default `0.12`). |
| `captionStyle` | `object` | No | Optional viral caption styling: `{ wordsPerLine?: number, highlightBg?: string, highlightText?: string }`. Defaults to 4 words/line using `theme.accent` highlight pill. |
| `hook` | `object` | Yes | `{ headline, subheadline?, durationSec, narration, image, imagePrompt }`. |
| `scenes` | `array` | Yes | 3 to 7 scenes: `{ type, tag?, title, body, highlight?, durationSec, narration, image, imagePrompt }`. `type` is `"insight"` or `"quote"`. |
| `outro` | `object` | Yes | `{ headline, cta, durationSec, narration, image, imagePrompt }`. |
| `narration` | `string` | Yes | Full combined Persian script (for reference/manual recording). |
| `caption` | `string` | Yes | Instagram post caption + relevant Persian hashtags. |

## How Viral Highlighted Captions Work

- You do **not** need to hand-write word timestamps in the source JSON.
- Simply write natural spoken Persian in each slide's `narration` field.
- When `scripts/render-reel.mjs` runs with `edge-tts`, it automatically parses word-level timestamps from the generated `.vtt` file into `captions: [{ text, startSec, endSec }]` and renders `<ViralCaptions />` with spring pop + active word highlight.
- Even if run with `--no-tts`, `<ViralCaptions />` automatically estimates word timings from `narration` so the animated highlight still works.
