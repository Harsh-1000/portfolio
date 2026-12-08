/* KAGE CHAT: the side chat window (opened by clicking the ninja or a hang-bubble button).
   Answers come from js/bot/engine.js; wording of everything else lives in data/kage-lines.js. */
(function (root) {
  const LINES = root.KAGE_LINES, CFG = root.KAGE_CONFIG, Engine = root.KageEngine, SITE = root.SITE_CONFIG;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let panel, log, input, busy = false, open = false;
  const history = []; // last few turns, so follow-up questions make sense
  const mailFlow = root.Mail.flow(async (t, x) => { const m = addMsg("bot", esc(t).replace(/\n/g, "<br>")); if (x && x.mailto) { const a = document.createElement("a"); a.className = "kact"; a.href = x.mailto; a.textContent = "Open mail app"; m.appendChild(a); } });

  function build() {
    panel = document.createElement("section");
    panel.className = "kage-chat"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Chat with Kage");
    panel.innerHTML = `
      <div class="kc-head">
        <span class="kc-av">${root.NinjaArt ? root.NinjaArt.avatar : ""}</span>
        <div class="kc-name"><b>Kage</b><span>● Harsh's AI ninja · knows his work</span></div>
        <button type="button" class="kc-btn" data-how aria-label="How does Kage work?" title="How do I work?">ⓘ</button>
        <button type="button" class="kc-btn" data-close aria-label="Close chat">×</button>
      </div>
      <div class="kc-log" role="log" aria-live="polite" aria-label="Conversation"></div>
      <div class="kc-chips" aria-label="Quick questions"></div>
      <form class="kc-in" autocomplete="off"><label for="kageInput" style="position:absolute;left:-9999px">Ask Kage</label><input id="kageInput" placeholder="Ask Kage about Harsh…" enterkeyhint="send"><button type="submit" aria-label="Send">→</button></form>
      <p class="kc-note">AI answers can be wrong; the resume is the source of truth. To email him, type <b>sudo hire harsh</b>.</p>`;
    document.body.appendChild(panel);
    log = panel.querySelector(".kc-log"); input = panel.querySelector("input");
    const chips = panel.querySelector(".kc-chips");
    LINES.quick.forEach(ch => { const b = document.createElement("button"); b.type = "button"; b.className = "kchip"; b.textContent = ch.label; b.addEventListener("click", () => chip(ch)); chips.appendChild(b); });
    panel.querySelector("[data-close]").addEventListener("click", close);
    panel.querySelector("[data-how]").addEventListener("click", () => { addMsg("me", "How do you work?"); showHow(); });
    panel.querySelector("form").addEventListener("submit", e => { e.preventDefault(); if (busy) return; const v = input.value; input.value = ""; ask(v); });
    panel.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); close(); } });
    const here = root.Ninja && root.Ninja.where();
    addMsg("bot", LINES.greeting + (here ? `\nYou're in the ${here} section.` : ""));
  }
  const toEnd = () => { log.scrollTop = log.scrollHeight; };
  function addMsg(cls, html) { const d = document.createElement("div"); d.className = "kmsg " + cls; d.innerHTML = cls === "me" ? esc(html) : html; log.appendChild(d); toEnd(); return d; }
  const chip = ch => { if (ch.how) { addMsg("me", "How do you work?"); showHow(); } else ask(ch.q); };

  function showHow() {
    const H = LINES.how, st = Engine.status();
    addMsg("bot how", `<h4>${esc(H.title)}</h4><p>${esc(H.intro)}</p><ol>${H.steps.map(s => `<li><b>${esc(s[0])}</b>${esc(s[1])}</li>`).join("")}</ol><p class="kstat">embeddings: ${esc(st.embeddings)}<br>small model: ${esc(st.generator)}</p><p class="kwhy">${esc(H.why)}</p>`);
  }
  async function ask(raw, shown, prompt) {
    const q = (raw || "").trim(); if (!q || busy) return; busy = true; addMsg("me", shown || q);
    if (mailFlow.active || root.Mail.isIntent(q)) {
      let mine = true;
      try { if (root.Mail.isIntent(q)) await mailFlow.start(); else mine = (await mailFlow.handle(q)) !== false; } catch (e) { mailFlow.cancel(); busy = false; throw e; }
      if (mine) { busy = false; return; }
    }
    const typing = addMsg("bot", '<span class="kdots" aria-label="Kage is thinking"><i></i><i></i><i></i></span>');
    try {
      const [r] = await Promise.all([Engine.answer(q, { history, prompt }), wait(reduce ? 0 : 450)]);
      typing.remove();
      if (r.kind !== "how") { history.push({ q: prompt || q, a: r.text }); history.splice(0, history.length - 3); }
      if (r.kind === "how") { showHow(); return; }
      const m = addMsg("bot", ""), span = document.createElement("span"); m.appendChild(span);
      if (reduce || !CFG.typingSpeed) span.textContent = r.text;
      else for (let i = 0; i < r.text.length; i += 3) { span.textContent = r.text.slice(0, i + 3); toEnd(); await wait(CFG.typingSpeed); }
      if (r.kind === "answer" && CFG.retrieval.showSources && r.sources.length) { const s = document.createElement("span"); s.className = "ksrc"; s.textContent = "↳ from: " + r.sources.slice(0, 2).map(x => `${x.title} (${x.score})`).join(" · "); m.appendChild(s); }
      if (r.action === "resume") { const b = document.createElement("button"); b.type = "button"; b.className = "kact"; b.textContent = "Open resume"; b.setAttribute("data-open-resume", ""); m.appendChild(b); }
      toEnd();
    } finally { busy = false; }
  }
  function openChat(first) {
    if (!panel) build();
    open = true; panel.hidden = false;
    if (first && first.how) { addMsg("me", "How do you work?"); showHow(); } else if (first && first.hire) { if (!mailFlow.active) { addMsg("me", "sudo hire harsh"); mailFlow.start(); } } else if (first && first.q) ask(first.q);
    setTimeout(() => input.focus({ preventScroll: true }), 60);
    root.dispatchEvent(new Event("kage:open"));
  }
  function close() { open = false; if (panel) panel.hidden = true; root.dispatchEvent(new Event("kage:close")); }
  /* From the resume pop-up: the visitor selected a line and pressed "Ask". */
  function explain(text) {
    openChat(); mailFlow.cancel();
    const t = String(text).replace(/\s+/g, " ").trim();
    ask(t, `Tell me more about this from the resume: “${t.length > 140 ? t.slice(0, 140) + "…" : t}”`, `Explain this part of Harsh's resume in simple words, including what the technologies in it are: "${t.slice(0, 1200)}"`);
  }
  root.KageChat = { open: openChat, close, explain, isOpen: () => open };
})(window);
