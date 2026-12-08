/* RESUME POP-UP: any element with [data-open-resume] opens it; also window.Resume.open(). */
(function (root) {
  const ICON_DL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 20h16"/></svg>';
  const ICON_OPEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  const DESKTOP = () => innerWidth > 720 && !matchMedia("(pointer: coarse)").matches;
  let back = null, lastFocus = null, askBtn = null, askText = "", ro = null;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Desktop only: an invisible text layer over the resume image makes every line selectable. Selecting shows a small "Ask" button. */
  function textLayer(page) {
    const L = root.RESUME_LINES; if (!L) return;
    // Group wrapped lines into one point, so a click picks the whole sentence.
    const groups = [];
    L.forEach((l, i) => {
      const p = L[i - 1], near = p && l[1] - p[1] > 0.5 && l[1] - p[1] < 1.6;
      const wraps = near && !/^[–•-]/.test(l[4]) && ((l[0] > 8.5 && l[0] < 12) || (p[2] > 70 && Math.abs(l[0] - p[0]) < 0.3));
      if (wraps) groups[groups.length - 1].push(i); else groups.push([i]);
    });
    const groupOf = []; groups.forEach((g, n) => g.forEach(i => { groupOf[i] = n; }));
    const layer = document.createElement("div"); layer.className = "resume-text";
    layer.innerHTML = L.map((l, i) => `<span data-g="${groupOf[i]}" style="left:${l[0]}%;top:${l[1]}%;--w:${l[2]};--h:${l[3]}">${esc(l[4])}</span>`).join("");
    page.appendChild(layer);
    const lit = (g, on) => layer.querySelectorAll(`span[data-g="${g}"]`).forEach(s => s.classList.toggle("lit", on));
    layer.addEventListener("mouseover", e => { const s = e.target.closest("span"); if (s) lit(s.dataset.g, true); });
    layer.addEventListener("mouseout", e => { const s = e.target.closest("span"); if (s) lit(s.dataset.g, false); });
    layer.addEventListener("click", e => {
      const s = e.target.closest("span"), sel = getSelection();
      if (!s || (sel && !sel.isCollapsed) || !root.KageChat) return; // a drag selection keeps its own Ask button
      root.KageChat.explain(groups[+s.dataset.g].map(i => L[i][4]).join(" ").replace(/^[–•-]\s*/, ""));
    });
    const fit = () => {
      const ph = page.clientHeight, pw = page.clientWidth;
      layer.style.setProperty("--ph", ph + "px");
      layer.querySelectorAll("span").forEach(sp => {
        sp.style.transform = ""; const want = (+sp.style.getPropertyValue("--w") / 100) * pw, have = sp.getBoundingClientRect().width;
        if (have > 0) sp.style.transform = `scaleX(${want / have})`;
      });
    };
    if (window.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(page); } else addEventListener("resize", fit);
    page.querySelector("img").addEventListener("load", fit); fit();
    const hint = document.createElement("p"); hint.className = "resume-hint"; hint.textContent = DESKTOP() ? "👆 Click any point and Kage will explain it" : "👆 Tap any point and Kage will explain it"; page.parentElement.parentElement.querySelector(".resume-head").after(hint);
    askBtn = document.createElement("button"); askBtn.type = "button"; askBtn.className = "resume-ask"; askBtn.hidden = true;
    askBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17v4M17 19h4"/></svg><span>Ask</span>';
    askBtn.title = "Ask Kage to explain this"; askBtn.addEventListener("mousedown", e => e.preventDefault());
    askBtn.addEventListener("click", () => { const t = askText; hideAsk(); getSelection().removeAllRanges(); if (t && root.KageChat) root.KageChat.explain(t); });
    back.appendChild(askBtn);
    const check = () => {
      const sel = getSelection(); if (!sel || sel.isCollapsed || !sel.rangeCount) return hideAsk();
      const r = sel.getRangeAt(0); if (!layer.contains(r.commonAncestorContainer)) return hideAsk();
      const t = sel.toString().replace(/\s+/g, " ").trim(); if (t.length < 3) return hideAsk();
      const rects = r.getClientRects(), last = rects[rects.length - 1] || r.getBoundingClientRect();
      askText = t.slice(0, 400);
      askBtn.hidden = false;
      const bw = askBtn.offsetWidth, bh = askBtn.offsetHeight;
      askBtn.style.left = Math.max(8, Math.min(innerWidth - bw - 8, last.right + 8)) + "px";
      askBtn.style.top = Math.max(8, Math.min(innerHeight - bh - 8, last.top - bh - 6 < 8 ? last.bottom + 6 : last.top - bh - 6)) + "px";
    };
    layer.addEventListener("mouseup", () => setTimeout(check, 0));
    layer.addEventListener("keyup", () => setTimeout(check, 0));
    document.addEventListener("selectionchange", onSel);
    function onSel() { const s = getSelection(); if (!s || s.isCollapsed) hideAsk(); }
    page.parentElement.addEventListener("scroll", hideAsk, { passive: true });
  }
  function hideAsk() { if (askBtn) askBtn.hidden = true; }
  function close() {
    if (!back) return;
    document.body.classList.remove("resume-open"); if (ro) { ro.disconnect(); ro = null; } askBtn = null;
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
