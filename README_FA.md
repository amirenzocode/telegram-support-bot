# ربات پشتیبانی تلگرام روی Cloudflare Workers

این نسخه برای Cloudflare ساخته شده و با نسخه پایتون فرق دارد:

- روی Cloudflare Workers اجرا می‌شود.
- با Webhook کار می‌کند، نه Polling.
- اطلاعات تیکت‌ها داخل Cloudflare KV ذخیره می‌شود.
- منوی پایین ربات ۴ گزینه‌ای و همیشه باز است.
- بخش‌های «درباره ما» و «راهنمای خدمات» حذف شده‌اند.

## فایل‌ها

```text
telegram-support-cloudflare-worker/
├── package.json
├── wrangler.toml
├── .dev.vars.example
├── README_FA.md
├── scripts/
│   └── set-webhook.mjs
└── src/
    └── index.js
```

## 1) نصب Node.js

اگر Node.js نصب نداری، اول Node.js LTS را نصب کن. بعد PowerShell را باز کن.

## 2) رفتن داخل فولدر پروژه

```powershell
cd "C:\Python\Support\telegram-support-cloudflare-worker"
```

## 3) نصب پکیج‌ها

```powershell
npm install
```

## 4) ورود به Cloudflare

```powershell
npx wrangler login
```

## 5) ساخت KV برای ذخیره تیکت‌ها

```powershell
npx wrangler kv namespace create SUPPORT_BOT_KV
```

بعد از اجرا، خروجی شبیه این می‌دهد:

```toml
[[kv_namespaces]]
binding = "SUPPORT_BOT_KV"
id = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

فایل `wrangler.toml` را باز کن و مقدار `id` را جایگزین این قسمت کن:

```toml
id = "PUT_YOUR_KV_NAMESPACE_ID_HERE"
```

## 6) ست کردن سکرت‌ها

توکن بات و سکرت وبهوک را داخل Cloudflare Secret بگذار. توکن را داخل کد ننویس.

```powershell
npx wrangler secret put BOT_TOKEN
```

بعد توکن بات را Paste کن و Enter بزن.

حالا سکرت وبهوک:

```powershell
npx wrangler secret put WEBHOOK_SECRET
```

یک متن طولانی دلخواه بگذار. مثال:

```text
my-super-secret-telegram-webhook-2026
```

## 7) دیپلوی روی Cloudflare

```powershell
npx wrangler deploy
```

در خروجی، آدرس Worker را می‌بینی؛ شبیه این:

```text
https://telegram-support-bot-pro.YOUR-SUBDOMAIN.workers.dev
```

## 8) ست کردن Webhook تلگرام

برای ساده‌تر شدن، یک فایل `.dev.vars` بساز:

```powershell
copy .dev.vars.example .dev.vars
notepad .dev.vars
```

داخلش این‌ها را بگذار:

```env
BOT_TOKEN=توکن_بات_جدید
WEBHOOK_SECRET=همان_سکرتی_که_در_کلودفلر_گذاشتی
```

بعد این دستور را بزن. به جای آدرس نمونه، آدرس Worker خودت را بگذار و آخرش `/webhook` باشد:

```powershell
npm run set-webhook -- https://telegram-support-bot-pro.YOUR-SUBDOMAIN.workers.dev/webhook
```

اگر خروجی `"ok": true` داد، اتصال کامل شده است.

## 9) تست ربات

داخل تلگرام به ربات بزن:

```text
/start
```

باید فقط این ۴ گزینه را ببینی:

```text
📩 ثبت درخواست پشتیبانی
🧾 پیگیری تیکت
📚 سوالات متداول
📞 تماس با پشتیبانی
```

## دستورات ادمین

```text
/admin
/open
/ticket T-260625-4832
/reply T-260625-4832 متن پاسخ شما
/close T-260625-4832
```

## نکته امنیتی مهم

اگر توکن بات را در جایی فرستاده‌ای یا داخل چت نوشته‌ای، بعد از تست حتماً از BotFather توکن جدید بگیر:

```text
@BotFather
/mybots
انتخاب ربات
API Token
Revoke current token
```

بعد توکن جدید را دوباره با دستور زیر داخل Cloudflare ذخیره کن:

```powershell
npx wrangler secret put BOT_TOKEN
npx wrangler deploy
```
