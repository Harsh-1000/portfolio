/* PROJECTS: tap/Enter toggles the scraping card's mini spider panel on touch screens (hover handles desktop). */
(function (root) {
  function init() {
    document.querySelectorAll(".card-spider").forEach(c => {
      c.addEventListener("click", e => { if (e.target.closest("a")) return; if (matchMedia("(hover: none)").matches) c.classList.toggle("open"); });
      c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.classList.toggle("open"); } });
    });
  }
  root.Work = { init };
})(window);
