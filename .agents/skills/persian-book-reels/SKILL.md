---
name: persian-book-reels
description: Convert a Persian Markdown book chapter from contrarianist/md-book into a high-retention, visual-first 9:16 Instagram Reel (JSON + bespoke editorial visuals + per-slide Persian voiceover script) with zero external APIs.
---

# Persian Book Reels Skill (Agent-Native, Zero-API)

Use this skill whenever asked to turn a book chapter from `contrarianist/md-book` into an Instagram Reel inside `PubLab-content`.

## Step 1: Read Source Inputs
Always read all three files from `contrarianist/md-book`:
1. `workspace/<book-slug>/00-meta.md`
2. `workspace/<book-slug>/glossary.md`
3. `workspace/<book-slug>/chapters/<chapter-file>.md`

## Step 2: Editorial & Audio Rules
1. **Glossary Fidelity:** Never invent new Persian translations for key terms that already exist in `glossary.md`.
2. **3-Second Hook (قلاب):** Never open with «در این فصل نویسنده می‌گوید...». Open with a contrarian question, tension, or sharp paradox (max 10 words).
3. **Per-Slide Narration (Zero-API Voiceover):** Write a natural, spoken Persian `narration` inside EVERY slide (`hook`, each `scene`, and `outro`). Keep each slide's narration between 15 and 30 words (~5–9 seconds spoken). `scripts/render-reel.mjs` automatically synthesizes this with free local `edge-tts` (`fa-IR-FaridNeural` or `fa-IR-DilaraNeural`) and auto-syncs slide durations.
4. **Concise On-Screen Text (No Text Walls):** Because voiceover carries the storytelling, keep on-screen `body` tight (max 22–26 words) so the background visual breathes.
5. **Half-Space Discipline:** Use proper Persian half-spaces (نیم‌فاصله) everywhere (e.g., «می‌سازند»، «کتاب‌ها»).

## Step 3: Agent-Native Visuals (No External APIs)
Every slide MUST have an `image` path (`images/<book-slug>/<chapter-slug>/<slide>.svg` or `.png`) and an `imagePrompt`:
- **Commit Bespoke Editorial SVGs Directly:** Create crisp, modern `1080x1920` editorial vector illustrations (metaphorical geometry, dramatic lighting gradients, iconic symbols matching the scene's core idea — never cluttered text inside the SVG) and commit them directly to `public/images/<book-slug>/<chapter-slug>/`.
- **Optional Raster Upgrade:** If you have a built-in image generator tool in your chat interface and the user wants photographic/painterly visuals, generate 9:16 images using `imagePrompt` so the user can drop them into the same folder.

## Step 4: Output & Delivery
1. Save JSON to `data/<book-slug>/<chapter-slug>.json` and visuals to `public/images/<book-slug>/<chapter-slug>/`.
2. Follow `AGENTS.md` Section 1 (fork branch → merge to fork `main` → PR to `aref-asadi/PubLab-content:main`).
3. Follow `AGENTS.md` Section 4 (render if CLI is available; otherwise provide the exact `git pull` + `npm run render -- ...` command and PR link).
