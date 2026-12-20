import { safeEqual, randomString, rateLimit, adminAuth } from "../../_lib/security.js";
// Cloudflare Pages Function — Montage newsletter API
// Routes (same origin): /api/newsletter/*
//   POST /api/newsletter/subscribe        { email, name? }
//   GET  /api/newsletter/admin/list       (header x-admin-key)
//   POST /api/newsletter/admin/send        (header x-admin-key) { subject, heading, body_html, test_to? }
//
// Reuses the same Google OAuth env vars as the booking system:
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, GMAIL_SENDER
//   NEWSLETTER_ADMIN_KEY  -> secret to protect list/send
//   SITE_URL              -> https://montageevents.my
//   DB                    -> D1 binding

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

export async function onRequest(context) {
  const { request, env, params } = context;
  const route = params.route || [];
  const head = route[0] || "";
  const sub = route[1] || "";
  const method = request.method.toUpperCase();

  try {
    if (method === "POST" && head === "subscribe") return handleSubscribe(request, env);
    if (method === "POST" && head === "lead") return handleLead(request, env, context);
    if (method === "POST" && head === "click") return handleClick(request, env);
    if (method === "POST" && head === "admin" && sub === "chatted") return handleChatted(request, env);
    if (method === "GET" && head === "admin" && sub === "enquiries") return handleEnquiriesList(request, env);
    if (method === "GET" && head === "admin" && sub === "leads") return handleLeadsList(request, env);
    if (method === "GET" && head === "admin" && sub === "list") return handleList(request, env);
    if (method === "POST" && head === "admin" && sub === "send") return handleSend(request, env);
    if (method === "POST" && head === "admin" && sub === "preview") return handlePreview(request, env);
    return json({ detail: "Not found" }, 404);
  } catch (err) {
    return json({ detail: err.message || "Server error" }, 500);
  }
}

// ─── Subscribe ──────────────────────────────────────────────
async function handleSubscribe(request, env) {
  if (!(await rateLimit(env, request, "sub", 10, 600))) return json({ detail: "Too many requests. Please try again later." }, 429);
  let body;
  try { body = await request.json(); } catch { return json({ detail: "Invalid request" }, 400); }
  const email = String(body.email || "").trim().toLowerCase();
  const name = String(body.name || "").trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return json({ detail: "Please enter a valid email" }, 400);

  try {
    await env.DB.prepare(
      `INSERT INTO newsletter_subscribers (email, name, status, created_at)
       VALUES (?, ?, 'active', ?)
       ON CONFLICT(email) DO UPDATE SET status='active', name=excluded.name`
    ).bind(email, name, new Date().toISOString()).run();
  } catch (e) {
    return json({ detail: "Could not subscribe right now" }, 500);
  }
  return json({ ok: true, message: "You're subscribed!" });
}


// ─── Lead capture (name + phone + email + consent) ──────────
// Every website enquiry is stored as its own row (web_enquiries) with a short
// reference code that is also put into the WhatsApp message, so the team can
// match "Ref MTG-7K2P" in WhatsApp to the details captured here. Jojo is
// emailed instantly. The older `leads` table still gets upserted (newsletter).
const REF_RE = /^MTG-[A-Z0-9]{4,8}$/;
const SOURCE_LABELS = {
  website_contact: "Contact form",
  hero_whatsapp: "Hero button (WhatsApp to Book)",
  floating_whatsapp: "Floating WhatsApp button",
  service_whatsapp: "Service card (WhatsApp)",
  contact_phone: "Contact section phone link",
};
const clip = (v, n) => String(v || "").trim().slice(0, n);

async function ensureEnquiryTable(env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS web_enquiries (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       ref TEXT, name TEXT, phone TEXT, email TEXT, event_type TEXT, message TEXT,
       source TEXT, page TEXT, device TEXT, country TEXT, kind TEXT,
       status TEXT DEFAULT 'new', notified INTEGER DEFAULT 0, chatted INTEGER DEFAULT 0, created_at TEXT
     )`
  ).run();
}

function deviceKind(request) {
  return /mobile|android|iphone|ipad/i.test(request.headers.get("user-agent") || "") ? "mobile" : "desktop";
}

async function handleLead(request, env, context) {
  if (!(await rateLimit(env, request, "lead", 10, 600))) return json({ detail: "Too many requests. Please try again later." }, 429);
  let body;
  try { body = await request.json(); } catch { return json({ detail: "Invalid request" }, 400); }
  const name = clip(body.name, 80);
  const email = clip(body.email, 120).toLowerCase();
  const phone = clip(body.phone, 30);
  const consent = !!body.consent;
  const source = clip(body.source || "website", 40);
  const eventType = clip(body.event_type, 80);
  const message = clip(body.message, 1500);
  const page = clip(body.page, 120);
  const ref = REF_RE.test(String(body.ref || "")) ? String(body.ref) : "MTG-" + randomString(5, "ABCDEFGHJKLMNPQRSTUVWXYZ23456789");

  if (!name) return json({ detail: "Please enter your name" }, 400);
  if (!phone || phone.replace(/[^0-9]/g, "").length < 8) return json({ detail: "Please enter a valid phone number" }, 400);
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return json({ detail: "Please enter a valid email" }, 400);
  if (!consent) return json({ detail: "Please tick the consent box so we can contact you" }, 400);

  const now = new Date().toISOString();
  const country = (request.cf && request.cf.country) || "";
  let rowId = null;
  try {
    await ensureEnquiryTable(env);
    const existing = await env.DB.prepare(`SELECT id FROM web_enquiries WHERE ref = ? LIMIT 1`).bind(ref).first();
    if (existing) {
      await env.DB.prepare(
        `UPDATE web_enquiries SET name=?, phone=?, email=?, event_type=?, message=?, kind='lead', status='new' WHERE id=?`
      ).bind(name, phone, email, eventType, message, existing.id).run();
      rowId = existing.id;
    } else {
      const r = await env.DB.prepare(
        `INSERT INTO web_enquiries (ref, name, phone, email, event_type, message, source, page, device, country, kind, status, notified, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'lead', 'new', 0, ?)`
      ).bind(ref, name, phone, email, eventType, message, source, page, deviceKind(request), country, now).run();
      rowId = r && r.meta && r.meta.last_row_id;
    }

    // keep the legacy leads table + newsletter list in step
    await env.DB.prepare(
      `INSERT INTO leads (phone, name, email, consent, source, event_type, message, status, created_at)
       VALUES (?, ?, ?, 1, ?, ?, ?, 'new', ?)
       ON CONFLICT(phone) DO UPDATE SET name=excluded.name, email=excluded.email, consent=1,
         source=excluded.source, event_type=excluded.event_type, message=excluded.message`
    ).bind(phone, name, email, source, eventType, message, now).run();
    if (email) {
      await env.DB.prepare(
        `INSERT INTO newsletter_subscribers (email, name, status, created_at)
         VALUES (?, ?, 'active', ?)
         ON CONFLICT(email) DO UPDATE SET status='active', name=excluded.name`
      ).bind(email, name, now).run();
    }
  } catch (e) {
    return json({ detail: "Could not save right now. Please try again." }, 500);
  }

  // Tell Jojo straight away (doesn't delay the visitor)
  const notify = notifyNewEnquiry(env, { ref, name, phone, email, eventType, message, source, page, country, device: deviceKind(request), now, rowId });
  if (context && context.waitUntil) context.waitUntil(notify); else await notify;

  return json({ ok: true, ref, message: "Thank you! We'll be in touch soon." });
}

// Funnel logging. action "open" = they clicked a WhatsApp button (row created);
// "skip" = they went straight to WhatsApp without giving details.
async function handleClick(request, env) {
  if (!(await rateLimit(env, request, "click", 60, 600))) return json({ ok: true });
  let body;
  try { body = await request.json(); } catch { return json({ detail: "Invalid request" }, 400); }
  const ref = REF_RE.test(String(body.ref || "")) ? String(body.ref) : "";
  if (!ref) return json({ detail: "Bad ref" }, 400);
  const action = body.action === "skip" ? "skip" : "open";
  try {
    await ensureEnquiryTable(env);
    const existing = await env.DB.prepare(`SELECT id, kind FROM web_enquiries WHERE ref = ? LIMIT 1`).bind(ref).first();
    if (existing) {
      if (action === "skip" && existing.kind !== "lead") await env.DB.prepare(`UPDATE web_enquiries SET kind='skip', status='skipped' WHERE id=?`).bind(existing.id).run();
    } else {
      await env.DB.prepare(
        `INSERT INTO web_enquiries (ref, name, phone, email, event_type, message, source, page, device, country, kind, status, notified, created_at)
         VALUES (?, '', '', '', ?, '', ?, ?, ?, ?, ?, ?, 0, ?)`
      ).bind(ref, clip(body.event_type, 80), clip(body.source || "website", 40), clip(body.page, 120), deviceKind(request),
        (request.cf && request.cf.country) || "", action === "skip" ? "skip" : "click", action === "skip" ? "skipped" : "click_only", new Date().toISOString()).run();
    }
  } catch { /* non-critical */ }
  return json({ ok: true });
}

// Admin: tick a ref once Jojo sees "Ref MTG-XXXX" in a WhatsApp chat
async function handleChatted(request, env) {
  if (!await checkAdmin(request, env)) return json({ detail: "Unauthorized" }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ detail: "Invalid request" }, 400); }
  const ref = String(body.ref || "").trim().toUpperCase().replace(/\s+/g, "");
  if (!REF_RE.test(ref)) return json({ detail: "That doesn't look like a code (example: MTG-7K2P)" }, 400);
  await ensureEnquiryTable(env);
  const r = await env.DB.prepare(`UPDATE web_enquiries SET chatted=? WHERE ref=?`).bind(body.chatted === false ? 0 : 1, ref).run();
  if (!r.meta || !r.meta.changes) return json({ detail: "No website click found with that code" }, 404);
  return json({ ok: true });
}

const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function notifyNewEnquiry(env, e) {
  try {
    if (!env.GOOGLE_REFRESH_TOKEN || !env.GMAIL_SENDER) return;
    const to = env.LEAD_NOTIFY_EMAIL || env.GMAIL_SENDER;
    const token = await getGoogleAccessToken(env);
    const digits = e.phone.replace(/[^0-9]/g, "");
    const wa = "https://wa.me/" + (digits.startsWith("0") ? "6" + digits : digits);
    const when = new Date(e.now).toLocaleString("en-GB", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" });
    const row = (k, v) => v ? `<tr>
<td style="padding:10px 16px 10px 0;border-top:1px solid #eceef2;color:#6b7280;font-size:13px;width:110px;vertical-align:top">${k}</td>
<td style="padding:10px 0;border-top:1px solid #eceef2;color:#111827;font-size:15px;font-weight:600;vertical-align:top">${esc(v)}</td></tr>` : "";
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f8">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;font-family:Arial,Helvetica,sans-serif">
<tr><td style="background:#0A0A14;padding:22px 28px">
  <div style="color:#00F0FF;font-size:11px;letter-spacing:3px;font-weight:bold">MONTAGE EVENTS</div>
  <div style="color:#ffffff;font-size:22px;font-weight:bold;margin-top:6px">New website enquiry</div>
</td></tr>
<tr><td style="padding:24px 28px 8px">
  <div style="font-size:20px;font-weight:bold;color:#111827">${esc(e.name)}</div>
  <div style="font-size:15px;color:#374151;margin-top:4px">${esc(e.phone)}${e.eventType ? " &nbsp;&middot;&nbsp; " + esc(e.eventType) : ""}</div>
  <div style="margin-top:14px;display:inline-block;background:#eef9ff;border:1px solid #bfe7f5;color:#0b5b73;border-radius:8px;padding:6px 12px;font-size:13px">
    WhatsApp reference: <b style="letter-spacing:1px">${esc(e.ref)}</b>
  </div>
</td></tr>
<tr><td style="padding:8px 28px 4px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-top:8px">
  ${row("Details", e.message)}${row("Email", e.email)}${row("Came from", SOURCE_LABELS[e.source] || e.source)}${row("Page", e.page)}${row("Device", e.device)}${row("Country", e.country)}${row("Time (MYT)", when)}
  </table>
</td></tr>
<tr><td align="center" style="padding:20px 28px 30px">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="#25D366" style="border-radius:999px">
    <a href="${wa}" style="display:inline-block;padding:14px 32px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:20px;font-weight:bold;color:#06210f;text-decoration:none;border-radius:999px">WhatsApp ${esc(e.name)}</a>
  </td></tr></table>
  <div style="margin-top:14px;font-size:12px;color:#9ca3af">Their chat to you will include "${esc(e.ref)}". Paste it in Admin &rarr; Newsletter &rarr; WhatsApp clicks to mark them as messaged.</div>
</td></tr>
</table></td></tr></table></body></html>`;
    const ok = await sendGmail(env, token, {
      to,
      subject: `New website enquiry: ${e.name}${e.eventType ? " - " + e.eventType : ""} (${e.ref})`,
      html,
    });
    if (ok && e.rowId) await env.DB.prepare(`UPDATE web_enquiries SET notified=1 WHERE id=?`).bind(e.rowId).run();
  } catch (err) {
    console.error("enquiry notify", err.message);
  }
}

// ─── Admin: website enquiries (leads + anonymous WhatsApp clicks) ──
async function handleEnquiriesList(request, env) {
  if (!await checkAdmin(request, env)) return json({ detail: "Unauthorized" }, 401);
  await ensureEnquiryTable(env);
  const { results } = await env.DB.prepare(
    `SELECT ref, name, phone, email, event_type, message, source, page, device, country, kind, status, notified, chatted, created_at
     FROM web_enquiries ORDER BY id DESC LIMIT 500`
  ).all();
  return json({ enquiries: results || [], count: (results || []).length });
}

// ─── Admin: view leads (view-only, no export endpoint) ──────
async function handleLeadsList(request, env) {
  if (!await checkAdmin(request, env)) return json({ detail: "Unauthorized" }, 401);
  const { results } = await env.DB.prepare(
    `SELECT phone, name, email, source, event_type, message, status, created_at FROM leads ORDER BY created_at DESC`
  ).all();
  return json({ leads: results || [], count: (results || []).length });
}

// ─── Admin: list subscribers ────────────────────────────────
async function checkAdmin(request, env) {
  return adminAuth(env, request, env.NEWSLETTER_ADMIN_KEY);
}

async function handleList(request, env) {
  if (!await checkAdmin(request, env)) return json({ detail: "Unauthorized" }, 401);
  const { results } = await env.DB.prepare(
    `SELECT email, name, status, created_at FROM newsletter_subscribers
     WHERE status='active' ORDER BY created_at DESC`
  ).all();
  return json({ subscribers: results || [], count: (results || []).length });
}


// ─── Admin: render preview HTML (no send) ───────────────────
async function handlePreview(request, env) {
  if (!await checkAdmin(request, env)) return json({ detail: "Unauthorized" }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ detail: "Invalid request" }, 400); }
  const heading = String(body.heading || "").trim();
  const bodyHtml = String(body.body_html || "").trim();
  const posterUrl = String(body.poster_url || "").trim();
  const html = wrapTemplate(env, heading, bodyHtml, posterUrl);
  return json({ html });
}

// ─── Admin: send newsletter to all active subscribers ───────
async function handleSend(request, env) {
  if (!await checkAdmin(request, env)) return json({ detail: "Unauthorized" }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ detail: "Invalid request" }, 400); }

  const subject = String(body.subject || "").trim();
  const heading = String(body.heading || "").trim();
  const bodyHtml = String(body.body_html || "").trim();
  const posterUrl = String(body.poster_url || "").trim();
  if (!subject || !bodyHtml) return json({ detail: "subject and body_html are required" }, 400);

  // recipients: either a single test address, or all active subscribers
  let recipients = [];
  if (body.test_to) {
    const list = Array.isArray(body.test_to) ? body.test_to : [body.test_to];
    recipients = list.map((e) => String(e).trim().toLowerCase()).filter(Boolean);
  } else {
    const { results } = await env.DB.prepare(
      `SELECT email FROM newsletter_subscribers WHERE status='active'`
    ).all();
    recipients = (results || []).map((r) => r.email);
  }
  if (!recipients.length) return json({ detail: "No subscribers to send to" }, 400);

  const token = await getGoogleAccessToken(env);
  const html = wrapTemplate(env, heading, bodyHtml, posterUrl);

  // Gmail sends one message; we BCC everyone so addresses stay private.
  // For large lists we chunk into batches of 50 BCC per message.
  const chunkSize = 50;
  let sent = 0;
  const errors = [];
  for (let i = 0; i < recipients.length; i += chunkSize) {
    const chunk = recipients.slice(i, i + chunkSize);
    try {
      const ok = await sendGmail(env, token, {
        to: env.GMAIL_SENDER,   // visible To = ourselves
        bcc: chunk,             // everyone hidden in BCC
        subject,
        html,
      });
      if (ok) sent += chunk.length; else errors.push(`batch ${i / chunkSize}: send failed`);
    } catch (e) {
      errors.push(`batch ${i / chunkSize}: ${e.message}`);
    }
  }
  return json({ ok: errors.length === 0, recipients: recipients.length, sent, errors });
}

// ─── Email template wrapper (Montage themed) ────────────────
function wrapTemplate(env, heading, innerHtml, posterUrl) {
  const site = env.SITE_URL || "https://montageevents.my";
  const logo = "https://pub-b849c3b830534eeea60b6844defeeb9f.r2.dev/images/montage-gold-logo.png";
  return `<body style="margin:0;padding:0;background-color:#050508;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#050508;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#0A0A12;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);">
<tr><td align="center" style="padding:36px 40px 8px 40px;">
<img src="${logo}" alt="Montage Event Management" width="200" style="display:block;width:200px;max-width:70%;height:auto;margin:0 auto;">
</td></tr>
<tr><td style="padding:14px 40px 0 40px;">
<div style="height:2px;background:linear-gradient(90deg,rgba(201,168,76,0) 0%,#C9A84C 50%,rgba(201,168,76,0) 100%);line-height:2px;font-size:0;">&nbsp;</div>
</td></tr>
${heading ? `<tr><td align="center" style="padding:28px 40px 0 40px;">
<h1 style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:30px;line-height:1.15;font-weight:800;color:#ffffff;">${heading}</h1>
</td></tr>` : ""}
${posterUrl ? `<tr><td style="padding:22px 44px 0 44px;">
<img src="${posterUrl}" alt="Montage" width="512" style="display:block;width:100%;max-width:512px;height:auto;border-radius:12px;margin:0 auto;">
</td></tr>` : ""}
<tr><td style="padding:22px 44px 8px 44px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#c8c8d0;">
${innerHtml}
</td></tr>
<tr><td align="center" style="padding:22px 44px 6px 44px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" style="border-radius:999px;background-color:#00F0FF;">
<a href="${site}" target="_blank" style="display:inline-block;padding:14px 36px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:#04141a;text-decoration:none;border-radius:999px;">Visit montageevents.my &nbsp;&rarr;</a>
</td></tr></table>
</td></tr>
<tr><td style="padding:20px 44px 6px 44px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#14141f;border-radius:12px;">
<tr><td style="padding:20px 24px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.7;color:#d8d8de;">
<span style="color:#B8FF2D;">WhatsApp:</span> <a href="https://wa.me/60133446521" style="color:#ffffff;text-decoration:none;">+60 13-344 6521</a><br>
<span style="color:#00F0FF;">Email:</span> <a href="mailto:jojo@montageevents.my" style="color:#ffffff;text-decoration:none;">jojo@montageevents.my</a><br>
<span style="color:#FF2DD4;">Website:</span> <a href="${site}" style="color:#ffffff;text-decoration:none;">montageevents.my</a>
</td></tr></table>
</td></tr>
<tr><td style="padding:24px 40px 34px 40px;">
<div style="height:1px;background-color:rgba(255,255,255,0.08);line-height:1px;font-size:0;margin-bottom:16px;">&nbsp;</div>
<p style="margin:0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#66666e;">
Montage Event Management &middot; Shah Alam, Selangor, Malaysia<br>
<a href="${site}" style="color:#C9A84C;text-decoration:none;">montageevents.my</a></p>
<p style="margin:12px 0 0 0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#44444c;">
You're receiving this because you subscribed or visited us at an event.</p>
</td></tr>
</table>
</td></tr></table>
</body>`;
}

// ─── Gmail send (multi-recipient BCC) ───────────────────────
// RFC 2047: non-ASCII characters in a subject must be encoded or Gmail shows them garbled
function encodeSubject(s) {
  if (/^[\x20-\x7e]*$/.test(s)) return s;
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return `=?UTF-8?B?${btoa(bin)}?=`;
}

async function sendGmail(env, token, msg) {
  const headers =
    `From: Montage Events <${env.GMAIL_SENDER}>\r\n` +
    `To: ${msg.to}\r\n` +
    (msg.bcc && msg.bcc.length ? `Bcc: ${msg.bcc.join(", ")}\r\n` : "") +
    `Subject: ${encodeSubject(msg.subject)}\r\n` +
    `MIME-Version: 1.0\r\n` +
    `Content-Type: text/html; charset=UTF-8\r\n\r\n`;
  const raw = b64urlFromString(headers + msg.html);
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ raw }),
  });
  return res.ok;
}

// ─── Google OAuth (same refresh token as bookings) ──────────
async function getGoogleAccessToken(env) {
  const body = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    refresh_token: env.GOOGLE_REFRESH_TOKEN,
    grant_type: "refresh_token",
  });
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });
  const j = await res.json();
  if (!j.access_token) throw new Error("Google token error: " + JSON.stringify(j));
  return j.access_token;
}

function b64urlFromBytes(bytes) {
  let bin = "";
  for (const byte of bytes) bin += String.fromCharCode(byte);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlFromString(str) {
  return b64urlFromBytes(new TextEncoder().encode(str));
}
