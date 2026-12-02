/* SCENE: scales the fixed-size illustrated scenes (.scene) to the page width. */
(function (root) {
  const MAX = 1.25;
  const scenes = [];
  function init() {
    document.querySelectorAll(".scene").forEach(sc => {
      const art = sc.firstElementChild; if (!art) return;
      const sizer = document.createElement("div"); sizer.className = "scene-sizer";
      sc.insertBefore(sizer, art); sizer.appendChild(art); art.classList.add("scene-art");
      scenes.push({ sc, sizer, art, w: +sc.dataset.w, h: +sc.dataset.h, min: +(sc.dataset.min || 0), fit: sc.dataset.fit === "vh" });
    });
    layout(); addEventListener("resize", layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  }
  function layout() {
    scenes.forEach(o => {
      const cw = o.sc.clientWidth; if (!cw) return;
      let s = Math.min(cw / o.w, MAX);
      if (o.fit && innerWidth > 720) s = Math.min(s, Math.max(0.6, (innerHeight - 100) / o.h)); // keep the whole scene (and its detail card) inside the window
      if (o.min && s < o.min) s = o.min;
      o.sizer.style.width = o.w * s + "px"; o.sizer.style.height = o.h * s + "px";
      o.art.style.transform = `scale(${s})`; o.scale = s;
    });
    root.dispatchEvent(new Event("scenes:layout"));
  }
  root.Scene = { init, layout };
})(window);
