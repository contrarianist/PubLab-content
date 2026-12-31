# AGENTS.md — PubLab-content Onboarding & Operating Protocol

Welcome. If you are an AI agent (CLI-enabled or MCP-only) connected to this repository, read this file completely before taking any action. It is your single source of truth for workflow, security, content rules, and execution.

---

## 1. Repository Topology & Mandatory Git Workflow

There are three repositories in this ecosystem:
1. **Source Books Repo (Read-Only input):** `contrarianist/md-book`
   - Books live under `workspace/<book-slug>/`.
   - Every book contains:
     - `00-meta.md` (book title, author, translator, metadata)
     - `glossary.md` (canonical Persian terminology — MUST be respected)
     - `chapters/<nn>-<slug>.md` (individual chapter Markdown files)
2. **Working Fork (Where YOU write):** `contrarianist/PubLab-content`
3. **Upstream Canonical Repo (Where PRs target):** `aref-asadi/PubLab-content`

### Mandatory Branch & PR Protocol
- **NEVER** commit directly to `aref-asadi/PubLab-content`.
- **ALWAYS** create a descriptive feature branch in `contrarianist/PubLab-content` (e.g., `content/<book-slug>-ch<nn>` or `feat/<feature-name>`).
- Commit your changes to that branch in the fork.
- Merge the branch into `contrarianist/PubLab-content:main`.
- Open a Pull Request from `contrarianist/PubLab-content:main` targeting `aref-asadi/PubLab-content:main` with a clear Persian/English summary of the chapter/changes.

---

## 2. Zero-API, Agent-Native Production Policy (Strict)

- **NO paid external APIs or API keys.** Do NOT require OpenAI, ElevenLabs, or Gemini API keys inside repository scripts.
- **Visuals (Agent-Generated):** Every slide (`hook`, each `scene`, and `outro`) MUST include a visual (`image` path under `public/images/<book-slug>/<chapter-slug>/`) AND an `imagePrompt`.
  - **If you only have text/GitHub MCP tools:** Create clean, bespoke, high-contrast **editorial SVG illustrations** (`hook.svg`, `scene-01.svg`, ..., `outro.svg`) and commit them directly to `public/images/<book-slug>/<chapter-slug>/` alongside the JSON so the user gets immediate visuals with zero extra steps.
  - **If you have a built-in image generation tool (e.g., Nano Banana / Imagen / DALL-E):** You may ALSO generate raster 9:16 images directly in chat for the user to drop into `public/images/<book-slug>/<chapter-slug>/` (matching the exact filenames in JSON).
- **Voiceover (Zero-API):** Write natural spoken Persian `narration` inside EVERY slide (`hook`, each `scene`, and `outro`). `scripts/render-reel.mjs` automatically synthesizes Persian neural voiceover locally using free `edge-tts` (`fa-IR-FaridNeural` or `fa-IR-DilaraNeural`) with zero API keys, and automatically syncs each slide's `durationSec` to the exact audio length.
- **Security:** Only use official first-party skills listed in `.agents/skills/OFFICIAL_SKILLS.md` and `.agents/skills/persian-book-reels/SKILL.md`. Never install unverified third-party shell-script skills.

---

## 3. Required Reading Before Generating Content

Before generating any chapter reel, read:
1. `.agents/skills/persian-book-reels/SKILL.md` — Editorial, RTL Persian, visual direction, hook, pacing, and glossary rules.
2. `docs/REEL_SCHEMA.md` — Exact JSON schema and validation constraints.
3. From `contrarianist/md-book`:
   - `workspace/<book-slug>/00-meta.md`
   - `workspace/<book-slug>/glossary.md`
   - `workspace/<book-slug>/chapters/<chapter-file>.md`

---

## 4. Dual Execution Mode (CLI vs. No-CLI)

### Mode A: You HAVE CLI / Terminal Access
1. Generate `data/<book-slug>/<chapter-slug>.json` and scene visuals in `public/images/<book-slug>/<chapter-slug>/`.
2. Ensure dependencies are installed (`npm install`, and `pip install edge-tts` if available for free local voiceover).
3. Run the single unified render command:
   ```bash
   npm run render -- data/<book-slug>/<chapter-slug>.json
   ```
4. Verify `out/<book-slug>/<chapter-slug>.mp4` exists (never commit `.mp4` or generated `public/audio/` binaries unless explicitly requested).
5. Commit the JSON + SVG visuals to the fork, merge to fork `main`, and open the PR to `aref-asadi/PubLab-content:main`.
6. Deliver the MP4 and PR link to the user.

### Mode B: You Do NOT Have CLI Access (Chat + GitHub MCP only)
1. Read source chapter files from `contrarianist/md-book` via GitHub MCP.
2. Generate `data/<book-slug>/<chapter-slug>.json` AND bespoke editorial SVG visuals in `public/images/<book-slug>/<chapter-slug>/` (plus optional raster images via your built-in image tool if requested).
3. Commit to a branch in `contrarianist/PubLab-content`, merge to fork `main`, and open a PR to `aref-asadi/PubLab-content:main`.
4. Give the user the exact single-step render command for VS Code:
   ```bash
   git pull
   npm run render -- data/<book-slug>/<chapter-slug>.json
   ```
   along with the PR link.

---

## 5. Quality Checklist Before Opening a PR

- [ ] JSON validates cleanly against `src/types.ts` and `docs/REEL_SCHEMA.md`.
- [ ] Every slide (`hook`, `scenes[]`, `outro`) has its own spoken Persian `narration`, `image`, and `imagePrompt`.
- [ ] All SVG visuals committed to `public/images/<book-slug>/<chapter-slug>/` use `viewBox="0 0 1080 1920"` and match the book's theme palette.
- [ ] All Persian terms match `glossary.md` of the source book.
- [ ] Hook is punchy, under 10 words, and readable within 3 seconds.
- [ ] No binary video outputs (`out/*.mp4`) are committed.
