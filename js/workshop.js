/* WORKSHOP: hover/focus/tap an agent to hear what it does. Text lives in sections/workshop.html (data-say). */
(function (root) {
  function init() {
    const sec = document.querySelector(".sc-workshop"); if (!sec) return;
    const bubble = document.createElement("div"); bubble.className = "talk-bubble"; bubble.setAttribute("role", "status"); document.body.appendChild(bubble);
    let timer = 0, cur = null;
    const show = el => {
      clearTimeout(timer); cur = el; bubble.textContent = el.dataset.say; const tip = document.createElement("small"); tip.textContent = "Want to hire Harsh? Click the note, or type hire harsh"; bubble.appendChild(tip); bubble.classList.add("show");
      const r = el.getBoundingClientRect(), w = bubble.offsetWidth, h = bubble.offsetHeight;
      bubble.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
      bubble.style.top = (r.top - h - 10 < 8 ? r.bottom + 10 : r.top - h - 10) + "px";
    };
    const hide = () => { bubble.classList.remove("show"); cur = null; };
    sec.querySelectorAll(".talker").forEach(t => {
      t.addEventListener("pointerenter", () => show(t)); t.addEventListener("pointerleave", hide);
      t.addEventListener("focus", () => show(t)); t.addEventListener("blur", hide);
      t.addEventListener("click", () => { if (cur === t && matchMedia("(hover: none)").matches) hide(); else { show(t); timer = setTimeout(hide, 4200); } });
    });
    addEventListener("scroll", hide, { passive: true });
    crew(sec);
  }
  /* phones: the six agents take turns, one card at a time, each "working" while its bar fills. Auto-loops; swipe to skip. */
  function crew(sec) {
    const sc = sec.querySelector(".scene"); if (!sc || !root.Deck) return;
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const ts = [...sc.querySelectorAll(".talker")];
    const slides = ts.map((t, k) => {
      const say = t.dataset.say || "", cut = say.indexOf(": "), title = cut > 0 ? say.slice(0, cut) : say, text = cut > 0 ? say.slice(cut + 2) : "";
      const c = document.createElement("div"); c.className = "crew-card";
      const bot = t.querySelector(".bot").cloneNode(true); bot.style.width = "120px"; bot.style.height = "138px";
      c.innerHTML = `<span class="crew-n">AGENT ${k + 1} OF ${ts.length}</span>`; c.appendChild(bot);
      c.insertAdjacentHTML("beforeend", `<span class="crew-title">${esc(title)}<span class="dot">.</span><span class="dot2">.</span><span class="dot3">.</span></span><span class="crew-text">${esc(text)}</span><span class="crew-bar"><i></i></span>`);
      return c;
    });
    const el = root.Deck.create(slides, { auto: 3800, label: "The agent crew at work" }); el.classList.add("deck-crew");
    sc.after(el);
    const n = document.createElement("p"); n.className = "crew-note"; n.textContent = "they take turns · swipe to skip"; el.after(n);
  }
  root.Workshop = { init };
})(window);
