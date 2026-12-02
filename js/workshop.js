/* WORKSHOP: hover/focus/tap an agent to hear what it does. Text lives in sections/workshop.html (data-say). */
(function (root) {
  function init() {
    const sec = document.querySelector(".sc-workshop"); if (!sec) return;
    const bubble = document.createElement("div"); bubble.className = "talk-bubble"; bubble.setAttribute("role", "status"); document.body.appendChild(bubble);
    let timer = 0, cur = null;
    const show = el => {
      clearTimeout(timer); cur = el; bubble.textContent = el.dataset.say; const tip = document.createElement("small"); tip.textContent = "Want to hire Harsh? Type sudo hire harsh"; bubble.appendChild(tip); bubble.classList.add("show");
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
  }
  root.Workshop = { init };
})(window);
