// Cloudflare Pages Function: POST /api/hire  (the "sudo hire harsh" mail).
// Gmail account A (SMTP_USER) sends to account B (MAIL_TO) with the visitor in CC.
// Secrets: SMTP_USER, SMTP_PASS (a Gmail app password), MAIL_TO. Needs nodejs_compat, the DB (D1) and AI bindings (wrangler.toml).
import nodemailer from "nodemailer";
import tls from "node:tls";
import { take, release, looksJunk, isRelevant } from "../../lib/guard.js";
const SITE = "https://harshwithai.com";
const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/;
const clean = s => String(s || "").replace(/\s+/g, " ").trim(); // \s also covers every line break
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

// We open the connection to Gmail ourselves: nodemailer would otherwise call dns.lookup, which Cloudflare lacks.
function gmailSocket(_, done) {
  const host = "smtp.gmail.com";
  const socket = tls.connect({ host, port: 465, servername: host }, () => { socket.off("error", done); done(null, { connection: socket, secured: true }); });
  socket.once("error", done);
}

// Email clients need tables and inline styles.
function template({ name, email, message }) {
  const font = "font-family:Segoe UI,Helvetica,Arial,sans-serif";
  return `<!doctype html><html><body style="margin:0;padding:0;background:#eceaf2">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eceaf2"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;${font}">
<tr><td style="background:#0d1024"><a href="${SITE}"><img src="${SITE}/assets/harshwithai-card.jpg" width="600" alt="Harsh Sharma, AI and Backend Engineer" style="display:block;width:100%;height:auto;border:0"></a></td></tr>
<tr><td style="padding:30px 32px 6px">
<div style="font-size:12px;letter-spacing:2px;color:#c95f36;font-weight:700">NEW MESSAGE &middot; SUDO HIRE HARSH</div>
<h1 style="margin:10px 0 0;font-size:23px;line-height:1.3;color:#151933">${esc(name)} wants to talk</h1>
<div style="margin-top:6px;font-size:15px"><a href="mailto:${esc(email)}" style="color:#4a4f7a">${esc(email)}</a></div>
</td></tr>
<tr><td style="padding:18px 32px">
<div style="background:#f6f4fa;border-left:4px solid #e8794f;border-radius:8px;padding:18px 20px;font-size:16px;line-height:1.6;color:#23263f;white-space:pre-wrap;word-break:break-word">${esc(message)}</div>
</td></tr>
<tr><td style="padding:0 32px 28px;font-size:14px;line-height:1.6;color:#5d6080">You are both on this mail. Use <b>Reply all</b> to continue the conversation.</td></tr>
<tr><td style="background:#0d1024;padding:22px 32px;font-size:14px;line-height:1.7;color:#a9abcc">
<div style="color:#f4e9cf;font-weight:700;font-size:16px">Harsh Sharma</div>AI &amp; Backend Engineer &middot; MCP servers, RAG, LLM agents, AWS<br>
<a href="${SITE}" style="color:#e8794f">harshwithai.com</a> &nbsp;&middot;&nbsp; <a href="https://www.linkedin.com/in/harsh-sharma-181065230/" style="color:#e8794f">LinkedIn</a> &nbsp;&middot;&nbsp; <a href="https://github.com/Harsh-1000" style="color:#e8794f">GitHub</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

export const onRequestGet = ({ env }) => json(200, { configured: !!(env.SMTP_USER && env.SMTP_PASS && env.MAIL_TO) });

export async function onRequestPost({ request, env }) {
  const text = await request.text();
  if (text.length > 10e3) return json(413, { error: "Message too large." });
  let d; try { d = JSON.parse(text); } catch { return json(400, { error: "Bad request." }); }
  if (d.website) return json(200, { ok: true }); // honeypot
  const name = clean(d.name).slice(0, 80), email = clean(d.email).slice(0, 120), message = String(d.message || "").trim().slice(0, 2000);
  if (name.length < 2) return json(400, { error: "Please tell me your name." });
  if (!EMAIL.test(email)) return json(400, { error: "That email doesn't look right." });
  if (message.length < 10) return json(400, { error: "Please write a few words about what you need." });
  if (!env.SMTP_USER || !env.SMTP_PASS || !env.MAIL_TO) return json(503, { error: "Mail isn't set up on the server yet." });
  if (!env.DB) return json(503, { error: "Mail isn't set up on the server yet." }); // never send without limits
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const tooMany = () => json(429, { error: "Sending limit reached. Please try again tomorrow, or email me directly." });
  if (!await take(env.DB, "attempt", ip)) return tooMany();
  const offTopic = () => json(422, { error: "\u26a0 This doesn't look like a work enquiry. Tell me about your project, role or question." });
  if (looksJunk(message)) return offTopic();
  // If the model is unavailable, let the message through: the limits below still apply.
  try { if (env.AI && !await isRelevant(env.AI, message)) return offTopic(); }
  catch (e) { console.error("[mail] relevance check failed:", e.message); }
  const slots = [];
  for (const [kind, value] of [["ip", ip], ["email", email.toLowerCase()], ["all", "all"]]) {
    const slot = await take(env.DB, kind, value);
    if (!slot) { for (const s of slots) await release(env.DB, s); return tooMany(); }
    slots.push(slot);
  }
  try {
    await nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, getSocket: gmailSocket, auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } }).sendMail({
      from: { name: "Harsh Sharma · Portfolio", address: env.SMTP_USER },
      to: env.MAIL_TO,
      cc: email,
      replyTo: [email, env.MAIL_TO],
      subject: `[Portfolio] ${name} wants to talk`,
      text: `${name} <${email}> sent this from harshwithai.com:\n\n${message}\n\nUse Reply all to continue the conversation.`,
      html: template({ name, email, message })
    });
  } catch (e) {
    for (const s of slots) await release(env.DB, s); // a failed send does not use up the limit
    console.error("[mail] send failed:", e.message); return json(500, { error: "Couldn't send the mail right now." }); }
  return json(200, { ok: true });
}
