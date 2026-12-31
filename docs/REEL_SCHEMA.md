# Reel JSON Schema (`docs/REEL_SCHEMA.md`)

Every chapter reel lives at:
`data/<book-slug>/<chapter-slug>.json`

Example: `data/zero-to-one/02-1-the-challenge-of-the-future.json`

## Schema Specification

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Unique slug (e.g. `zero-to-one-ch01`). |
| `book` | `object` | Yes | `{ title, author, chapterLabel, chapterTitle }` in Persian. |
| `theme` | `object` | Yes | `{ background, surface, accent, text, muted }` hex colors. |
| `fps` | `number` | Yes | Must be `30`. |
| `hook` | `object` | Yes | Opening 3–4s hook: `{ headline, subheadline?, durationSec }`. |
| `scenes` | `array` | Yes | 3 to 7 content scenes. Each item: `{ type, tag?, title, body, highlight?, durationSec }`. `type` is `"insight"` or `"quote"`. |
| `outro` | `object` | Yes | Closing CTA: `{ headline, cta, durationSec }`. |
| `narration` | `string` | Yes | Full Persian voiceover script (for TTS or human recording). |
| `caption` | `string` | Yes | Instagram post caption + relevant Persian hashtags. |
| `audioPath` | `string` | No | Optional path relative to `public/` (e.g. `audio/zero-to-one/ch01.mp3`). |

## Hard Validation Rules

1. `fps` must be `30`.
2. `hook.durationSec` must be between `2.5` and `5`.
3. `scenes.length` must be between `3` and `7`.
4. Each scene `durationSec` must be between `4` and `12`.
5. `outro.durationSec` must be between `3` and `6`.
6. Total duration (`hook + sum(scenes) + outro`) must be between `25` and `75` seconds (target: **45–60s**).
7. Keep `headline` under 10 words and scene `body` under 28 words so text stays large, readable, and uncrowded on mobile screens.
