/* EMBEDDERS: turn text into vectors so we can compare meaning with cosine similarity.
   - LocalEmbedder: no server. Hashes words + character trigrams into a fixed-size TF-IDF vector.
   - RemoteEmbedder: calls your own embedding API (see config/bot.config.js).
   Both expose: embed(texts: string[]) -> Promise<Float32Array[]> (L2-normalised, so dot product = cosine). */
(function (root) {
  const STOP = new Set("the a an is are was were of to in on for and or what which who how does did do he his him her me about tell can you your with has have at it this that any some please give show know i we us be been being my our their there here also just from as by where when why would should could much anyone".split(" "));
  const SYN = { cert: "certification", certs: "certification", certificate: "certification", certificates: "certification", credential: "certification", credentials: "certification", job: "work", jobs: "work", employer: "work", company: "work", cv: "resume", award: "award", awards: "award", prize: "award", studied: "education", study: "education", college: "education", university: "education", degree: "education", school: "education", built: "build", created: "build", develop: "build", developed: "build", hire: "hire", hiring: "hire", hired: "hire", recruit: "hire", email: "contact", mail: "contact", reach: "contact", phone: "contact", js: "javascript", ts: "typescript", nodejs: "node", llm: "model", llms: "model", ai: "ai" };

  function stem(w) { return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w; }
  function words(text) {
    return text.toLowerCase().replace(/[^a-z0-9.+# ]+/g, " ").split(/\s+/)
      .filter(w => w && !STOP.has(w)).map(w => SYN[w] || w).map(stem);
  }
  function fnv(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function features(text) {
    const out = [];
    for (const w of words(text)) {
      out.push(["w:" + w, 1]);
      const p = "^" + w + "$";
      for (let i = 0; i + 3 <= p.length; i++) out.push(["c:" + p.slice(i, i + 3), 0.35]);
    }
    return out;
  }
  const DIM = 2048;

  class LocalEmbedder {
    constructor() { this.name = "local hashed n-gram embeddings"; this.idf = new Map(); this.maxIdf = 1; }
    fit(texts) {
      const df = new Map();
      texts.forEach(t => new Set(features(t).map(f => f[0])).forEach(k => df.set(k, (df.get(k) || 0) + 1)));
      this.idf = new Map(); const n = texts.length;
      df.forEach((c, k) => this.idf.set(k, Math.log(1 + n / c)));
      this.maxIdf = Math.log(1 + n);
    }
    vec(text) {
      const v = new Float32Array(DIM);
      for (const [k, w] of features(text)) {
        const h = fnv(k), idx = h % DIM, sign = (h >>> 11) & 1 ? 1 : -1;
        v[idx] += sign * w * (this.idf.get(k) ?? this.maxIdf);
      }
      let n = 0; for (let i = 0; i < DIM; i++) n += v[i] * v[i];
      n = Math.sqrt(n) || 1; for (let i = 0; i < DIM; i++) v[i] /= n;
      return v;
    }
    async embed(texts) { return texts.map(t => this.vec(t)); }
  }

  class RemoteEmbedder {
    constructor(endpoint, timeoutMs) { this.name = "remote embeddings"; this.endpoint = endpoint; this.timeoutMs = timeoutMs || 6000; }
    async embed(texts) {
      const ac = new AbortController(); const t = setTimeout(() => ac.abort(), this.timeoutMs);
      try {
        const r = await fetch(this.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts }), signal: ac.signal });
        if (!r.ok) throw new Error("embed " + r.status);
        const j = await r.json();
        return j.vectors.map(a => { const v = Float32Array.from(a); let n = 0; for (const x of v) n += x * x; n = Math.sqrt(n) || 1; for (let i = 0; i < v.length; i++) v[i] /= n; return v; });
      } finally { clearTimeout(t); }
    }
  }

  const api = { LocalEmbedder, RemoteEmbedder, words };
  root.KageEmbedders = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
