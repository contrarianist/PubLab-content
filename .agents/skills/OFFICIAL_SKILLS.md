# Official & Verified Skills Manifest

To eliminate supply-chain and malware risks, agents and contributors must ONLY use official first-party skills and packages listed here.

## 1. Remotion Official Agent Skills (First-Party)
- **Repository:** `https://github.com/remotion-dev/skills`
- **Publisher:** Remotion (`remotion-dev`)
- **Install command (for CLI agents):**
  ```bash
  npx skills add remotion-dev/skills
  ```
- **Purpose:** Official best practices for Remotion compositions, animations, timing, fonts, and `@remotion/captions`.

## 2. Internal Pure-Markdown Skill (First-Party)
- **Path:** `.agents/skills/persian-book-reels/SKILL.md`
- **Risk level:** Zero (pure Markdown instructions, no executable code).

## 3. Official Media & Font Packages
- `@fontsource/vazirmatn` — Official self-hosted Vazirmatn Persian font package (offline-safe, zero runtime external requests).
- `@remotion/captions` — Official word-level captioning primitives.
- `@remotion/install-whisper-cpp` — Official local Whisper integration (optional Phase 2).

## Prohibited
- Do NOT install unverified third-party FFmpeg/Whisper skills from community marketplaces.
- Do NOT run obfuscated or remote shell scripts (`curl ... | sh`).
