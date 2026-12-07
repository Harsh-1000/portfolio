// Loads the Cloudflare mail function and checks its replies without sending mail. Run: node tests/hire.test.mjs
import fs from "node:fs"; import assert from "node:assert/strict";
const src = fs.readFileSync(new URL("../functions/api/hire.js", import.meta.url), "utf8");
const fn = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
const post = body => fn.onRequestPost({ env: {}, request: new Request("http://x/api/hire", { method: "POST", body }) });
assert.equal((await fn.onRequestGet({ env: {} })).status, 200);
assert.equal((await post("not json")).status, 400);
assert.equal((await post(JSON.stringify({ name: "Rita", email: "bad", message: "A long enough message" }))).status, 400);
assert.equal((await post(JSON.stringify({ name: "Rita", email: "rita@example.com", message: "A long enough message" }))).status, 503);
// success path with a stubbed Resend call: nothing is really sent
let sent; globalThis.fetch = async (_, o) => { sent = JSON.parse(o.body); return new Response("{}", { status: 200 }); };
const send = env => fn.onRequestPost({ env, request: new Request("http://x/api/hire", { method: "POST", body: JSON.stringify({ name: "Rita <b>", email: "rita@example.com", message: "<script>x</script> long enough" }) }) });
const env = { RESEND_API_KEY: "test", MAIL_TO: "owner@example.com" };
assert.equal((await send(env)).status, 200); assert.equal(sent.cc, undefined);
assert.ok(!sent.html.includes("<script>") && !sent.html.includes("Rita <b>"), "visitor input is escaped");
await send({ ...env, MAIL_FROM: "hello@example.com" }); assert.deepEqual(sent.cc, ["rita@example.com"]);
if (process.env.PREVIEW) fs.writeFileSync(process.env.PREVIEW, sent.html.replace("https://harshwithai.com/assets/", new URL("../assets/", import.meta.url).href));
console.log("mail function: all checks passed");
