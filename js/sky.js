/* SKY: twinkling stars in the hero and a night skyline behind the contact section (decor only). */
(function (root) {
  function skyline(w, h, seed, fill, mh) {
    let d = "", x = 0, i = seed;
    while (x < w) {
      const bw = 50 + (i * 37) % 80, bh = h * mh * (0.45 + ((i * 53) % 100) / 180);
      d += `M${x} ${h}V${h - bh}H${x + bw}V${h}Z`;
      if (i % 4 === 0) d += `M${x + bw * 0.15} ${h - bh}L${x + bw / 2} ${h - bh - 18}L${x + bw * 0.85} ${h - bh}Z`;
      x += bw + (i % 3) * 6; i++;
    }
    return `<path d="${d}" style="fill:var(${fill})"/>`;
  }
  function init() {
    const stars = document.querySelector(".stars");
    if (stars) stars.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${(i * 37.3) % 100}%;top:${(i * 53.7) % 90}%;animation-delay:${(i % 7) * 0.4}s"></i>`).join("");
    const c = document.querySelector(".band-contact");
    if (c) {
      const sky = document.createElement("div"); sky.className = "skyline"; sky.setAttribute("aria-hidden", "true");
      sky.innerHTML = `<svg viewBox="0 0 1600 220" preserveAspectRatio="none">${skyline(1600, 220, 3, "--skyline-far", 0.8)}${skyline(1600, 220, 7, "--skyline-near", 0.5)}</svg>`;
      c.insertBefore(sky, c.firstChild);
    }
  }
  root.Sky = { init };
})(window);
