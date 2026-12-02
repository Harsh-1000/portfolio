/* APP: loads the sections, then starts every behaviour in order. */
(async function () {
  await window.Include.all();
  window.Sky.init();
  window.Scene.init();
  await window.KageEngine.init();
  window.Terminal.init(); window.Workshop.init(); window.Proof.init(); window.Work.init(); window.Glossary.init();
  window.Scene.layout();
  window.Mail.init();
  const fab = document.createElement("button"); fab.type = "button"; fab.className = "kage-fab"; fab.innerHTML = "<i></i>Ask Kage"; fab.addEventListener("click", () => window.KageChat.open());
  document.body.appendChild(fab);
  addEventListener("kage:open", () => document.body.classList.add("kage-open")); addEventListener("kage:close", () => document.body.classList.remove("kage-open"));
  window.Ninja.mount();
  if (location.hash) { const t = document.querySelector(location.hash); if (t) setTimeout(() => t.scrollIntoView(), 50); }
})();
