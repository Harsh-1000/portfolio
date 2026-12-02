/* Portfolio server: serves the static site and POST /api/hire (the "sudo hire harsh" mail).
   Mail goes FROM account A (SMTP_USER) TO account B (MAIL_TO) with the visitor in CC and as Reply-To.
   Run:  npm install && cp server/.env.example server/.env  (fill it)  && npm start  ->  http://localhost:8030 */
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");

// tiny .env loader (no dotenv dependency)
try { fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/).forEach(l => { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m && !l.trim().startsWith("#") && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); }); } catch {}
const { PORT = 8030, SMTP_HOST = "smtp.gmail.com", SMTP_PORT = 465, SMTP_USER, SMTP_PASS, MAIL_TO } = process.env;
const configured = !!(SMTP_USER && SMTP_PASS && MAIL_TO);
let transporter = null;
if (configured) transporter = require("nodemailer").createTransport({ host: SMTP_HOST, port: +SMTP_PORT, secure: +SMTP_PORT === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".pdf": "application/pdf", ".ico": "image/x-icon", ".woff2": "font/woff2" };
const BLOCK = /^\/(server|node_modules|tests)(\/|$)|^\/(package(-lock)?\.json|\.gitignore|\.env.*)$/;
const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/;
const clean = s => String(s || "").replace(/[\r\n\u2028\u2029]+/g, " ").trim();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (res, code, obj) => { res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(obj)); };

// rate limits: 3 per IP per 10 min, 40 total per hour (this endpoint CCs a stranger, so keep it tight)
const hits = new Map(); let global = [];
function limited(ip) {
  const now = Date.now(); global = global.filter(t => now - t < 3600e3);
  const mine = (hits.get(ip) || []).filter(t => now - t < 600e3);
  if (mine.length >= 3 || global.length >= 40) { hits.set(ip, mine); return true; }
  mine.push(now); global.push(now); hits.set(ip, mine); return false;
}

async function hire(req, res) {
  let body = ""; let size = 0;
  for await (const ch of req) { size += ch.length; if (size > 10e3) return json(res, 413, { error: "Message too large." }); body += ch; }
  let d; try { d = JSON.parse(body); } catch { return json(res, 400, { error: "Bad request." }); }
  if (d.website) return json(res, 200, { ok: true }); // honeypot: bots fill this, pretend success
  const name = clean(d.name).slice(0, 80), email = clean(d.email).slice(0, 120), message = String(d.message || "").trim().slice(0, 2000);
  if (name.length < 2) return json(res, 400, { error: "Please tell me your name." });
  if (!EMAIL.test(email)) return json(res, 400, { error: "That email doesn't look right." });
  if (message.length < 10) return json(res, 400, { error: "Please write a few words about what you need." });
  if (!configured) return json(res, 503, { error: "Mail isn't set up on the server yet." });
  const ip = req.socket.remoteAddress || "?";
  if (limited(ip)) return json(res, 429, { error: "Too many messages from you. Please try again in a few minutes." });
  try {
    await transporter.sendMail({
      from: `"Portfolio · sudo hire harsh" <${SMTP_USER}>`, to: MAIL_TO, cc: `"${name.replace(/"/g, "")}" <${email}>`, replyTo: `"${name.replace(/"/g, "")}" <${email}>`,
      subject: `[Portfolio] ${name} wants to talk`,
      text: `${name} <${email}> sent this from your portfolio (sudo hire harsh):\n\n${message}\n\n— Reply to this mail: it goes to ${email}. They are in CC.`,
      html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt; sent this from your portfolio (<code>sudo hire harsh</code>):</p><blockquote style="border-left:3px solid #e8754f;margin:0;padding:6px 14px;white-space:pre-wrap">${esc(message)}</blockquote><p style="color:#777">Reply to this mail: it goes to ${esc(email)}. They are in CC.</p>`
    });
    json(res, 200, { ok: true });
  } catch (e) { console.error("[mail] send failed:", e.message); json(res, 502, { error: "Couldn't send the mail right now." }); }
}

http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  if (url === "/api/hire") { if (req.method === "POST") return hire(req, res); if (req.method === "GET") return json(res, 200, { configured }); return json(res, 405, { error: "POST only." }); }
  if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "Not allowed." });
  let file = path.join(ROOT, url.endsWith("/") ? url + "index.html" : url);
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT || BLOCK.test(url)) { res.writeHead(404); return res.end("Not found"); }
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
    if (req.method === "HEAD") return res.end(); fs.createReadStream(file).pipe(res);
  });
}).listen(PORT, () => console.log(`portfolio on http://localhost:${PORT}  ·  mail ${configured ? "ON (" + SMTP_USER + " → " + MAIL_TO + ")" : "OFF (fill server/.env)"}`));
