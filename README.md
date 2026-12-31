# PubLab-content

خط تولید ساختاریافته، امن و **بدون نیاز به هیچ کلید API** برای تبدیل فصل‌های کتاب‌های فارسی (از مخزن `md-book`) به ریلزهای عمودی اینستاگرام (۹:۱۶) همراه با **تصویر متحرک (Ken Burns)** و **صدای گوینده فارسی**.

## شروع سریع روی سیستم شما (VS Code)

نیازمندی‌ها: **Node.js 20+** (و برای صدای گوینده فارسی رایگان و خودکار: **Python + `edge-tts`**)

```bash
git clone https://github.com/aref-asadi/PubLab-content.git
cd PubLab-content
npm install
```

### فعال‌سازی صدای گوینده فارسی رایگان (فقط یک‌بار، بدون API)
```bash
pip install edge-tts
```
> اگر `edge-tts` نصب باشد، اسکریپت رندر به‌صورت خودکار برای هر سکانس صدای فارسی (`fa-IR-FaridNeural` یا `fa-IR-DilaraNeural`) تولید می‌کند و زمان‌بندی هر سکانس را دقیقاً با طول صدا سینک می‌کند. اگر هم نخواهید از آن استفاده کنید، می‌توانید فایل صوتی خودتان را در `public/audio/` بگذارید یا با فلگ `--no-tts` رندر بگیرید.

### رندر ویدیوی MP4 (تنها یک دستور)
برای تست روی فایل نمونه (شامل تصویرسازی هر سکانس + صدا):
```bash
npm run render -- data/_example/00-sample.json
```
خروجی نهایی در مسیر `out/_example/00-sample.mp4` ذخیره می‌شود.

برای تمام فصل‌های بعدی که ایجنت می‌سازد:
```bash
git pull
npm run render -- data/<book-slug>/<chapter-slug>.json
```

### پیش‌نمایش زنده (Remotion Studio)
```bash
npm run studio
```

## ساختار مخزن

- `AGENTS.md` — سند اصلی آنبوردینگ برای تمام ایجنت‌های هوش مصنوعی (سیاست Zero-API و Agent-Native).
- `.agents/skills/` — اسکیل اختصاصی متنی (`persian-book-reels/SKILL.md`) و فهرست اسکیل‌های رسمی و امن (`OFFICIAL_SKILLS.md`).
- `docs/` — مستندات معماری (`ARCHITECTURE.md`) و اسکیمای دقیق JSON (`REEL_SCHEMA.md`).
- `prompts/` — پرامپت آماده برای تولید ریلز از هر فصل (`chapter-to-reel.md`).
- `data/` — فایل‌های دیتای JSON هر فصل از کتاب‌ها.
- `public/images/` — تصاویر اختصاصی هر سکانس (تولیدشده توسط خود ایجنت).
- `public/audio/` — فایل‌های صوتی گویندگی هر سکانس (خودکار یا ضبط‌شده، gitignored برای خروجی‌های تولیدی).
- `public/music/` — موسیقی پس‌زمینه اختیاری (ولوم پیش‌فرض ۱۲٪).
- `src/` — قالب بصری ریلز فارسی (RTL) با Remotion، فونت آفلاین `Vazirmatn` و افکت حرکت سینمایی Ken Burns.
- `scripts/render-reel.mjs` — اسکریپت واحد برای تولید صدای رایگان، سینک زمان‌بندی و رندر MP4.
