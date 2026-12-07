// Checks the Cloudflare mail function with a fake mail transport: nothing is really sent. Run: node tests/hire.test.mjs
import fs from "node:fs"; import assert from "node:assert/strict"; import nodemailer from "nodemailer";
const fn = await import("../functions/api/hire.js");
let sent; nodemailer.createTransport = () => ({ sendMail: async m => { sent = m; } });
const post = (body, env = {}) => fn.onRequestPost({ env, request: new Request("http://x/api/hire", { method: "POST", body }) });
const good = JSON.stringify({ name: "Rita <b>", email: "rita@example.com", message: "<script>x</script> long enough" });
assert.equal((await fn.onRequestGet({ env: {} })).status, 200);
assert.equal((await post("not json")).status, 400);
assert.equal((await post(JSON.stringify({ name: "Rita", email: "bad", message: "A long enough message" }))).status, 400);
assert.equal((await post(good)).status, 503);
assert.equal((await post(good, { SMTP_USER: "a@example.com", SMTP_PASS: "x", MAIL_TO: "b@example.com" })).status, 200);
assert.equal(sent.to, "b@example.com"); assert.equal(sent.cc, "rita@example.com");
assert.ok(!sent.html.includes("<script>") && !sent.html.includes("Rita <b>"), "visitor input is escaped");
if (process.env.PREVIEW) fs.writeFileSync(process.env.PREVIEW, sent.html);
console.log("mail function: all checks passed");
