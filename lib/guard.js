// Protects /api/hire: strict send limits (D1) and a check that the message is about work (Workers AI embeddings).
export const LIMITS = {
  attempt: { max: 8, hours: 1 },   // submissions per visitor, including rejected ones
  ip:      { max: 2, hours: 24 },  // mails per visitor
  email:   { max: 1, hours: 24 },  // mails to one CC address
  all:     { max: 20, hours: 24 }, // mails in total
  chat:    { max: 25, hours: 1 },  // Kage questions per visitor
  chatall: { max: 150, hours: 24 } // Kage questions in total; past the free AI allowance Kage falls back to resume matching
};

// Reserves one slot. A single statement, so two requests at once cannot both take the last one.
export async function take(db, kind, value) {
  const { max, hours } = LIMITS[kind];
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  const key = kind + ":" + [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
  const now = Date.now();
  const r = await db.prepare("INSERT INTO hits (k, ts) SELECT ?1, ?2 WHERE (SELECT COUNT(*) FROM hits WHERE k = ?1 AND ts > ?3) < ?4")
    .bind(key, now, now - hours * 3600e3, max).run();
  return r.meta.changes === 1 ? { key, ts: now } : null;
}
export const release = (db, slot) => db.prepare("DELETE FROM hits WHERE k = ? AND ts = ?").bind(slot.key, slot.ts).run();

// Obvious junk that needs no model: keyboard mashing, almost no words, link dumps.
export function looksJunk(message) {
  const words = message.match(/[\p{L}\p{M}]{2,}/gu) || [];
  return words.length < 3 || /(\p{L})\1{5,}/u.test(message) || (message.match(/https?:\/\/|www\./gi) || []).length > 2;
}

export const RELEVANT = [
  "We want to hire you to build an AI agent for our company.",
  "I have a freelance project: a chatbot with RAG over our documents.",
  "Can you build an MCP server or backend API for us?",
  "We have a job opening for a backend engineer and would like to talk to you.",
  "I am a recruiter with a role that matches your profile. Are you available for an interview?",
  "Need help with AWS infrastructure and automation. What are your rates?",
  "I saw your portfolio and would like to discuss working together or collaborating.",
  "I have a question about one of your projects and your experience."
];
export const UNRELATED = [
  "Buy cheap products now, limited time discount offer, click this link.",
  "We offer SEO services, backlinks and guaranteed first page ranking for your website.",
  "Earn money fast with crypto investment, double your profit.",
  "You have won a lottery prize, send your bank details.",
  "I love you, will you go on a date with me?",
  "You are stupid and useless, this is an insult.",
  "What is the weather today? Tell me a joke or a recipe.",
  "test test hello this is just random text asdf qwerty"
];

const MODEL = "@cf/baai/bge-m3"; // multilingual, so Hindi and Hinglish work too
const cos = (a, b) => { let d = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return d / Math.sqrt(x * y); };

export async function score(ai, message) {
  const { data } = await ai.run(MODEL, { text: [message, ...RELEVANT, ...UNRELATED] });
  const sims = data.slice(1).map(v => cos(data[0], v));
  return { relevant: Math.max(...sims.slice(0, RELEVANT.length)), unrelated: Math.max(...sims.slice(RELEVANT.length)) };
}

// Closer to work messages than to junk. Thresholds were set from sample messages; adjust if real ones get blocked.
export async function isRelevant(ai, message) {
  const s = await score(ai, message);
  return s.relevant >= 0.48 && s.relevant > s.unrelated;
}
