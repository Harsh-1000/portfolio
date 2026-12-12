/* DECK: a small swipeable card carousel for phones (one card at a time, dots, optional auto-loop).
   Used by the proof hall (lanterns) and the agent workshop (crew). Desktop keeps the big illustrated scenes; CSS hides the deck there.
   Deck.create(slides, { auto: ms, label }) -> element. The visible card gets class "on" so its own animation can play. */
(function (root) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function create(slides, { auto = 0, label = "" } = {}) {
    const el = document.createElement("div"); el.className = "deck"; el.setAttribute("role", "region"); el.setAttribute("aria-roledescription", "carousel"); el.setAttribute("aria-label", label);
    el.innerHTML = '<div class="deck-view"><div class="deck-track"></div></div><div class="deck-nav"><button type="button" class="deck-prev" aria-label="Previous">‹</button><div class="deck-dots"></div><button type="button" class="deck-next" aria-label="Next">›</button></div>';
    const track = el.querySelector(".deck-track"), view = el.querySelector(".deck-view"), dots = el.querySelector(".deck-dots"), n = slides.length;
    const wrap = slides.map((s, k) => { const w = document.createElement("div"); w.className = "deck-slide"; w.setAttribute("role", "group"); w.setAttribute("aria-label", `${k + 1} of ${n}`); w.appendChild(s); track.appendChild(w);
      const d = document.createElement("button"); d.type = "button"; d.setAttribute("aria-label", "Show card " + (k + 1)); d.addEventListener("click", () => { show(k); rest(); }); dots.appendChild(d); return w; });
    let i = 0, timer = 0, held = false, seen = true;
    function show(k) {
      i = (k + n) % n; track.style.transform = `translateX(${-i * 100}%)`;
      wrap.forEach((w, j) => { w.classList.toggle("on", j === i); w.setAttribute("aria-hidden", j === i ? "false" : "true"); dots.children[j].classList.toggle("on", j === i); });
    }
    function play() { clearInterval(timer); if (auto && !reduce) timer = setInterval(() => { if (!held && seen && !document.hidden) show(i + 1); }, auto); }
    function rest() { held = true; clearTimeout(rest.t); rest.t = setTimeout(() => { held = false; }, 7000); }   // after you touch it, leave it alone for a while
    el.querySelector(".deck-prev").addEventListener("click", () => { show(i - 1); rest(); });
    el.querySelector(".deck-next").addEventListener("click", () => { show(i + 1); rest(); });
    let x0 = null, y0 = 0;
    view.addEventListener("pointerdown", e => { x0 = e.clientX; y0 = e.clientY; held = true; });
    view.addEventListener("pointerup", e => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1)); rest(); });
    view.addEventListener("pointercancel", () => { x0 = null; });
    el.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { show(i - 1); rest(); } if (e.key === "ArrowRight") { show(i + 1); rest(); } });
    if (window.IntersectionObserver) new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(el);
    show(0); play();
    el.deck = { show, get index() { return i; } };
    return el;
  }
  root.Deck = { create };
})(window);
