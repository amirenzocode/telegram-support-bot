import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function readDevVars() {
  const p = resolve(process.cwd(), ".dev.vars");
  const out = {};
  try {
    const raw = readFileSync(p, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx === -1) continue;
      out[trimmed.slice(0, idx)] = trimmed.slice(idx + 1);
    }
  } catch {}
  return out;
}

const vars = { ...readDevVars(), ...process.env };
const token = vars.BOT_TOKEN;
const secret = vars.WEBHOOK_SECRET;
const url = process.argv[2];

if (!token) {
  console.error("BOT_TOKEN پیدا نشد. آن را در .dev.vars بگذار یا به‌صورت env بده.");
  process.exit(1);
}
if (!secret) {
  console.error("WEBHOOK_SECRET پیدا نشد. آن را در .dev.vars بگذار یا به‌صورت env بده.");
  process.exit(1);
}
if (!url || !url.startsWith("https://")) {
  console.error("آدرس HTTPS وبهوک را بده. مثال: npm run set-webhook -- https://telegram-support-bot-pro.YOUR.workers.dev/webhook");
  process.exit(1);
}

const api = `https://api.telegram.org/bot${token}/setWebhook`;
const res = await fetch(api, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    url,
    secret_token: secret,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: true
  })
});

const json = await res.json();
console.log(JSON.stringify(json, null, 2));
