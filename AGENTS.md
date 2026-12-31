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
- Merge the branch into `contrarianist/PubLab-content:main` (or open & merge a fork PR if required).
- Open a Pull Request from `contrarianist/PubLab-content:main` (or the feature branch, if requested) targeting `aref-asadi/PubLab-content:main` with a clear Persian/English summary of the chapter/changes.

---

## 2. Security & Skill Policy (Strict)

- **Zero unverified third-party skills or opaque shell scripts.**
- Only use first-party official skills listed in `.agents/skills/OFFICIAL_SKILLS.md` (specifically `remotion-dev/skills` and official `@remotion/*` packages) and the pure-Markdown internal skill `.agents/skills/persian-book-reels/SKILL.md`.
- Do NOT execute `curl | bash` or install random community wrappers for FFmpeg/Whisper. Remotion manages FFmpeg and `@remotion/captions` officially.

---

## 3. Required Reading Before Generating Content

Before generating any chapter reel JSON, read:
1. `.agents/skills/persian-book-reels/SKILL.md` — Editorial, RTL Persian, hook, pacing, and glossary rules.
2. `docs/REEL_SCHEMA.md` — Exact JSON schema and validation constraints.
3. From `contrarianist/md-book`:
   - `workspace/<book-slug>/00-meta.md`
   - `workspace/<book-slug>/glossary.md`
   - `workspace/<book-slug>/chapters/<chapter-file>.md`

---

## 4. Dual Execution Mode (CLI vs. No-CLI)

Determine your environment capabilities and follow the matching mode:

### Mode A: You HAVE CLI / Terminal Access (e.g., Claude Code, Gemini CLI, Codex, local agent)
1. Generate and save `data/<book-slug>/<chapter-slug>.json` following `docs/REEL_SCHEMA.md`.
2. Ensure dependencies are installed (`npm install` if `node_modules` is missing).
3. Run the single unified render command:
   ```bash
   npm run render -- data/<book-slug>/<chapter-slug>.json
   ```
4. Verify the output MP4 exists at `out/<book-slug>/<chapter-slug>.mp4` (do NOT commit large `.mp4` files to Git; `out/` is gitignored).
5. Commit the JSON (and any template updates if requested) to the fork, merge to fork `main`, and open the PR to `aref-asadi/PubLab-content:main`.
6. Provide the user with the downloadable MP4 file / artifact path and the PR link.

### Mode B: You Do NOT Have CLI Access (e.g., Chat + GitHub MCP only)
1. Read the source chapter files from `contrarianist/md-book` via GitHub MCP.
2. Generate `data/<book-slug>/<chapter-slug>.json` strictly matching `docs/REEL_SCHEMA.md`.
3. Commit the JSON file to a branch in `contrarianist/PubLab-content`, merge to `contrarianist/PubLab-content:main`, and open a Pull Request to `aref-asadi/PubLab-content:main`.
4. **Do NOT ask the user to run multiple manual scripts.** Give the user the exact single-step copy-paste command to run in VS Code:
   ```bash
   git pull
   npm run render -- data/<book-slug>/<chapter-slug>.json
   ```
   and include the PR link.

---

## 5. Quality Checklist Before Opening a PR

- [ ] JSON validates cleanly against `src/types.ts` and `docs/REEL_SCHEMA.md`.
- [ ] All Persian terms match `glossary.md` of the source book.
- [ ] Hook is punchy, under 12 words, and readable within 3 seconds.
- [ ] Total duration is between 35 and 65 seconds (ideal: 45–60s).
- [ ] No binary video outputs (`out/*.mp4`) are staged or committed.
