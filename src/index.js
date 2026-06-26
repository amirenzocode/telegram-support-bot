const COMPANY_NAME = "COMPANY_NAME";
const CONTRACT_PHONE = "CONTRACT_PHONE";
const SITE_DOMAIN = "SITE_DOMAIN";
const PROBLEM = "PROBLEM";
const TRACK_TICKET = "TRACK_TICKET";
const PACKAGE_FLOW = "PACKAGE_FLOW";

const STATUS_LABELS = {
  open: "🟡 باز",
  in_progress: "🔵 در حال بررسی",
  closed: "✅ بسته شده"
};

const FAQ_ITEMS = {
  faq_ticket: ["📩 ثبت تیکت", "برای ثبت تیکت از منوی اصلی گزینه «ثبت درخواست پشتیبانی» را بزنید. ابتدا نام مجموعه، سپس شماره موبایل ثبت‌شده در قرارداد، بعد نام خام دامین سایت و سپس شرح مشکل را وارد می‌کنید."],
  faq_follow: ["🧾 پیگیری تیکت", "پس از ثبت درخواست، یک کد تیکت دریافت می‌کنید. برای پیگیری، گزینه «پیگیری تیکت» را بزنید و کد تیکت را ارسال کنید."],
  faq_contract_phone: ["📱 شماره قرارداد", "شماره موبایلی را وارد کنید که هنگام عقد قرارداد یا ثبت سرویس در مجموعه شما ثبت شده است."],
  faq_hours: ["⏰ ساعت پاسخگویی", "درخواست شما ثبت می‌شود و پشتیبانی در اولین فرصت آن را بررسی می‌کند."]
};

const PACKAGE_LABELS = {
  core: "CORE",
  plus: "PLUS",
  pro: "PRO"
};

const PACKAGE_TEXTS = {
  core: `━━━━━━━━━━━━━━━━━━
◆ پکیج CORE
━━━━━━━━━━━━━━━━━━

https://blackbox.snapp-store.com

✓ QR اختصاصی
✓ منوی دیجیتال دیداری
✓ پشتیبانی ۸ صبح تا ۱۲ شب
✓ تا ۲۵۰ آیتم منو
✓ پنل مدیریت تحت وب
✓ دسته‌بندی نامحدود
✓ مینی وب‌سایت معرفی
✓ بارگذاری ویدیو معرفی
✓ تعریف تاپینگ و تنوع
✓ توضیحات برای هر آیتم
✓ غیرفعال‌سازی آیتم‌ها
✓ یک عکس برای هر آیتم
✓ جستجو در منو
✓ خروجی PDF
✓ ساب‌دامین اختصاصی
✓ اسکن نامحدود
✓ تغییر قیمت و منو
✓ نمایش لوگو
✓ نمایش شبکه‌های اجتماعی
✓ ساعات کاری و تماس
✓ افزودن به سبد خرید
✓ مسیریابی تا رستوران`,

  plus: `━━━━━━━━━━━━━━━━━━
◆ پکیج PLUS
━━━━━━━━━━━━━━━━━━

https://herikcafe.ropolo.ir/

✓ تمام امکانات Core
+
✓ اتصال به اسنپ‌فود
✓ ثبت سفارش مشتری
✓ یادداشت مشتری
✓ اتصال به صندوق
✓ گزارش فروش
✓ بارگذاری اولیه توسط ما
✓ تخفیف روی آیتم‌ها
✓ دو زبانه
✓ رنگ سازمانی برند`,

  pro: `━━━━━━━━━━━━━━━━━━
◆ پکیج PRO
━━━━━━━━━━━━━━━━━━

https://leto-cinema.ropolo.ir/
https://puttcafe.ropolo.ir/
https://godololagar.snapp-store.com/

نمونه اسنپ پی
https://atlass.snapp-store.com

✓ تمام امکانات Plus
+
✓ دامنه اختصاصی
✓ پرداخت آنلاین
✓ نظرسنجی مشتریان
✓ آیتم نامحدود
✓ چاپ فاکتور
✓ لینک پرداخت
✓ پرینت آشپزخانه
✓ QR اختصاصی هر میز
✓ سایت چندشعبه‌ای
✓ سفارش‌گیر گارسون
✓ طراحی اختصاصی استند
✓ چندزبانه`
};

function envValue(env, name, fallback = "") {
  const v = env[name];
  return typeof v === "string" && v.trim() ? v.trim() : fallback;
}

function adminIds(env) {
  return envValue(env, "ADMIN_IDS", "")
    .replace(/\s/g, "")
    .split(",")
    .filter(Boolean)
    .map((x) => Number(x))
    .filter((n) => Number.isFinite(n));
}

function isAdmin(env, userId) {
  return adminIds(env).includes(Number(userId));
}

function escapeHtml(input = "") {
  return String(input)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function normalizeDigits(input = "") {
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  const arabic = "٠١٢٣٤٥٦٧٨٩";
  return String(input).replace(/[۰-۹٠-٩]/g, (d) => {
    const p = persian.indexOf(d);
    if (p >= 0) return String(p);
    const a = arabic.indexOf(d);
    if (a >= 0) return String(a);
    return d;
  });
}

function normalizeDomainLabel(input = "") {
  return String(input).trim().toLowerCase();
}

function isValidDomainLabel(domain = "") {
  // فقط نام خام دامنه قبول است: بدون https، بدون www، بدون پسوند مثل .com، بدون نقطه و بدون آندرلاین.
  // نمونه درست: test یا myshop یا my-shop1
  return /^(?!-)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(domain);
}

function ticketCooldownSeconds(env) {
  const seconds = Number(envValue(env, "TICKET_COOLDOWN_SECONDS", "600"));
  return Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 600;
}

function formatRemaining(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const minutes = Math.ceil(s / 60);
  if (minutes <= 1) return "کمتر از ۱ دقیقه";
  return `${minutes} دقیقه`;
}

function nowStr(env) {
  const timeZone = envValue(env, "TIMEZONE", "Asia/Tehran");
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone,
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

function createTicketId() {
  const d = new Date();
  const yy = String(d.getUTCFullYear()).slice(-2);
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const rand = crypto.getRandomValues(new Uint32Array(1))[0] % 9000 + 1000;
  return `T-${yy}${mm}${dd}-${rand}`;
}

async function kvGetJson(env, key, fallback = null) {
  const value = await env.SUPPORT_BOT_KV.get(key, "json");
  return value ?? fallback;
}

async function kvPutJson(env, key, value) {
  await env.SUPPORT_BOT_KV.put(key, JSON.stringify(value));
}

async function getSession(env, userId) {
  return await kvGetJson(env, `session:${userId}`, { state: null, data: {} });
}

async function saveSession(env, userId, session) {
  await kvPutJson(env, `session:${userId}`, session);
}

async function clearSession(env, userId) {
  await env.SUPPORT_BOT_KV.delete(`session:${userId}`);
}

async function getTicket(env, ticketId) {
  return await kvGetJson(env, `ticket:${String(ticketId).toUpperCase()}`, null);
}

async function saveTicket(env, ticket) {
  await kvPutJson(env, `ticket:${ticket.id}`, ticket);
}

async function getTicketCooldown(env, userId) {
  const cooldown = await kvGetJson(env, `ticket_cooldown:${userId}`, null);
  if (!cooldown?.until) return null;
  const remaining = Math.ceil((Number(cooldown.until) - Date.now()) / 1000);
  if (remaining <= 0) {
    await env.SUPPORT_BOT_KV.delete(`ticket_cooldown:${userId}`);
    return null;
  }
  return { ...cooldown, remaining };
}

async function setTicketCooldown(env, userId, ticketId) {
  const seconds = ticketCooldownSeconds(env);
  await env.SUPPORT_BOT_KV.put(
    `ticket_cooldown:${userId}`,
    JSON.stringify({ ticket_id: ticketId, until: Date.now() + seconds * 1000 }),
    { expirationTtl: seconds }
  );
}

async function addToLimitedList(env, key, value, limit = 200) {
  const list = await kvGetJson(env, key, []);
  const next = [value, ...list.filter((x) => x !== value)].slice(0, limit);
  await kvPutJson(env, key, next);
}

async function createTicket(env, data) {
  let id = createTicketId();
  while (await getTicket(env, id)) id = createTicketId();
  const ticket = {
    id,
    status: "open",
    admin_response: "",
    created_at: nowStr(env),
    updated_at: nowStr(env),
    sheet_status: "not_sent",
    ...data
  };
  await saveTicket(env, ticket);
  await addToLimitedList(env, "tickets:index", id, 300);
  await addToLimitedList(env, `user:${data.user_id}:tickets`, id, 30);
  return ticket;
}

function mainKeyboard() {
  return {
    keyboard: [
      ["📩 ثبت درخواست پشتیبانی", "🧾 پیگیری تیکت"],
      ["📚 سوالات متداول", "📞 تماس با پشتیبانی"],
      ["پکیج های فروش کیوبار"]
    ],
    resize_keyboard: true,
    is_persistent: true,
    one_time_keyboard: false,
    input_field_placeholder: "یکی از گزینه‌ها را انتخاب کنید..."
  };
}

function cancelKeyboard() {
  return {
    keyboard: [["❌ انصراف"]],
    resize_keyboard: true,
    is_persistent: true,
    one_time_keyboard: false
  };
}

function adminTicketKeyboard(ticketId) {
  return {
    inline_keyboard: [
      [
        { text: "🔵 در حال بررسی", callback_data: `status|${ticketId}|in_progress` },
        { text: "✅ بسته شد", callback_data: `status|${ticketId}|closed` }
      ],
      [{ text: "🟡 باز", callback_data: `status|${ticketId}|open` }]
    ]
  };
}

function packagesKeyboard() {
  return {
    inline_keyboard: [
      [{ text: "پکیج Core", callback_data: "pkg|core" }],
      [{ text: "پکیج Plus", callback_data: "pkg|plus" }],
      [{ text: "پکیج Pro", callback_data: "pkg|pro" }]
    ]
  };
}

function packageDetailKeyboard(packageKey) {
  return {
    inline_keyboard: [
      [{ text: "🛒 خرید پکیج (با تخفیف ویژه)", callback_data: `buy|${packageKey}` }],
      [{ text: "🔙 بازگشت به پکیج‌ها", callback_data: "packages_menu" }]
    ]
  };
}

async function tg(env, method, payload) {
  const token = envValue(env, "BOT_TOKEN");
  if (!token) throw new Error("BOT_TOKEN تنظیم نشده است.");
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.ok === false) throw new Error(`${method} failed: ${JSON.stringify(body)}`);
  return body;
}

async function sendMessage(env, chatId, text, extra = {}) {
  return tg(env, "sendMessage", { chat_id: chatId, text, parse_mode: "HTML", ...extra });
}

async function answerCallback(env, callbackQueryId, text = "") {
  return tg(env, "answerCallbackQuery", { callback_query_id: callbackQueryId, text }).catch(() => null);
}

function userFullName(user) {
  return [user.first_name, user.last_name].filter(Boolean).join(" ") || "کاربر";
}

async function appendTicketToGoogleSheet(env, ticket) {
  const url = envValue(env, "GOOGLE_SHEET_WEBAPP_URL");
  const secret = envValue(env, "GOOGLE_SHEET_SECRET");

  if (!url) return { ok: false, skipped: true, error: "GOOGLE_SHEET_WEBAPP_URL تنظیم نشده است." };

  const payload = {
    secret,
    ticket_id: ticket.id,
    created_at: ticket.created_at,
    company_name: ticket.company_name,
    contract_phone: ticket.contract_phone,
    site_domain: ticket.site_domain || "",
    request_type: ticket.request_type || "پشتیبانی",
    package_name: ticket.package_name || "",
    problem: ticket.problem,
    status: STATUS_LABELS[ticket.status] || ticket.status,
    telegram_full_name: ticket.telegram_full_name,
    telegram_username: ticket.username ? `@${ticket.username}` : "",
    telegram_user_id: String(ticket.user_id),
    chat_id: String(ticket.chat_id || "")
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });

  const bodyText = await res.text();
  let body = {};
  try { body = JSON.parse(bodyText); } catch { body = { raw: bodyText }; }
  if (!res.ok || body.ok === false) {
    throw new Error(`Google Sheet append failed: ${bodyText}`);
  }
  return { ok: true, body };
}

async function start(env, message) {
  const name = escapeHtml(message.from?.first_name || "");
  const business = escapeHtml(envValue(env, "BUSINESS_NAME", "پشتیبانی"));
  await clearSession(env, message.from.id);
  await sendMessage(
    env,
    message.chat.id,
    `سلام ${name} عزیز 👋\n\nبه <b>${business}</b> خوش آمدید.\nاز منوی زیر می‌توانید تیکت ثبت کنید، تیکت قبلی را پیگیری کنید یا با پشتیبانی تماس بگیرید.`,
    { reply_markup: mainKeyboard() }
  );
}

async function contact(env, message) {
  const p1 = escapeHtml(envValue(env, "SUPPORT_PHONE_1", "021-49045000"));
  const p2 = escapeHtml(envValue(env, "SUPPORT_PHONE_2", "021-96612850"));
  await sendMessage(
    env,
    message.chat.id,
    `📞 <b>تماس با پشتیبانی</b>\n\n☎️ ${p1}\n☎️ ${p2}\n\nبرای پیگیری دقیق‌تر، پیشنهاد می‌کنیم از گزینه «ثبت درخواست پشتیبانی» استفاده کنید تا کد تیکت دریافت کنید.`,
    { reply_markup: mainKeyboard() }
  );
}

async function faq(env, message) {
  const inline_keyboard = Object.entries(FAQ_ITEMS).map(([key, [title]]) => [{ text: title, callback_data: key }]);
  await sendMessage(env, message.chat.id, "📚 <b>سوالات متداول</b>\n\nیکی از گزینه‌های زیر را انتخاب کنید:", {
    reply_markup: { inline_keyboard }
  });
}

async function startTicket(env, message) {
  const cooldown = await getTicketCooldown(env, message.from.id);
  if (cooldown) {
    await sendMessage(
      env,
      message.chat.id,
      `⏳ شما به‌تازگی یک تیکت ثبت کرده‌اید. برای جلوگیری از ثبت پشت‌سرهم تیکت، لطفاً حدود ${formatRemaining(cooldown.remaining)} دیگر دوباره تلاش کنید.

🆔 آخرین تیکت شما: <code>${escapeHtml(cooldown.ticket_id || "-")}</code>`,
      { reply_markup: mainKeyboard() }
    );
    return;
  }

  await saveSession(env, message.from.id, { state: COMPANY_NAME, data: {} });
  await sendMessage(
    env,
    message.chat.id,
    `📩 <b>ثبت درخواست پشتیبانی</b>

لطفاً <b>نام مجموعه</b> را وارد کنید:`,
    { reply_markup: cancelKeyboard() }
  );
}

async function trackStart(env, message) {
  const ids = await kvGetJson(env, `user:${message.from.id}:tickets`, []);
  await saveSession(env, message.from.id, { state: TRACK_TICKET, data: {} });
  if (ids.length) {
    const tickets = await Promise.all(ids.slice(0, 5).map((id) => getTicket(env, id)));
    const lines = ["🧾 <b>آخرین تیکت‌های شما:</b>"];
    for (const t of tickets.filter(Boolean)) {
      lines.push(`\n🆔 <code>${escapeHtml(t.id)}</code>\nمجموعه: ${escapeHtml(t.company_name || "-")}\nوضعیت: ${escapeHtml(STATUS_LABELS[t.status] || t.status)}\nثبت: ${escapeHtml(t.created_at)}`);
    }
    lines.push("\nکد تیکت موردنظر را ارسال کنید:");
    await sendMessage(env, message.chat.id, lines.join("\n"), { reply_markup: cancelKeyboard() });
  } else {
    await sendMessage(env, message.chat.id, "🧾 لطفاً کد تیکت خود را وارد کنید.\nمثال: T-260625-4832", { reply_markup: cancelKeyboard() });
  }
}

async function notifyAdmins(env, ticket, sheetResult) {
  const username = ticket.username ? `@${ticket.username}` : "ندارد";
  const sheetLine = sheetResult?.ok ? "✅ ثبت شد" : `⚠️ ثبت نشد: ${escapeHtml(sheetResult?.error || "نامشخص")}`;
  const text =
    "📩 <b>تیکت جدید پشتیبانی</b>\n\n" +
    `🆔 <b>کد تیکت:</b> <code>${escapeHtml(ticket.id)}</code>\n` +
    `🏢 <b>نام مجموعه:</b> ${escapeHtml(ticket.company_name)}\n` +
    `📱 <b>موبایل ثبت‌شده در قرارداد:</b> ${escapeHtml(ticket.contract_phone)}\n` +
    `🌐 <b>دامین سایت:</b> ${escapeHtml(ticket.site_domain || "-")}\n` +
    `👤 <b>نام تلگرام:</b> ${escapeHtml(ticket.telegram_full_name)}\n` +
    `🔗 <b>یوزرنیم:</b> ${escapeHtml(username)}\n` +
    `🕒 <b>زمان ثبت:</b> ${escapeHtml(ticket.created_at)}\n` +
    `📊 <b>Google Sheet:</b> ${sheetLine}\n\n` +
    `📝 <b>شرح مشکل:</b>\n${escapeHtml(ticket.problem)}\n\n` +
    `برای پاسخ به کاربر از این دستور استفاده کنید:\n<code>/reply ${escapeHtml(ticket.id)} متن پاسخ شما</code>`;

  for (const adminId of adminIds(env)) {
    await sendMessage(env, adminId, text, { reply_markup: adminTicketKeyboard(ticket.id) }).catch(() => null);
  }
}

async function finalizeTicket(env, message, session, problemText) {
  const userId = message.from.id;
  const ticket = await createTicket(env, {
    user_id: userId,
    chat_id: message.chat.id,
    username: message.from.username || "",
    telegram_full_name: userFullName(message.from),
    ...session.data,
    problem: problemText
  });
  await setTicketCooldown(env, userId, ticket.id);

  let sheetResult = { ok: false, error: "ارسال به Google Sheet انجام نشد." };
  try {
    sheetResult = await appendTicketToGoogleSheet(env, ticket);
    ticket.sheet_status = sheetResult.ok ? "sent" : "skipped";
    ticket.updated_at = nowStr(env);
    await saveTicket(env, ticket);
  } catch (err) {
    sheetResult = { ok: false, error: String(err.message || err) };
    ticket.sheet_status = "failed";
    ticket.sheet_error = sheetResult.error;
    ticket.updated_at = nowStr(env);
    await saveTicket(env, ticket);
    console.error("Google Sheet error", err);
  }

  await notifyAdmins(env, ticket, sheetResult);
  await clearSession(env, userId);

  const packageLine = ticket.package_name ? `\n📦 پکیج: ${escapeHtml(ticket.package_name)}` : "";
  const successTitle = ticket.request_type === "خرید پکیج" ? "درخواست خرید شما با موفقیت ثبت شد." : "درخواست شما با موفقیت ثبت شد.";
  await sendMessage(
    env,
    message.chat.id,
    `✅ <b>${successTitle}</b>\n\n🆔 کد تیکت شما: <code>${escapeHtml(ticket.id)}</code>${packageLine}\n🏢 نام مجموعه: ${escapeHtml(ticket.company_name)}\n📱 موبایل قرارداد: ${escapeHtml(ticket.contract_phone)}\n🌐 دامین سایت: ${escapeHtml(ticket.site_domain || "-")}\n\nبرای پیگیری، از منوی اصلی گزینه «🧾 پیگیری تیکت» را بزنید.`,
    { reply_markup: mainKeyboard() }
  );
}

async function handleSession(env, message, session) {
  const text = (message.text || "").trim();
  const userId = message.from.id;

  if (text === "❌ انصراف") {
    await clearSession(env, userId);
    await sendMessage(env, message.chat.id, "❌ عملیات لغو شد.", { reply_markup: mainKeyboard() });
    return;
  }

  if (session.state === COMPANY_NAME) {
    if (text.length < 2) {
      await sendMessage(env, message.chat.id, "نام مجموعه خیلی کوتاه است. لطفاً نام مجموعه را کامل‌تر وارد کنید.");
      return;
    }
    session.data.company_name = text;
    session.state = CONTRACT_PHONE;
    await saveSession(env, userId, session);
    await sendMessage(env, message.chat.id, "📱 لطفاً <b>شماره موبایل ثبت‌شده در قرارداد</b> را وارد کنید:\nمثال: 09123456789", { reply_markup: cancelKeyboard() });
    return;
  }

  if (session.state === CONTRACT_PHONE) {
    const clean = normalizeDigits(text).replace(/[\s\-()]/g, "");
    if (!/^0?9\d{9}$/.test(clean)) {
      await sendMessage(env, message.chat.id, "شماره موبایل معتبر نیست. لطفاً شماره موبایل ثبت‌شده در قرارداد را شبیه 09123456789 وارد کنید.");
      return;
    }
    session.data.contract_phone = clean.startsWith("0") ? clean : `0${clean}`;
    session.state = SITE_DOMAIN;
    await saveSession(env, userId, session);
    await sendMessage(env, message.chat.id, `🌐 لطفاً فقط دامین سایت خود را وارد کنید

فقط نام خام دامین را بنویسید؛ بدون https، بدون www، بدون پسوند مثل .com یا .ir، بدون نقطه و بدون آندرلاین.
مثال صحیح: Test`, { reply_markup: cancelKeyboard() });
    return;
  }

  if (session.state === SITE_DOMAIN) {
    const domain = normalizeDomainLabel(text);
    if (!isValidDomainLabel(domain)) {
      await sendMessage(env, message.chat.id, `دامین واردشده معتبر نیست. لطفاً فقط نام خام دامین را وارد کنید.

✅ مثال صحیح: Test
❌ مثال اشتباه: test.com / www.test / https://test.com / test_site`);
      return;
    }
    session.data.site_domain = domain;
    session.state = PROBLEM;
    await saveSession(env, userId, session);
    await sendMessage(env, message.chat.id, "📝 لطفاً مشکل را کامل بنویسید:\nمثلاً: پنل باز نمی‌شود / پرداخت ثبت نشده / پیامک ارسال نمی‌شود / خطا دریافت می‌کنم", { reply_markup: cancelKeyboard() });
    return;
  }

  if (session.state === PROBLEM) {
    if (text.length < 8) {
      await sendMessage(env, message.chat.id, "توضیح مشکل خیلی کوتاه است. لطفاً کمی کامل‌تر بنویسید.");
      return;
    }

    const ticket = await createTicket(env, {
      user_id: userId,
      chat_id: message.chat.id,
      username: message.from.username || "",
      telegram_full_name: userFullName(message.from),
      ...session.data,
      problem: text
    });
    await setTicketCooldown(env, userId, ticket.id);

    let sheetResult = { ok: false, error: "ارسال به Google Sheet انجام نشد." };
    try {
      sheetResult = await appendTicketToGoogleSheet(env, ticket);
      ticket.sheet_status = sheetResult.ok ? "sent" : "skipped";
      ticket.updated_at = nowStr(env);
      await saveTicket(env, ticket);
    } catch (err) {
      sheetResult = { ok: false, error: String(err.message || err) };
      ticket.sheet_status = "failed";
      ticket.sheet_error = sheetResult.error;
      ticket.updated_at = nowStr(env);
      await saveTicket(env, ticket);
      console.error("Google Sheet error", err);
    }

    await notifyAdmins(env, ticket, sheetResult);
    await clearSession(env, userId);
    await sendMessage(
      env,
      message.chat.id,
      `✅ <b>درخواست شما با موفقیت ثبت شد.</b>\n\n🆔 کد تیکت شما: <code>${escapeHtml(ticket.id)}</code>\n🏢 نام مجموعه: ${escapeHtml(ticket.company_name)}\n📱 موبایل قرارداد: ${escapeHtml(ticket.contract_phone)}\n🌐 دامین سایت: ${escapeHtml(ticket.site_domain || "-")}\n\nبرای پیگیری، از منوی اصلی گزینه «🧾 پیگیری تیکت» را بزنید.`,
      { reply_markup: mainKeyboard() }
    );
    return;
  }

  if (session.state === TRACK_TICKET) {
    const ticketId = text.toUpperCase();
    const ticket = await getTicket(env, ticketId);
    if (!ticket) {
      await sendMessage(env, message.chat.id, "تیکتی با این کد پیدا نشد. لطفاً کد را دوباره بررسی کنید.");
      return;
    }
    if (Number(ticket.user_id) !== Number(userId) && !isAdmin(env, userId)) {
      await clearSession(env, userId);
      await sendMessage(env, message.chat.id, "این تیکت متعلق به حساب تلگرام شما نیست.", { reply_markup: mainKeyboard() });
      return;
    }
    await clearSession(env, userId);
    const responseLine = ticket.admin_response ? escapeHtml(ticket.admin_response) : "هنوز پاسخی از سمت پشتیبانی ثبت نشده است.";
    await sendMessage(
      env,
      message.chat.id,
      `🧾 <b>وضعیت تیکت</b>\n\n🆔 کد تیکت: <code>${escapeHtml(ticket.id)}</code>\n🏢 نام مجموعه: ${escapeHtml(ticket.company_name || "-")}\n📱 موبایل قرارداد: ${escapeHtml(ticket.contract_phone || "-")}\n🌐 دامین سایت: ${escapeHtml(ticket.site_domain || "-")}\n📌 وضعیت: ${escapeHtml(STATUS_LABELS[ticket.status] || ticket.status)}\n🕒 ثبت: ${escapeHtml(ticket.created_at)}\n🔄 آخرین بروزرسانی: ${escapeHtml(ticket.updated_at)}\n\n💬 <b>آخرین پاسخ پشتیبانی:</b>\n${responseLine}`,
      { reply_markup: mainKeyboard() }
    );
  }
}

async function adminPanel(env, message) {
  if (!isAdmin(env, message.from.id)) return sendMessage(env, message.chat.id, "شما دسترسی ادمین ندارید.");
  const ids = await kvGetJson(env, "tickets:index", []);
  if (!ids.length) return sendMessage(env, message.chat.id, "هنوز تیکتی ثبت نشده است.");
  const tickets = (await Promise.all(ids.slice(0, 10).map((id) => getTicket(env, id)))).filter(Boolean);
  const lines = ["🛡 <b>پنل ادمین - آخرین تیکت‌ها</b>"];
  for (const t of tickets) {
    lines.push(`\n🆔 <code>${escapeHtml(t.id)}</code>\n🏢 ${escapeHtml(t.company_name || "-")} | 📱 ${escapeHtml(t.contract_phone || "-")} | 🌐 ${escapeHtml(t.site_domain || "-")}\nوضعیت: ${escapeHtml(STATUS_LABELS[t.status] || t.status)} | Sheet: ${escapeHtml(t.sheet_status || "-")}\nثبت: ${escapeHtml(t.created_at)}`);
  }
  lines.push("\nدستورات کاربردی:\n<code>/ticket کد_تیکت</code>\n<code>/reply کد_تیکت متن پاسخ</code>\n<code>/close کد_تیکت</code>\n<code>/open</code>");
  return sendMessage(env, message.chat.id, lines.join("\n"));
}

async function adminOpen(env, message) {
  if (!isAdmin(env, message.from.id)) return sendMessage(env, message.chat.id, "شما دسترسی ادمین ندارید.");
  const ids = await kvGetJson(env, "tickets:index", []);
  const tickets = (await Promise.all(ids.slice(0, 50).map((id) => getTicket(env, id)))).filter((t) => t && t.status === "open").slice(0, 15);
  if (!tickets.length) return sendMessage(env, message.chat.id, "تیکت باز وجود ندارد.");
  const lines = ["🟡 <b>تیکت‌های باز</b>"];
  for (const t of tickets) lines.push(`\n<code>${escapeHtml(t.id)}</code> | ${escapeHtml(t.company_name || "-")} | ${escapeHtml(t.contract_phone || "-")} | ${escapeHtml(t.site_domain || "-")}`);
  return sendMessage(env, message.chat.id, lines.join("\n"));
}

async function adminTicketDetail(env, message, args) {
  if (!isAdmin(env, message.from.id)) return sendMessage(env, message.chat.id, "شما دسترسی ادمین ندارید.");
  if (!args[0]) return sendMessage(env, message.chat.id, "فرمت درست: /ticket T-260625-4832");
  const ticket = await getTicket(env, args[0]);
  if (!ticket) return sendMessage(env, message.chat.id, "تیکت پیدا نشد.");
  const username = ticket.username ? `@${ticket.username}` : "ندارد";
  const text =
    "📋 <b>جزئیات تیکت</b>\n\n" +
    `🆔 <code>${escapeHtml(ticket.id)}</code>\n` +
    `🏢 نام مجموعه: ${escapeHtml(ticket.company_name || "-")}\n` +
    `📱 موبایل قرارداد: ${escapeHtml(ticket.contract_phone || "-")}\n` +
    `🌐 دامین سایت: ${escapeHtml(ticket.site_domain || "-")}\n` +
    `👤 نام تلگرام: ${escapeHtml(ticket.telegram_full_name || "-")}\n` +
    `🔗 یوزرنیم: ${escapeHtml(username)}\n` +
    `📌 وضعیت: ${escapeHtml(STATUS_LABELS[ticket.status] || ticket.status)}\n` +
    `📊 Google Sheet: ${escapeHtml(ticket.sheet_status || "-")}\n` +
    `🕒 ثبت: ${escapeHtml(ticket.created_at)}\n` +
    `🔄 بروزرسانی: ${escapeHtml(ticket.updated_at)}\n\n` +
    `📝 شرح مشکل:\n${escapeHtml(ticket.problem || "-")}\n\n` +
    `💬 پاسخ ادمین:\n${ticket.admin_response ? escapeHtml(ticket.admin_response) : "ثبت نشده"}\n\n` +
    `برای پاسخ:\n<code>/reply ${escapeHtml(ticket.id)} متن پاسخ</code>`;
  await sendMessage(env, message.chat.id, text, { reply_markup: adminTicketKeyboard(ticket.id) });
}

async function adminReply(env, message, args) {
  if (!isAdmin(env, message.from.id)) return sendMessage(env, message.chat.id, "شما دسترسی ادمین ندارید.");
  if (args.length < 2) return sendMessage(env, message.chat.id, "فرمت درست:\n/reply T-260625-4832 متن پاسخ");
  const ticketId = args[0].toUpperCase();
  const response = args.slice(1).join(" ").trim();
  const ticket = await getTicket(env, ticketId);
  if (!ticket) return sendMessage(env, message.chat.id, "تیکت پیدا نشد.");
  ticket.admin_response = response;
  ticket.status = "in_progress";
  ticket.updated_at = nowStr(env);
  await saveTicket(env, ticket);
  await sendMessage(env, ticket.chat_id || ticket.user_id, `💬 <b>پاسخ پشتیبانی برای تیکت شما</b>\n\n🆔 کد تیکت: <code>${escapeHtml(ticketId)}</code>\n\n${escapeHtml(response)}`).catch(() => null);
  return sendMessage(env, message.chat.id, "✅ پاسخ برای کاربر ارسال و در تیکت ذخیره شد.");
}

async function adminClose(env, message, args) {
  if (!isAdmin(env, message.from.id)) return sendMessage(env, message.chat.id, "شما دسترسی ادمین ندارید.");
  if (!args[0]) return sendMessage(env, message.chat.id, "فرمت درست: /close T-260625-4832");
  const ticket = await getTicket(env, args[0]);
  if (!ticket) return sendMessage(env, message.chat.id, "تیکت پیدا نشد.");
  ticket.status = "closed";
  ticket.updated_at = nowStr(env);
  await saveTicket(env, ticket);
  await sendMessage(env, ticket.chat_id || ticket.user_id, `✅ تیکت <code>${escapeHtml(ticket.id)}</code> بسته شد.`).catch(() => null);
  return sendMessage(env, message.chat.id, "✅ تیکت بسته شد.");
}

async function handleCommand(env, message) {
  const parts = (message.text || "").trim().split(/\s+/);
  const cmd = parts[0].split("@")[0].toLowerCase();
  const args = parts.slice(1);
  if (cmd === "/start") return start(env, message);
  if (cmd === "/admin") return adminPanel(env, message);
  if (cmd === "/open") return adminOpen(env, message);
  if (cmd === "/ticket") return adminTicketDetail(env, message, args);
  if (cmd === "/reply") return adminReply(env, message, args);
  if (cmd === "/close") return adminClose(env, message, args);
  return sendMessage(env, message.chat.id, "گزینه موردنظر را از منوی پایین انتخاب کنید. برای شروع دوباره /start را بزنید.", { reply_markup: mainKeyboard() });
}

async function handleMessage(env, message) {
  if (!message.from || !message.chat) return;
  if (message.text?.startsWith("/")) return handleCommand(env, message);

  const text = (message.text || "").trim();
  const session = await getSession(env, message.from.id);
  if (session?.state) return handleSession(env, message, session);

  if (text === "📩 ثبت درخواست پشتیبانی") return startTicket(env, message);
  if (text === "🧾 پیگیری تیکت") return trackStart(env, message);
  if (text === "📚 سوالات متداول") return faq(env, message);
  if (text === "📞 تماس با پشتیبانی") return contact(env, message);
  if (text === "پکیج های فروش کیوبار") return packagesMenu(env, message);

  return sendMessage(env, message.chat.id, "گزینه موردنظر را از منوی پایین انتخاب کنید. برای شروع دوباره /start را بزنید.", { reply_markup: mainKeyboard() });
}

async function handleCallback(env, callbackQuery) {
  await answerCallback(env, callbackQuery.id);
  const data = callbackQuery.data || "";
  const message = callbackQuery.message;

  if (FAQ_ITEMS[data]) {
    const [title, answer] = FAQ_ITEMS[data];
    return tg(env, "editMessageText", {
      chat_id: message.chat.id,
      message_id: message.message_id,
      text: `${escapeHtml(title)}\n\n${escapeHtml(answer)}`,
      parse_mode: "HTML"
    });
  }

  if (data.startsWith("status|")) {
    if (!isAdmin(env, callbackQuery.from.id)) return sendMessage(env, message.chat.id, "شما دسترسی ادمین ندارید.");
    const [, ticketId, status] = data.split("|");
    if (!STATUS_LABELS[status]) return;
    const ticket = await getTicket(env, ticketId);
    if (!ticket) return sendMessage(env, message.chat.id, "تیکت پیدا نشد.");
    ticket.status = status;
    ticket.updated_at = nowStr(env);
    await saveTicket(env, ticket);
    await sendMessage(env, message.chat.id, `وضعیت تیکت ${escapeHtml(ticketId)} به ${escapeHtml(STATUS_LABELS[status])} تغییر کرد.`);
    await sendMessage(env, ticket.chat_id || ticket.user_id, `🔄 <b>وضعیت تیکت شما تغییر کرد</b>\n\n🆔 کد تیکت: <code>${escapeHtml(ticketId)}</code>\n📌 وضعیت جدید: ${escapeHtml(STATUS_LABELS[status])}`).catch(() => null);
  }
}

async function handleUpdate(env, update) {
  if (update.message) return handleMessage(env, update.message);
  if (update.callback_query) return handleCallback(env, update.callback_query);
}


async function testGoogleSheetFromWorker(request, env) {
  const url = new URL(request.url);
  const key = url.searchParams.get("key") || "";
  const expectedSecret = envValue(env, "WEBHOOK_SECRET");
  if (!expectedSecret || key !== expectedSecret) return new Response("Forbidden", { status: 403 });

  const testTicket = {
    id: `TEST-${Date.now()}`,
    created_at: nowStr(env),
    company_name: "تست اتصال گوگل شیت",
    contract_phone: "09120000000",
    site_domain: "test",
    request_type: "تست",
    package_name: "CORE",
    problem: "این ردیف فقط برای تست اتصال ربات به Google Sheet ساخته شده است.",
    status: "open",
    telegram_full_name: "Cloudflare Test",
    username: "",
    user_id: "0",
    chat_id: "0"
  };

  try {
    const result = await appendTicketToGoogleSheet(env, testTicket);
    return new Response(JSON.stringify({ ok: true, message: "Google Sheet test row sent.", result }, null, 2), {
      status: 200,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err.message || err) }, null, 2), {
      status: 500,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  }
}

async function setupWebhookFromWorker(request, env) {
  const url = new URL(request.url);
  const key = url.searchParams.get("key") || "";
  const expectedSecret = envValue(env, "WEBHOOK_SECRET");
  if (!expectedSecret || key !== expectedSecret) return new Response("Forbidden", { status: 403 });

  const webhookUrl = `${url.origin}/webhook`;
  const result = await tg(env, "setWebhook", {
    url: webhookUrl,
    secret_token: expectedSecret,
    drop_pending_updates: true,
    allowed_updates: ["message", "callback_query"]
  });

  return new Response(JSON.stringify({ ok: true, webhook_url: webhookUrl, telegram: result }, null, 2), {
    status: 200,
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}

async function webhookInfoFromWorker(request, env) {
  const url = new URL(request.url);
  const key = url.searchParams.get("key") || "";
  const expectedSecret = envValue(env, "WEBHOOK_SECRET");
  if (!expectedSecret || key !== expectedSecret) return new Response("Forbidden", { status: 403 });

  const result = await tg(env, "getWebhookInfo", {});
  return new Response(JSON.stringify(result, null, 2), { status: 200, headers: { "content-type": "application/json; charset=utf-8" } });
}

async function deleteWebhookFromWorker(request, env) {
  const url = new URL(request.url);
  const key = url.searchParams.get("key") || "";
  const expectedSecret = envValue(env, "WEBHOOK_SECRET");
  if (!expectedSecret || key !== expectedSecret) return new Response("Forbidden", { status: 403 });

  const result = await tg(env, "deleteWebhook", { drop_pending_updates: true });
  return new Response(JSON.stringify(result, null, 2), { status: 200, headers: { "content-type": "application/json; charset=utf-8" } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/" && request.method === "GET") {
      return new Response("Telegram Support Bot Worker is running.", { status: 200 });
    }

    if (url.pathname === "/setup-webhook" && request.method === "GET") return setupWebhookFromWorker(request, env);
    if (url.pathname === "/webhook-info" && request.method === "GET") return webhookInfoFromWorker(request, env);
    if (url.pathname === "/delete-webhook" && request.method === "GET") return deleteWebhookFromWorker(request, env);
    if (url.pathname === "/test-sheet" && request.method === "GET") return testGoogleSheetFromWorker(request, env);

    if (url.pathname !== "/webhook") return new Response("Not found", { status: 404 });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

    const expectedSecret = envValue(env, "WEBHOOK_SECRET");
    const gotSecret = request.headers.get("X-Telegram-Bot-Api-Secret-Token") || "";
    if (expectedSecret && gotSecret !== expectedSecret) return new Response("Forbidden", { status: 403 });

    try {
      const update = await request.json();
      await handleUpdate(env, update);
      return new Response("OK", { status: 200 });
    } catch (err) {
      console.error(err);
      return new Response("OK", { status: 200 });
    }
  }
};
