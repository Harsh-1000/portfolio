/* ENGINE: retrieval-grounded answering over data/knowledge.js.
   answer(question) -> { kind, text, sources, action, mode }
     kind: "answer" | "outside" | "how" | "greeting" | "empty" */
(function (root) {
  const Emb = root.KageEmbedders;
  const CFG = () => root.KAGE_CONFIG;
  const LINES = () => root.KAGE_LINES;
  const cos = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

  const Engine = {
    ready: false, mode: "local", embedder: null, local: null, chunks: [], vectors: [], docs: [],

    async init() {
      const cfg = CFG();
      this.chunks = root.KAGE_KB || [];
      // two views of each chunk: its "signature" (title, tags, sample questions) and its full text
      this.keys = this.chunks.map(c => [c.title, c.tags, (c.questions || []).join(" ")].join(". "));
      this.docs = this.chunks.map((c, i) => this.keys[i] + ". " + c.answer);
      this.local = new Emb.LocalEmbedder(); this.local.fit(this.docs.concat(this.keys));
      this.embedder = this.local; this.mode = "local";
      if (cfg.embedding.provider === "remote" && cfg.embedding.endpoint) {
        try {
          const remote = new Emb.RemoteEmbedder(cfg.embedding.endpoint, cfg.embedding.timeoutMs);
          const all = await remote.embed(this.docs.concat(this.keys)); const n = this.docs.length;
          this.vectors = all.slice(0, n); this.keyVectors = all.slice(n); this.embedder = remote; this.mode = "remote";
        } catch (e) { console.warn("[kage] remote embeddings failed, using local", e); this.embedder = this.local; }
      }
      if (this.mode === "local") { this.vectors = await this.local.embed(this.docs); this.keyVectors = await this.local.embed(this.keys); }
      this.ready = true; return this;
    },

    /* Ranked chunks for a question. */
    async retrieve(q) {
      const qv = (await this.embedder.embed([q]))[0];
      const qw = new Set(Emb.words(q));
      return this.chunks.map((c, i) => {
        let score = Math.max(cos(qv, this.keyVectors[i]), 0.9 * cos(qv, this.vectors[i]));
        if (this.mode === "local") {
          // keyword coverage: how much of the question (weighted by rarity) this chunk mentions.
          // Rescues short keyword questions ("cgpa?") and damps pure n-gram noise.
          const cw = new Set(Emb.words(this.docs[i]));
          let have = 0, total = 0;
          qw.forEach(w => { const wt = this.local.idf.get("w:" + w) ?? this.local.maxIdf; total += wt; if (cw.has(w)) have += wt; });
          const coverage = total ? have / total : 0;
          score = have === 0 ? score * 0.4 : Math.max(score, 0.5 * coverage) + 0.3 * score;
        }
        return { chunk: c, score };
      }).sort((a, b) => b.score - a.score);
    },

    async answer(raw, opts) {
      const q = (raw || "").trim(); const cfg = CFG(), L = LINES();
      if (!q) return { kind: "empty", text: "" };
      const low = q.toLowerCase();
      if (/^(hi|hello|hey|yo|namaste|hola)\b/.test(low) && low.split(/\s+/).length <= 3) return { kind: "greeting", text: L.greeting };
      if (/\bhow\b.*\b(you|kage|bot)\b.*\b(work|works|function|built|made|trained|run)\b|\bexplain (yourself|how you)\b/.test(low)) return { kind: "secret", text: L.secret, sources: [] };
      if (!this.ready) await this.init();
      const ranked = await this.retrieve(q);
      const top = ranked.slice(0, cfg.retrieval.topK);
      const found = top.length && top[0].score >= cfg.retrieval.minScore;
      // The model sees Harsh's whole profile on the server, so it also takes questions retrieval cannot match.
      const o = opts || {}, reply = cfg.generator.endpoint ? await this.generate(o.prompt || q, o.history || []) : null;
      if (reply) return { kind: "answer", text: reply, sources: [], action: found ? top[0].chunk.action || null : null, mode: "model" };
      if (!found) return { kind: "outside", text: L.outside, sources: [] };
      const sources = top.filter(t => t.score >= cfg.retrieval.minScore).map(t => ({ id: t.chunk.id, title: t.chunk.title, score: +t.score.toFixed(2) }));
      return { kind: "answer", text: top[0].chunk.answer, sources, action: top[0].chunk.action || null, mode: "retrieval" };
    },

    /* The model behind /api/chat: POST { question, history } -> { reply }. Returns null if unavailable. */
    async generate(question, history) {
      const g = CFG().generator; const ac = new AbortController(); const t = setTimeout(() => ac.abort(), g.timeoutMs);
      try {
        const r = await fetch(g.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ac.signal, body: JSON.stringify({ question, history }) });
        if (!r.ok) return null; const j = await r.json(); return (j.reply || "").trim() || null;
      } catch (e) { return null; } finally { clearTimeout(t); }
    },

    status() {
      const g = CFG().generator;
      return { embeddings: this.mode === "remote" ? "remote embeddings" : "local embeddings (in your browser)", generator: g.endpoint ? g.modelName : "none (quotes the best match)" };
    }
  };
  root.KageEngine = Engine;
  if (typeof module !== "undefined") module.exports = Engine;
})(typeof window !== "undefined" ? window : globalThis);
