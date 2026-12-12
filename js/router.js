/* ROUTER: every section has a real address (harshwithai.com/skills, /experience ...) instead of a #hash.
   - clicking a link to a section scrolls there and updates the address bar (pushState)
   - scrolling updates the address bar quietly (replaceState), so a copied link always matches what you see
   - opening /skills directly scrolls to that section. tools/build.mjs writes a real page for each path, so crawlers get 200 + own title.
   Paths, titles and descriptions come from config/site.config.js. */
(function (root) {
  const S = root.SITE_CONFIG.sections;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const norm = p => p.replace(/\/index\.html$/, "").replace(/\/+$/, "") || "/";
  const byPath = new Map(S.map(s => [s.path, s])), byId = new Map(S.map(s => [s.id, s]));
  let cur = null, lockUntil = 0, ticking = false;

  const secAt = path => byPath.get(norm(path)) || null;
  const meta = (sel, val) => { const e = document.querySelector(sel); if (e) e.setAttribute("content", val); };
  function label(sec) {
    document.title = sec.title;
    meta('meta[name="description"]', sec.description);
    const c = document.querySelector('link[rel="canonical"]'); if (c) c.href = location.origin + sec.path;
  }
  function target(sec) { return sec.id === "top" ? null : document.getElementById(sec.id); }
  function scrollTo(sec, smooth) {
    const el = target(sec);
    lockUntil = Date.now() + (smooth && !reduce ? 1100 : 300);
    const behavior = smooth && !reduce ? "smooth" : "auto";
    if (!el) scrollTo_(0, behavior); else el.scrollIntoView({ behavior, block: "start" });
  }
  const scrollTo_ = (y, behavior) => window.scrollTo({ top: y, behavior });

  function go(sec, push) {
    scrollTo(sec, true);
    if (cur !== sec.id) { cur = sec.id; label(sec); if (push) history.pushState({ id: sec.id }, "", sec.path); }
  }

  // which section is the reader in? the last one whose top has passed 35% of the window
  function spy() {
    ticking = false;
    if (Date.now() < lockUntil) return;
    let id = "top";
    for (const s of S) { const el = target(s); if (el && el.getBoundingClientRect().top <= innerHeight * 0.35) id = s.id; }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = "contact";
    if (id === cur) return;
    cur = id; const sec = byId.get(id); label(sec); history.replaceState({ id }, "", sec.path);
  }

  function start() {
    // old #hash links still work: turn them into the clean address
    const h = location.hash.slice(1), fromHash = h && byId.get(h);
    const sec = fromHash || secAt(location.pathname);
    cur = sec ? sec.id : "top";
    if (fromHash) history.replaceState({ id: cur }, "", sec.path);
    if (sec) label(sec);
    if (sec && sec.id !== "top") {
      // the page keeps growing for a moment (scenes scale, fonts load): put the reader back on the section until they scroll themselves
      let moved = false; const mark = () => { moved = true; };
      ["wheel", "touchstart", "keydown", "pointerdown"].forEach(ev => addEventListener(ev, mark, { once: true, passive: true }));
      const again = () => { if (!moved) { const el = target(sec); if (el && Math.abs(el.getBoundingClientRect().top) > 4) scrollTo(sec, false); } };
      [60, 500, 1200].forEach(t => setTimeout(again, t));
      addEventListener("load", () => { setTimeout(again, 150); setTimeout(again, 900); }, { once: true });
    }
    document.addEventListener("click", e => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
      const u = new URL(a.href, location.href); if (u.origin !== location.origin) return;
      const s = secAt(u.pathname); if (!s) return;
      e.preventDefault(); go(s, true);
    });
    addEventListener("popstate", () => { const s = secAt(location.pathname) || byId.get("top"); cur = s.id; label(s); scrollTo(s, true); });
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
  }
  root.Router = { start, go: id => byId.has(id) && go(byId.get(id), true) };
})(window);
