# AGENTS.md — PubLab-content Onboarding & Operating Protocol

Welcome. If you are an AI agent connected to this repository, read this file completely before taking any action. It is your single source of truth for workflow, security, content rules, viral captions, and execution across all three supported agent environments.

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
  - Always create bespoke, high-contrast **editorial SVG illustrations** (`viewBox="0 0 1080 1920"`) and commit them directly to `public/images/<book-slug>/<chapter-slug>/` alongside the JSON so the video always has crisp visuals out of the box.
  - If you have a built-in image generation tool in chat (e.g., Nano Banana) and the user requests photographic/painterly visuals, generate 9:16 images so the user can drop them into the same folder.
- **Voiceover + Viral Word-by-Word Highlighted Captions (Zero-API):**
  - Write natural spoken Persian `narration` inside EVERY slide (`hook`, each `scene`, and `outro`).
  - `scripts/render-reel.mjs` automatically synthesizes Persian neural voiceover with free local `edge-tts` (`fa-IR-FaridNeural` or `fa-IR-DilaraNeural`), extracts word-level timestamps from the generated `.vtt` subtitle file, syncs each slide's `durationSec`, and powers `<ViralCaptions />` (animated Instagram-style word-by-word highlight).
- **Security:** Only use official first-party skills listed in `.agents/skills/OFFICIAL_SKILLS.md` and `.agents/skills/persian-book-reels/SKILL.md`. Never install unverified third-party shell-script skills.

---

## 3. Required Reading Before Generating Content

Before generating any chapter reel, read:
1. `.agents/skills/persian-book-reels/SKILL.md`
2. `docs/REEL_SCHEMA.md`
3. From `contrarianist/md-book`:
   - `workspace/<book-slug>/00-meta.md`
   - `workspace/<book-slug>/glossary.md`
   - `workspace/<book-slug>/chapters/<chapter-file>.md`

---

## 4. Supported Agent Operating Modes (Choose the One Matching Your Environment)

### Mode 1: Gemini Chat + GitHub MCP (No Terminal — Primary Everyday Workflow)
1. Read source chapter files from `contrarianist/md-book` via GitHub MCP.
2. Generate `data/<book-slug>/<chapter-slug>.json` AND bespoke editorial SVG visuals in `public/images/<book-slug>/<chapter-slug>/`.
3. Commit to a branch in `contrarianist/PubLab-content`, merge to fork `main`, and open a PR to `aref-asadi/PubLab-content:main`.
4. Give the user the exact 2-line copy-paste command for VS Code + the PR link:
   ```bash
   git pull
   npm run render -- data/<book-slug>/<chapter-slug>.json
   ```

### Mode 2: Gemini Task (Has Terminal, Monthly Quota Limited)
- **Quota conservation rule:** Only run full video rendering (`npm run render`) if the user explicitly asks for the downloadable `.mp4` right now. Otherwise, generate & validate the JSON + SVG visuals, push to fork, merge to fork `main`, open the upstream PR, and give the user the 2-line local render command to save monthly Task quota.
- When the user DOES ask for the MP4 artifact:
  1. Ensure `npm install` and `pip install edge-tts` (if network is enabled) are available.
  2. Run `npm run render -- data/<book-slug>/<chapter-slug>.json`.
  3. Deliver `out/<book-slug>/<chapter-slug>.mp4` as a downloadable artifact (never commit `out/*.mp4` or `public/audio/` to Git) + PR link.

### Mode 3: ChatGPT Codex with GitHub Access (Has Terminal, May Be Sandboxed Offline)
1. Generate `data/<book-slug>/<chapter-slug>.json` + bespoke SVG visuals in `public/images/<book-slug>/<chapter-slug>/`.
2. Run `npm run typecheck` (if `node_modules` is present) to verify TypeScript integrity.
3. If the user asks for an MP4 render in Codex:
   - Run `npm run render -- data/<book-slug>/<chapter-slug>.json`.
   - **Offline sandbox note:** If the Codex container has no outbound internet access, `edge-tts` cannot reach Microsoft's TTS endpoint; `render-reel.mjs` will automatically fall back to estimated viral caption timings without crashing. Inform the user to run the 2-line local command on their PC if they want the final Persian voiceover included.
4. Commit to fork `contrarianist/PubLab-content`, merge to fork `main`, open the PR to `aref-asadi/PubLab-content:main`, and share the PR link + local render command.

---

## 5. Quality Checklist Before Opening a PR

- [ ] JSON validates cleanly against `src/types.ts` and `docs/REEL_SCHEMA.md`.
- [ ] Every slide (`hook`, `scenes[]`, `outro`) has spoken Persian `narration` (which drives both voiceover and viral word-by-word captions), `image`, and `imagePrompt`.
- [ ] All SVG visuals committed to `public/images/<book-slug>/<chapter-slug>/` use `viewBox="0 0 1080 1920"` and match the book's theme palette.
- [ ] All Persian terms match `glossary.md` of the source book.
- [ ] Hook is punchy, under 10 words, and readable within 3 seconds.
- [ ] No binary video outputs (`out/*.mp4`) or generated audio (`public/audio/`) are committed.
