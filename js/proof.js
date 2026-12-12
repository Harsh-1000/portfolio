/* PROOF HALL: lanterns + detail card, rendered from data/proof.js. */
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const GLOW = { cream: "var(--butter)", gold: "var(--glow-gold)", blue: "var(--sky)" };
  function init() {
    const host = document.getElementById("lanterns"), card = document.getElementById("proof-card"), cardM = document.getElementById("proof-card-m"); if (!host) return;
    const D = root.PROOF_DATA;
    host.innerHTML = D.map((d, i) => {
      const c = 210 + i * 204, size = d.big.length > 3 ? 26 : 32;
      return `<div class="pool" data-i="${i}" style="position:absolute;left:${c - 110}px;top:470px;width:220px;height:60px;border-radius:50%;background:radial-gradient(color-mix(in srgb,var(--c-ffb066) 53%,transparent),transparent 70%);opacity:0;transition:opacity .5s;pointer-events:none"></div>
<button type="button" class="lan" data-i="${i}" aria-label="${esc(d.title)}" style="--glow:${GLOW[d.tone] || GLOW.cream};position:absolute;left:${c - 68}px;top:${i % 2 ? 92 : 112}px;width:136px;height:300px;border:0;padding:0;background:none;cursor:pointer;transform-origin:50% 0;font-family:var(--font-body);transition:opacity .5s ease,transform .5s cubic-bezier(.2,.8,.2,1),filter .5s ease">
<img class="sway" src="assets/1dd9aec454d6d0feb949aa5e1c8cd680.png" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain">
<span style="position:absolute;left:0;right:0;top:34%;text-align:center;font:13px var(--font-pixel);color:var(--c-6b3a10)">${esc(d.kicker)}</span>
<span style="position:absolute;left:0;right:0;top:47%;text-align:center;font-size:${size}px;font-weight:800;line-height:1;color:var(--c-fff7e8);text-shadow:0 0 12px var(--c-ffcf8a),0 2px 0 var(--c-9a3412)">${esc(d.big)}</span>
<span style="position:absolute;left:0;right:0;top:64%;text-align:center;font-size:13px;font-weight:600;color:var(--c-6b3a10)">${esc(d.sub)}</span></button>
<div class="plate" data-perch data-i="${i}" style="position:absolute;left:${c - 90}px;top:415px;width:180px;box-sizing:border-box;text-align:center;font-size:14px;line-height:1.35;color:var(--moon);background:color-mix(in srgb,var(--deep) 93%,transparent);border:1px solid var(--line);border-radius:12px;padding:8px 10px;transition:opacity .5s;pointer-events:none">${esc(d.title)}</div>`;
    }).join("");
    const lans = [...host.querySelectorAll(".lan")], plates = [...host.querySelectorAll(".plate")], pools = [...host.querySelectorAll(".pool")];
    function select(i) {
      const d = D[i];
      const html = `<div class="card pcard">
${d.photo ? `<img src="${d.photo}" alt="${esc(d.title)} certificate and trophy" style="width:200px;height:90px;flex:none;border-radius:12px;object-fit:cover">` : `<div style="width:76px;height:76px;flex:none;border-radius:18px;background:radial-gradient(circle,var(--c-fff3d6),var(--c-ffb066));display:flex;align-items:center;justify-content:center;font:800 18px var(--font-body);color:var(--c-2a1d18)">${esc(d.big)}</div>`}
<div style="flex:1;display:flex;flex-direction:column;gap:4px"><span style="font-size:13px;color:var(--c-a2452a);font-weight:600">${esc(d.meta)}</span><span style="font-size:20px;font-weight:700">${esc(d.title)}</span><span style="font-size:15px;color:var(--c-4a3a30);line-height:1.45">${esc(d.meaning)}</span>${d.link ? `<a href="${esc(d.link)}" target="_blank" rel="noopener" style="font-size:15px;font-weight:600;color:var(--c-a2452a)">Verify →</a>` : ""}</div></div>`;
      card.innerHTML = html; if (cardM) cardM.innerHTML = html;
    }
    function hover(i) { lans.forEach((l, j) => { const on = i === j, dim = i !== null && !on; l.classList.toggle("on", on); l.classList.toggle("dim", dim); plates[j].classList.toggle("on", on); plates[j].classList.toggle("dim", dim); pools[j].classList.toggle("on", on); }); if (i !== null) select(i); }
    lans.forEach((l, i) => { ["pointerenter", "focus", "click"].forEach(ev => l.addEventListener(ev, () => hover(i))); l.addEventListener("pointerleave", () => hover(null)); l.addEventListener("blur", () => hover(null)); });
    select(2);
    deck(D);
  }
  /* phones: one lantern at a time, swiped like cards (the big hall is hidden below 721px) */
  function deck(D) {
    const sc = document.querySelector(".sc-proof .scene"); if (!sc || !root.Deck) return;
    const slides = D.map(d => {
      const c = document.createElement("div"); c.className = "lan-card"; c.style.setProperty("--glow", GLOW[d.tone] || GLOW.cream);
      c.innerHTML = `<div class="lan-art"><img class="sway" src="assets/1dd9aec454d6d0feb949aa5e1c8cd680.png" alt=""><span class="lan-k">${esc(d.kicker)}</span><span class="lan-b" style="font-size:${d.big.length > 3 ? 24 : 30}px">${esc(d.big)}</span><span class="lan-s">${esc(d.sub)}</span></div>
<div class="card pcard">${d.photo ? `<img src="${d.photo}" alt="${esc(d.title)} certificate">` : ""}<span style="font-size:13px;color:var(--c-a2452a);font-weight:600">${esc(d.meta)}</span><span style="font-size:19px;font-weight:700">${esc(d.title)}</span><span style="font-size:15px;color:var(--c-4a3a30);line-height:1.45">${esc(d.meaning)}</span>${d.link ? `<a href="${esc(d.link)}" target="_blank" rel="noopener" style="font-size:15px;font-weight:600;color:var(--c-a2452a)">Verify →</a>` : ""}</div>`;
      return c;
    });
    const el = root.Deck.create(slides, { label: "Certifications and awards" }); el.classList.add("deck-proof");
    sc.after(el);
    const n = document.createElement("p"); n.className = "crew-note"; n.textContent = "swipe the lanterns ←  →"; el.after(n);
  }
  root.Proof = { init };
})(window);
