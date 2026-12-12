/* NINJA: Kage lives ON the page. He stands on the top edge of things (project cards, headings, the CRT, the
   lantern beam), runs along them toward your cursor, and when you scroll he runs to the edge and jumps
   (flip included) to the next perch. At the top of the page he hangs upside down from a rope.
   Perches = any element with [data-perch] ("text" = stand on the text of a heading).
   Words: data/kage-lines.js. Art: NinjaArt below. Movement tuning: the CONST block. */
(function (root) {
  const LINES = root.KAGE_LINES, SITE = root.SITE_CONFIG;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ----- tuning ----- */
  const W = 64, H = 72, FEET = 66;           // sprite box and where the feet are inside it
  const RUN_SPEED = 380;                     // px/s while running along a platform
  const AIM = 0.42;                          // viewport fraction where Kage likes to stand
  const HANG_Y = 118;                        // where the rope ends (feet) when hanging
  const HANG_SCROLL = 150;                   // scrolling past this unhooks him
  const MIN_DWELL = 1000;                   // fewer hops while you read
  const TOP_SAFE = 150;                      // keep his feet below the sticky nav (72px) + his height
  const BOT_SAFE = 90;                     // ms between jumps

  // Extra things Kage can stand on (besides anything marked data-perch in the HTML)
  const AUTO = ["#top h1", "#top figure", '#top div[style*="auto-fit"] > div', '#journey div[style*="120px 24px"] > div', '#skills div[style*="border-radius: 18px"]', "#contact a[href]"];

  /* ----- art ----- */
  const BODY = `<g class="nj-body">
    <g class="scarf"><path d="M22 14 L3 7 L6 17 Z M22 17 L1 22 L8 26 Z" style="fill:var(--coral)"/></g>
    <path d="M18 25 L47 47" stroke-width="4" stroke-linecap="round" style="stroke:var(--bot-trim)"/><rect x="13" y="20" width="7" height="5" rx="2" transform="rotate(40 16 22)" style="fill:var(--coral)"/>
    <g class="leg b"><rect x="33" y="44" width="9" height="21" rx="3.5" style="fill:var(--ninja-leg)"/><rect x="32" y="62" width="12" height="4" rx="2" style="fill:var(--ninja-dark)"/></g>
    <rect x="19" y="24" width="26" height="24" rx="9" style="fill:var(--ninja)"/><rect x="19" y="40" width="26" height="4" style="fill:var(--coral)"/>
    <g class="leg a"><rect x="22" y="44" width="9" height="21" rx="3.5" style="fill:var(--ninja-dark)"/><rect x="21" y="62" width="12" height="4" rx="2" style="fill:var(--ninja-dark)"/></g>
    <g class="arm b"><rect x="40" y="27" width="7" height="18" rx="3.5" style="fill:var(--ninja-leg)"/></g>
    <circle cx="32" cy="15" r="14" style="fill:var(--ninja)"/><rect x="18" y="9" width="28" height="5" style="fill:var(--coral)"/>
    <rect x="23" y="16" width="20" height="7" rx="3.5" style="fill:var(--moon)"/>
    <g class="eyes" style="fill:var(--ninja)"><circle cx="30" cy="19.5" r="2"/><circle cx="38" cy="19.5" r="2"/></g>
    <g class="arm a"><rect x="17" y="27" width="7" height="18" rx="3.5" style="fill:var(--ninja)"/></g></g>`;
  root.NinjaArt = {
    svg: `<svg viewBox="0 0 64 72" aria-hidden="true">${BODY}</svg>`,
    avatar: `<svg viewBox="8 0 48 40" aria-hidden="true">${BODY}</svg>`
  };

  /* ----- state ----- */
  const S = { x: 0, y: 0, pose: "idle", left: false, perch: null, busy: false, queued: null, lastJump: 0, cursor: null, section: null, bubbleTimer: 0, lineIdx: -1, hovered: false };
  let layer, el, spin, rope, bubble, sway, chaseTimer = 0, tick = false, settle = 0;

  /* ----- keep clear of the text: he only lands where his body does not cover any words ----- */
  const SKIP = ".scene,svg,script,style,noscript,#ninja-layer,.kage-chat,.talk-bubble,.gloss-tip,.kage-fab,[aria-hidden='true'],header";
  const HALF = 26, BODY_H = 64;             // half his width, and how far his body rises above the feet
  let TR = [], trAt = -9999;
  function textRects() {                    // every word on the page, in page coordinates (cached ~1s)
    const now = performance.now(); if (now - trAt < 1000 && TR.length) return TR; trAt = now;
    const out = [], rg = document.createRange();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => (/\S/.test(n.nodeValue) && n.parentElement && !n.parentElement.closest(SKIP)) ? 1 : 2 });
    let n; while ((n = w.nextNode())) { rg.selectNodeContents(n); for (const r of rg.getClientRects()) if (r.width > 1 && r.height > 1) out.push({ l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY, b: r.bottom + scrollY }); }
    return (TR = out);
  }
  // free spans along y between xa and xb: stretches where a body standing there touches no text
  function freeSpans(y, xa, xb) {
    const band = textRects().filter(r => r.b > y - BODY_H && r.t < y - 1), spans = []; let s = null;
    for (let x = Math.ceil(xa); x <= xb; x += 8) {
      const hit = band.some(r => r.r > x - HALF - 4 && r.l < x + HALF + 4);
      if (!hit) { if (!s) s = { x0: x, x1: x }; else s.x1 = x; } else if (s) { spans.push(s); s = null; }
    }
    if (s) spans.push(s); return spans;
  }
  function nearestSpan(spans, pref) {
    let best = null, bd = 1e9; spans.forEach(sp => { const d = pref < sp.x0 ? sp.x0 - pref : pref > sp.x1 ? pref - sp.x1 : 0; if (d < bd) { bd = d; best = sp; } }); return best;
  }

  /* ----- perches ----- */
  function perches() {
    const out = [];
    document.querySelectorAll("[data-perch]").forEach(e => {
      if (e.parentElement && e.parentElement.closest('[aria-hidden="true"]')) return; // inactive scene
      let r, left, right;
      if (e.dataset.perch === "text") {
        const rg = document.createRange(); rg.selectNodeContents(e); const rs = rg.getClientRects(); r = rs[0]; if (!r || !r.width) return;
        left = r.left; right = r.right;
      } else { r = e.getBoundingClientRect(); if (!r.width) return; left = r.left; right = r.right; }
      const sec = e.closest("section"), y = r.top + scrollY;
      let x0 = left + scrollX + 12, x1 = right + scrollX - 12;
      if (inZone(y)) { // only the ones he could actually use: find a stretch with no words under his body
        const sp = nearestSpan(freeSpans(y, x0, Math.max(x0, x1)), S.cursor != null ? S.cursor : x0 + (x1 - x0) * 0.78);
        if (!sp) return; x0 = sp.x0; x1 = sp.x1;
      }
      out.push({ el: e, x0, x1, y, section: sec ? sec.id : "top" });
    });
    return out.sort((a, b) => a.y - b.y);
  }
  const inZone = y => y - scrollY > TOP_SAFE && y - scrollY < innerHeight - BOT_SAFE;
  function ledge() {
    const base = scrollY + AIM * innerHeight;
    for (const dy of [0, -50, 50, -100, 100, -150, 150, -200, 200]) { // look for a gap in the words, starting at his favourite height
      const y = base + dy; if (!inZone(y)) continue;
      const sp = nearestSpan(freeSpans(y, 30, innerWidth - 30), innerWidth - 120);
      if (sp) return { virtual: true, el: null, x0: sp.x0, x1: sp.x1, y, section: S.section || "top" };
    }
    return { virtual: true, el: null, x0: innerWidth - 250, x1: innerWidth - 70, y: base, section: S.section || "top" };
  }
  function chooseTarget() {
    if (scrollY < HANG_SCROLL) return { hang: true, x: innerWidth - 84, y: HANG_Y, x0: innerWidth - 84, x1: innerWidth - 84, section: "top" };
    const ps = perches(), vh = innerHeight, line = AIM * vh;
    const vis = ps.filter(p => inZone(p.y));
    if (!vis.length) { // nothing to stand on nearby: ride along on a ledge so he is always in view
      const l = ledge(); const near = ps.reduce((b, p) => (!b || Math.abs(p.y - scrollY - line) < Math.abs(b.y - scrollY - line) ? p : b), null); if (near) l.section = near.section; return l;
    }
    let best = null, bs = 1e9;
    vis.forEach(p => { const sc = Math.abs(p.y - scrollY - line); if (sc < bs) { bs = sc; best = p; } });
    if (S.perch && S.perch.el && !S.perch.hang) {
      const cur = vis.find(p => p.el === S.perch.el);
      if (cur) {
        if (S.wanderHold > Date.now()) return cur;
        if (bs + 0.3 * vh > Math.abs(cur.y - scrollY - line)) return cur; // stay unless the new one is clearly better
      }
    }
    return best;
  }
  function landingX(p) {
    if (p.hang) return p.x;
    const pref = S.cursor != null ? S.cursor : p.x0 + (p.x1 - p.x0) * 0.78;
    return clamp(pref, p.x0, Math.max(p.x0, p.x1));
  }

  /* ----- ledge: a glowing plank he rides when there is nothing to stand on ----- */
  let ledgeEl;
  function syncLedge() { if (!ledgeEl) return; const on = S.perch && S.perch.virtual && S.pose !== "air" && S.pose !== "hang"; ledgeEl.classList.toggle("show", !!on); if (on) { ledgeEl.style.left = S.x - 60 + "px"; ledgeEl.style.top = S.y - 2 + "px"; } }

  /* ----- drawing ----- */
  const boxTop = (y, pose) => (pose === "hang" ? y - (H - FEET) : y - FEET);
  function put(x, y) {
    S.x = x; S.y = y;
    el.style.transform = `translate(${x - W / 2}px,${boxTop(y, S.pose)}px)`;
    rope.style.left = x + "px"; rope.style.height = Math.max(0, y - 4) + "px"; syncLedge();
  }
  function setPose(p) {
    S.pose = p;
    el.classList.toggle("idle", p === "idle"); el.classList.toggle("run", p === "run"); el.classList.toggle("air", p === "air"); el.classList.toggle("hang", p === "hang");
    rope.classList.toggle("show", p === "hang");
    put(S.x, S.y);
  }
  function face(dx) { if (Math.abs(dx) > 2 && !(S.hovered && S.pose === "idle")) { S.left = dx < 0; el.classList.toggle("left", S.left); } }
  function layerSize() { layer.style.height = Math.ceil(document.body.getBoundingClientRect().height) + "px"; } // body height, not scrollHeight: the layer itself must not stretch the page

  /* ----- movement ----- */
  async function anim(keyframes, ms, easing = "linear") {
    if (reduce) return;
    const a = el.animate(keyframes, { duration: ms, easing }); S.runAnim = a; await a.finished.catch(() => {}); if (S.runAnim === a) S.runAnim = null;
  }
  async function runTo(x) {
    const dx = x - S.x; if (Math.abs(dx) < 4) return;
    face(dx); setPose("run");
    const ms = Math.min(1500, Math.abs(dx) / RUN_SPEED * 1000), y = S.y;
    el.style.transform = `translate(${x - W / 2}px,${boxTop(y, "run")}px)`;
    await anim([{ transform: `translate(${S.x - W / 2}px,${boxTop(y, "run")}px)` }, { transform: `translate(${x - W / 2}px,${boxTop(y, "run")}px)` }], ms);
    S.x = x; setPose("idle");
  }
  function dust(x, y) {
    if (reduce) return;
    for (let i = 0; i < 4; i++) { const d = document.createElement("i"); d.className = "nj-dust"; d.style.left = x + (i - 1.5) * 9 + "px"; d.style.top = y - 4 + "px"; d.style.setProperty("--dx", (i - 1.5) * 10 + "px"); layer.appendChild(d); setTimeout(() => d.remove(), 650); }
  }
  async function jump(x0, y0, x1, y1, toHang) {
    face(x1 - x0);
    const dist = Math.hypot(x1 - x0, y1 - y0), ms = clamp(620 + dist * 0.35, 700, 1150), arc = 70 + Math.min(dist * 0.16, 120);
    const fromHang = S.pose === "hang";
    setPose("air"); S.x = x0; S.y = y0; dust(x0, y0);
    const bt = y => boxTop(y, "air");
    if (reduce) { S.x = x1; S.y = y1; return; }
    const kf = [], N = 14;
    for (let i = 0; i <= N; i++) { const t = i / N, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - 4 * arc * t * (1 - t); kf.push({ transform: `translate(${x - W / 2}px,${bt(y)}px)`, offset: t }); }
    const dir = x1 >= x0 ? 1 : -1, from = fromHang ? 180 : 0, to = from + dir * ((fromHang || toHang) ? 540 : 360); // ends upright (or upside down when hanging)
    el.style.transform = kf[N].transform;
    spin.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: ms, easing: "cubic-bezier(.4,.1,.3,1)" });
    await anim(kf, ms);
    S.x = x1; S.y = y1;
  }
  async function goTo(p) {
    if (S.busy) { S.queued = p; if (S.runAnim && S.pose === "run" && S.perch && !S.perch.hang && !inZone(S.y)) S.runAnim.cancel(); return; } // out of view while running: stop and hop now
    const urgent = S.perch && !S.perch.hang && !inZone(S.y);
    if (!urgent && Date.now() - S.lastJump < MIN_DWELL) { clearTimeout(settle); settle = setTimeout(onScroll, MIN_DWELL); return; }
    S.busy = true; hideBubble();
    try {
      const lx = landingX(p), ly = p.hang ? p.y : p.y;
      const sy = S.y - scrollY, onScreen = sy > 20 && sy < innerHeight + 10 && !!S.perch;
      let x0 = S.x, y0 = S.y;
      if (!onScreen) { // he is off-screen: swing in from beyond the screen edge, toward the target
        const above = p.y < S.y; y0 = above ? scrollY + innerHeight + 60 : scrollY - 60; x0 = clamp(lx + (Math.random() - 0.5) * 360, 40, innerWidth - 40);
        rope.classList.remove("show"); S.x = x0; S.y = y0;
      } else if (S.perch && !S.perch.hang) {            // run to the edge of the current platform first
        const cur = S.perch, edge = clamp(lx, cur.x0, Math.max(cur.x0, cur.x1));
        if (Math.abs(edge - S.x) > 10) { await runTo(edge); x0 = S.x; }
      }
      const wasHang = S.pose === "hang"; if (wasHang) rope.classList.remove("show");
      await jump(x0, y0, lx, ly, p.hang);
      S.perch = p; S.lastJump = Date.now();
      if (p.hang) { setPose("hang"); } else { setPose("idle"); dust(lx, ly); if (!reduce) el.animate([{ transform: el.style.transform + " scale(1.0,.88)" }, { transform: el.style.transform }], { duration: 220 }); }
      face(0);
      announce(p);
    } finally { S.busy = false; if (S.queued) { const q = S.queued; S.queued = null; onScroll(); } }
  }

  /* ----- talking ----- */
  function placeBubble() {
    if (!bubble.classList.contains("show")) return;
    const w = bubble.offsetWidth, h = bubble.offsetHeight, top = boxTop(S.y, S.pose), lw = layer.clientWidth, minTop = scrollY + 84;
    let left, t;
    if (S.pose === "hang") { left = S.x - W / 2 - 14 - w; t = S.y + 6; }               // hanging: bubble sits to his left, never on top of him
    else if (top - h - 12 >= minTop) { left = S.x - w / 2; t = top - h - 12; }          // above his head
    else { const right = S.x + W / 2 + 12 + w <= lw - 8; left = right ? S.x + W / 2 + 12 : S.x - W / 2 - 12 - w; t = Math.max(minTop, top + 8); } // no room above: beside him
    bubble.style.left = clamp(left, 8, lw - w - 8) + "px";
    bubble.style.top = t + "px";
  }
  function say(html, { ttl = 4200, chips = null, closable = false, tag = null } = {}) {
    if (root.KageChat.isOpen()) return;
    clearTimeout(S.bubbleTimer);
    bubble.innerHTML = `${closable ? '<button type="button" class="kage-x" aria-label="Close message"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' : ""}<b>Kage</b> · ${tag || (S.pose === "hang" ? "hanging out" : "your guide")}<br>${html}`;
    if (chips) { const c = document.createElement("div"); c.className = "kage-chips"; chips.forEach(ch => { const b = document.createElement("button"); b.type = "button"; b.className = "kchip"; b.textContent = ch.label; b.addEventListener("click", () => { hideBubble(); root.KageChat.open(ch); }); c.appendChild(b); }); bubble.appendChild(c); }
    const x = bubble.querySelector(".kage-x"); if (x) { x.addEventListener("pointerdown", e => e.stopPropagation()); x.addEventListener("click", e => { e.stopPropagation(); S.dismissed = true; hideBubble(); }); }
    bubble.classList.add("show"); placeBubble();
    if (ttl) S.bubbleTimer = setTimeout(hideBubble, ttl);
  }
  function hideBubble() { clearTimeout(S.bubbleTimer); bubble.classList.remove("show"); }
  function announce(p, ttl) {
    if (p.hang) { say(esc(LINES.hang.text), { ttl: ttl === undefined ? 9000 : ttl, chips: LINES.hang.chips, closable: true }); S.section = "top"; return; }
    if (p.section !== S.section) { S.section = p.section; const t = LINES.sections[p.section]; if (t) say(esc(t), { ttl: 4800 }); }
  }
  function hoverLine(ttl) {
    const L = LINES.hover; let i; do { i = Math.floor(Math.random() * L.length); } while (L.length > 1 && i === S.lineIdx);
    S.lineIdx = i; say(esc(L[i]), { ttl: ttl === undefined ? 3400 : ttl });
  }

  /* ----- trot: while you scroll he runs along his platform (down = right, up = left) ----- */
  let lastScrollY = scrollY, trotDir = 1, trotUntil = 0, trotRaf = 0, trotLast = 0;
  function trotStep(t) {
    trotRaf = 0; const p = S.perch;
    if (S.busy || S.pose === "hang" || !p || p.hang || root.KageChat.isOpen()) { trotLast = 0; return; }
    if (performance.now() < trotUntil) {
      if (S.pose !== "run") setPose("run");
      face(trotDir); const dt = trotLast ? Math.min(0.05, (t - trotLast) / 1000) : 0.016; trotLast = t;
      S.x = clamp(S.x + trotDir * 300 * dt, p.x0, Math.max(p.x0, p.x1)); put(S.x, S.y);
      trotRaf = requestAnimationFrame(trotStep);
    } else { trotLast = 0; if (S.pose === "run") setPose("idle"); }
  }
  function trot() {
    const dy = scrollY - lastScrollY; lastScrollY = scrollY;
    if (!dy || reduce || S.busy || S.pose === "hang" || !S.perch || S.perch.hang) return;
    trotDir = dy > 0 ? 1 : -1; trotUntil = performance.now() + 240; hideBubble();
    if (!trotRaf) trotRaf = requestAnimationFrame(trotStep);
  }

  /* ----- wander: he runs around on his own and says a random line (data/kage-random.js) ----- */
  let wanderT = 0;
  const RND = () => root.KAGE_RANDOM;
  function scheduleWander() { const r = RND(); if (!r || !r.enabled) return; clearTimeout(wanderT); wanderT = setTimeout(wander, r.everyMs[0] + Math.random() * (r.everyMs[1] - r.everyMs[0])); }
  async function wander() {
    scheduleWander();
    const p = S.perch;
    if (document.hidden || S.busy || S.hovered || Date.now() < (S.explaining || 0) || S.pose === "hang" || S.pose === "air" || !p || p.hang || root.KageChat.isOpen() || performance.now() < trotUntil + 900) return;
    const vis = perches().filter(q => q.el !== (p.el || null) && inZone(q.y));
    const line = () => { const r = RND(); say(esc(r.items[Math.floor(Math.random() * r.items.length)]), { ttl: 5200, tag: r.tag }); };
    if (vis.length && Math.random() < 0.6) { S.wanderHold = Date.now() + 7000; await goTo(vis[Math.floor(Math.random() * vis.length)]); line(); }
    else { S.busy = true; try { await runTo(p.x0 + Math.random() * Math.max(0, p.x1 - p.x0)); } finally { S.busy = false; } line(); }
  }

  /* ----- events ----- */
  function onScroll() {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      tick = false; layerSize();
      if (Date.now() < (S.explaining || 0)) { syncLedge(); placeBubble(); return; } // he is explaining a word: stay put
      const t = chooseTarget(); if (!t) return;
      const same = S.perch && (t.hang ? S.perch.hang : t.virtual ? S.perch.virtual : S.perch.el === t.el);
      if (same) { if (!t.hang) { S.perch = t; if (!S.busy && (S.pose === "idle" || S.pose === "run")) put(clamp(S.x, t.x0, Math.max(t.x0, t.x1)), t.y); } else put(t.x, t.y); syncLedge(); placeBubble(); return; }
      goTo(t);
    });
    clearTimeout(settle); settle = setTimeout(() => { tick = false; onScroll(); }, 160);
  }
  function chase() {
    if (S.busy || Date.now() < (S.explaining || 0) || S.pose !== "idle" || !S.perch || S.perch.hang || S.cursor == null || root.KageChat.isOpen()) return;
    const x = clamp(S.cursor, S.perch.x0, Math.max(S.perch.x0, S.perch.x1));
    if (Math.abs(x - S.x) > 90) { hideBubble(); S.busy = true; runTo(x).then(() => { S.busy = false; }); }
    else if (Math.abs(S.cursor - S.x) > 60 && !S.hovered) face(S.cursor - S.x);
  }
  function mount() {
    AUTO.forEach(sel => document.querySelectorAll(sel).forEach(e => { if (!e.hasAttribute("data-perch")) e.setAttribute("data-perch", e.tagName === "H1" ? "text" : ""); }));
    layer = document.createElement("div"); layer.id = "ninja-layer";
    rope = document.createElement("div"); rope.className = "nj-rope"; rope.setAttribute("aria-hidden", "true"); layer.appendChild(rope);
    el = document.createElement("button"); el.type = "button"; el.className = "nj idle";
    el.setAttribute("aria-label", "Kage, Harsh's ninja bot. Click to chat with me");
    el.innerHTML = `<span class="nj-sway"><span class="nj-spin">${root.NinjaArt.svg}</span></span>`;
    sway = el.querySelector(".nj-sway"); spin = el.querySelector(".nj-spin");
    ledgeEl = document.createElement("div"); ledgeEl.className = "nj-ledge"; ledgeEl.setAttribute("aria-hidden", "true"); layer.appendChild(ledgeEl);
    layer.appendChild(el);
    bubble = document.createElement("div"); bubble.className = "nj-bubble"; bubble.setAttribute("role", "status"); layer.appendChild(bubble);
    document.body.appendChild(layer); layerSize();
    el.addEventListener("click", () => { hideBubble(); root.KageChat.open(); });
    const leaveTimer = () => { clearTimeout(S.bubbleTimer); S.bubbleTimer = setTimeout(hideBubble, 90); };
    el.addEventListener("pointerenter", e => { S.hovered = true; clearTimeout(S.bubbleTimer); if (e.pointerType === "mouse" && !root.KageChat.isOpen() && S.pose !== "air" && !bubble.classList.contains("show")) { if (S.pose === "hang") announce(S.perch || { hang: true }, 0); else hoverLine(0); } });
    el.addEventListener("pointerleave", e => { S.hovered = false; if (e.pointerType === "mouse") leaveTimer(); });
    bubble.addEventListener("pointerenter", () => clearTimeout(S.bubbleTimer));
    bubble.addEventListener("pointerleave", () => { if (!S.hovered) leaveTimer(); });
    el.addEventListener("focus", () => { if (!root.KageChat.isOpen() && !S.busy) hoverLine(); });
    addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; S.cursor = e.clientX + scrollX; clearTimeout(chaseTimer); chaseTimer = setTimeout(chase, 140); }, { passive: true });
    addEventListener("scroll", () => { trot(); onScroll(); }, { passive: true });
    addEventListener("resize", () => { trAt = -9999; layerSize(); S.perch = null; onScroll(); });
    addEventListener("scenes:layout", () => { trAt = -9999; layerSize(); onScroll(); });
    addEventListener("load", () => { layerSize(); onScroll(); });
    if (window.ResizeObserver) new ResizeObserver(() => { layerSize(); }).observe(document.body);
    addEventListener("kage:open", () => { hideBubble(); el.classList.add("away"); }); addEventListener("kage:close", () => el.classList.remove("away"));
    // first placement: hanging if at the top, otherwise on the best perch (no animation)
    const t = chooseTarget();
    if (t) { S.perch = t; if (t.hang) { S.x = t.x; S.y = t.y; setPose("hang"); } else { S.x = landingX(t); S.y = t.y; setPose("idle"); } S.section = t.section; }
    setTimeout(() => { if (t && t.hang) announce(t); }, reduce ? 0 : 900);
    scheduleWander();
  }
  /* ----- explain: Kage walks over to a word and explains it (the AI terms in Skills use this) -----
     He stands on the top edge of the card, lined up with the word, so he never covers the other words. */
  let exTok = 0;
  async function explain(target, html, { card, hold = false } = {}) {
    const tok = ++exTok;
    if (!layer || root.KageChat.isOpen() || getComputedStyle(layer).display === "none") return false;
    for (let i = 0; i < 70 && S.busy; i++) await wait(50);
    if (tok !== exTok || S.busy) return false;
    const cr = (card || target).getBoundingClientRect(), tr = target.getBoundingClientRect();
    const cx = clamp(tr.left + scrollX + tr.width / 2, cr.left + scrollX + 20, cr.right + scrollX - 20), y = cr.top + scrollY;
    let p = { el: card || target, x0: cr.left + scrollX + 12, x1: cr.right + scrollX - 12, y, section: "skills" };
    // the card's top edge is hidden under the nav (tall cards): stand on the word itself instead
    if (y - scrollY < TOP_SAFE + 10) p = { el: target, x0: cx, x1: cx, y: tr.top + scrollY, section: "skills" };
    S.busy = true; hideBubble();
    try {
      if (S.perch && S.perch.el === p.el && Math.abs(S.perch.y - p.y) < 6 && S.pose !== "hang") { S.perch = p; await runTo(cx); }
      else {
        const sy = S.y - scrollY, onScreen = sy > 20 && sy < innerHeight + 10 && !!S.perch;
        let x0 = S.x, y0 = S.y;
        if (!onScreen) { y0 = p.y > S.y ? scrollY - 60 : scrollY + innerHeight + 60; x0 = clamp(cx + (Math.random() - 0.5) * 300, 40, innerWidth - 40); rope.classList.remove("show"); S.x = x0; S.y = y0; }
        else if (S.perch && !S.perch.hang) { const edge = clamp(cx, S.perch.x0, Math.max(S.perch.x0, S.perch.x1)); if (Math.abs(edge - S.x) > 10) { await runTo(edge); x0 = S.x; } }
        if (S.pose === "hang") rope.classList.remove("show");
        await jump(x0, y0, cx, p.y, false);
        S.perch = p; S.lastJump = Date.now(); setPose("idle"); dust(cx, p.y); face(0);
      }
    } finally { S.busy = false; }
    if (tok !== exTok) return true;
    S.explaining = Date.now() + (hold ? 600000 : 7000); // no wandering or cursor-chasing while he is explaining
    say(html, { ttl: hold ? 0 : 7000, tag: "explains" });
    return true;
  }
  function stopExplain() { exTok++; S.explaining = 0; hideBubble(); }
  root.Ninja = { mount, explain, stopExplain, where() { const s = SITE.sections.find(x => x.id === S.section); return s ? s.label : null; }, state: S };
})(window);
