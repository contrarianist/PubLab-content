# Master Prompt: Chapter to Instagram Reel

کپی کنید و فقط نام کتاب و شماره فصل را جایگزین کنید:

```text
لطفاً ابتدا فایل AGENTS.md و سپس .agents/skills/persian-book-reels/SKILL.md و docs/REEL_SCHEMA.md را در ریپوی contrarianist/PubLab-content بخوان.

حالا از ریپوی contrarianist/md-book، کتاب `<book-slug>` را باز کن و فایل‌های زیر را بخوان:
- workspace/<book-slug>/00-meta.md
- workspace/<book-slug>/glossary.md
- workspace/<book-slug>/chapters/<chapter-file>.md

بر اساس قوانین مهارت persian-book-reels و اسکیمای REEL_SCHEMA.md:
1. یک سناریوی ریلز ۵۰ تا ۶۰ ثانیه‌ای جذاب با قلاب قوی در مسیر `data/<book-slug>/<chapter-slug>.json` در یک برنچ جدید روی فورک `contrarianist/PubLab-content` بساز و کامیت کن.
2. برنچ را در `contrarianist/PubLab-content:main` مرج کن و به `aref-asadi/PubLab-content:main` پول ریکوئست بزن.
3. اگر به خط فرمان دسترسی داری، دستور `npm run render -- data/<book-slug>/<chapter-slug>.json` را اجرا کن و خروجی MP4 را تحویل بده؛ اگر دسترسی خط فرمان نداری، فقط دستور دقیق اجرا روی سیستم من را همراه با لینک PR بفرست.
```
