/* MAIL: "sudo hire harsh". One conversation flow shared by the terminal and the Kage chat, plus the contact form.
   The server mails Harsh (account A -> account B) and CCs the visitor. If the server is unreachable we open the visitor's mail app. */
(function (root) {
  const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/;
  const INTENT = /^\s*(sudo\s+hire|\/hire\b|hire\s+harsh|i\s+(want|would\s+like|'d\s+like)\s+to\s+hire|send\s+(him\s+|harsh\s+)?(a\s+|an\s+)?(mail|e-?mail|message)\b|(e-?mail|mail|message)\s+(him|harsh)\b)/i;
  const cfg = () => root.SITE_CONFIG.mail || {};

  async function send(p) {
    try {
      const r = await fetch(cfg().endpoint || "/api/hire", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
      let j = {}; try { j = await r.json(); } catch {}
      if (r.ok) return { ok: true };
      return { ok: false, error: j.error || "The mail server said no.", fallback: ![400, 413, 422, 429].includes(r.status) };
    } catch { return { ok: false, error: "I can't reach the mail server.", fallback: true }; }
  }
  const mailto = p => `mailto:${root.SITE_CONFIG.email}?subject=${encodeURIComponent("Portfolio: " + p.name + " wants to talk")}&body=${encodeURIComponent(p.message + "\n\n— " + p.name + " (" + p.email + ")")}`;

  /* A tiny question-and-answer flow. say(text, extra) shows a line (terminal or chat); returns a promise. */
  function flow(say) {
    let step = null, d = {}, misses = 0;
    // Something that is clearly a new question, not an answer to the form.
    const asksSomething = t => /\?\s*$/.test(t) || /^(what|who|where|when|why|how|which|does|do|did|is|are|can|could|has|have|tell|show|explain|give)\b/i.test(t);
    const leave = async () => { step = null; await say("(Email cancelled, nothing was sent. Type sudo hire harsh to start again.)"); return false; };
    const f = {
      get active() { return step !== null; },
      cancel() { step = null; },
      async start() { step = "name"; d = {}; misses = 0; await say("sudo: password not required for great engineers. Let's email Harsh. (type cancel to stop)\nFirst, what's your name?"); },
      async handle(raw) {
        const t = String(raw || "").trim();
        if (/^\/?(cancel|quit|exit|stop|no)$/i.test(t) && step !== "confirm") { step = null; await say("Cancelled. Nothing was sent."); return; }
        // returns false when the text was not for this form, so the caller answers it normally
        if ((step === "name" || step === "confirm") && asksSomething(t)) return leave();
        if (step === "email" && !t.includes("@") && (asksSomething(t) || t.split(/\s+/).length > 2 || ++misses > 1)) return leave();
        if (step === "name") {
          if (t.length < 2) return say("I need a name (2+ characters).");
          d.name = t.slice(0, 80); step = "email"; return say(`Nice to meet you, ${d.name}. Your email? Harsh replies there, and you'll be CC'd on the mail.`);
        }
        if (step === "email") {
          if (!EMAIL.test(t)) return say("That email doesn't look right. Try name@example.com");
          d.email = t; step = "message"; return say("What should Harsh know? A role, a project, a question, a few words are fine.");
        }
        if (step === "message") {
          if (t.length < 10) return say("A little more detail please (10+ characters).");
          d.message = t.slice(0, 2000); step = "confirm";
          return say(`Ready to send:\n  from    ${d.name} <${d.email}>\n  to      Harsh (you in CC)\n  message ${d.message}\nSend it? (yes / no)`);
        }
        if (step === "confirm") {
          if (/^(y|yes|send|ok|sure|yep|yeah)$/i.test(t)) {
            const p = d; step = null; await say("Sending…");
            const r = await send(p);
            if (r.ok) return say(`Sent! Harsh got your message, and a copy is in your inbox (${p.email}). He'll reply there.`);
            if (r.fallback) return say(`${r.error} Opening your mail app instead, just press send.`, { mailto: mailto(p) });
            return say(`${r.error} Type sudo hire harsh to try again.`);
          }
          if (/^(n|no|nope|cancel)$/i.test(t)) { step = null; return say("Okay, nothing sent. Type sudo hire harsh whenever you're ready."); }
          if (++misses > 1) return leave();
          return say("Please answer yes or no.");
        }
      }
    };
    return f;
  }

  /* Contact form: <form data-mail-form> with name, email, message and a hidden "website" honeypot. */
  function bindForms() {
    document.querySelectorAll("[data-mail-form]").forEach(form => {
      if (form.__bound) return; form.__bound = true;
      const status = form.querySelector("[data-mail-status]"), btn = form.querySelector("button[type=submit]");
      form.addEventListener("submit", async e => {
        e.preventDefault();
        const fd = new FormData(form), p = { name: (fd.get("name") || "").trim(), email: (fd.get("email") || "").trim(), message: (fd.get("message") || "").trim(), website: fd.get("website") || "" };
        const bad = p.name.length < 2 ? "Please add your name." : !EMAIL.test(p.email) ? "That email doesn't look right." : p.message.length < 10 ? "Please add a few words (10+ characters)." : "";
        status.className = "mf-status"; if (bad) { status.textContent = bad; status.classList.add("err"); return; }
        btn.disabled = true; status.textContent = "Sending…";
        const r = await send(p); btn.disabled = false;
        if (r.ok) { status.textContent = `Sent! A copy is in your inbox (${p.email}).`; status.classList.add("ok"); form.reset(); }
        else if (r.fallback) { status.innerHTML = `${r.error} <a href="${mailto(p)}">Open in your mail app →</a>`; status.classList.add("err"); }
        else { status.textContent = r.error; status.classList.add("err"); }
      });
    });
  }
  /* Anything with [data-hire] (the sticky notes) starts the flow in the Kage chat. */
  document.addEventListener("click", e => { const t = e.target.closest("[data-hire]"); if (t) { e.preventDefault(); root.KageChat && root.KageChat.open({ hire: true }); } });

  root.Mail = { INTENT, isIntent: s => INTENT.test(s || ""), send, flow, mailto, init: bindForms };
})(window);
