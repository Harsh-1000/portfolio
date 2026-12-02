/* GLOSSARY: every word chip on the page (project tags, system-flow boxes, skills) gets explained by Kage on hover.
   Meanings: data/glossary.js (+ data/ai-terms.js for the AI & LLMs card). Phones, or the chat being open, use a small tooltip instead. */
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s).replace(/\s+/g, " ").trim().toLowerCase();
  function init() {
    const G = Object.assign({}, root.GLOSSARY || {});
    (root.AI_TERMS || []).forEach(t => { G[norm(t[0])] = t[1]; });
    // the AI & LLMs card: render its chips from the AI terms list (same order as the data file)
    const aiCard = document.querySelector(".skill-wide"), aiChips = aiCard && aiCard.querySelector("div[style*='flex-wrap']");
    if (aiChips && root.AI_TERMS) {
      aiChips.innerHTML = root.AI_TERMS.map(t => `<span class="ai-chip">${esc(t[0])}</span>`).join("");
      const hint = document.createElement("p"); hint.className = "ai-deskhint"; hint.textContent = "Hover any word and Kage will come and explain it."; aiChips.before(hint);
    }
    // find every chip: small, text-only pill or box inside the projects and skills sections
    const chips = [...document.querySelectorAll("#work span, #skills span")].filter(e => {
      if (e.children.length || e.getAttribute("aria-hidden") || e.closest(".ai-deskhint")) return false;
      const st = e.getAttribute("style") || "";
      return e.classList.contains("ai-chip") || (/padding/.test(st) && /border-radius: (8|10|999)px/.test(st) && e.textContent.trim().length < 45);
    });
    let n = 0;
    chips.forEach(c => {
      const text = G[norm(c.textContent)]; if (!text) return;
      c.classList.add("gloss"); c.dataset.gloss = text; c.tabIndex = 0; c.setAttribute("role", "button"); c.setAttribute("aria-label", c.textContent.trim() + ": " + text); n++;
    });
    const tip = document.createElement("div"); tip.className = "gloss-tip"; tip.setAttribute("role", "status"); document.body.appendChild(tip);
    const ninjaOn = () => { const l = document.getElementById("ninja-layer"); return !!(l && root.Ninja && root.Ninja.explain && getComputedStyle(l).display !== "none" && !root.KageChat.isOpen()); };
    const cardOf = c => c.closest("article") || c.closest(".skill-wide") || c.closest("#skills div[style*='border-radius: 18px']") || c.parentElement;
    let timer = 0, cur = null;
    function showTip(c) {
      tip.innerHTML = `<b>${esc(c.textContent.trim())}</b> ${esc(c.dataset.gloss)}`; tip.classList.add("show");
      const r = c.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
      tip.style.top = (r.top - h - 10 < 8 ? r.bottom + 10 : r.top - h - 10) + "px";
    }
    function talk(c, hold) {
      cur = c; clearTimeout(timer); chips.forEach(x => x.classList.toggle("on", x === c));
      if (ninjaOn()) { tip.classList.remove("show"); timer = setTimeout(() => root.Ninja.explain(c, `<b>${esc(c.textContent.trim())}</b>: ${esc(c.dataset.gloss)}`, { card: cardOf(c), hold }), hold ? 220 : 0); }
      else { showTip(c); if (!hold) timer = setTimeout(leave, 6000); }
    }
    function leave() { if (!cur && !tip.classList.contains("show")) return; /* nothing to end: do not touch Kage's other bubbles */ clearTimeout(timer); cur = null; chips.forEach(x => x.classList.remove("on")); tip.classList.remove("show"); if (root.Ninja && root.Ninja.stopExplain) root.Ninja.stopExplain(); }
    const find = e => e.target.closest && e.target.closest(".gloss");
    document.addEventListener("pointerover", e => { const c = find(e); if (c && e.pointerType === "mouse" && c !== cur) talk(c, true); });
    document.addEventListener("pointerout", e => { const c = find(e); if (c && e.pointerType === "mouse" && !(e.relatedTarget && c.contains(e.relatedTarget))) leave(); });
    document.addEventListener("focusin", e => { const c = find(e); if (c) talk(c, false); });
    document.addEventListener("focusout", e => { if (find(e)) leave(); });
    document.addEventListener("click", e => { const c = find(e); if (c && e.pointerType !== "mouse") talk(c, false); else if (!c) leave(); });
    addEventListener("scroll", () => { if (cur) leave(); }, { passive: true }); // scrolling ends an explanation; Kage goes back to following the page
    root.Glossary = { init, count: n };
  }
  root.Glossary = { init };
})(window);
