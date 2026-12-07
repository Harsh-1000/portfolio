// Loads the Cloudflare mail function and checks its replies without sending mail. Run: node tests/hire.test.mjs
import fs from "node:fs"; import assert from "node:assert/strict";
const src = fs.readFileSync(new URL("../functions/api/hire.js", import.meta.url), "utf8");
const fn = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
const post = body => fn.onRequestPost({ env: {}, request: new Request("http://x/api/hire", { method: "POST", body }) });
assert.equal((await fn.onRequestGet({ env: {} })).status, 200);
assert.equal((await post("not json")).status, 400);
assert.equal((await post(JSON.stringify({ name: "Rita", email: "bad", message: "A long enough message" }))).status, 400);
assert.equal((await post(JSON.stringify({ name: "Rita", email: "rita@example.com", message: "A long enough message" }))).status, 503);
console.log("mail function: all checks passed");
