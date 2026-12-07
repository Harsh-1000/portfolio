// Checks the Cloudflare mail function with a fake mail transport: nothing is really sent. Run: node tests/hire.test.mjs
import fs from "node:fs"; import assert from "node:assert/strict"; import nodemailer from "nodemailer";
const fn = await import("../functions/api/hire.js");
// fake D1: applies the same "count, then insert if under the limit" rule in memory
const rows = [];
const DB = { prepare: sql => ({ bind: (...a) => ({ run: async () => {
  if (sql.startsWith("DELETE")) { const i = rows.findIndex(r => r.k === a[0] && r.ts === a[1]); if (i >= 0) rows.splice(i, 1); return { meta: { changes: 1 } }; }
  const [k, ts, since, max] = a;
  if (rows.filter(r => r.k === k && r.ts > since).length >= max) return { meta: { changes: 0 } };
  rows.push({ k, ts }); return { meta: { changes: 1 } };
} }) }) };
let sent; nodemailer.createTransport = () => ({ sendMail: async m => { sent = m; } });
const post = (body, env = {}) => fn.onRequestPost({ env, request: new Request("http://x/api/hire", { method: "POST", body }) });
const good = JSON.stringify({ name: "Rita <b>", email: "rita@example.com", message: "<script>x</script> long enough" });
assert.equal((await fn.onRequestGet({ env: {} })).status, 200);
assert.equal((await post("not json")).status, 400);
assert.equal((await post(JSON.stringify({ name: "Rita", email: "bad", message: "A long enough message" }))).status, 400);
assert.equal((await post(good)).status, 503);
const env = { SMTP_USER: "a@example.com", SMTP_PASS: "x", MAIL_TO: "b@example.com" };
assert.equal((await post(good, env)).status, 503, "no database means no sending");
const full = { ...env, DB };
assert.equal((await post(good, full)).status, 200);
assert.equal(sent.to, "b@example.com"); assert.equal(sent.cc, "rita@example.com");
assert.ok(!sent.html.includes("<script>") && !sent.html.includes("Rita <b>"), "visitor input is escaped");
assert.equal((await post(good, full)).status, 429, "one mail per address per day");
const msg = (email, message) => JSON.stringify({ name: "Rita", email, message });
assert.equal((await post(msg("c@example.com", "eeeeeeeeeeeeeeeeeeee"), full)).status, 422, "gibberish is refused");
if (process.env.PREVIEW) fs.writeFileSync(process.env.PREVIEW, sent.html);
console.log("mail function: all checks passed");
