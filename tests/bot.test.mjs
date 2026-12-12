// Run: node tests/bot.test.mjs   (checks Kage answers in-scope questions and refuses out-of-scope ones)
import vm from "node:vm"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = vm.createContext({ console, setTimeout, clearTimeout, AbortController, fetch: async () => { throw new Error("offline"); } });
ctx.globalThis = ctx; ctx.window = ctx;
for (const f of ["config/bot.config.js", "data/kage-lines.js", "data/knowledge.js", "js/bot/embedders.js", "js/bot/engine.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
const E = ctx.KageEngine; await E.init();
const inScope = [
  ["What has Harsh built?", "projects"], ["Tell me about the Salesforce MCP server", "mcp"], ["does he know rag?", "rag"],
  ["What certifications does he have?", "certs"], ["Is he Claude certified?", "claude-cert"], ["what awards did he win", "awards"],
  ["where did he study", "education"], ["how can I contact him", "contact"], ["what is his email", "contact"], ["voice agent twilio", "voice"],
  ["how many companies did he scrape", "scraping"], ["what are his skills", "skills"], ["Where does he work?", "wnc"],
  ["tell me about contata", "contata"], ["why should we hire him", "hire"], ["can i download his cv", "resume"], ["lambda and sqs experience", "serviceactivator"],
  ["has he fine tuned a model", "finetune"], ["what is his cgpa", "education"], ["leetcode rank", "dsa"], ["where is he based", "location"], ["who is harsh", "about"],
  ["did he teach anyone", "training"], ["ai agents and copilots", "agents"], ["how much experience", "experience"]
];
const outScope = ["what is the weather today", "who won the cricket world cup", "write me a poem about the moon", "what is the capital of france", "tell me a joke about cats", "how do I cook pasta", "bitcoin price"];
let fail = 0;
for (const [q, id] of inScope) { const r = await E.answer(q); const ok = r.kind === "answer" && r.sources[0].id === id; if (!ok) { fail++; console.log("FAIL in-scope:", q, "->", r.kind, r.sources?.map(s => s.id + ":" + s.score).join(",")); } }
for (const q of outScope) { const r = await E.answer(q); if (r.kind !== "outside") { fail++; console.log("FAIL out-of-scope:", q, "->", r.kind, r.sources?.map(s => s.id + ":" + s.score).join(",")); } }
for (const [q, k] of [["hi", "greeting"], ["how do you work?", "secret"], ["", "empty"]]) { const r = await E.answer(q); if (r.kind !== k) { fail++; console.log("FAIL intent:", q, r.kind); } }
{ const r = await E.answer("What certifications does he have?"); if (!/https:\/\/verify\.skilljar\.com\/c\/j867juydwm4j/.test(r.text) || !/https:\/\/www\.salesforce\.com\/trailblazer\/v3hi2a6ir5tykwgema/.test(r.text)) { fail++; console.log("FAIL certs answer must carry both verify links:", r.text); } else console.log("ok  : certs answer carries both verify links"); }
console.log(fail ? `${fail} failure(s)` : `all ${inScope.length + outScope.length + 4} checks passed`); process.exit(fail ? 1 : 0);
