/* TERMINAL: the CRT "harsh-code" screen. Types answers from the same engine Kage uses. */
(function (root) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CMDS = { "/projects": "What has Harsh built?", "/skills": "What are his skills?", "/experience": "How much experience does he have?", "/certs": "What certifications does he have?", "/awards": "What awards has he won?", "/contact": "How can I contact him?", whoami: "Who is Harsh?", "cat resume.md": "Who is Harsh?" };
  const HELP = "/projects  /skills  /experience  /certs  /awards  /contact  /howbuilt  /resume  /clear\nsudo hire harsh   email Harsh from here (you get a CC)\nOr just ask in plain English.";
  const CHIPS = /^(What has Harsh built\?|Why should we hire him\?|\/certs|\/howbuilt|sudo hire harsh|What has he built\?|\/contact)$/i;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function mount(input) {
    if (input.__live) return; input.__live = true;
    const col = input.closest("div[style*='flex-direction: column']");
    const spacer = [...col.children].find(c => c.tagName === "DIV" && /flex:\s*1(\s|;|$)/.test(c.getAttribute("style") || "") && !c.textContent.trim());
    if (!spacer) return;
    const sub = col.clientWidth < 500 ? "padding-left:14px" : "";
    const keep = c => c.style.position === "absolute" || c.querySelector("input,button") || /space-between|flex;/.test(c.getAttribute("style") || "") || c === spacer || c.querySelector("span[style*='border-radius: 999px']");
    const lines = () => [...col.children].filter(c => c.tagName === "DIV" && !keep(c));
    function trim() { let g = 80; while (col.scrollHeight > col.clientHeight + 1 && g--) { const l = lines(); if (l.length <= 2) break; l[1].remove(); } } // keep the welcome box
    const add = (txt, cls, extra) => { const d = document.createElement("div"); d.className = "term-line " + cls + (extra ? " " + extra : ""); if (sub && extra) d.style.cssText = sub; d.textContent = txt; col.insertBefore(d, spacer); trim(); return d; };
    async function type(text) {
      const d = document.createElement("div"); d.className = "term-line"; d.innerHTML = '<span class="t-co">⏺ </span>'; const b = document.createElement("span"); d.appendChild(b); col.insertBefore(d, spacer);
      if (reduce) { b.textContent = text; trim(); return d; }
      for (let i = 0; i < text.length; i += 3) { b.textContent = text.slice(0, i + 3); trim(); await wait(12); }
      return d;
    }
    /* "thinking" line while the model answers, like Claude Code: a spinning glyph, a changing verb and a timer */
    const GLYPH = ["·", "✢", "✳", "∗", "✻", "✽"], VERBS = ["Retrieving", "Embedding", "Cogitating", "Reading his resume", "Pondering", "Asking Llama", "Connecting dots", "Ninja-ing"];
    function think() {
      const d = document.createElement("div"); d.className = "term-line t-think";
      d.innerHTML = '<span class="t-glyph"></span> <span class="t-verb"></span> <span class="t-dim t-time"></span>';
      const g = d.querySelector(".t-glyph"), v = d.querySelector(".t-verb"), tm = d.querySelector(".t-time");
      col.insertBefore(d, spacer); trim();
      const t0 = Date.now(); let i = 0, vi = Math.floor(Math.random() * VERBS.length);
      const paint = () => { g.textContent = GLYPH[i % GLYPH.length]; v.textContent = VERBS[vi % VERBS.length] + "…"; tm.textContent = "(" + Math.floor((Date.now() - t0) / 1000) + "s)"; };
      paint();
      if (reduce) return () => d.remove();
      const a = setInterval(() => { i++; paint(); }, 140), b = setInterval(() => { vi++; }, 1800);
      return () => { clearInterval(a); clearInterval(b); d.remove(); };
    }
    const mailFlow = root.Mail.flow(async (t, x) => { await type(t); if (x && x.mailto) location.href = x.mailto; });
    const hist = []; let hi = 0, busy = false;
    async function ask(raw) {
      const q = raw.trim(); if (!q || busy) return; busy = true; hist.push(q); hi = hist.length;
      try {
        const low = q.toLowerCase();
        if (low === "/clear") { lines().slice(1).forEach(l => l.remove()); return; }
        add("> " + q, "t-you");
        if (mailFlow.active && !root.Mail.isIntent(q) && (await mailFlow.handle(q)) !== false) return;
        if (root.Mail.isIntent(q)) { await wait(reduce ? 0 : 300); await mailFlow.start(); return; }
        if (low === "/help" || low === "help" || low === "?") { add(HELP, "t-dim", "term-sub"); return; }
        if (low === "/resume") { add("⎿ opening resume", "t-dim", "term-sub"); root.Resume.open(); return; }
        if (low === "ls") { add("about.md  projects/  skills.md  certs.md  contact.md", "t-tool"); return; }
        const query = CMDS[low] || (low === "/howbuilt" ? "how do you work" : q);
        const key = (query.match(/[a-z]{4,}/gi) || ["query"]).slice(0, 2).join(" ").toLowerCase();
        add(`⏺ Search(knowledge/ · "${key}")`, "t-tool");
        const stopThink = think();
        let r; try { [r] = await Promise.all([root.KageEngine.answer(query), wait(reduce ? 0 : 450)]); } finally { stopThink(); }
        if (r.kind === "how") {
          add("⎿ how I work", "t-dim", "term-sub");
          await type("I find the closest facts about Harsh with embeddings, then an AI model on Cloudflare writes the answer using his profile and general tech knowledge. Click the ninja, then ⓘ, for the full walkthrough."); return;
        }
        add(`⎿ ${r.sources && r.sources.length ? r.sources.length + " match" + (r.sources.length > 1 ? "es" : "") : "no matches"}`, "t-dim", "term-sub");
        if (r.mode === "model") add(`⏺ Ask(${root.KAGE_CONFIG.generator.modelName})`, "t-tool");
        await type(r.text);
        if (r.action === "resume") root.Resume.open();
      } finally { busy = false; }
    }
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") { const v = input.value; input.value = ""; ask(v); }
      if (e.key === "ArrowUp" && hist.length) { e.preventDefault(); hi = Math.max(0, hi - 1); input.value = hist[hi]; }
      if (e.key === "ArrowDown" && hist.length) { e.preventDefault(); hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; }
    });
    const send = input.parentElement.querySelector("button[aria-label='Send']");
    if (send) send.addEventListener("click", () => { const v = input.value; input.value = ""; ask(v); });
    input.__ask = ask;
  }
  /* shrine <-> CRT (inline zoom, never covers the page) */
  function stack() {
    const st = document.getElementById("termStack"); if (!st) return;
    const shrine = st.querySelector(".scene-shrine"), crt = st.querySelector(".scene-crt");
    const settle = () => setTimeout(() => root.dispatchEvent(new Event("scenes:layout")), reduce ? 0 : 1300);
    function enter() { if (st.classList.contains("in")) return; st.classList.add("in"); shrine.setAttribute("aria-hidden", "true"); crt.removeAttribute("aria-hidden"); settle(); setTimeout(() => { const i = crt.querySelector(".term-input"); if (i) i.focus({ preventScroll: true }); }, reduce ? 0 : 1000); }
    function exit() { if (!st.classList.contains("in")) return; st.classList.remove("in"); crt.setAttribute("aria-hidden", "true"); shrine.removeAttribute("aria-hidden"); settle(); }
    st.addEventListener("click", e => { if (e.target.closest("[data-enter-terminal]")) enter(); else if (e.target.closest("[data-exit-terminal]")) exit(); });
    st.addEventListener("keydown", e => { if (e.key === "Escape" && st.classList.contains("in")) { e.stopPropagation(); exit(); } });
    addEventListener("keydown", e => {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test((e.target || {}).tagName || "")) return;
      const r = st.getBoundingClientRect(), visible = r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4;
      if ((e.key === "e" || e.key === "E") && visible) enter();
    });
    root.Terminal.enter = enter; root.Terminal.exit = exit;
  }
  function init() {
    stack();
    document.querySelectorAll(".term-input").forEach(mount);
    document.querySelector(".sc-terminal").addEventListener("click", e => {
      const chip = e.target.closest("button,span"); if (!chip) return;
      const t = (chip.textContent || "").replace(/\s+/g, " ").trim();
      if (!CHIPS.test(t)) return;
      const scene = chip.closest(".scene"), input = scene && scene.querySelector(".term-input");
      if (input && input.__ask) input.__ask(t);
    });
  }
  root.Terminal = { init, enter() {}, exit() {}, ask(q) { const i = [...document.querySelectorAll(".term-input")].find(x => x.offsetParent); if (i && i.__ask) i.__ask(q); } };
})(window);
