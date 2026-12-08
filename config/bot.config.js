/* BOT CONFIG: how Kage finds and phrases answers.

   Pipeline:  question -> embed -> cosine similarity vs resume chunks -> (optional small model) -> answer
   With both endpoints empty, everything runs in the browser (no server, no cost).

   embedding.endpoint  POST { texts: string[] }                -> { vectors: number[][] }
   generator.endpoint  POST { question, history } -> { reply: string }
   Plug in your own models by filling the endpoints below; nothing else needs to change. */
window.KAGE_CONFIG = {
  embedding: {
    provider: "local",         // "local" = built-in hashed n-gram vectors, "remote" = your embedding API
    endpoint: "",              // e.g. "https://your-host/embed"
    timeoutMs: 6000
  },
  generator: {
    endpoint: "/api/chat",     // functions/api/chat.js (Cloudflare Workers AI). Falls back to resume matching if down.
    modelName: "Llama 4 Scout (Workers AI)",
    timeoutMs: 15000
  },
  retrieval: {
    topK: 3,
    minScore: 0.22,            // below this cosine score Kage says "outside what I know"
    showSources: true          // show "from: <resume section>" under each answer
  },
  typingSpeed: 14              // ms per 3 characters; 0 = instant
};
