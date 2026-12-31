---
name: persian-book-reels
description: Convert a Persian Markdown book chapter from contrarianist/md-book into a high-retention 9:16 Instagram Reel JSON scenario for Remotion.
---

# Persian Book Reels Skill

Use this skill whenever asked to turn a book chapter from `contrarianist/md-book` into an Instagram Reel inside `PubLab-content`.

## Step 1: Read Source Inputs
Always read all three files from `contrarianist/md-book`:
1. `workspace/<book-slug>/00-meta.md`
2. `workspace/<book-slug>/glossary.md`
3. `workspace/<book-slug>/chapters/<chapter-file>.md`

## Step 2: Editorial Rules for Persian Book Reels
1. **Glossary Fidelity:** Never invent new Persian translations for key terms that already exist in `glossary.md`. Use the exact canonical terms.
2. **3-Second Hook (قلاب):** Do NOT open with «در این فصل نویسنده می‌گوید...». Open with a contrarian question, surprising tension, or sharp paradox directly from the chapter (max 10 words).
3. **One Idea Per Scene:** Break the chapter's core argument into 4–5 crisp scenes:
   - Scene 1: The common myth or conventional wisdom.
   - Scene 2: The author's core counter-argument or mental model.
   - Scene 3: Concrete real-world example from the chapter.
   - Scene 4 (`type: "quote"`): One memorable, faithful quote from the chapter.
   - Scene 5: Actionable takeaway for the viewer.
4. **Spoken-Yet-Sharp Persian:** Write `body` and `narration` in natural, punchy Persian (avoid stiff literal translationese). Use proper half-spaces (نیم‌فاصله) everywhere (e.g., «می‌سازند»، «کتاب‌ها»، «انحصارِ خلاق»).
5. **Visual Breathing Room:** Never cram paragraphs onto a single slide. Max 25–28 words per scene `body`.
6. **Outro CTA:** End with a thoughtful question or prompt to save/follow for the next chapter.

## Step 3: Output & Delivery
1. Save the JSON to `data/<book-slug>/<chapter-slug>.json` strictly following `docs/REEL_SCHEMA.md`.
2. Follow `AGENTS.md` Section 1 (fork branch → merge to fork `main` → PR to `aref-asadi/PubLab-content:main`).
3. Follow `AGENTS.md` Section 4:
   - If you have CLI access: run `npm run render -- data/<book-slug>/<chapter-slug>.json` and deliver the MP4.
   - If you do NOT have CLI access: give the user the exact `git pull` + `npm run render -- ...` command.
