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
| `hook` | `object` | Yes | `{ headline, subheadline?, durationSec, narration, image, imagePrompt }`. |
| `scenes` | `array` | Yes | 3 to 7 scenes: `{ type, tag?, title, body, highlight?, durationSec, narration, image, imagePrompt }`. `type` is `"insight"` or `"quote"`. |
| `outro` | `object` | Yes | `{ headline, cta, durationSec, narration, image, imagePrompt }`. |
| `narration` | `string` | Yes | Full combined Persian script (for reference/manual recording). |
| `caption` | `string` | Yes | Instagram post caption + relevant Persian hashtags. |

## Hard Validation Rules

1. `fps` must be `30`.
2. Every slide (`hook`, each `scene`, and `outro`) should include `narration`, `image`, and `imagePrompt`.
3. `scenes.length` must be between `3` and `7`.
4. Target total duration: **40–65 seconds** (auto-synced to exact voiceover duration when `edge-tts` is installed).
5. Keep `headline` under 10 words and scene `body` under 26 words so background visuals stay prominent.
