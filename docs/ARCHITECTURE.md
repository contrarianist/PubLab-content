# Architecture — PubLab-content

## Design Philosophy

1. **Decouple Content from Rendering:** AI agents produce lightweight, deterministic, reviewable JSON files (`data/<book>/<chapter>.json`). The visual engine (`src/`) stays stable and version-controlled.
2. **Single-Command Execution:** Users never have to chain multiple scripts (`ffmpeg`, `tts`, `whisper`, `remotion`) manually. One auditable orchestrator (`scripts/render-reel.mjs`) handles validation and rendering via:
   ```bash
   npm run render -- data/<book-slug>/<chapter-slug>.json
   ```
3. **RTL-First Offline Persian Typography:** All compositions set `dir="rtl"` and bundle `Vazirmatn` locally via `@fontsource/vazirmatn` (zero runtime dependency on external `fonts.gstatic.com` network fetches), with safe margins for Instagram UI overlays (top/bottom/right action buttons) and high-contrast palettes.
4. **Security by Minimalism:** Zero third-party shell-script skills. Only official Remotion packages + pure-Markdown internal skills.

---

## Data Flow

```text
[contrarianist/md-book]
   ├── workspace/<book>/00-meta.md
   ├── workspace/<book>/glossary.md
   └── workspace/<book>/chapters/<chapter>.md
            │
            ▼  (AI Agent + .agents/skills/persian-book-reels/SKILL.md)
[contrarianist/PubLab-content (Fork)]
   └── data/<book>/<chapter>.json
            │
            ├──► PR to aref-asadi/PubLab-content:main
            │
            ▼  (Single command: npm run render -- data/<book>/<chapter>.json)
[scripts/render-reel.mjs]
   ├── 1. Validates JSON schema & computes exact frame count (30fps)
   ├── 2. Passes JSON as --props to Remotion CLI
   └── 3. Renders Instagram-ready H.264 MP4 (1080x1920, yuv420p)
            │
            ▼
   out/<book>/<chapter>.mp4 (gitignored)
```

---

## Instagram 9:16 Safe Zones

Instagram Reels overlays UI elements on top of the 1080×1920 canvas:
- **Top 220px:** Camera / Reels header.
- **Bottom 360px:** Caption, username, audio ticker.
- **Right 140px:** Like, comment, share, bookmark icons.

`src/compositions/BookReel.tsx` enforces padding around these zones so Persian text and quotes are never obscured.

---

## Extending with Voiceover & Word-Level Captions (Phase 2)

The schema (`docs/REEL_SCHEMA.md`) already includes optional `audioPath` and `captions` fields:
- Place an `.mp3` or `.wav` file in `public/audio/<book>/<chapter>.mp3` and reference it in `audioPath`.
- For automated word-level Persian captions, use official `@remotion/captions` + `@remotion/install-whisper-cpp` inside `scripts/`.
