// Cloudflare Pages Function: POST /api/hire  (the "sudo hire harsh" mail).
// Sends via Resend (free tier). Secrets (Pages > Settings > Variables): RESEND_API_KEY, MAIL_TO.
// Without a verified domain Resend only delivers to the account owner's email, so set MAIL_TO to that address.
const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/;
const clean = s => String(s || "").replace(/[\r\n\u2028\u2029]+/g, " ").trim();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export const onRequestGet = ({ env }) => json(200, { configured: !!(env.RESEND_API_KEY && env.MAIL_TO) });

export async function onRequestPost({ request, env }) {
  const text = await request.text();
  if (text.length > 10e3) return json(413, { error: "Message too large." });
  let d; try { d = JSON.parse(text); } catch { return json(400, { error: "Bad request." }); }
  if (d.website) return json(200, { ok: true }); // honeypot
  const name = clean(d.name).slice(0, 80), email = clean(d.email).slice(0, 120), message = String(d.message || "").trim().slice(0, 2000);
  if (name.length < 2) return json(400, { error: "Please tell me your name." });
  if (!EMAIL.test(email)) return json(400, { error: "That email doesn't look right." });
  if (message.length < 10) return json(400, { error: "Please write a few words about what you need." });
  if (!env.RESEND_API_KEY || !env.MAIL_TO) return json(503, { error: "Mail isn't set up on the server yet." });
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Portfolio <onboarding@resend.dev>", to: [env.MAIL_TO], reply_to: email,
      subject: `[Portfolio] ${name} wants to talk`,
      text: `${name} <${email}> sent this from your portfolio:\n\n${message}\n\nReply to this mail: it goes to ${email}.`,
      html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt; sent this from your portfolio:</p><blockquote style="border-left:3px solid #e8754f;margin:0;padding:6px 14px;white-space:pre-wrap">${esc(message)}</blockquote><p style="color:#777">Reply to this mail: it goes to ${esc(email)}.</p>`
    })
  });
  if (!r.ok) { console.error("[mail] resend", r.status); return json(502, { error: "Couldn't send the mail right now." }); }
  return json(200, { ok: true });
}
