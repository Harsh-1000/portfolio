// UI test. Needs Chrome and the site served: `python3 -m http.server 8030` in this folder.
// Run: node tests/ui.mjs [baseUrl] [scratchDir]
import { spawn } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const BASE = process.argv[2] || "http://127.0.0.1:8030/"; const OUT = process.argv[3] || fs.mkdtempSync(path.join(os.tmpdir(), "kage-ui-"));
const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=9444", "--user-data-dir=" + OUT + "/prof", "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, id = 0; const pend = new Map(), errs = [];
async function connect() { for (let i = 0; i < 40; i++) { try { const l = await (await fetch("http://127.0.0.1:9444/json")).json(); ws = new WebSocket(l.find(t => t.type === "page").webSocketDebuggerUrl); await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; }); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } if (d.method === "Runtime.exceptionThrown") errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); }; return; } catch { await sleep(250); } } throw new Error("no chrome"); }
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
const shot = async n => { const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(`${OUT}/${n}.png`, Buffer.from(r.result.data, "base64")); };
const load = async (url, w, h, mobile) => { await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile }); await send("Page.navigate", { url }); await sleep(2600); };
const goto = async id => { await ev(`document.documentElement.style.scrollBehavior='auto';document.getElementById('${id}').scrollIntoView()`); await sleep(2300); };
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log("FAIL:", m); } else console.log("ok  :", m); };
try {
  await connect(); await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
  /* ---- desktop ---- */
  await load(BASE, 1440, 900);
  // wait for the page to be ready instead of a fixed sleep: a cold start can take ~2s, and the hang bubble appears 0.9s after Kage mounts
  const waitFor = async (expr, ms = 5000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(expr)) return true; await sleep(150); } return false; };
  await waitFor(`!!(window.Ninja && document.querySelector('.nj-bubble') && document.querySelector('.nj-bubble').classList.contains('show'))`);
  ok(await ev(`['top','terminal','work','workshop','journey','skills','proof','contact'].every(i=>document.getElementById(i))`), "all 8 sections render");
  ok(await ev(`Ninja.state.pose==='hang'`), "Kage hangs upside down at the top");
  ok(await ev(`document.querySelector('.nj-bubble').classList.contains('show')`), "hang bubble shows 'ask me' + chips");
  await shot("top");
  ok(await ev(`document.querySelectorAll('.stars i').length===70 && getComputedStyle(document.querySelector('.band-hero')).backgroundImage.includes('radial-gradient') && !!document.querySelector('.moon') && !!document.querySelector('.skyline')`), "night-sky background: gradient, stars, moon, skyline");
  ok(await ev(`!document.body.innerHTML.includes('repeating-linear-gradient')`), "no scanline overlays on any screen");
  ok(await ev(`document.getElementById('termStack').getBoundingClientRect().width<=1062`), "terminal computer is compact (<=1060px wide)");
  await ev(`document.querySelector('.kage-x').click()`); await sleep(500);
  ok(await ev(`!document.querySelector('.nj-bubble').classList.contains('show')`), "the bubble's close (x) button works");
  await goto("terminal"); ok(await ev(`Ninja.state.pose==='idle' && Ninja.state.section==='terminal'`), "after scrolling he lands on the shrine");
  await shot("shrine");
  await goto("work"); ok(await ev(`Ninja.state.section==='work'`), "then on the projects section");
  await goto("proof"); ok(await ev(`Ninja.state.section==='proof'`), "then on the proof hall");
  ok(await ev(`(()=>{const y=Ninja.state.y-scrollY;return y>0&&y<innerHeight})()`), "he stays visible on screen");
  // shrine -> terminal (inline zoom) -> back
  await goto("terminal");
  ok(await ev(`!document.getElementById('termStack').classList.contains('in')`), "shrine shows first");
  await ev(`document.querySelector('.monitor-hit').click()`); await sleep(1800); await shot("crt");
  ok(await ev(`document.getElementById('termStack').classList.contains('in') && !document.querySelector('.scene-crt').hasAttribute('aria-hidden')`), "clicking the monitor zooms into the terminal");
  ok(await ev(`document.documentElement.scrollHeight>0 && !document.querySelector('.resume-back') && getComputedStyle(document.getElementById('termStack')).overflow==='hidden'`), "terminal opens inline (covers nothing else)");
  await ev(`(()=>{const i=[...document.querySelectorAll('.term-input')].find(x=>x.offsetParent);i.value='what awards has he won';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))})()`); await sleep(2600);
  ok(await ev(`document.querySelector('.sc-terminal').innerText.includes('Excellence Award')`), "terminal answers from the knowledge base");
  await ev(`document.querySelector('[data-exit-terminal]').click()`); await sleep(1500);
  ok(await ev(`!document.getElementById('termStack').classList.contains('in')`), "Back to the shrine works");
  // spider card
  await ev(`document.querySelector('.card-spider').scrollIntoView({block:'center'})`); await sleep(1200);
  const r = JSON.parse(await ev(`JSON.stringify(document.querySelector('.card-spider').getBoundingClientRect())`));
  const h0 = await ev(`document.querySelector('.reveal').offsetHeight`);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: r.x + 200, y: r.y + 60 }); await sleep(1000);
  ok(h0 === 0 && (await ev(`document.querySelector('.reveal').offsetHeight`)) > 150, "scraping card reveals the mini spider on hover");
  // lantern + agent
  await goto("proof"); const lr = JSON.parse(await ev(`JSON.stringify(document.querySelectorAll('.lan')[1].getBoundingClientRect())`));
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: lr.x + 60, y: lr.y + 150 }); await sleep(500);
  ok(await ev(`document.querySelectorAll('.lan')[1].classList.contains('on') && document.getElementById('proof-card').innerText.includes('Agentforce')`), "lantern hover lights it and shows its card");
  await goto("workshop"); const wr = JSON.parse(await ev(`JSON.stringify(document.querySelectorAll('.talker')[2].getBoundingClientRect())`));
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: wr.x + wr.width / 2, y: wr.y + wr.height / 2 }); await sleep(500);
  ok(await ev(`document.querySelector('.talk-bubble').classList.contains('show')`), "hovering an agent shows what it does");
  // hover bubble appears and then goes away
  { await sleep(1800); await ev(`document.querySelector('.nj').scrollIntoView({block:'center'})`); await sleep(1800);
    const p = JSON.parse(await ev(`(()=>{const r=document.querySelector('.nj').getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2})})()`));
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 5, y: 5 }); await sleep(100);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: p.x, y: p.y }); await sleep(500);
    ok(await ev(`document.querySelector('.nj-bubble').classList.contains('show')`), "hovering Kage shows a line");
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 60, y: 300 }); await sleep(350);
    ok(await ev(`!document.querySelector('.nj-bubble').classList.contains('show')`), "moving away hides it"); }
  // trots while scrolling
  await goto("journey"); await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 700, y: 400, deltaX: 0, deltaY: 60 }); await sleep(80);
  ok(await ev(`document.querySelector('.nj').classList.contains('run')||document.querySelector('.nj').classList.contains('air')`), "Kage runs/jumps while you scroll");
  await sleep(1500);
  // Kage stays in the user's eyes (never under the nav, never off-screen) while scrolling the whole page
  { await ev(`window.scrollTo(0,0)`); await sleep(1500); let bad = 0, n = 0, H = await ev(`document.documentElement.scrollHeight`);
    for (let y = 0; y < H; y += 220) { await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 700, y: 400, deltaX: 0, deltaY: 220 }); await sleep(1100);
      const r = JSON.parse(await ev(`(()=>{const r=document.querySelector('.nj').getBoundingClientRect();return JSON.stringify({t:r.top,b:r.bottom,pose:Ninja.state.pose})})()`));
      n++; if (r.pose !== "air" && !(r.t >= 70 && r.b <= 900)) { bad++; console.log("  not in view at step", y, JSON.stringify(r)); } }
    ok(bad === 0, `Kage stayed in view on all ${n} scroll steps (below the nav, on screen)`); }
  // wanders on its own and says a random line
  await ev(`window.__seen=null;const b=document.querySelector('.nj-bubble');new MutationObserver(()=>{if(b.classList.contains('show')&&/random AI joke/.test(b.innerText))window.__seen=b.innerText}).observe(b,{attributes:true,childList:true,subtree:true})`);
  { const x0 = await ev(`Math.round(Ninja.state.x)+','+Math.round(Ninja.state.y)`); let moved = false, said = false;
    for (let i = 0; i < 20 && !(moved && said); i++) { await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 5, y: 5 }); await sleep(1000); moved = moved || (await ev(`Math.round(Ninja.state.x)+','+Math.round(Ninja.state.y)`)) !== x0; said = said || !!(await ev(`window.__seen`)); }
    ok(moved, "Kage wanders around on his own"); ok(said, "and says a random AI joke"); }
  // chat + resume
  await ev(`document.querySelector('.nj').click()`); await sleep(700);
  ok(await ev(`!document.querySelector('.kage-chat').hidden`), "clicking Kage opens the chat window");
  await ev(`[...document.querySelectorAll('.kc-chips .kchip')].find(b=>/How do you work/.test(b.textContent)).click()`); await sleep(400);
  ok(await ev(`document.querySelector('.kmsg.how')?.innerText.includes('cosine')`), "'How do you work?' explains embeddings + cosine");
  await ev(`(()=>{const i=document.getElementById('kageInput');i.value='what is the weather';i.form.requestSubmit()})()`); await sleep(1500);
  ok(await ev(`document.querySelector('.kc-log').innerText.includes("outside what I know")`), "off-topic question is refused");
  await shot("chat"); await ev(`document.querySelector('[data-close]').click()`);
  await ev(`window.scrollTo(0,0)`); await sleep(1800);
  await ev(`document.querySelector('header [data-open-resume]').click()`); await sleep(500);
  ok(await ev(`!!document.querySelector('.resume-card a[download]')`), "See my resume opens the pop-up with a download link");
  await shot("resume");
  ok(await ev(`!document.body.innerText.includes('3D dojo')`), "no '3D dojo' button anywhere");
  /* ---- phone ---- */
  await load(BASE, 390, 844, true);
  ok(await ev(`document.documentElement.scrollWidth<=innerWidth+2`), "phone: no horizontal overflow");
  await goto("terminal"); await shot("phone_terminal");
  ok(await ev(`(()=>{const s=document.querySelector('.sc-terminal .scene-m');return s&&s.offsetHeight>600})()`), "phone: mobile terminal is shown");
  ok(errs.length === 0, "no JavaScript errors" + (errs.length ? " " + JSON.stringify(errs.slice(0, 3)) : ""));
} catch (e) { fail++; console.log("ERR", e); }
chrome.kill(); console.log(fail ? `${fail} failure(s)` : "all UI checks passed", "· screenshots in", OUT); process.exit(fail ? 1 : 0);
