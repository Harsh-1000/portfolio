/* BOT CONFIG: how Kage finds and phrases answers.

   Pipeline:  question -> embed -> cosine similarity vs resume chunks -> (optional small model) -> answer
   With both endpoints empty, everything runs in the browser (no server, no cost).

   embedding.endpoint  POST { texts: string[] }                -> { vectors: number[][] }
   generator.endpoint  POST { question, context: string[], system } -> { reply: string }
   Plug in your own models by filling the endpoints below; nothing else needs to change. */
window.KAGE_CONFIG = {
  embedding: {
    provider: "local",         // "local" = built-in hashed n-gram vectors, "remote" = your embedding API
    endpoint: "",              // e.g. "https://your-host/embed"
    timeoutMs: 6000
  },
  generator: {
    endpoint: "",              // e.g. "https://your-host/chat"  (your small fine-tuned model)
    modelName: "harsh-qwen2.5-lora",
    timeoutMs: 8000
  },
  retrieval: {
    topK: 3,
    minScore: 0.22,            // below this cosine score Kage says "outside what I know"
    showSources: true          // show "from: <resume section>" under each answer
  },
  typingSpeed: 14              // ms per 3 characters; 0 = instant
};
