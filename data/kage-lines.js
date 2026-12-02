/* KAGE'S PERSONALITY & RESUME-HANG LINES. Edit freely. */
window.KAGE_LINES = {
  hover: [
    "Hi, I'm Kage! Ask me about Harsh — I know his resume better than he does.",
    "Psst! Click me and ask anything about Harsh. I only bite bad regex.",
    "Yes, I'm a ninja. No, I won't cut your bugs — I'll explain how Harsh fixed them.",
    "Need a backend that makes AI useful? Wrong ninja, right portfolio.",
    "Fun fact: I run on cosine similarity and Harsh's resume, not on snacks.",
    "Stealth mode: 0%. Helpful mode: 100%. Click me to chat!",
    "Two company awards, 200K+ scraped companies, one tiny ninja. Ask away!",
    "Scroll and I jump, drag or follow your cursor — I'm basically a caffeinated shadow."
  ],
  hang: {
    text: "Psst, up here! Yes, I'm hanging upside down. Got a question about Harsh? Click me or pick a topic.",
    chips: [
      { label: "What has he built?", q: "What has Harsh built?" },
      { label: "MCP & RAG", q: "What MCP and RAG work has he done?" },
      { label: "Certifications", q: "What certifications does he have?" },
      { label: "✉ Hire Harsh", q: "sudo hire harsh" },
      { label: "How do you work?", how: true }
    ]
  },
  resumeHang: {
    text: "Psst! Hanging upside down here — you can ask any doubt if you have in this resume, if you want!",
    topics: [
      { label: "WNC Role", q: "What does Harsh do at WNC Technologies?" },
      { label: "MCP & Agents", q: "Tell me about the Salesforce MCP server" },
      { label: "ServiceActivator AWS", q: "What is ServiceActivator?" },
      { label: "200K+ Scraping & RAG", q: "Tell me about the web scraping work" },
      { label: "Contata Intern", q: "What did he do at Contata?" },
      { label: "Certifications", q: "What certifications does he have?" },
      { label: "Education & CGPA", q: "Where did he study and what is his CGPA?" },
      { label: "How Kage works", how: true }
    ]
  },
  sections: {
    top: "Hi, I'm Kage, Harsh's ninja bot! Scroll and I'll run and jump along with you. Click me to ask anything.",
    terminal: "That's Harsh's terminal. Type a question and it answers from his resume.",
    work: "These are systems Harsh built. Hover the scraping card to watch the spider crawl.",
    workshop: "The agent crew at work. Hover an agent to hear what it does.",
    journey: "Newest first: what Harsh builds now, his two awards, WNC and Contata, then where it all started.",
    skills: "Everything Harsh works with, grouped by what it is for.",
    proof: "Scores you can verify, plus two awards from his company. Hover a lantern!",
    contact: "Like what you see? Say hi to Harsh. Email works best."
  },
  greeting: "Hi! I'm Kage, Harsh's ninja bot. I answer strictly from his resume and work, so ask me anything about him.",
  outside: "That's outside what I know. I only answer from Harsh's resume and work. Try asking about his projects, skills, certifications or awards, or email him at harshgoku001@gmail.com.",
  quick: [
    { label: "What did he build?", q: "What has Harsh built?" },
    { label: "Awards", q: "What awards has he won?" },
    { label: "Education", q: "Where did he study?" },
    { label: "Certifications", q: "What certifications does he have?" },
    { label: "Why hire him?", q: "Why should we hire him?" },
    { label: "✉ sudo hire harsh", q: "sudo hire harsh" },
    { label: "How do you work?", how: true }
  ],
  how: {
    title: "How I work (Embeddings + Cosine Similarity + Small Model)",
    intro: "At first Harsh thought of training a small model on his work, vs. using an embedding model with cosine similarity. Because a resume has a limited, exact knowledge base, cosine similarity over embeddings is better — zero guessing!",
    steps: [
      ["1 · Embed question", "Your question is turned into a normalized vector (hashed word + character n-gram embeddings, or a remote embedding model)."],
      ["2 · Cosine similarity", "I compute cosine similarity against every chunk of Harsh's resume and pick the closest verified matches above threshold."],
      ["3 · Grounded answer (or small model)", "Right now I quote the top cosine-matched resume facts directly. Optionally, Harsh's small fine-tuned model (harsh-qwen2.5-lora) can phrase only those matched facts."],
      ["4 · Strict resume boundary", "If cosine similarity is too low, I refuse instead of hallucinating outside Harsh's resume."]
    ],
    why: "Why embeddings + cosine similarity over a standalone LLM? A resume's knowledge is small and fixed. Cosine retrieval keeps answers 100% faithful to the resume and updates instantly without retraining."
  }
};
