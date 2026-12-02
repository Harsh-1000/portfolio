/* INCLUDE: pulls each sections/*.html file into its <div data-include="..."> slot (keeps index.html small). */
(function (root) {
  root.Include = {
    async all() {
      const slots = [...document.querySelectorAll("[data-include]")];
      const parts = await Promise.all(slots.map(s => fetch(s.dataset.include, { cache: "no-store" }).then(r => { if (!r.ok) throw new Error(s.dataset.include + " " + r.status); return r.text(); })));
      slots.forEach((s, i) => { s.innerHTML = parts[i]; s.removeAttribute("data-include"); });
    }
  };
})(window);
