// End-to-end smoke test for Theory of Fun. Users never need this; it is for maintainers.
//
// Drives a real Microsoft Edge (or Chrome) through the DevTools protocol with no npm
// dependencies (Node 22+ has a global WebSocket). It opens index.html the way the README
// says (file://, double-click), exercises every requirement, and writes screenshots and
// downloaded files to an output folder.
//
//   node tests/e2e.mjs [outDir] [--headed] [--page=TheoryOfFun.html]
//
// --headed opens a visible window, which is needed to test the real system clipboard.

import { spawn } from "node:child_process";
import { mkdirSync, existsSync, readdirSync, writeFileSync, readFileSync, statSync, rmSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";

const args = process.argv.slice(2);
const headed = args.includes("--headed");
const outDir = resolve(args.find((a) => !a.startsWith("--")) || join(tmpdir(), "tof-e2e"));
const dlDir = join(outDir, "downloads");
mkdirSync(dlDir, { recursive: true });
for (const f of readdirSync(dlDir)) rmSync(join(dlDir, f), { force: true });

const repo = resolve(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "..");
const pageArg = args.find((a) => a.startsWith("--page="));
const pageUrl = pathToFileURL(join(repo, pageArg ? pageArg.slice(7) : "index.html")).href;
const browsers = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
];
const exe = browsers.find((b) => existsSync(b));
if (!exe) throw new Error("No Edge/Chrome found");
const port = 9300 + Math.floor(Math.random() * 500);
const profile = join(outDir, "profile");
const proc = spawn(exe, [
  headed ? "--new-window" : "--headless=new",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  "--no-first-run", "--no-default-browser-check", "--window-size=1440,1100", "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}

let ws, msgId = 0;
const consoleErrors = [];
const pending = new Map();
async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) {
        ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
        ws.onmessage = (ev) => {
          const m = JSON.parse(ev.data);
          if (m.method === "Runtime.exceptionThrown") consoleErrors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text);
          if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") consoleErrors.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
          if (m.method === "Log.entryAdded" && m.params.entry.level === "error") consoleErrors.push(m.params.entry.text);
          if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
        };
        return;
      }
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error("Could not connect to browser");
}
function send(method, params = {}) {
  const id = ++msgId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((r, j) => pending.set(id, (m) => (m.error ? j(new Error(method + ": " + m.error.message)) : r(m.result))));
}
async function evaluate(expr) {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error("JS error: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
}
async function screenshot(name, clip) {
  const r = await send("Page.captureScreenshot", clip ? { format: "png", clip: { ...clip, scale: 1 } } : { format: "png" });
  const f = join(outDir, name);
  writeFileSync(f, Buffer.from(r.data, "base64"));
  console.log("      screenshot -> " + f);
  return f;
}
async function center(selector) {
  return evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
}
async function click(x, y) {
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
}
async function clickSel(selector) { const p = await center(selector); await click(p.x, p.y); }
async function drag(x0, y0, x1, y1) {
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: x0, y: y0 });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: x0, y: y0, button: "left", clickCount: 1 });
  for (let i = 1; i <= 8; i++) {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: x0 + (x1 - x0) * i / 8, y: y0 + (y1 - y0) * i / 8, button: "left", buttons: 1 });
  }
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: x1, y: y1, button: "left", clickCount: 1 });
}
async function typeInto(selector, text) {
  await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.value = ${JSON.stringify(text)}; e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
}
async function navigate(url) {
  await send("Page.navigate", { url });
  for (let i = 0; i < 50; i++) { await sleep(150); if (await evaluate("document.readyState === 'complete' && !!window.TOF_APP").catch(() => false)) return; }
  throw new Error("page did not load");
}
async function waitForDownload(pattern, ms = 6000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const f = readdirSync(dlDir).find((n) => pattern.test(n) && !n.endsWith(".crdownload"));
    if (f) return join(dlDir, f);
    await sleep(150);
  }
  return null;
}

try {
  await connect();
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dlDir, eventsEnabled: true }).catch(() =>
    send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dlDir }));
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });

  // Fresh start
  await navigate(pageUrl);
  await evaluate("localStorage.clear(); true");
  await navigate(pageUrl);
  const N = await evaluate("window.TOF_MODEL.AXES.length");
  const idx = (id) => evaluate(`window.TOF_MODEL.AXES.findIndex(a => a.id === ${JSON.stringify(id)})`);
  check(`App loads from file:// and builds all ${N} rating rows`, await evaluate(`!!window.TOF_APP && document.querySelectorAll('#sliders .srow').length === ${N}`), pageUrl);
  await screenshot("01-empty.png");
  check("The 'why this score?' box stays out of the way until the tester starts rating", await evaluate("document.querySelector('#why').hidden"));

  // ---- Geometry: opposites across, all-10 = perfect circle
  const geo = await evaluate(`(() => {
    const C = window.TOF_CHART, A = window.TOF_MODEL.AXES, n = A.length;
    const g = C.geometry(600, 600, {});
    const res = { opposite: [], radii: [] };
    for (let i = 0; i < n; i++) {
      const j = (i + n / 2) % n;
      const d = ((C.axisAngle(j, n) - C.axisAngle(i, n)) * 180 / Math.PI + 360) % 360;
      res.opposite.push({ a: A[i].name, b: A[j].name, deg: Math.round(d * 1e6) / 1e6, pairOk: A[i].pair === A[j].id });
      const p = C.pointFor(g, i, n, 10);
      res.radii.push(Math.hypot(p.x - g.cx, p.y - g.cy) / g.R);
    }
    // Pixel test: stroke the all-10s outline and check every inked pixel lies on the
    // circle of radius R (within anti-aliasing distance) and that it covers all 360 degrees.
    const c = document.createElement('canvas'); c.width = c.height = 600;
    const x = c.getContext('2d'); x.lineWidth = 2; x.strokeStyle = '#000';
    C.traceShape(x, g, A.map(() => 10)); x.stroke();
    const d = x.getImageData(0, 0, 600, 600).data;
    let ink = 0, maxOff = 0; const bins = new Set();
    for (let py = 0; py < 600; py++) for (let px = 0; px < 600; px++) {
      if (d[(py * 600 + px) * 4 + 3] < 128) continue;
      ink++;
      const dx = px + 0.5 - g.cx, dy = py + 0.5 - g.cy;
      maxOff = Math.max(maxOff, Math.abs(Math.hypot(dx, dy) - g.R));
      bins.add(Math.floor(((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360));
    }
    res.inkPixels = ink; res.maxRadialOffset = Math.round(maxOff * 100) / 100; res.degreesCovered = bins.size;
    return res;
  })()`);
  check("Opposite emotions are exactly 180° apart", geo.opposite.every((o) => o.deg === 180 && o.pairOk),
    geo.opposite.slice(0, 8).map((o) => `${o.a}↔${o.b}`).join(", "));
  check("Rating 10 on every axis lies on one circle", geo.radii.every((r) => Math.abs(r - 1) < 1e-9));
  check("All-10 outline is a true circle (every stroked pixel within 1.5px of radius R, all 360° covered)", geo.maxRadialOffset <= 1.5 && geo.degreesCovered === 360,
    `${geo.inkPixels} ink px, max radial offset ${geo.maxRadialOffset}px, ${geo.degreesCovered}/360 degrees`);
  await evaluate("window.TOF_MODEL.AXES.forEach(a => window.TOF_APP.setRating(a.id, 10)); true");
  await screenshot("02-all-tens-circle.png", await evaluate("(() => { const r = document.querySelector('#chart').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; })()"));
  await evaluate("window.TOF_MODEL.AXES.forEach(a => window.TOF_APP.setRating(a.id, null)); true");

  // ---- Rate by real mouse drag on the chart (Excitement is the top axis)
  const g = await evaluate(`(() => { const r = document.querySelector('#chart').getBoundingClientRect();
    const geo = window.TOF_APP.geometry(); return { left: r.left, top: r.top, cx: geo.cx, cy: geo.cy, R: geo.R }; })()`);
  await drag(g.left + g.cx, g.top + g.cy - g.R * 0.3, g.left + g.cx, g.top + g.cy - g.R * 0.8);
  const ex = await evaluate("window.TOF_APP.getDraft().ratings.excitement");
  check("Dragging on the chart sets a rating", ex === 8, `excitement = ${ex} (expected 8)`);
  // Click along the Tension axis (index 1, 22.5° clockwise from top) at 60% radius
  const ang = -Math.PI / 2 + (await idx("tension")) * (2 * Math.PI) / N;
  await click(g.left + g.cx + Math.cos(ang) * g.R * 0.6, g.top + g.cy + Math.sin(ang) * g.R * 0.6);
  check("Clicking along an axis sets a rating", (await evaluate("window.TOF_APP.getDraft().ratings.tension")) === 6);
  // Slider input
  await evaluate(`(() => { const r = document.querySelector('#sliders .srow[data-id="calm"] input'); r.value = 3; r.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  check("Slider sets a rating", (await evaluate("window.TOF_APP.getDraft().ratings.calm")) === 3);
  // Keyboard: focus chart; the slider left Calm active and Relief is the next axis clockwise; ArrowRight -> Relief, press 7
  await evaluate("document.querySelector('#chart').focus()");
  await evaluate("document.querySelector('#chart').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))");
  await evaluate("document.querySelector('#chart').dispatchEvent(new KeyboardEvent('keydown', { key: '7', bubbles: true }))");
  check("Keyboard rating works", (await evaluate("window.TOF_APP.getDraft().ratings.relief")) === 7);
  const key = (k) => evaluate(`document.querySelector('#chart').dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(k)}, bubbles: true }))`);
  await key("0");
  check("Keyboard 0 sets 0 (felt not at all)", (await evaluate("window.TOF_APP.getDraft().ratings.relief")) === 0);
  await key("1"); await key("0");
  check("Typing 1 then 0 sets 10", (await evaluate("window.TOF_APP.getDraft().ratings.relief")) === 10);
  await key("ArrowDown");
  check("Arrow down nudges the value", (await evaluate("window.TOF_APP.getDraft().ratings.relief")) === 9);

  // ---- Left/Right move the axis from anywhere except text entry (real key presses via DevTools)
  const press = async (key) => {
    if (/^[0-9]$/.test(key)) {
      const vk = 48 + Number(key);
      await send("Input.dispatchKeyEvent", { type: "keyDown", key, code: "Digit" + key, text: key, windowsVirtualKeyCode: vk });
      await send("Input.dispatchKeyEvent", { type: "keyUp", key, code: "Digit" + key, windowsVirtualKeyCode: vk });
      return;
    }
    const code = { ArrowRight: 39, ArrowLeft: 37, Delete: 46, Escape: 27 }[key];
    await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key, code: key, windowsVirtualKeyCode: code });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key, code: key, windowsVirtualKeyCode: code });
  };
  const axisNow = () => evaluate("window.TOF_APP.activeAxis()");
  await evaluate("document.querySelector('#btn-new').focus(); true");
  let a0 = await axisNow(); await press("ArrowRight");
  check("Right arrow moves the axis while a button has focus", (await axisNow()) === (a0 + 1) % N);
  await evaluate("document.activeElement.blur(); document.body.focus(); true");
  a0 = await axisNow(); await press("ArrowLeft");
  check("Left arrow moves the axis with nothing focused", (await axisNow()) === (a0 + N - 1) % N);
  // Digits and Del work from anywhere too (a button has focus here)
  await evaluate("document.querySelector('#btn-new').focus(); true");
  const selId = () => evaluate("window.TOF_MODEL.AXES[window.TOF_APP.activeAxis()].id");
  let sid = await selId();
  await press("7");
  check("Digit keys rate the selected emotion while a button has focus", (await evaluate(`window.TOF_APP.getDraft().ratings[${JSON.stringify(sid)}]`)) === 7, sid);
  await press("Delete");
  check("Del clears the selected emotion while a button has focus", (await evaluate(`window.TOF_APP.getDraft().ratings[${JSON.stringify(sid)}] ?? null`)) === null);
  await evaluate("document.querySelector('#f-notes').focus(); true");
  a0 = await axisNow(); await press("ArrowRight");
  check("Arrows are left alone while typing in Notes", (await axisNow()) === a0);
  const before5 = await evaluate(`JSON.stringify(window.TOF_APP.getDraft().ratings)`);
  await press("5");
  check("Digits typed into Notes go into the text, not the chart", (await evaluate(`JSON.stringify(window.TOF_APP.getDraft().ratings)`)) === before5 && /5$/.test(await evaluate("document.querySelector('#f-notes').value")));
  await evaluate(`document.querySelector('#sliders .srow[data-id="sensation"] input').focus(); true`);
  const sensBefore = await evaluate("window.TOF_APP.getDraft().ratings.sensation ?? null");
  await press("ArrowRight");
  const sl = await evaluate("({ axis: window.TOF_MODEL.AXES[window.TOF_APP.activeAxis()].id, focused: document.activeElement.closest('.srow')?.dataset.id })");
  check("On a slider, Right arrow moves to the next emotion instead of changing the value",
    sl.axis === "agency" && sl.focused === "agency" && (await evaluate("window.TOF_APP.getDraft().ratings.sensation ?? null")) === sensBefore, JSON.stringify(sl));

  // ---- Drag a point all the way into the centre -> 0
  const tAng = -Math.PI / 2 + (await idx("tension")) * (2 * Math.PI) / N;
  await drag(g.left + g.cx + Math.cos(tAng) * g.R * 0.6, g.top + g.cy + Math.sin(tAng) * g.R * 0.6, g.left + g.cx + Math.cos(tAng) * 2, g.top + g.cy + Math.sin(tAng) * 2);
  check("Dragging a point into the centre rates it 0", (await evaluate("window.TOF_APP.getDraft().ratings.tension")) === 0);
  check("Sliders go down to 0", await evaluate("document.querySelector('#sliders input[type=range]').min === '0'"));
  // With several 0s stacked at the centre, a drag from the centre locks onto the direction pulled.
  await evaluate("window.TOF_APP.setRating('calm', 0); window.TOF_APP.setRating('wonder', 0); true");
  const wdAng = -Math.PI / 2 + (await idx("wonder")) * (2 * Math.PI) / N;
  await drag(g.left + g.cx, g.top + g.cy, g.left + g.cx + Math.cos(wdAng) * g.R * 0.5, g.top + g.cy + Math.sin(wdAng) * g.R * 0.5);
  const zs = await evaluate("(() => { const r = window.TOF_APP.getDraft().ratings; return { wonder: r.wonder, calm: r.calm, tension: r.tension }; })()");
  check("Dragging out of the centre picks the axis you pull toward", zs.wonder === 5 && zs.calm === 0 && zs.tension === 0, JSON.stringify(zs));

  // ---- Studio logo link
  const logo = await evaluate(`(() => {
    const links = [...document.querySelectorAll('a.brand-link, a.studio-link')];
    const imgs = [...document.querySelectorAll('img.brand-mark, img.studio-logo')];
    const icon = document.querySelector('link[rel=icon]');
    return { n: links.length, hrefs: links.map(x => x.href), imgs: imgs.length, loaded: imgs.every(i => i.complete && i.naturalWidth > 0), icon: !!icon && (icon.getAttribute('href').includes('favicon') || icon.getAttribute('href').startsWith('data:image/png')) };
  })()`);
  check("Monkey Studios logo (header) and wordmark (footer) link to monkeystudios.io and load; favicon set",
    logo.n === 2 && logo.hrefs.every((h) => h === "https://monkeystudios.io/") && logo.imgs === 3 && logo.loaded && logo.icon, JSON.stringify(logo));

  // ---- Session details, target, remaining ratings
  await typeInto("#f-game", "Moss Garden");
  await typeInto("#f-build", "0.4.2");
  await typeInto("#f-tester", "Ana");
  await typeInto("#f-date", "2026-12-01");
  await typeInto("#f-notes", "Loved the greenhouse reveal; got stuck on the bridge puzzle.");
  await evaluate(`(() => { const s = document.querySelector('#target-preset'); s.value = 'cozy'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  const first = { excitement: 8, tension: 6, frustration: 7, anger: 4, payback: 5, rivalry: 2, sadness: 3, meaning: 6, wonder: 8, curiosity: 9, calm: 3, relief: 5, fiero: 6, connection: 4, amusement: 5, sensation: 8, agency: 6, mastery: 4 };
  await evaluate(`(() => { const r = ${JSON.stringify(first)}; Object.keys(r).forEach(k => window.TOF_APP.setRating(k, r[k])); })()`);
  await evaluate(`(() => { const r = document.querySelector('#outcomes .srow[data-id="enjoyment"] input'); r.value = 7; r.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  check("Target preset applied for the game", await evaluate("!!window.TOF_APP.getStore().games['Moss Garden'].target"));
  check("Target match score shown", await evaluate("!document.querySelector('#match').hidden && /%/.test(document.querySelector('#match').textContent)"),
    await evaluate("document.querySelector('#match').textContent"));

  // ---- "Why this score?" notes: the note button opens a prompt under the chart for that emotion
  await clickSel('#sliders .srow[data-id="sadness"] .snote');
  await sleep(250);
  const w1 = await evaluate("({ shown: !document.querySelector('#why').hidden, label: document.querySelector('#why-label').textContent, focused: document.activeElement.id })");
  check("The note button next to an emotion asks why, under the chart, with the cursor in the box", w1.shown && /What made you score Sadness a 3\?/.test(w1.label) && w1.focused === "why-text", JSON.stringify(w1));
  await send("Input.insertText", { text: "The letter from my sister in chapter " });
  await press("2");
  await send("Input.insertText", { text: ". I put the controller down for a minute." });
  const w2 = await evaluate(`({ why: window.TOF_APP.getDraft().why.sadness, rating: window.TOF_APP.getDraft().ratings.sadness, marked: document.querySelector('#sliders .srow[data-id="sadness"]').classList.contains('has-why') })`);
  check("Typing a note stores it for that emotion and marks its row (digits go into the text, not the score)", /chapter 2\. I put the controller down for a minute\.$/.test(w2.why) && w2.rating === 3 && w2.marked, JSON.stringify(w2));
  await press("Escape");
  check("Esc in the note hands the keyboard back to the chart", (await evaluate("document.activeElement.id")) === "chart");
  await press("ArrowRight");
  const w3 = await evaluate("({ label: document.querySelector('#why-label').textContent, text: document.querySelector('#why-text').value })");
  check("Moving to another emotion switches the prompt to it", /Meaning a 6\?/.test(w3.label) && w3.text === "", JSON.stringify(w3));
  await typeInto("#why-text", "Talking to the old gardener about why he stayed.");
  await press("ArrowLeft");
  check("Going back shows the note already written", /controller down for a minute\.$/.test(await evaluate("document.querySelector('#why-text').value")));
  await press("ArrowRight");

  // ---- "Your answers" list: fills in as you type; unanswered emotions carry a clickable marker
  const al = await evaluate(`(() => { const items = [...document.querySelectorAll('#answers-list .answer')];
    return { shown: !document.querySelector('#answers').hidden, n: items.length, missing: items.filter(b => b.classList.contains('missing')).length,
      sadness: document.querySelector('#answers-list .answer[data-id="sadness"] .a-text')?.textContent, count: document.querySelector('#answers-count').textContent }; })()`);
  check("'Your answers' lists every rated emotion with the text typed so far", al.shown && al.n === N && al.missing === N - 2 && /letter from my sister/.test(al.sadness) && /^2 of 18 rated emotions answered/.test(al.count), JSON.stringify(al));
  check("Rated emotions without an answer are flagged on their slider rows too",
    await evaluate(`document.querySelector('#sliders .srow[data-id="tension"]').classList.contains('needs-why') && !document.querySelector('#sliders .srow[data-id="sadness"]').classList.contains('needs-why')`));
  await clickSel('#answers-list .answer[data-id="excitement"] .a-missing');
  await sleep(200);
  const am = await evaluate("({ label: document.querySelector('#why-label').textContent, focused: document.activeElement.id })");
  check("Clicking an unanswered marker opens that emotion's question, ready to type", /Excitement an 8\?/.test(am.label) && am.focused === "why-text", JSON.stringify(am));
  await send("Input.insertText", { text: "The opening chase through the greenhouse." });
  await sleep(100);
  check("The answer appears in the list as it is typed", /opening chase/.test(await evaluate(`document.querySelector('#answers-list .answer[data-id="excitement"] .a-text')?.textContent || ''`)));
  await clickSel("#why-next");
  await sleep(200);
  const sk = await evaluate("({ label: document.querySelector('#why-label').textContent, focused: document.activeElement.id, excitement: window.TOF_APP.getDraft().why.excitement })");
  check("'Next unanswered' skips ahead to the next rated emotion without an answer", /Tension a 6\?/.test(sk.label) && sk.focused === "why-text" && /opening chase/.test(sk.excitement), JSON.stringify(sk));
  await clickSel('#answers-list .answer[data-id="sadness"] .a-name');
  await sleep(150);
  check("Clicking an emotion's name in the list reopens its answer for editing", /letter from my sister/.test(await evaluate("document.querySelector('#why-text').value")));
  await press("Escape");
  await evaluate("window.scrollTo(0, 0); true");
  await sleep(150);
  await screenshot("02b-why-note.png");
  await evaluate("document.querySelector('#answers').scrollIntoView({ block: 'center' }); true");
  await sleep(150);
  await screenshot("02c-answers-list.png");
  await evaluate("window.scrollTo(0, 0); true");
  await sleep(150);

  // ---- Open info panel by clicking an emotion name ON THE CHART (Wonder, index 6)
  const wAng = -Math.PI / 2 + (await idx("wonder")) * (2 * Math.PI) / N;
  const lr = g.R + 16 + 10;
  await click(g.left + g.cx + Math.cos(wAng) * lr + 14, g.top + g.cy + Math.sin(wAng) * lr + 4);
  await sleep(350);
  const drawer = await evaluate(`(() => { const d = document.querySelector('#drawer'); const t = d.innerText; return { open: d.classList.contains('open'), title: d.querySelector('h2')?.textContent,
      hasDef: /Definition/i.test(t), hasLevers: /Design levers/i.test(t), hasSigns: /spot it/i.test(t), hasSources: /Sources/i.test(t), links: d.querySelectorAll('.refs a').length }; })()`);
  check("Clicking an emotion on the chart opens its info panel", drawer.open && drawer.title === "Wonder", JSON.stringify(drawer));
  check("Info panel has definition, levers, signs, sources with links", drawer.hasDef && drawer.hasLevers && drawer.hasSigns && drawer.hasSources && drawer.links > 0);
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1340, deviceScaleFactor: 1, mobile: false });
  await sleep(300);
  await evaluate("window.scrollTo(0, 0); document.querySelectorAll('.panel').forEach(p => p.scrollTop = 0); true");
  await screenshot("03-rated-legend-info-panel.png");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  await sleep(200);
  await evaluate("document.querySelector('#drawer-close').click()");
  await sleep(300);
  await screenshot("04-rated-with-target.png");
  await evaluate("window.TOF_APP.openInfo('payback'); true");
  await sleep(350);
  await screenshot("04b-payback-panel.png");
  await evaluate("document.querySelector('#drawer-close').click()");
  await sleep(300);

  // ---- Save, reload, persist
  await clickSel("#btn-save");
  await sleep(200);
  const n1 = await evaluate("window.TOF_APP.getStore().playtests.length");
  check("Save playtest stores it", n1 === 1);
  await navigate(pageUrl);
  const after = await evaluate("window.TOF_APP.getStore().playtests");
  check("Saved playtest survives a page reload", after.length === 1 && after[0].game === "Moss Garden" && after[0].build === "0.4.2" && after[0].tester === "Ana" &&
    after[0].date === "2026-12-01" && /greenhouse/.test(after[0].notes) && Object.keys(first).every((k) => after[0].ratings[k] === first[k]) &&
    /letter from my sister/.test(after[0].why?.sadness) && /gardener/.test(after[0].why?.meaning),
    `${after.length} playtest(s) after reload`);

  // ---- Second playtest (new build), save, overlay both
  await typeInto("#f-build", "0.5.0");
  await typeInto("#f-tester", "Ben");
  const second = { excitement: 5, tension: 3, frustration: 3, anger: 2, payback: 2, rivalry: 1, sadness: 4, meaning: 7, wonder: 7, curiosity: 8, calm: 8, relief: 4, fiero: 4, connection: 6, amusement: 6, sensation: 8, agency: 7, mastery: 6 };
  await evaluate(`(() => { const r = ${JSON.stringify(second)}; Object.keys(r).forEach(k => window.TOF_APP.setRating(k, r[k])); })()`);
  check("A fresh playtest starts with no notes", (await evaluate("Object.keys(window.TOF_APP.getDraft().why).length")) === 0);
  await clickSel('#sliders .srow[data-id="sadness"] .snote');
  await typeInto("#why-text", "Honestly not sad, the music was just slow.");
  await clickSel("#btn-save");
  await sleep(200);
  await clickSel("#tab-saved");
  await sleep(150);
  const boxes = await evaluate("document.querySelectorAll('#saved-list input[type=checkbox]').length");
  for (let i = 0; i < boxes; i++) {
    await clickSel(`#saved-list li:nth-child(${i + 1}) input[type=checkbox]`);
    await sleep(100);
  }
  const ov = await evaluate("window.TOF_APP.getStore().ui.checked.length");
  check("Two saved playtests overlaid for comparison", ov === 2, `${ov} overlays; legend: ${await evaluate("document.querySelector('#legend').innerText.replace(/\\n/g, ' | ')")}`);
  check("Side-by-side comparison table shown", await evaluate("document.querySelectorAll('#compare tbody tr').length === " + N));
  const wn = await evaluate("document.querySelector('#compare .why-notes')?.innerText || ''");
  check("Compare view lists each tester's reasons under the emotion", /Sadness/.test(wn) && /letter from my sister/.test(wn) && /music was just slow/.test(wn) && /Ana · 3/.test(wn) && /Ben · 4/.test(wn), wn.replace(/\n/g, " | ").slice(0, 200));
  await screenshot("05-two-playtests-overlaid.png");

  // ---- Reset with a target selected: everything clears, the target outline stays, Undo restores
  await evaluate("window.TOF_APP.setRating('wonder', 7); window.TOF_APP.setRating('calm', 2); document.querySelector('#sliders .srow[data-id=\"wonder\"] .snote').click(); true");
  await typeInto("#why-text", "The glasshouse at dawn.");
  await clickSel("#btn-reset");
  await sleep(200);
  const rs = await evaluate("(() => { const d = window.TOF_APP.getDraft(), s = window.TOF_APP.getStore(); return { ratings: Object.keys(d.ratings).length, checked: s.ui.checked.length, target: !!s.games['Moss Garden'].target, legend: document.querySelector('#legend').innerText, saved: s.playtests.length, why: Object.keys(d.why).length }; })()");
  check("Reset clears ratings, notes and overlays but keeps the target outline (and saved playtests)", rs.ratings === 0 && rs.why === 0 && rs.checked === 0 && rs.target && /Target: Moss Garden/.test(rs.legend) && rs.saved === 2, JSON.stringify(rs));
  await screenshot("05b-reset-keeps-target.png");
  await clickSel("#toast .toast-action");
  await sleep(200);
  const un = await evaluate("({ wonder: window.TOF_APP.getDraft().ratings.wonder, why: window.TOF_APP.getDraft().why.wonder, checked: window.TOF_APP.getStore().ui.checked.length })");
  check("Undo after Reset restores ratings, notes and overlays", un.wonder === 7 && un.why === "The glasshouse at dawn." && un.checked === 2, JSON.stringify(un));

  // ---- PNG export (download button)
  await clickSel("#btn-download-image");
  const png = await waitForDownload(/\.png$/);
  check("Download PNG produces a PNG file", !!png && readFileSync(png).subarray(1, 4).toString() === "PNG", png ? `${png} (${statSync(png).size} bytes)` : "no file");

  // ---- Copy image: clipboard or download fallback
  for (const f of readdirSync(dlDir)) if (f.endsWith(".png")) rmSync(join(dlDir, f));
  await evaluate("window.__tofLastCopy = null; true");
  await send("Page.bringToFront").catch(() => {});
  await clickSel("#btn-copy-image");
  await sleep(1500);
  const how = await evaluate("window.__tofLastCopy");
  const fallbackPng = await waitForDownload(/\.png$/, 2500);
  const toastTxt = await evaluate("document.querySelector('#toast').textContent");
  check("Copy image either reaches the clipboard or falls back to a download", how === "clipboard" || !!fallbackPng,
    `result: ${how || (fallbackPng ? "download (no secure clipboard)" : "none")}; toast: "${toastTxt}"`);
  writeFileSync(join(outDir, "copy-result.txt"), String(how || (fallbackPng ? "download" : "none")));

  // ---- JSON export then import into a wiped store
  await clickSel("#tab-share");
  await sleep(100);
  await clickSel("#btn-export-json");
  const json = await waitForDownload(/\.json$/);
  check("JSON export downloads a file", !!json, json || "");
  const exported = JSON.parse(readFileSync(json, "utf8"));
  check("Export contains both playtests and the target", exported.playtests.length === 2 && !!exported.games["Moss Garden"]?.target);
  check("Export carries each tester's 'why' notes", exported.playtests.some((p) => /letter from my sister/.test(p.why?.sadness)) && exported.playtests.some((p) => /music was just slow/.test(p.why?.sadness)));
  await evaluate("localStorage.clear(); true");
  await navigate(pageUrl);
  check("Store is empty before import", (await evaluate("window.TOF_APP.getStore().playtests.length")) === 0);
  await clickSel("#tab-share");
  const doc = await send("DOM.getDocument", {});
  const node = await send("DOM.querySelector", { nodeId: doc.root.nodeId, selector: "#import-file" });
  await send("DOM.setFileInputFiles", { nodeId: node.nodeId, files: [json] });
  await sleep(600);
  const imported = await evaluate("window.TOF_APP.getStore()");
  const same = exported.playtests.every((p) => {
    const q = imported.playtests.find((x) => x.id === p.id);
    return q && JSON.stringify(Object.entries(q.ratings).sort()) === JSON.stringify(Object.entries(p.ratings).sort()) && q.game === p.game && q.build === p.build && q.tester === p.tester && q.notes === p.notes && JSON.stringify(q.why) === JSON.stringify(p.why);
  });
  check("Importing the exported file restores the same ratings and notes", imported.playtests.length === 2 && same, `${imported.playtests.length} playtests imported`);
  check("Import restores the game's target", !!imported.games["Moss Garden"]?.target);
  await evaluate(`(() => { const s = ${JSON.stringify(json.replace(/\\/g, "/"))}; return true; })()`);
  // Re-import is de-duplicated
  await send("DOM.setFileInputFiles", { nodeId: node.nodeId, files: [json] });
  await sleep(500);
  check("Re-importing the same file skips duplicates", (await evaluate("window.TOF_APP.getStore().playtests.length")) === 2);
  await screenshot("06-after-import.png");

  // ---- Model dialog and light theme render
  await clickSel("#btn-model");
  await sleep(250);
  await screenshot("07-model-dialog.png");
  await evaluate("document.querySelector('#model-dialog').close(); true");
  await clickSel("#btn-theme");
  await sleep(200);
  await screenshot("08-light-theme.png");
  await clickSel("#btn-theme");

  // ---- Exported image itself: load the first playtest and overlay the second
  await evaluate("(() => { const s = window.TOF_APP.getStore(); const p = s.playtests.slice().sort((a, b) => a.date.localeCompare(b.date)); window.TOF_APP.loadPlaytest(p[1].id); return true; })()");
  await sleep(200);
  await screenshot("09a-loaded-playtest-with-overlay.png");
  await evaluate("(() => { const s = window.TOF_APP.getStore(); window.TOF_APP.loadPlaytest(s.playtests.find(p => p.build === '0.4.2').id); return true; })()");
  const dims = await evaluate("(() => { const a = window.TOF_APP.exportCanvas(); return { w: a.width, h: a.height }; })()");
  check("Exported image grows to include the 'why' notes", dims.w === 1200 && dims.h > 1400, JSON.stringify(dims));
  const dataUrl = await evaluate("window.TOF_APP.exportCanvas().toDataURL('image/png')");
  writeFileSync(join(outDir, "09-exported-image.png"), Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log("      exported image -> " + join(outDir, "09-exported-image.png"));

  // ---- Share link: copy from a loaded playtest, open it in a clean browser state, add it
  await evaluate("(() => { const s = window.TOF_APP.getStore(); window.TOF_APP.loadPlaytest(s.playtests.find(p => p.build === '0.4.2').id); return true; })()");
  const link = await evaluate("window.TOF_APP.shareLink()");
  check("Share link encodes the playtest", typeof link === "string" && link.includes("#share="), link ? `${link.length} characters` : "none");
  const hash = link.slice(link.indexOf("#"));
  await evaluate("localStorage.clear(); true");
  await send("Page.navigate", { url: "about:blank" });
  await sleep(300);
  await navigate(pageUrl + hash);
  const banner = await evaluate("({ shown: !document.querySelector('#share-banner').hidden, text: document.querySelector('#share-banner-text').textContent, legend: document.querySelector('#legend').innerText })");
  check("Opening a share link shows the shared playtest as an overlay", banner.shown && /0\.4\.2/.test(banner.text) && /Shared link/.test(banner.legend), banner.text);
  await screenshot("06b-share-link-opened.png");
  await clickSel("#btn-share-add");
  await sleep(200);
  const afterShare = await evaluate("window.TOF_APP.getStore()");
  const sp = afterShare.playtests[0];
  check("Adding a shared playtest stores it with identical ratings, notes and the target", afterShare.playtests.length === 1 && Object.keys(first).every((k) => sp.ratings[k] === first[k]) && !!afterShare.games["Moss Garden"]?.target &&
    /letter from my sister/.test(sp.why?.sadness),
    `${afterShare.playtests.length} playtest(s); hash cleared: ${await evaluate("!location.hash")}`);

  // ---- Migration: a v1 (16-axis) store with a preset target gains the new axes from the preset
  await evaluate(`localStorage.setItem("theoryoffun.v1", JSON.stringify({ version: 1, games: { "Old Game": { target: { excitement: 3, calm: 10 }, preset: "cozy" } },
    playtests: [{ id: "pt_old", game: "Old Game", build: "0.1", tester: "Zed", date: "2026-11-01", notes: "", ratings: { excitement: 4, rivalry: 6 }, outcomes: {}, model: "tof-16-v1" }], ui: { lastGame: "Old Game" } })); true`);
  await send("Page.navigate", { url: "about:blank" });
  await sleep(300);
  await navigate(pageUrl);
  const mig = await evaluate("window.TOF_APP.getStore()");
  check("Old 16-axis data loads; preset targets gain the new axes", mig.playtests.length === 1 && mig.games["Old Game"].target.anger === 1 && mig.games["Old Game"].target.payback === 1 && mig.games["Old Game"].target.calm === 10);

  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });

  // ---- Reset with No target: a completely blank slate
  await evaluate(`(() => { const s = document.querySelector('#target-preset'); s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); window.TOF_APP.setRating('fiero', 6); return true; })()`);
  await clickSel("#btn-reset");
  await sleep(200);
  const blank = await evaluate("(() => { const d = window.TOF_APP.getDraft(), s = window.TOF_APP.getStore(); return { ratings: Object.keys(d.ratings).length, outcomes: Object.keys(d.outcomes).length, checked: (s.ui.checked || []).length, target: !!(s.games[d.game] && s.games[d.game].target), legend: document.querySelector('#legend').innerText }; })()");
  check("After Reset every slider rests at 0 (far left)", await evaluate("[...document.querySelectorAll('#sliders input[type=range], #outcomes input[type=range]')].every(r => r.value === '0')"));
  check("Reset with No target leaves a blank slate", blank.ratings === 0 && blank.outcomes === 0 && blank.checked === 0 && !blank.target && !/Target:/.test(blank.legend), JSON.stringify(blank));
  await screenshot("10a-reset-blank.png");
  check("With no notes the exported image stays 1200 x 1400", await evaluate("(() => { const c = window.TOF_APP.exportCanvas(); return c.width === 1200 && c.height === 1400; })()"));

  // ---- Narrow (phone) layout
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 900, deviceScaleFactor: 1, mobile: true });
  await sleep(400);
  const hscroll = await evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1");
  check("No horizontal scroll at phone width", hscroll);
  await screenshot("10-phone.png");
  check("No JavaScript errors in the console during the whole run", consoleErrors.length === 0, consoleErrors.slice(0, 5).join(" | "));
} catch (e) {
  check("Test run completed without exceptions", false, e.stack || String(e));
} finally {
  const failed = results.filter((r) => !r.ok).length;
  writeFileSync(join(outDir, "results.json"), JSON.stringify(results, null, 2));
  console.log(`\n${results.length - failed}/${results.length} checks passed. Output: ${outDir}`);
  try { await send("Browser.close"); } catch { /* ignore */ }
  setTimeout(() => { try { proc.kill(); } catch { /* ignore */ } process.exit(failed ? 1 : 0); }, 500);
}
