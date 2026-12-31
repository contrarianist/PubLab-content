# PubLab-content

خط تولید ساختاریافته، امن و خودکار برای تبدیل فصل‌های کتاب‌های فارسی (از مخزن `md-book`) به ریلزهای عمودی اینستاگرام (۹:۱۶) با استفاده از **Remotion** و **ایجنت‌های هوش مصنوعی**.

## معماری در یک نگاه

این مخزن طوری طراحی شده که **هر ایجنت هوش مصنوعی** (چه دارای دسترسی خط فرمان و چه صرفاً متصل از طریق GitHub MCP) بلافاصله پس از خواندن `AGENTS.md` بتواند:
1. یک فصل مشخص از کتاب را از مخزن `contrarianist/md-book` بخواند.
2. سناریوی استاندارد ریلز را به‌صورت یک فایل سبک JSON در مسیر `data/<book-slug>/<chapter-slug>.json` تولید کند.
3. تغییرات را روی فورک (`contrarianist/PubLab-content`) ثبت کرده و به مخزن اصلی (`aref-asadi/PubLab-content`) Pull Request بزند.
4. در صورت داشتن دسترسی ترمینال، ویدیو را رندر کند؛ و در غیر این صورت، **فقط یک دستور واحد** برای رندر روی سیستم شخصی در اختیار شما بگذارد.

## شروع سریع روی سیستم شما (VS Code)

نیازمندی‌ها: **Node.js 20+**

```bash
git clone https://github.com/contrarianist/PubLab-content.git
cd PubLab-content
npm install
```

### پیش‌نمایش زنده (Remotion Studio)
```bash
npm run studio
```

### رندر ویدیوی MP4 (تنها یک دستور)
برای تست اولیه روی فایل نمونه:
```bash
npm run render -- data/_example/00-sample.json
```
خروجی نهایی در مسیر `out/_example/00-sample.mp4` (با فرمت استاندارد اینستاگرام `1080x1920`، `30fps`، کدک `H.264 / yuv420p`) ذخیره می‌شود.

برای هر فصل جدیدی که ایجنت کامیت می‌کند، کافی است فقط همین دو خط را اجرا کنید:
```bash
git pull
npm run render -- data/<book-slug>/<chapter-slug>.json
```

## ساختار مخزن

- `AGENTS.md` — سند اصلی آنبوردینگ برای تمام ایجنت‌های هوش مصنوعی.
- `.agents/skills/` — اسکیل اختصاصی متنی (`persian-book-reels/SKILL.md`) و فهرست اسکیل‌های رسمی و امن (`OFFICIAL_SKILLS.md`).
- `docs/` — مستندات معماری (`ARCHITECTURE.md`) و اسکیمای دقیق JSON (`REEL_SCHEMA.md`).
- `prompts/` — پرامپت‌های آماده برای تولید ریلز از هر فصل (`chapter-to-reel.md`).
- `data/` — فایل‌های دیتای JSON هر فصل از کتاب‌ها.
- `src/` — قالب ریلز فارسی (RTL) با Remotion و فونت `Vazirmatn`.
- `scripts/render-reel.mjs` — اسکریپت واحد، شفاف و قابل‌ممیزی برای اعتبارسنجی JSON و رندر MP4.
