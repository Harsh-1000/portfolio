/* STORY: play button on the anime picture. Kage summons a phone with a ninja trick, plays the reel,
   likes it, "forwards" it to everyone (just for fun: nothing is sent), then waits beside the picture.
   Video: assets/harsh-story.mp4 (made with Remotion). Only downloaded after a visitor presses play. */
(function (root) {
  const SRC = "assets/harsh-story.mp4?v=1", ALT = "assets/harsh-story.webm?v=1";   // ALT: for browsers without MP4 support
  const LIKE_AT = 9.4, CLAP_AT = 21.8;      // seconds in the video: honours, awards
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 200) : ms));
  let run = 0, box = null, after = null;

  const make = (cls, html = "", tag = "div") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  const kage = () => `<span class="st-ninja">${root.NinjaArt.svg}</span>`;
  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3.1A4.6 4.6 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>';
  const SEND = '<svg viewBox="0 0 24 24"><path d="M21 3 3 10.5l7 2.5 2.5 7z M10 13l11-10"/></svg>';

  function puff(x, y, size = 1) {
    if (reduce) return;
    const p = make("st-puff"); p.style.left = x + "px"; p.style.top = y + "px";
    for (let i = 0; i < 12; i++) {
      const c = make("", "", "i"), a = i / 12 * Math.PI * 2;
      c.style.setProperty("--x", Math.cos(a) * (50 + (i % 3) * 28) * size + "px");
      c.style.setProperty("--y", Math.sin(a) * (40 + (i % 4) * 18) * size + "px");
      c.style.setProperty("--s", (34 + (i % 5) * 10) * size + "px");
      p.appendChild(c);
    }
    document.body.appendChild(p); setTimeout(() => p.remove(), 900);
  }
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  function end() {
    run++;
    if (box) { box.querySelector("video").pause(); box.remove(); box = null; }
    if (after) { after.remove(); after = null; }
    document.body.classList.remove("story-on");
  }

  async function share(btn) {
    const data = { title: "Harsh With AI", text: "Harsh's story in 31 seconds", url: location.origin + "/" };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); btn.textContent = "Link copied ✓"; }
    } catch (e) { /* visitor closed the share box */ }
  }

  // after the show: Kage stands next to the picture and talks
  function standBy(trigger, watched) {
    const r = trigger.getBoundingClientRect();
    after = make("st-after", `<div class="st-say"><button type="button" class="st-say-x" aria-label="Close message">×</button>
        <p>${watched ? "That was fun, right? Watching Harsh! 😄" : "Come back any time, the story waits here."}</p>
        <span><button type="button" data-a="again">${watched ? "Watch again" : "Play"}</button><button type="button" data-a="share">Share</button><button type="button" data-a="chat">Ask me</button></span></div>${kage()}`);
    document.body.appendChild(after);
    after.style.left = Math.max(8, r.left + scrollX - 78) + "px";
    after.style.top = r.bottom + scrollY - after.offsetHeight + 6 + "px";
    const mine = after;
    mine.querySelector(".st-say-x").onclick = end;
    mine.querySelector('[data-a="again"]').onclick = () => play(trigger);
    mine.querySelector('[data-a="share"]').onclick = e => share(e.currentTarget);
    mine.querySelector('[data-a="chat"]').onclick = () => { end(); root.KageChat.open(); };
    puff(...mid(mine.querySelector(".st-ninja")), 0.6);
    setTimeout(() => { if (after === mine) end(); }, 14000);
  }

  async function play(trigger) {
    end();
    const my = ++run, alive = () => my === run;
    document.body.classList.add("story-on");
    box = make("st", `<div class="st-bg"></div>
      <div class="st-rig">
        <div class="st-phone">
          <video playsinline webkit-playsinline preload="auto"><source src="${SRC}" type="video/mp4"><source src="${ALT}" type="video/webm"></video>
          <div class="st-rail" aria-hidden="true"><span class="st-like">${HEART}</span><span class="st-send">${SEND}</span></div>
          <div class="st-big" aria-hidden="true">${HEART}</div>
          <div class="st-sheet" aria-hidden="true"><b>Send to</b><div><span><i>👋</i>Friends</span><span><i>💼</i>Recruiters</span><span class="st-all"><i>🌍</i>Everyone</span></div><em>Send</em></div>
          <button type="button" class="st-tap" hidden>▶ Tap to play</button>
          <button type="button" class="st-sound" hidden>🔊 Tap for sound</button>
          <div class="st-fail" hidden>
            <b>The video isn't playing here</b>
            <p>Short version: school in Agra → B.Tech CSE (Honours), GLA University → backend intern at Contata → AI &amp; backend engineer at WNC.</p>
            <a href="${SRC}" target="_blank" rel="noopener">Open the video</a>
            <button type="button" class="st-retry">Try again</button>
          </div>
        </div>
        <div class="st-kage"><div class="st-bubble" role="status"></div>${kage()}</div>
      </div>
      <button type="button" class="st-close" aria-label="Close story">×</button>`);
    box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Harsh's story, a 31 second video");
    document.body.appendChild(box);
    const $ = s => box.querySelector(s);
    const video = $("video"), phone = $(".st-phone"), ninja = $(".st-kage"), bubble = $(".st-bubble"), tap = $(".st-tap");
    const say = text => { bubble.textContent = text; bubble.classList.toggle("show", !!text); };
    const hop = () => ninja.querySelector(".st-ninja").animate([{ transform: "translateY(0)" }, { transform: "translateY(-34px) rotate(-8deg)" }, { transform: "translateY(0)" }], { duration: reduce ? 1 : 460, easing: "ease-out" });
    const close = () => { end(); standBy(trigger, false); };
    $(".st-close").onclick = close; $(".st-bg").onclick = close; $(".st-close").focus();

    // started inside the click, so the browser lets the video play with sound later
    let started = false;
    const unlock = video.play().then(() => { if (!started) { video.pause(); video.currentTime = 0; } }).catch(() => {});

    // ninja technique: smoke at the picture, Kage appears, then conjures the phone
    puff(...mid(trigger), 0.8);
    await wait(250); if (!alive()) return;
    ninja.classList.add("in"); puff(...mid(ninja), 0.7); say("Ninja art… phone summoning! 🥷");
    await wait(1100); if (!alive()) return;
    puff(...mid(phone), 2); hop();
    await wait(220); if (!alive()) return;
    phone.classList.add("in"); say("Got it! Watch this.");
    await Promise.race([unlock, wait(1500)]); await wait(500); if (!alive()) return;

    // fallbacks: play with sound -> play muted with a sound button -> tap to play -> message with a link
    const sound = $(".st-sound"), panel = $(".st-fail"), sources = video.querySelectorAll("source");
    let watchdog = 0;
    const fail = () => { if (!alive()) return; panel.hidden = false; tap.hidden = true; say("My ninja trick failed here 😅"); };
    const ok = () => { tap.hidden = true; panel.hidden = true; };
    const start = () => {
      started = true;
      clearTimeout(watchdog);
      watchdog = setTimeout(() => { if (alive() && !video.currentTime && tap.hidden) fail(); }, 9000);   // stuck loading
      return video.play().then(ok).catch(err => {
        if (!alive()) return;
        if (err.name === "NotSupportedError") return fail();
        video.muted = true;                                     // many browsers allow only silent autoplay
        return video.play().then(() => { ok(); sound.hidden = false; }).catch(() => { video.muted = false; tap.hidden = false; });
      });
    };
    tap.onclick = start;
    sound.onclick = () => { video.muted = false; sound.hidden = true; };
    $(".st-retry").onclick = () => { panel.hidden = true; say(""); video.load(); start(); };
    video.onclick = () => (video.paused ? start() : video.pause());
    let liked = false, clapped = false, quiet = 0;
    const line = (text, ms = 2600) => { say(text); clearTimeout(quiet); quiet = setTimeout(() => alive() && say(""), ms); };
    video.ontimeupdate = () => {
      if (!panel.hidden && video.currentTime) { panel.hidden = true; say(""); }        // it was only slow
      if (!liked && video.currentTime >= LIKE_AT) { liked = true; hop(); const rail = $(".st-rail"); rail.classList.add("show"); setTimeout(() => rail.classList.remove("show"), 2600); $(".st-like").classList.add("on"); $(".st-big").classList.add("pop"); line("Honours?! Taking my like ❤️"); }
      if (!clapped && video.currentTime >= CLAP_AT) { clapped = true; hop(); line("Two awards! 👏"); }
    };
    video.onerror = fail;
    sources[sources.length - 1].onerror = fail;            // fires when neither format can be used
    if (!video.canPlayType("video/mp4") && !video.canPlayType("video/webm")) return fail();
    video.onended = async () => {
      hop(); say("Too good to keep. Forwarding!"); $(".st-rail").classList.add("show"); $(".st-send").classList.add("on");
      await wait(900); if (!alive()) return;
      $(".st-sheet").classList.add("show");
      await wait(1100); if (!alive()) return;
      hop(); $(".st-all").classList.add("on"); say("Everyone should see this 🌍");
      await wait(1200); if (!alive()) return;
      $(".st-sheet em").classList.add("on"); $(".st-sheet em").textContent = "Sent ✓";
      await wait(1100); if (!alive()) return;
      say(""); puff(...mid(ninja), 0.7); ninja.classList.remove("in");
      // shrink the phone back into the picture
      const [px, py] = mid(phone), [tx, ty] = mid(trigger);
      $(".st-bg").classList.add("out");
      if (!reduce) await phone.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${tx - px}px, ${ty - py}px) scale(.12)`, opacity: .2 }], { duration: 650, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }).finished.catch(() => {});
      if (!alive()) return;
      box.remove(); box = null;
      standBy(trigger, true);
    };
    say("");
    if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) return fail();
    start();
  }

  document.addEventListener("click", e => { const t = e.target.closest("[data-story-play]"); if (t) play(t); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box) { const t = document.querySelector("[data-story-play]"); end(); if (t) { standBy(t, false); t.focus(); } } });
  addEventListener("resize", () => { if (after) end(); });
})(window);
