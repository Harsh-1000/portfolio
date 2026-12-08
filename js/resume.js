/* RESUME POP-UP: any element with [data-open-resume] opens it; also window.Resume.open(). */
(function (root) {
  const ICON_DL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 20h16"/></svg>';
  const ICON_OPEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  const DESKTOP = () => innerWidth > 720 && !matchMedia("(pointer: coarse)").matches;
  let back = null, lastFocus = null, askBtn = null, askText = "", onCopy = null;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Our own selection over the resume image. Drag = word by word. Click = that line. Click a job/project title or a heading = all of it.
     Boxes are placed in % of the page, so nothing needs measuring and it stays aligned at any size. */
  function model(L) {
    // lines in reading order (top to bottom, then left to right) so a drag picks what you expect
    const lines = L.map(l => ({ x: l[0], y: l[1], w: l[2], h: l[3], words: l[5] })).sort((p, q) => Math.abs(p.y - q.y) < 0.5 ? p.x - q.x : p.y - q.y);
    const words = [];
    let row = -1, lastY = -9, head = 0, entry = 0, n = 0;
    lines.forEach(l => {
      const newRow = l.y - lastY > 0.5; if (newRow) { row++; lastY = l.y; }
      const text = l.words.map(w => w[2]).join(" ");
      let title = false;
      if (l.h > 1.2) { head = ++n; entry = head; }                              // a heading: Summary, Experience, Projects...
      else if (newRow && l.x > 6.5 && l.x < 7.4 && !/^[–•-]/.test(text) && !/^(Application|Backend|Languages|Databases|Cloud|Tools|Concepts)\b[^–]*(:|\(|Developer)/.test(text)) { entry = ++n; title = true; } // a job or project title
      l.words.forEach(w => words.push({ x: w[0], w: w[1], y: l.y, h: l.h, t: w[2], row, head, entry, isHead: l.h > 1.2, title }));
      if (title) words.forEach(w => { if (w.row === row) w.title = true; }); // the date on the same row counts too
    });
    return words;
  }

  /* Kage's mini tutorial: shown the first time, performs each gesture on the real resume. Any touch of the resume ends it. */
  function coach(t) {
    const { layer, words, unit, select, clear, showAsk } = t;
    const SEEN = "kage-resume-tour", still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = () => { try { return localStorage.getItem(SEEN); } catch { return null; } };
    const find = w => words.findIndex(x => x.t.startsWith(w));
    const touch = !DESKTOP();
    const STEPS = [
      { say: touch ? "Tap any line and I'll pick it up." : "Click any line and I'll pick it up.", from: find("Designed") },
      ...(touch ? [] : [{ say: "Want only a few words? Hold and drag across them.", from: find("scalable,"), to: find("systems") }]),
      { say: `${touch ? "Tap" : "Click"} a job or project name to take the whole thing.`, from: find("WNC") },
      { say: "Then press Ask Kage, and I'll explain it in simple words.", ask: true }
    ].filter(x => x.ask || x.from >= 0);

    const card = document.createElement("aside"); card.className = "resume-coach"; card.setAttribute("aria-label", "How to ask Kage");
    card.innerHTML = `<span class="rc-av">${root.NinjaArt ? root.NinjaArt.avatar : "🥷"}</span><b>Kage</b><p aria-live="polite"></p>
      <div class="rc-dots">${STEPS.map(() => "<i></i>").join("")}</div>
      <div class="rc-btns"><button type="button" data-rc="replay">↻ Replay</button><button type="button" data-rc="done">Got it</button></div>`;
    const mini = document.createElement("button"); mini.type = "button"; mini.className = "resume-coach-mini"; mini.title = "How do I ask Kage?";
    mini.setAttribute("aria-label", "Show how to ask Kage"); mini.innerHTML = `${root.NinjaArt ? root.NinjaArt.avatar : "🥷"}<span>How?</span>`;
    const hand = document.createElement("b"); hand.className = "rc-hand"; hand.textContent = "👆"; hand.hidden = true;
    back.append(card, mini); layer.appendChild(hand);

    let run = 0;
    const pause = ms => new Promise(r => setTimeout(r, ms));
    const point = i => { const w = words[i]; hand.style.left = (w.x + w.w / 2) + "%"; hand.style.top = (w.y + w.h) + "%"; };
    const stop = () => { run++; hand.hidden = true; };
    const open = on => { card.hidden = !on; mini.hidden = on; };
    const say = n => { card.querySelector("p").textContent = STEPS[n].say; card.querySelectorAll(".rc-dots i").forEach((d, i) => d.classList.toggle("on", i === n)); };

    async function play() {
      const me = ++run, alive = () => me === run && back;
      open(true); clear(); layer.closest(".resume-body").scrollTop = 0;
      for (let n = 0; n < STEPS.length; n++) {
        const st = STEPS[n]; say(n);
        if (st.ask) { hand.hidden = true; showAsk(); await pause(2600); break; }
        clear(); hand.hidden = still; point(st.from); await pause(900); if (!alive()) return;
        if (st.to === undefined) select(unit(st.from));
        else for (let i = st.from; i <= st.to; i++) { select([st.from, i]); point(i); await pause(still ? 0 : 450); if (!alive()) return; }
        await pause(1900); if (!alive()) return;
      }
      if (alive()) { clear(); card.querySelector("p").textContent = "Your turn! Try it on any part of the resume."; }
    }
    const dismiss = () => { stop(); clear(); open(false); try { localStorage.setItem(SEEN, "1"); } catch {} };
    card.addEventListener("click", e => { const b = e.target.closest("[data-rc]"); if (b) b.dataset.rc === "done" ? dismiss() : play(); });
    mini.addEventListener("click", play);
    // the visitor starts selecting: hand over to them at once
    layer.addEventListener("pointerdown", () => { if (!card.hidden) { stop(); open(false); try { localStorage.setItem(SEEN, "1"); } catch {} } }, true);

    open(false);
    if (!seen()) { open(true); say(0); setTimeout(() => { if (back && !card.hidden) play(); }, 700); }
  }

  function textLayer(page) {
    const L = root.RESUME_LINES; if (!L || !L[0][5]) return;
    const words = model(L);
    const layer = document.createElement("div"); layer.className = "resume-text"; page.appendChild(layer);
    const hov = [], sel = [];
    let anchor = null, picked = [], dragging = false, moved = false, down = null;

    // what a single click takes: the whole section for a heading, the whole job/project for its title, otherwise the line
    const unit = i => {
      const a = words[i];
      const same = a.isHead ? w => w.head === a.head : a.title ? w => w.entry === a.entry : w => w.row === a.row;
      const first = words.findIndex(same); let last = first; words.forEach((w, j) => { if (same(w)) last = j; });
      return [first, last];
    };

    // one rounded box per row, joined across the words, so the highlight looks like a marker stroke
    function paint(pool, cls, r) {
      const rows = new Map();
      if (r) for (let i = r[0]; i <= r[1]; i++) {
        const w = words[i], k = w.row, box = rows.get(k);
        if (!box) rows.set(k, { l: w.x, r: w.x + w.w, y: w.y, h: w.h });
        else { box.l = Math.min(box.l, w.x); box.r = Math.max(box.r, w.x + w.w); }
      }
      const boxes = [...rows.values()];
      boxes.forEach((b, n) => {
        let el = pool[n]; if (!el) { el = pool[n] = document.createElement("i"); el.className = cls; layer.appendChild(el); }
        el.style.cssText = `left:${b.l - 0.35}%;top:${b.y - 0.15}%;width:${b.r - b.l + 0.7}%;height:${b.h + 0.35}%;opacity:1`;
      });
      pool.slice(boxes.length).forEach(el => { el.style.opacity = 0; });
    }

    // the nearest word to the pointer, so gaps and margins never break a drag
    function at(e) {
      const box = layer.getBoundingClientRect(), px = (e.clientX - box.left) / box.width * 100, py = (e.clientY - box.top) / box.height * 100;
      let best = null, score = Infinity;
      words.forEach((w, i) => {
        const dx = Math.max(w.x - px, 0, px - w.x - w.w), dy = Math.max(w.y - py, 0, py - w.y - w.h);
        const s = dy * 12 + dx; if (s < score) { score = s; best = i; }
      });
      return { i: best, on: score < 6 };
    }

    const textOf = r => words.slice(r[0], r[1] + 1).map(w => w.t).join(" ").replace(/^[–•-]\s*/, "");
    function showAsk() {
      const last = sel.filter(el => el.style.opacity !== "0").pop(); if (!last) return;
      const rc = last.getBoundingClientRect();
      askBtn.hidden = false;
      const bw = askBtn.offsetWidth, bh = askBtn.offsetHeight;
      askBtn.style.left = Math.max(8, Math.min(innerWidth - bw - 8, rc.right - bw)) + "px";
      askBtn.style.top = Math.max(8, Math.min(innerHeight - bh - 8, rc.bottom + 6)) + "px";
    }
    function clear() { picked = []; paint(sel, "sel", null); hideAsk(); }
    function select(r) { picked = r; paint(sel, "sel", r); paint(hov, "hov", null); askText = textOf(r).slice(0, 1200); }

    layer.addEventListener("pointerdown", e => {
      down = { x: e.clientX, y: e.clientY };
      if (e.pointerType === "touch" || e.button !== 0) return; // touch: keep scrolling free, select on tap
      const hit = at(e); if (!hit.on) return clear();
      e.preventDefault(); dragging = true; moved = false; anchor = hit.i; hideAsk(); layer.setPointerCapture(e.pointerId); select(unit(anchor));
    });
    layer.addEventListener("pointermove", e => {
      const hit = at(e);
      if (dragging) {
        if (!moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) return; // a shaky click is still a click
        moved = true; return select([Math.min(anchor, hit.i), Math.max(anchor, hit.i)]);
      }
      if (e.pointerType !== "touch") paint(hov, "hov", hit.on ? unit(hit.i) : null);
    });
    layer.addEventListener("pointerup", e => {
      if (dragging) { dragging = false; return showAsk(); }
      if (e.pointerType === "touch" && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10) {
        const hit = at(e); if (!hit.on) return clear(); select(unit(hit.i)); showAsk();
      }
    });
    layer.addEventListener("pointercancel", () => { dragging = false; });
    layer.addEventListener("pointerleave", () => paint(hov, "hov", null));
    onCopy = e => { if (picked.length) { e.clipboardData.setData("text/plain", textOf(picked)); e.preventDefault(); } };
    document.addEventListener("copy", onCopy);

    const tools = document.createElement("div"); tools.className = "resume-tools";
    tools.innerHTML = `<span><span class="rt-hand" aria-hidden="true">👇</span> ${DESKTOP() ? "Click or drag" : "Tap"} on the resume to ask Kage</span>`;
    page.parentElement.parentElement.querySelector(".resume-head").after(tools);

    askBtn = document.createElement("button"); askBtn.type = "button"; askBtn.className = "resume-ask"; askBtn.hidden = true;
    askBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17v4M17 19h4"/></svg><span>Ask Kage</span>';
    askBtn.addEventListener("click", () => { const t = askText; hideAsk(); if (t && root.KageChat) root.KageChat.explain(t); });
    back.appendChild(askBtn);
    page.parentElement.addEventListener("scroll", hideAsk, { passive: true });
    coach({ layer, words, unit, select, clear, showAsk });
  }
  function hideAsk() { if (askBtn) askBtn.hidden = true; }
  function close() {
    if (!back) return;
    document.body.classList.remove("resume-open"); if (onCopy) { document.removeEventListener("copy", onCopy); onCopy = null; } askBtn = null;
    back.remove(); back = null;
    document.removeEventListener("keydown", onKey, true);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKey(e) {
    if (e.target.closest && e.target.closest(".kage-chat")) return; // typing in the chat beside the resume: leave keys alone
    if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); close(); return; }
    if (e.key === "Tab" && back) {
      const f = [...back.querySelectorAll("a[href],button")], first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  function open() {
    if (back) return;
    const R = root.SITE_CONFIG.resume, N = root.SITE_CONFIG.name;
    lastFocus = document.activeElement;
    back = document.createElement("div"); back.className = "resume-back";
    back.innerHTML = `
      <div class="resume-card" role="dialog" aria-modal="true" aria-labelledby="resumeTitle">
        <div class="resume-head">
          <h2 id="resumeTitle">${N} · Resume<small>Backend &amp; AI engineer · PDF</small></h2>
          <a class="resume-act primary" href="${R.pdf}" download="${R.downloadName}">${ICON_DL}<span>Download</span></a>
          <a class="resume-act" href="${R.pdf}" target="_blank" rel="noopener">${ICON_OPEN}<span>Open in new tab</span></a>
          <button type="button" class="resume-x" aria-label="Close resume">✕</button>
        </div>
        <div class="resume-body"><div class="resume-page"><img src="${R.preview}" alt="${N}'s one-page resume: summary, experience at WNC Technologies and Contata Solutions, projects, skills and achievements."></div></div>
      </div>`;
    back.addEventListener("mousedown", e => { if (e.target === back) close(); });
    back.querySelector(".resume-x").addEventListener("click", close);
    document.body.appendChild(back); document.body.classList.add("resume-open");
    textLayer(back.querySelector(".resume-page"));
    document.addEventListener("keydown", onKey, true);
    back.querySelector(".resume-act.primary").focus();
  }
  document.addEventListener("click", e => { const t = e.target.closest("[data-open-resume]"); if (t) { e.preventDefault(); open(); } });
  root.Resume = { open, close };
})(window);
