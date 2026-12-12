/* SITE CONFIG: contact details, resume files and the section list Kage walks through. */
window.SITE_CONFIG = {
  name: "Harsh Sharma",
  email: "harshgoku001@gmail.com",
  phone: "+91 84334 96373",
  linkedin: "https://www.linkedin.com/in/harsh-sharma-181065230/",
  github: "https://github.com/Harsh-1000",
  // "sudo hire harsh": POST here. The server (server/server.js) mails Harsh from account A to account B and CCs the visitor.
  // If it can't be reached (e.g. plain static hosting) the visitor's own mail app opens instead.
  mail: { endpoint: "/api/hire" },
  resume: {
    pdf: "resume/Harsh_Sharma_Resume.pdf",       // what visitors download
    preview: "resume/Harsh_Sharma_Resume.jpg",   // what the pop-up shows (re-render if the PDF changes)
    downloadName: "Harsh_Sharma_Resume.pdf"
  },
  // Section names (used when Kage says which section you are in).
  // `path` = the real address of each section (harshwithai.com/skills). tools/build.mjs writes one page per path with its own
  // title, description and canonical link, and js/router.js keeps the address bar in step while you scroll.
  sections: [
    { id: "top",      label: "Intro",    path: "/",           title: "Harsh With AI · Harsh Sharma, AI & Backend Engineer", description: "Harsh With AI is the portfolio of Harsh Sharma, an AI and backend engineer building MCP servers, RAG pipelines, voice agents and AWS systems." },
    { id: "terminal", label: "Terminal", path: "/terminal",   title: "Ask the terminal · Harsh With AI", description: "Ask Harsh Sharma's terminal anything about his AI and backend work. It answers from his resume and projects." },
    { id: "work",     label: "Projects", path: "/projects",   title: "Projects · Harsh With AI", description: "Systems Harsh Sharma has built: a Salesforce MCP server, a voice AI sales assistant, a 200K-company data pipeline and event-driven AWS backends." },
    { id: "workshop", label: "Agents",   path: "/agents",     title: "Agents at work · Harsh With AI", description: "A small crew of AI agents shows what Harsh Sharma's systems do: MCP, RAG, voice calls, scraping, builds and evals." },
    { id: "journey",  label: "Journey",  path: "/experience", title: "Experience · Harsh With AI", description: "Harsh Sharma's experience: Application Developer at WNC Technologies, backend intern at Contata, B.Tech at GLA University, two company awards." },
    { id: "skills",   label: "Skills",   path: "/skills",     title: "Skills · Harsh With AI", description: "What Harsh Sharma works with: Node.js, TypeScript, Java, MCP servers, RAG, LLM fine-tuning, agents, AWS and Azure." },
    { id: "proof",    label: "Proof",    path: "/proof",      title: "Certifications and awards · Harsh With AI", description: "Claude Certified Architect (928/1000), Salesforce Agentforce Specialist (90.2%), two WNC awards, 300+ LeetCode problems, TCS CodeVita global rank 532." },
    { id: "contact",  label: "Contact",  path: "/contact",    title: "Contact · Harsh With AI", description: "Have an AI system to build? Email Harsh Sharma or use the form. Agents, MCP servers, RAG, fine-tuning or the backend behind them." }
  ]
};
