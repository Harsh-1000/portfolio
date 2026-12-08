// Unit test for js/mail.js (the "sudo hire harsh" flow). Run: node tests/mail.test.mjs
import fs from "node:fs"; import vm from "node:vm";
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log("FAIL:", m); } else console.log("ok  :", m); };
const sent = []; let reply = { ok: true, status: 200, json: async () => ({ ok: true }) };
const win = { SITE_CONFIG: { email: "harshgoku001@gmail.com", mail: { endpoint: "/api/hire" } }, document: { addEventListener() {}, querySelectorAll: () => [] }, fetch: async (u, o) => { sent.push({ u, body: JSON.parse(o.body) }); return reply; }, encodeURIComponent };
win.window = win; vm.createContext(win); vm.runInContext(fs.readFileSync(new URL("../js/mail.js", import.meta.url), "utf8"), win);
const M = win.Mail;
for (const s of ["sudo hire harsh", "/hire", "hire harsh", "I want to hire him", "send a mail", "email harsh"]) ok(M.isIntent(s), `intent: "${s}"`);
for (const s of ["Why should we hire him?", "What has Harsh built?", "How can I contact him?", "what is his email"]) ok(!M.isIntent(s), `not intent: "${s}"`);
async function run(answers, r) { if (r) reply = r; const out = []; const f = M.flow(async (t, x) => { out.push({ t, x }); }); await f.start(); for (const a of answers) await f.handle(a); return { f, out }; }
let { f, out } = await run(["Rita Recruiter", "rita@corp.com", "We have a backend AI role.", "yes"], { ok: true, status: 200, json: async () => ({ ok: true }) });
ok(sent.length === 1 && sent[0].body.name === "Rita Recruiter" && sent[0].body.email === "rita@corp.com" && sent[0].u === "/api/hire", "happy path POSTs name/email/message to /api/hire");
ok(/Sent!/.test(out.at(-1).t) && !f.active, "happy path confirms and ends");
({ f, out } = await run(["X", "Rita", "not-an-email", "rita@corp.com", "short", "A long enough message"]));
ok(out.some(o => /2\+ characters/.test(o.t)) && out.some(o => /doesn't look right/.test(o.t)) && out.some(o => /more detail/.test(o.t)), "validates name, email and message");
ok(f.active, "still waiting at the confirm step");
({ f, out } = await run(["Rita", "rita@corp.com", "A long enough message", "no"])); ok(!f.active && /nothing sent/i.test(out.at(-1).t), "answering no sends nothing");
const n = sent.length; ({ f, out } = await run(["cancel"])); ok(!f.active && sent.length === n, "cancel stops the flow");
({ f, out } = await run(["Rita", "rita@corp.com", "A long enough message", "yes"], { ok: false, status: 503, json: async () => ({ error: "Mail isn't set up on the server yet." }) }));
ok(out.at(-1).x && out.at(-1).x.mailto.startsWith("mailto:harshgoku001@gmail.com"), "503 falls back to a mailto link");
({ f, out } = await run(["Rita", "rita@corp.com", "A long enough message", "yes"], { ok: false, status: 429, json: async () => ({ error: "Too many messages" }) }));
ok(!out.at(-1).x && /Too many/.test(out.at(-1).t), "429 shows the error, no mailto fallback");
// a new question must get out of the form instead of being treated as a bad answer
for (const answers of [["what are his skills?"], ["Rita", "tell me about his projects"], ["Rita", "nope", "still wrong"], ["Rita", "rita@corp.com", "A long enough message", "what is MCP?"]]) {
  const before = sent.length; ({ f, out } = await run(answers)); ok(!f.active && sent.length === before, `leaves the form: ${answers.at(-1)}`);
}
console.log(fail ? `${fail} FAILED` : "all mail checks passed"); process.exit(fail ? 1 : 0);
