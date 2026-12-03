/* Theory of Fun: application logic (no framework, no build). */
(function () {
  "use strict";

  var M = window.TOF_MODEL, C = window.TOF_CHART, REFS = window.TOF_REFS || {};
  var AXES = M.AXES, N = AXES.length;
  var STORAGE_KEY = "theoryoffun.v1";
  var MAX_OVERLAYS = 5;
  var OVERLAY_DASHES = [[9, 5], [2, 4], [12, 4, 2, 4], [5, 3], [1, 3]];

  // ---------------------------------------------------------------- state
  var store = { games: {}, playtests: [], ui: {} };
  var storageOk = true;

  var draft = blankDraft();          // the playtest currently being rated
  var loadedId = null;               // id of saved playtest loaded into the draft, if any
  var editTarget = false;            // true => dragging edits the game's target shape
  var activeAxis = 0, hoverAxis = null, dragAxis = null, lastKey = null, centerPending = false, axisEngaged = false;

  function blankDraft(prev) {
    return {
      game: prev ? prev.game : (store.ui.lastGame || ""),
      build: prev ? prev.build : "",
      tester: "",
      date: todayISO(),
      notes: "",
      ratings: {},
      outcomes: {},
      why: {}            // optional free-text note per emotion: what made the tester give that score
    };
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function uid() {
    return "pt_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }

  // ---------------------------------------------------------------- storage
  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        store.games = parsed.games || {};
        store.playtests = Array.isArray(parsed.playtests) ? parsed.playtests : [];
        store.ui = parsed.ui || {};
      }
    } catch (e) {
      storageOk = false;
    }
    try {
      var d = window.localStorage.getItem(STORAGE_KEY + ".draft");
      if (d) {
        var pd = JSON.parse(d);
        if (pd && pd.draft) { draft = Object.assign(blankDraft(), pd.draft); loadedId = pd.loadedId || null; }
      }
    } catch (e) { /* ignore */ }
    if (!draft.game && store.ui.lastGame) draft.game = store.ui.lastGame;
    migrateTargets();
  }
  // Targets created from a preset under an older model version lack the newer axes
  // (e.g. Anger and Payback, added in tof-18-v2). Fill those in from the same preset;
  // custom targets are left alone (a blank axis simply has no target).
  function migrateTargets() {
    Object.keys(store.games).forEach(function (g) {
      var gm = store.games[g];
      if (!gm || !gm.target || !gm.preset) return;
      var pr = M.PRESETS.find(function (x) { return x.id === gm.preset; });
      if (!pr) return;
      AXES.forEach(function (a) { if (gm.target[a.id] == null) gm.target[a.id] = pr.values[a.id]; });
    });
  }
  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, games: store.games, playtests: store.playtests, ui: store.ui }));
      storageOk = true;
    } catch (e) {
      storageOk = false;
    }
    showStorageWarning();
  }
  function persistDraft() {
    try { window.localStorage.setItem(STORAGE_KEY + ".draft", JSON.stringify({ draft: draft, loadedId: loadedId })); } catch (e) { /* ignore */ }
  }
  function showStorageWarning() {
    var el = $("#storage-warning");
    if (storageOk) { el.hidden = true; return; }
    el.hidden = false;
    el.textContent = "This browser is blocking local storage (private window or strict settings?), so saved playtests won't survive a reload. Use Share data → Download .json to keep your work.";
  }

  // ---------------------------------------------------------------- helpers
  function $(s, root) { return (root || document).querySelector(s); }
  function $all(s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); }
  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "class") e.className = attrs[k];
      else if (k === "text") e.textContent = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    (children || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function isNum(v) { return typeof v === "number" && isFinite(v); }
  function clampRating(v) { v = Math.round(Number(v)); return isFinite(v) ? Math.max(0, Math.min(10, v)) : null; }

  var toastTimer = null;
  function toast(msg, ms, action) {
    var t = $("#toast");
    t.textContent = msg; t.hidden = false;
    if (action) {
      t.appendChild(el("button", { class: "toast-action", type: "button", text: action.label, onclick: function () {
        t.hidden = true; clearTimeout(toastTimer); action.fn();
      } }));
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, ms || 2600);
  }

  function currentGame() { return (draft.game || "").trim(); }
  function gameTarget(game) {
    var g = store.games[game || currentGame()];
    return g && g.target && Object.keys(g.target).length ? g.target : null;
  }
  function ensureGame(game) {
    if (!game) return null;
    if (!store.games[game]) store.games[game] = { target: null };
    return store.games[game];
  }
  function playtestLabel(p) {
    var bits = [p.game || "Untitled", p.build ? "build " + p.build : null].filter(Boolean).join(" · ");
    return bits;
  }
  function playtestSub(p) {
    return [p.tester || "anonymous", p.date || ""].filter(Boolean).join(" · ");
  }

  // ---------------------------------------------------------------- theme
  function applyTheme() {
    var t = store.ui.theme;
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
  }
  function effectiveDark() {
    var t = store.ui.theme;
    if (t === "dark") return true;
    if (t === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function chartTheme() {
    return {
      surface: cssVar("--surface"), text: cssVar("--text"), textMuted: cssVar("--muted"),
      grid: cssVar("--grid"), gridStrong: cssVar("--grid-strong"), shadow: cssVar("--shadow-band"),
      target: cssVar("--target"), surface2: cssVar("--surface-2"), border: cssVar("--border"),
      accent: cssVar("--accent"), accentSoft: cssVar("--accent-soft"), shadowInk: cssVar("--shadow-ink")
    };
  }
  function seriesColor(slot) { return cssVar("--s" + (slot + 1)); }
  function hexToRgba(hex, a) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  // ---------------------------------------------------------------- series assembly
  function checkedIds() { return store.ui.checked || []; }
  function overlays() {
    var ids = checkedIds();
    var list = [];
    ids.forEach(function (id) {
      var p = store.playtests.find(function (x) { return x.id === id; });
      if (p) list.push(p);
    });
    return list.slice(0, MAX_OVERLAYS);
  }
  function averageOf(list) {
    var r = {};
    AXES.forEach(function (a) {
      var vals = list.map(function (p) { return p.ratings[a.id]; }).filter(isNum);
      if (vals.length) r[a.id] = Math.round(vals.reduce(function (s, v) { return s + v; }, 0) / vals.length * 10) / 10;
    });
    return r;
  }
  function buildSeries() {
    var th = chartTheme();
    var series = [];
    var target = gameTarget();
    if (target && store.ui.showTarget !== false) {
      series.push({
        kind: "target", label: "Target: " + (currentGame() || "this game"), color: th.target,
        ratings: target, dash: [7, 5], lineWidth: editTarget ? 2.5 : 1.75,
        points: editTarget, editable: editTarget
      });
    }
    var ov = overlays();
    ov.forEach(function (p, i) {
      if (loadedId && p.id === loadedId) return; // the draft already shows it
      var col = seriesColor(1 + (i % 5));
      series.push({
        kind: "overlay", id: p.id, label: playtestLabel(p) + " (" + playtestSub(p) + ")", color: col,
        ratings: p.ratings, dash: OVERLAY_DASHES[i % OVERLAY_DASHES.length], points: true, lineWidth: 2
      });
    });
    if (store.ui.showAverage && ov.length >= 2) {
      series.push({
        kind: "average", label: "Average of " + ov.length + " ticked", color: th.text,
        ratings: averageOf(ov), dash: [1, 0], lineWidth: 1.5, points: false
      });
    }
    if (sharedView) {
      series.push({
        kind: "shared", label: "Shared link: " + playtestLabel(sharedView) + " (" + playtestSub(sharedView) + ")", color: seriesColor(5),
        ratings: sharedView.ratings, dash: [3, 3], points: true, lineWidth: 2.25
      });
    }
    var cur = seriesColor(0);
    series.push({
      kind: "current", label: loadedId ? "Loaded: " + playtestLabel(draft) + " (" + playtestSub(draft) + ")" : "This playtest (unsaved)",
      color: cur, fill: hexToRgba(cur, 0.16), ratings: draft.ratings, points: true,
      editable: !editTarget, lineWidth: 2.5
    });
    return series;
  }

  // ---------------------------------------------------------------- chart
  var canvas, ctx, cssSize = 600;
  function sizeCanvas() {
    var wrap = $("#chart-wrap");
    var rect = wrap.getBoundingClientRect();
    cssSize = Math.max(280, Math.floor(Math.min(rect.width, rect.height || rect.width)));
    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(cssSize * dpr);
    canvas.height = Math.round(cssSize * dpr);
    canvas.style.width = cssSize + "px";
    canvas.style.height = cssSize + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function chartSpec(extra) {
    var target = gameTarget();
    var spec = {
      axes: AXES, theme: chartTheme(), series: buildSeries(),
      activeAxis: axisEngaged ? activeAxis : null, hoverAxis: hoverAxis,
      labelScale: cssSize < 400 ? 0.74 : (cssSize < 520 ? 0.85 : 1),
      valueText: function (ax) {
        // Only show what exists: the rating, the target, both, or nothing.
        var v = draft.ratings[ax.id];
        var t = target && store.ui.showTarget !== false && isNum(target[ax.id]) ? "target " + target[ax.id] : "";
        if (isNum(v)) return t ? v + " · " + t : String(v);
        return t;
      }
    };
    // Reserve exactly enough room around the circle for the widest label pill.
    if (ctx) spec.labelPad = C.labelPadFor(ctx, AXES, spec.labelScale);
    return Object.assign(spec, extra || {});
  }
  function render() {
    if (!ctx) return;
    C.draw(ctx, cssSize, cssSize, chartSpec());
    renderMatch();
    renderWhy();
  }

  function editableRatings() {
    if (editTarget) {
      var g = ensureGame(currentGame() || "Untitled game");
      if (!g.target) g.target = {};
      return g.target;
    }
    return draft.ratings;
  }
  function setRating(axisIdx, value, opts) {
    var r = editableRatings();
    var id = AXES[axisIdx].id;
    if (value == null) delete r[id]; else r[id] = value;
    if (editTarget) { store.ui.targetPreset = ""; persist(); syncPresetSelect(); }
    else persistDraft();
    if (!opts || !opts.skipSliders) syncSliders();
    render();
  }

  function localXY(ev) {
    var rect = canvas.getBoundingClientRect();
    return { x: (ev.clientX - rect.left) * (cssSize / rect.width), y: (ev.clientY - rect.top) * (cssSize / rect.height) };
  }
  function nearPoint(x, y) {
    var g = C.geometry(cssSize, cssSize, chartSpec());
    var r = editableRatings(), best = -1, bestD = 18;
    for (var i = 0; i < N; i++) {
      var v = r[AXES[i].id];
      if (!isNum(v) || v * g.R / 10 < 14) continue; // points at/near the centre overlap; pick those by direction instead
      var p = C.pointFor(g, i, N, v);
      var d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function bindChart() {
    canvas = $("#chart");
    ctx = canvas.getContext("2d");
    sizeCanvas();
    if (window.ResizeObserver) new ResizeObserver(function () { sizeCanvas(); render(); }).observe($("#chart-wrap"));
    else window.addEventListener("resize", function () { sizeCanvas(); render(); });

    canvas.addEventListener("pointerdown", function (ev) {
      var p = localXY(ev);
      var lab = C.labelHit(ctx, cssSize, cssSize, chartSpec(), p.x, p.y);
      if (lab >= 0) { activeAxis = lab; openInfo(AXES[lab].id); render(); return; }
      var pick = C.pick(cssSize, cssSize, chartSpec(), p.x, p.y, null);
      if (!pick.inside) return;
      axisEngaged = true;
      canvas.setPointerCapture(ev.pointerId);
      hideTooltip();
      ev.preventDefault();
      if (pick.dist < 14) { centerPending = true; return; } // wait to see which way the drag goes
      var np = nearPoint(p.x, p.y);
      dragAxis = np >= 0 ? np : pick.axis;
      activeAxis = dragAxis;
      canvas.setPointerCapture(ev.pointerId);
      var v = C.pick(cssSize, cssSize, chartSpec(), p.x, p.y, dragAxis).value;
      setRating(dragAxis, v);
      hideTooltip();
      ev.preventDefault();
    });
    canvas.addEventListener("pointermove", function (ev) {
      var p = localXY(ev);
      if (centerPending) {
        var pk = C.pick(cssSize, cssSize, chartSpec(), p.x, p.y, null);
        if (pk.dist < 16) return;
        centerPending = false;
        dragAxis = pk.axis; activeAxis = dragAxis;
      }
      if (dragAxis != null) {
        var v = C.pick(cssSize, cssSize, chartSpec(), p.x, p.y, dragAxis).value;
        var cur = editableRatings()[AXES[dragAxis].id];
        if (cur !== v) setRating(dragAxis, v);
        return;
      }
      var lab = C.labelHit(ctx, cssSize, cssSize, chartSpec(), p.x, p.y);
      var pick = C.pick(cssSize, cssSize, chartSpec(), p.x, p.y, null);
      var h = lab >= 0 ? lab : (pick.inside ? pick.axis : null);
      canvas.style.cursor = lab >= 0 ? "pointer" : (pick.inside ? "crosshair" : "default");
      if (h !== hoverAxis) { hoverAxis = h; render(); }
      if (h != null) showTooltip(h, p); else hideTooltip();
    });
    function endDrag(ev) {
      centerPending = false;
      dragAxis = null;
      try { canvas.releasePointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    }
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("pointerleave", function () { hoverAxis = null; hideTooltip(); render(); });
    document.addEventListener("keydown", onAxisKey);
  }

  // Keyboard model. Everything works from anywhere on the page, except while typing in a text
  // box, date, dropdown or the outcome sliders:
  //   Left/Right  move the selected axis
  //   0-9         rate it (1 then 0 quickly = 10)       Del/Backspace  clear it
  //   Enter       open its guide (not while a button or link has focus)
  //   Up/Down     nudge it, only with the chart or an emotion slider focused (so page scrolling still works)
  function onAxisKey(ev) {
    if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if ($("#model-dialog").open) return;
    var t = ev.target || document.body, tag = t.tagName;
    var isRange = tag === "INPUT" && t.type === "range";
    var isAxisSlider = isRange && !!t.closest("#sliders");
    var typing = (tag === "INPUT" && !isRange && t.type !== "checkbox" && t.type !== "radio" && t.type !== "button") ||
      tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable || (isRange && !isAxisSlider);
    if (typing) return;
    var k = ev.key;
    var local = t === canvas || isAxisSlider;
    var onPage = t === document.body || t === document.documentElement;
    var cur = editableRatings()[AXES[activeAxis].id];
    var moved = false;
    if (k === "ArrowRight" || k === "ArrowLeft") {
      activeAxis = (activeAxis + (k === "ArrowRight" ? 1 : N - 1)) % N;
      moved = true;
    } else if (/^[0-9]$/.test(k)) {
      // "1" then "0" in quick succession on the same axis types 10; a lone "0" is 0.
      var now = Date.now();
      var ten = k === "0" && lastKey && lastKey.key === "1" && lastKey.axis === activeAxis && now - lastKey.t < 900;
      setRating(activeAxis, ten ? 10 : Number(k));
      lastKey = { key: k, axis: activeAxis, t: now };
    } else if (k === "Delete" || k === "Backspace") {
      setRating(activeAxis, null);
    } else if (k === "Enter" && (local || onPage)) {
      openInfo(AXES[activeAxis].id); // on buttons and links, Enter keeps its normal meaning
    } else if ((k === "ArrowUp" || k === "ArrowDown") && local) {
      // Up/Down stay tied to the chart and sliders so they never hijack page scrolling.
      if (k === "ArrowUp") setRating(activeAxis, isNum(cur) ? Math.min(10, cur + 1) : 1);
      else setRating(activeAxis, isNum(cur) ? Math.max(0, cur - 1) : 0);
    } else {
      return;
    }
    ev.preventDefault();
    axisEngaged = true;
    if (moved) {
      if (isAxisSlider) {
        var next = $('#sliders .srow[data-id="' + AXES[activeAxis].id + '"] input[type=range]');
        if (next) next.focus();
      }
      if ($("#drawer").classList.contains("open")) openInfo(AXES[activeAxis].id, { keepFocus: true });
    }
    syncSliders();
    markActiveRow();
    render();
  }

  function showTooltip(axisIdx, p) {
    var tt = $("#tooltip");
    var ax = AXES[axisIdx];
    var rows = buildSeries().map(function (s) {
      var v = s.ratings ? s.ratings[ax.id] : null;
      return '<div class="tt-row"><i class="swatch' + (s.dash && s.dash.length && s.dash[1] ? " dashed" : "") + '" style="border-top-color:' + s.color + '"></i><span>' +
        esc(shortLabel(s)) + "</span><span>" + (isNum(v) ? v : "–") + "</span></div>";
    }).join("");
    tt.innerHTML = '<div class="tt-title">' + esc(ax.name) + (ax.shadow ? " ◆" : "") + "</div>" + rows +
      (draft.why[ax.id] ? '<div class="tt-why">“' + esc(draft.why[ax.id].length > 140 ? draft.why[ax.id].slice(0, 139) + "…" : draft.why[ax.id]) + '”</div>' : "") +
      '<div class="tt-row" style="margin-top:4px;color:var(--muted)">Click the name for the full guide.</div>';
    tt.hidden = false;
    var wrapW = $("#chart-wrap").clientWidth;
    var x = p.x + 16, y = p.y + 12;
    if (x + 220 > wrapW) x = p.x - 236;
    tt.style.left = Math.max(0, x) + "px"; tt.style.top = Math.max(0, y) + "px";
  }
  function hideTooltip() { $("#tooltip").hidden = true; }
  function shortLabel(s) {
    if (s.kind === "current") return loadedId ? "Loaded playtest" : "This playtest";
    if (s.kind === "target") return "Target";
    if (s.kind === "average") return "Average";
    if (s.kind === "shared") return "Shared link";
    return s.label.length > 34 ? s.label.slice(0, 33) + "…" : s.label;
  }

  // ---------------------------------------------------------------- match score
  function matchScore(ratings, target) {
    var diffs = [];
    AXES.forEach(function (a) {
      if (isNum(ratings[a.id]) && isNum(target[a.id])) diffs.push({ axis: a, d: ratings[a.id] - target[a.id] });
    });
    if (!diffs.length) return null;
    var mad = diffs.reduce(function (s, x) { return s + Math.abs(x.d); }, 0) / diffs.length;
    var score = Math.round(100 - mad / 10 * 100);
    diffs.sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
    return { score: score, n: diffs.length, gaps: diffs.filter(function (x) { return Math.abs(x.d) >= 2; }).slice(0, 3) };
  }
  function renderMatch() {
    var box = $("#match");
    var target = gameTarget();
    if (!target || editTarget) { box.hidden = true; return; }
    var m = matchScore(draft.ratings, target);
    if (!m) { box.hidden = true; return; }
    var gaps = m.gaps.length ? "Biggest gaps: " + m.gaps.map(function (g) {
      return "<strong>" + esc(g.axis.name) + "</strong> " + (g.d > 0 ? "+" : "") + g.d;
    }).join(", ") : "No axis is more than 1 point off target.";
    box.hidden = false;
    box.innerHTML = '<span class="score">' + m.score + '%</span><span>target match<br><small>' + m.n + " of " + N + ' axes compared</small></span><span class="gaps">' + gaps + "</span>";
  }

  // ---------------------------------------------------------------- legend
  function renderLegend() {
    // One compact, wrapping row: what is drawn on the chart, plus the shadow-emotion key.
    var lg = $("#legend");
    lg.innerHTML = "";
    buildSeries().slice().reverse().forEach(function (s) {
      var dashed = s.dash && s.dash.length && s.dash[1] ? (s.dash[0] <= 2 ? " dotted" : " dashed") : "";
      lg.appendChild(el("span", { class: "legend-item", title: s.label }, [
        el("i", { class: "swatch" + dashed, style: "border-top-color:" + s.color }), el("span", { class: "legend-label", text: s.label })]));
    });
    lg.appendChild(el("span", { class: "legend-item", title: "Unpleasant in the moment, but a game may deliberately want it" }, [
      el("i", { class: "swatch band" }), el("span", { class: "legend-label", text: "◆ Shadow emotion" })]));
    lg.appendChild(el("button", { class: "legend-help", type: "button", onclick: openModel, text: "How to read the chart" }));
  }

  // ---------------------------------------------------------------- sliders
  function sliderRow(item, value, onChange, onClear, isOutcome) {
    var row = el("div", { class: "srow" + (isNum(value) ? "" : " unrated"), "data-id": item.id });
    var name = el("button", { class: "sname" + (item.shadow ? " shadow" : ""), type: "button", title: "About " + item.name, onclick: function () { openInfo(item.id); } }, [item.name]);
    var range = el("input", { type: "range", min: 0, max: 10, step: 1, value: isNum(value) ? value : 0, "aria-label": item.name + " rating, 0 to 10" });
    var val = el("span", { class: "sval", text: isNum(value) ? String(value) : "–" });
    var clr = el("button", { class: "sclear", type: "button", title: "Clear " + item.name, "aria-label": "Clear " + item.name, text: "×" });
    range.addEventListener("input", function () { onChange(Number(range.value)); });
    range.addEventListener("pointerup", function () { if (row.classList.contains("unrated")) onChange(Number(range.value)); });
    range.addEventListener("pointerdown", function () { if (!isOutcome) { activeAxis = AXES.indexOf(item); render(); } });
    range.addEventListener("focus", function () { if (!isOutcome) { axisEngaged = true; activeAxis = AXES.indexOf(item); render(); markActiveRow(); } });
    clr.addEventListener("click", onClear);
    row.appendChild(name); row.appendChild(range); row.appendChild(val);
    if (!isOutcome && !editTarget) {
      var note = el("button", { class: "snote", type: "button", title: "Why this score? Add a note about " + item.name, "aria-label": "Why this " + item.name + " score? Add a note", "aria-pressed": "false" });
      note.innerHTML = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M3 2.5h10a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 13 11.5H7l-3.2 2.4a.4.4 0 0 1-.65-.32V11.5H3A1.5 1.5 0 0 1 1.5 10V4A1.5 1.5 0 0 1 3 2.5z"/></svg>';
      note.addEventListener("click", function () { focusWhy(AXES.indexOf(item)); });
      row.appendChild(note);
      markNote(row, !!draft.why[item.id]);
    } else row.appendChild(el("span"));
    row.appendChild(clr);
    return row;
  }
  function renderSliders() {
    var box = $("#sliders");
    box.innerHTML = "";
    var r = editableRatings();
    // Group by opposing pair so the panel mirrors the chart.
    for (var p = 0; p < N / 2; p++) {
      var a = AXES[p], b = AXES[p + N / 2];
      box.appendChild(el("div", { class: "pair-head" }, [el("span", { text: a.pairName }), el("span", { text: M.PAIR_TYPES[a.pairType].label })]));
      [a, b].forEach(function (ax) {
        var idx = AXES.indexOf(ax);
        box.appendChild(sliderRow(ax, r[ax.id], function (v) { activeAxis = idx; setRating(idx, v, { skipSliders: true }); updateRow(ax.id); },
          function () { setRating(idx, null); }));
      });
    }
    var ob = $("#outcomes");
    ob.innerHTML = "";
    M.OUTCOMES.forEach(function (o) {
      ob.appendChild(sliderRow(o, draft.outcomes[o.id], function (v) { draft.outcomes[o.id] = v; persistDraft(); updateOutcomeRow(o.id); },
        function () { delete draft.outcomes[o.id]; persistDraft(); renderSliders(); }, true));
    });
    ob.parentElement && ($("#outcomes").style.display = editTarget ? "none" : "");
    markActiveRow();
  }
  function updateRow(id) {
    var row = $('#sliders .srow[data-id="' + id + '"]');
    if (!row) return;
    var v = editableRatings()[id];
    row.classList.toggle("unrated", !isNum(v));
    $(".sval", row).textContent = isNum(v) ? String(v) : "–";
    markActiveRow();
  }
  function updateOutcomeRow(id) {
    var row = $('#outcomes .srow[data-id="' + id + '"]');
    var v = draft.outcomes[id];
    row.classList.toggle("unrated", !isNum(v));
    $(".sval", row).textContent = isNum(v) ? String(v) : "–";
  }
  function syncSliders() {
    var r = editableRatings();
    AXES.forEach(function (a) {
      var row = $('#sliders .srow[data-id="' + a.id + '"]');
      if (!row) return;
      var v = r[a.id];
      $("input", row).value = isNum(v) ? v : 0;
      updateRow(a.id);
    });
  }
  function markActiveRow() {
    $all("#sliders .srow").forEach(function (row) { row.classList.toggle("active", row.getAttribute("data-id") === AXES[activeAxis].id); });
  }

  // ---------------------------------------------------------------- "why this score?" notes
  // Self-reports can be off, so the tester can say what actually happened behind each score.
  // One box under the chart follows the selected emotion; it appears once the tester starts rating.
  var whyShownFor = null;
  function whyOf(p) { return (p && p.why) || {}; }
  // Keep only notes for known emotions, trimmed and capped (also used to sanitise imports).
  function cleanWhy(w, max) {
    var out = {};
    if (w && typeof w === "object") AXES.forEach(function (a) {
      var t = typeof w[a.id] === "string" ? w[a.id].trim().slice(0, max || 1000) : "";
      if (t) out[a.id] = t;
    });
    return out;
  }
  function whyCount(p) { var w = whyOf(p); return AXES.filter(function (a) { return w[a.id]; }).length; }
  function renderWhy() {
    var box = $("#why");
    if (!box) return;
    var show = axisEngaged && !editTarget;
    box.hidden = !show;
    if (!show) { whyShownFor = null; renderAnswers(); return; }
    var ax = AXES[activeAxis], v = draft.ratings[ax.id];
    var name = '<strong class="' + (ax.shadow ? "shadow" : "") + '">' + esc(ax.name) + "</strong>";
    $("#why-label").innerHTML = isNum(v)
      ? "What made you score " + name + " " + (v === 8 ? "an " : "a ") + v + "?"
      : name + " isn&rsquo;t rated yet. Anything to say about it?";
    var ta = $("#why-text");
    // Never overwrite what the tester is typing; refresh when the selected emotion changes.
    if (whyShownFor !== ax.id || document.activeElement !== ta) {
      var t = draft.why[ax.id] || "";
      if (ta.value !== t) ta.value = t;
      whyShownFor = ax.id;
    }
    renderAnswers();
  }
  function setWhy(id, text) {
    if (text && text.trim()) draft.why[id] = text; else delete draft.why[id];
    persistDraft();
    var row = $('#sliders .srow[data-id="' + id + '"]');
    if (row) markNote(row, !!draft.why[id]);
    renderAnswers();
  }
  function markNote(row, has) {
    row.classList.toggle("has-why", has);
    var b = $(".snote", row);
    if (b) b.setAttribute("aria-pressed", has ? "true" : "false");
  }
  // Emotions that belong in the answers list: every rated one, plus any unrated one with a note.
  function answerAxes() { return AXES.filter(function (a) { return isNum(draft.ratings[a.id]) || draft.why[a.id]; }); }
  function unansweredAfter(idx) {
    for (var k = 1; k <= N; k++) {
      var a = AXES[(idx + k) % N];
      if (isNum(draft.ratings[a.id]) && !draft.why[a.id]) return (idx + k) % N;
    }
    return -1;
  }
  // The answers so far, filling in as the tester types. Every entry (name, text or the
  // "Add why" marker) is one button that reopens the box for that emotion.
  var answersSig = null;
  function renderAnswers() {
    var box = $("#answers");
    if (!box) return;
    var items = editTarget ? [] : answerAxes();
    var cur = axisEngaged ? AXES[activeAxis].id : null;
    var sig = JSON.stringify([cur, items.map(function (a) { return [a.id, draft.ratings[a.id], draft.why[a.id] || ""]; })]);
    var next = axisEngaged ? unansweredAfter(activeAxis) : -1;
    $("#why-next").hidden = next < 0 || next === activeAxis;
    // Slider rows show the same thing: a dot on the speech bubble = rated but not answered yet.
    $all("#sliders .srow").forEach(function (row) {
      var id = row.getAttribute("data-id");
      row.classList.toggle("needs-why", !editTarget && isNum(draft.ratings[id]) && !draft.why[id]);
    });
    if (sig === answersSig) return;
    answersSig = sig;
    box.hidden = !items.length;
    if (!items.length) return;
    var rated = items.filter(function (a) { return isNum(draft.ratings[a.id]); });
    var done = rated.filter(function (a) { return draft.why[a.id]; }).length;
    $("#answers-count").textContent = done + " of " + rated.length + " rated " + (rated.length === 1 ? "emotion" : "emotions") + " answered" + (done < rated.length ? " · the rest are optional" : "");
    var list = $("#answers-list");
    list.innerHTML = "";
    items.forEach(function (a) {
      var v = draft.ratings[a.id], note = draft.why[a.id];
      var b = el("button", {
        type: "button", class: "answer" + (note ? "" : " missing") + (a.id === cur ? " current" : ""), "data-id": a.id,
        title: note ? "Edit your answer for " + a.name : "Add a reason for " + a.name + " (optional)"
      }, [
        el("span", { class: "a-top" }, [
          el("span", { class: "a-name" + (a.shadow ? " shadow" : ""), text: a.name }),
          el("span", { class: "a-score", text: isNum(v) ? String(v) : "–" })
        ]),
        note ? el("span", { class: "a-text", text: note }) : el("span", { class: "a-missing", text: "No answer yet · Add why" })
      ]);
      b.addEventListener("click", function () { focusWhy(AXES.indexOf(a)); });
      list.appendChild(el("li", null, [b]));
    });
  }
  function focusWhy(idx) {
    activeAxis = idx; axisEngaged = true;
    render(); markActiveRow();
    var ta = $("#why-text");
    $("#why").scrollIntoView({ block: "nearest", behavior: "smooth" });
    ta.focus({ preventScroll: true });
  }
  function bindWhy() {
    var ta = $("#why-text");
    ta.addEventListener("input", function () { setWhy(AXES[activeAxis].id, ta.value); });
    ta.addEventListener("blur", function () { if (draft.why[AXES[activeAxis].id]) { draft.why[AXES[activeAxis].id] = ta.value.trim(); persistDraft(); } });
    // Esc hands the keyboard back to the chart so arrow and number keys rate again.
    ta.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); canvas.focus(); } });
    // Skip: leave this one blank and jump to the next rated emotion that has no answer.
    $("#why-next").addEventListener("click", function () {
      var i = unansweredAfter(activeAxis);
      if (i >= 0) focusWhy(i);
    });
  }

  // ---------------------------------------------------------------- session fields
  function bindFields() {
    var map = { "#f-game": "game", "#f-build": "build", "#f-tester": "tester", "#f-date": "date", "#f-notes": "notes" };
    Object.keys(map).forEach(function (sel) {
      $(sel).addEventListener("input", function (e) {
        draft[map[sel]] = e.target.value;
        if (map[sel] === "game") {
          store.ui.lastGame = draft.game.trim();
          persist();
          syncPresetSelect(); renderSaved(); renderLegend(); render();
        }
        persistDraft();
      });
    });
  }
  function syncFields() {
    $("#f-game").value = draft.game || "";
    $("#f-build").value = draft.build || "";
    $("#f-tester").value = draft.tester || "";
    $("#f-date").value = draft.date || "";
    $("#f-notes").value = draft.notes || "";
    var note = $("#editing-note");
    var loaded = loadedId && store.playtests.find(function (p) { return p.id === loadedId; });
    if (loaded) {
      note.hidden = false;
      note.textContent = "Editing a saved playtest. Save updates it, and Save as new keeps the original.";
      $("#btn-save").textContent = "Update playtest";
      $("#btn-save-new").hidden = false;
    } else {
      loadedId = null;
      note.hidden = true;
      $("#btn-save").textContent = "Save playtest";
      $("#btn-save-new").hidden = true;
    }
    var dl = $("#game-list"); dl.innerHTML = "";
    knownGames().forEach(function (g) { dl.appendChild(el("option", { value: g })); });
  }
  function knownGames() {
    var set = {};
    Object.keys(store.games).forEach(function (g) { if (g) set[g] = 1; });
    store.playtests.forEach(function (p) { if (p.game) set[p.game] = 1; });
    return Object.keys(set).sort();
  }

  function savePlaytest(asNew) {
    var rated = AXES.filter(function (a) { return isNum(draft.ratings[a.id]); }).length;
    if (!rated) { toast("Rate at least one emotion before saving."); return; }
    var game = currentGame() || "Untitled game";
    var rec = {
      id: (!asNew && loadedId) ? loadedId : uid(),
      game: game, build: (draft.build || "").trim(), tester: (draft.tester || "").trim(),
      date: draft.date || todayISO(), notes: draft.notes || "",
      ratings: Object.assign({}, draft.ratings), outcomes: Object.assign({}, draft.outcomes),
      why: cleanWhy(draft.why),
      model: M.version, savedAt: new Date().toISOString()
    };
    ensureGame(game);
    var idx = store.playtests.findIndex(function (p) { return p.id === rec.id; });
    if (idx >= 0) store.playtests[idx] = rec; else store.playtests.unshift(rec);
    store.ui.lastGame = game;
    persist();
    toast((idx >= 0 ? "Updated " : "Saved ") + playtestLabel(rec) + " — " + rated + "/" + N + " axes rated" + (storageOk ? "" : " (NOT persisted: storage blocked)"));
    // Start a fresh draft for the next tester but keep game + build.
    draft = blankDraft(rec);
    loadedId = null;
    persistDraft();
    syncFields(); renderSliders(); renderSaved(); renderLegend(); render();
  }

  // ---------------------------------------------------------------- reset
  // Back to a blank chart: no ratings, outcomes, overlays or shared-link overlay. The game's
  // target shape (if any) is kept, and saved playtests are never touched. Undo is offered.
  function resetChart() {
    var hasAnything = Object.keys(draft.ratings).length || Object.keys(draft.outcomes).length || whyCount(draft) ||
      checkedIds().length || store.ui.showAverage || sharedView || loadedId;
    if (!hasAnything) { toast(gameTarget() ? "Already blank. Only the target is showing." : "Already blank."); return; }
    var snap = {
      ratings: Object.assign({}, draft.ratings), outcomes: Object.assign({}, draft.outcomes), why: Object.assign({}, draft.why), loadedId: loadedId,
      checked: checkedIds().slice(), showAverage: !!store.ui.showAverage
    };
    draft.ratings = {}; draft.outcomes = {}; draft.why = {};
    loadedId = null;
    store.ui.checked = []; store.ui.showAverage = false;
    if (sharedView) closeShare();
    if (editTarget) { editTarget = false; syncEditTargetUI(); }
    axisEngaged = false; activeAxis = 0;
    persist(); persistDraft();
    syncFields(); syncPresetSelect(); renderSliders(); renderSaved(); renderLegend(); render();
    toast(gameTarget() ? "Reset. The target shape is kept." : "Reset to a blank chart.", 6000, { label: "Undo", fn: function () {
      draft.ratings = snap.ratings; draft.outcomes = snap.outcomes; draft.why = snap.why;
      loadedId = snap.loadedId && store.playtests.some(function (p) { return p.id === snap.loadedId; }) ? snap.loadedId : null;
      store.ui.checked = snap.checked.filter(function (id) { return store.playtests.some(function (p) { return p.id === id; }); });
      store.ui.showAverage = snap.showAverage;
      persist(); persistDraft();
      syncFields(); renderSliders(); renderSaved(); renderLegend(); render();
      toast("Reset undone.");
    } });
  }

  // ---------------------------------------------------------------- saved list & compare
  function renderSaved() {
    var list = $("#saved-list");
    list.innerHTML = "";
    var onlyGame = $("#filter-game").checked;
    var game = currentGame();
    var items = store.playtests.filter(function (p) { return !onlyGame || !game || p.game === game; });
    $("#saved-count").textContent = String(store.playtests.length);
    if (!items.length) {
      list.appendChild(el("li", { class: "empty", text: store.playtests.length ? "No saved playtests for this game yet. Untick “Only this game” to see all." : "No saved playtests yet. Rate one and press Save playtest." }));
    }
    var checked = checkedIds();
    var ovIndex = {};
    overlays().forEach(function (p, i) { ovIndex[p.id] = i; });
    items.forEach(function (p) {
      var cb = el("input", { type: "checkbox", "aria-label": "Overlay " + playtestLabel(p) });
      cb.checked = checked.indexOf(p.id) >= 0;
      cb.addEventListener("change", function () {
        var ids = checkedIds().slice();
        if (cb.checked) {
          if (ids.length >= MAX_OVERLAYS) { cb.checked = false; toast("Up to " + MAX_OVERLAYS + " overlays at once. Untick one first."); return; }
          ids.push(p.id);
        } else ids = ids.filter(function (x) { return x !== p.id; });
        store.ui.checked = ids; persist();
        renderSaved(); renderLegend(); render();
      });
      var dot = ovIndex[p.id] != null && p.id !== loadedId ? el("i", { class: "dot", style: "background:" + seriesColor(1 + (ovIndex[p.id] % 5)) }) : null;
      var target = gameTarget(p.game);
      var ms = target ? matchScore(p.ratings, target) : null;
      var meta = el("div", { class: "meta" }, [
        el("div", { class: "title" }, [dot, playtestLabel(p)]),
        el("div", { class: "sub2", text: playtestSub(p) + (ms ? " · " + ms.score + "% match" : "") + (isNum(p.outcomes && p.outcomes.enjoyment) ? " · fun " + p.outcomes.enjoyment + "/10" : "") + (whyCount(p) ? " · " + whyCount(p) + " why-note" + (whyCount(p) > 1 ? "s" : "") : "") + (p.notes ? " · “" + p.notes.slice(0, 60) + (p.notes.length > 60 ? "…" : "") + "”" : "") })
      ]);
      var actions = el("div", { class: "row-actions" }, [
        el("button", { class: "btn tiny", type: "button", text: "Load", title: "Load into the Rate panel to view or edit", onclick: function () { loadPlaytest(p.id); } }),
        el("button", { class: "btn tiny ghost", type: "button", text: "Delete", title: "Delete this playtest", onclick: function () { deletePlaytest(p.id); } })
      ]);
      list.appendChild(el("li", { class: "saved-item" + (p.id === loadedId ? " loaded" : "") }, [cb, meta, actions]));
    });
    $("#show-average").checked = !!store.ui.showAverage;
    renderCompare();
  }
  function loadPlaytest(id) {
    var p = store.playtests.find(function (x) { return x.id === id; });
    if (!p) return;
    draft = {
      game: p.game, build: p.build, tester: p.tester, date: p.date, notes: p.notes,
      ratings: Object.assign({}, p.ratings), outcomes: Object.assign({}, p.outcomes || {}),
      why: Object.assign({}, whyOf(p))
    };
    loadedId = p.id;
    editTarget = false; syncEditTargetUI();
    persistDraft();
    syncFields(); syncPresetSelect(); renderSliders(); renderSaved(); renderLegend(); render();
    selectTab("rate");
    toast("Loaded " + playtestLabel(p));
  }
  function deletePlaytest(id) {
    var p = store.playtests.find(function (x) { return x.id === id; });
    if (!p) return;
    if (!window.confirm("Delete the playtest “" + playtestLabel(p) + " — " + playtestSub(p) + "”? This can't be undone (export first if unsure).")) return;
    store.playtests = store.playtests.filter(function (x) { return x.id !== id; });
    store.ui.checked = checkedIds().filter(function (x) { return x !== id; });
    if (loadedId === id) { loadedId = null; }
    persist(); syncFields(); renderSaved(); renderLegend(); render();
  }
  function renderCompare() {
    var box = $("#compare");
    var ov = overlays();
    box.innerHTML = "";
    if (!ov.length) return;
    // Columns run oldest -> newest (by date, then save time) so the delta reads "what changed".
    var cols = ov.map(function (p, i) { return { p: p, label: (p.build ? "b" + p.build : "#" + (i + 1)) + (p.tester ? " " + p.tester : ""), r: p.ratings, w: whyOf(p), color: seriesColor(1 + (i % 5)) }; });
    cols.sort(function (a, b) { return (a.p.date || "").localeCompare(b.p.date || "") || (a.p.savedAt || "").localeCompare(b.p.savedAt || ""); });
    var hasDraft = AXES.some(function (a) { return isNum(draft.ratings[a.id]); }) && !loadedId;
    if (hasDraft) cols.push({ label: "current", r: draft.ratings, w: draft.why, color: seriesColor(0) });
    var target = gameTarget();
    var thead = "<thead><tr><th>Emotion</th>" + (target ? "<th>Target</th>" : "") + cols.map(function (c) {
      return '<th title="' + esc(c.label) + '"><i class="dot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + c.color + '"></i> ' + esc(c.label.length > 14 ? c.label.slice(0, 13) + "…" : c.label) + "</th>";
    }).join("") + (cols.length >= 2 ? '<th title="Rightmost column minus leftmost column">Δ newest−oldest</th>' : "") + "</tr></thead>";
    var rows = AXES.map(function (a) {
      var cells = cols.map(function (c) {
        var note = c.w[a.id];
        return (note ? '<td class="has-why" title="' + esc(note) + '">' : "<td>") + (isNum(c.r[a.id]) ? c.r[a.id] : "–") + "</td>";
      }).join("");
      var delta = "";
      if (cols.length >= 2) {
        var f = cols[0].r[a.id], l = cols[cols.length - 1].r[a.id];
        if (isNum(f) && isNum(l)) {
          var d = Math.round((l - f) * 10) / 10;
          delta = '<td class="' + (d > 0 ? "delta-up" : d < 0 ? "delta-down" : "") + '">' + (d > 0 ? "+" : "") + d + "</td>";
        } else delta = "<td>–</td>";
      }
      return "<tr><td>" + esc(a.name) + (a.shadow ? " ◆" : "") + "</td>" + (target ? "<td>" + (isNum(target[a.id]) ? target[a.id] : "–") + "</td>" : "") + cells + delta + "</tr>";
    }).join("");
    // The testers' own reasons, per emotion, so a surprising score can be checked against what happened.
    var notes = AXES.map(function (a) {
      var items = cols.filter(function (c) { return c.w[a.id]; }).map(function (c) {
        return '<li><i class="dot" style="background:' + c.color + '"></i><span class="who">' + esc(c.label) + " · " + (isNum(c.r[a.id]) ? c.r[a.id] : "–") + "</span> " + esc(c.w[a.id]) + "</li>";
      });
      return items.length ? "<div class=\"why-group\"><h4>" + esc(a.name) + "</h4><ul>" + items.join("") + "</ul></div>" : "";
    }).join("");
    box.innerHTML = '<h3 class="sub">Side by side</h3><table>' + thead + "<tbody>" + rows + "</tbody></table>" +
      (notes ? '<h3 class="sub">Why they scored it</h3><div class="why-notes">' + notes + "</div>" : "");
  }

  // ---------------------------------------------------------------- target presets
  function syncPresetSelect() {
    var sel = $("#target-preset");
    var t = gameTarget();
    var presetId = store.games[currentGame()] && store.games[currentGame()].preset;
    if (!t) sel.value = "";
    else if (presetId && sel.querySelector('option[value="' + presetId + '"]')) sel.value = presetId;
    else sel.value = "custom";
    $("#mode-hint-game").textContent = currentGame() || "this game";
  }
  function bindTarget() {
    var sel = $("#target-preset");
    sel.appendChild(el("option", { value: "custom", text: "Custom (drag to edit)" }));
    var grp = el("optgroup", { label: "Illustrative starting points" });
    M.PRESETS.forEach(function (p) { grp.appendChild(el("option", { value: p.id, text: p.name })); });
    sel.appendChild(grp);
    sel.addEventListener("change", function () {
      var game = currentGame();
      if (!game) {
        toast("Type a game name in the Rate panel first. Targets are saved per game.");
        syncPresetSelect(); return;
      }
      var g = ensureGame(game);
      if (sel.value === "") { g.target = null; g.preset = null; if (editTarget) toggleEditTarget(); }
      else if (sel.value === "custom") { if (!g.target) g.target = {}; g.preset = null; if (!editTarget) toggleEditTarget(); }
      else {
        var pr = M.PRESETS.find(function (x) { return x.id === sel.value; });
        g.target = Object.assign({}, pr.values); g.preset = pr.id;
      }
      persist(); renderSliders(); renderLegend(); renderSaved(); render();
    });
    $("#btn-edit-target").addEventListener("click", toggleEditTarget);
  }
  function toggleEditTarget() {
    if (!editTarget && !currentGame()) { toast("Type a game name in the Rate panel first. Targets are saved per game."); return; }
    editTarget = !editTarget;
    if (editTarget) { var g = ensureGame(currentGame()); if (!g.target) g.target = {}; g.preset = null; persist(); }
    else {
      var g2 = store.games[currentGame()];
      if (g2 && g2.target && !Object.keys(g2.target).length) { g2.target = null; persist(); }
    }
    syncEditTargetUI(); syncPresetSelect(); renderSliders(); renderLegend(); render();
  }
  function syncEditTargetUI() {
    var b = $("#btn-edit-target");
    b.setAttribute("aria-pressed", editTarget ? "true" : "false");
    b.textContent = editTarget ? "Done editing target" : "Edit target";
    $("#mode-hint").hidden = !editTarget;
    $("#mode-hint-game").textContent = currentGame() || "this game";
  }

  // ---------------------------------------------------------------- info drawer
  function refHtml(key) {
    var r = REFS[key];
    if (!r) return "<li>[missing reference: " + esc(key) + "]</li>";
    var link = r.doi ? "https://doi.org/" + r.doi : r.url;
    return "<li>" + esc(r.cite) + (link ? ' <a href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(r.doi ? "doi:" + r.doi : "link") + "</a>" : "") + "</li>";
  }
  function openInfo(id, opts) {
    var a = M.byId[id];
    var o = M.OUTCOMES.find(function (x) { return x.id === id; });
    var body = $("#drawer-body");
    if (a) {
      var opp = M.byId[a.pair];
      var pt = M.PAIR_TYPES[a.pairType];
      var cur = draft.ratings[a.id], tgt = gameTarget() && gameTarget()[a.id];
      body.innerHTML =
        '<h2 id="drawer-title">' + esc(a.name) + "</h2>" +
        '<p class="aka">' + esc(a.aka) + "</p>" +
        '<div class="badges">' + (a.shadow ? '<span class="badge shadow">◆ Shadow emotion</span>' : "") +
        '<span class="badge">' + esc(pt.label) + ": " + esc(a.pairName) + '</span><span class="badge">' + esc(a.lineage) + "</span></div>" +
        '<p class="rating-line">This playtest: <strong>' + (isNum(cur) ? cur : "not rated") + "</strong>" + (isNum(tgt) ? " · target <strong>" + tgt + "</strong>" : "") + "</p>" +
        "<h3>Definition</h3><p>" + esc(a.definition) + "</p>" +
        "<h3>Design levers that tend to cause it</h3><ul>" + a.levers.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        "<h3>How to spot it in a playtester</h3><ul>" + a.signs.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        "<h3>Directly across: " + esc(opp.name) + '</h3><div class="pairbox">' + esc(a.pairWhy) + "<br><small>" + esc(pt.blurb) + "</small></div>" +
        '<h3>Evidence</h3><p class="evidence">' + esc(a.evidence) + "</p>" +
        '<h3>Sources</h3><ul class="refs">' + a.sources.map(refHtml).join("") + "</ul>" +
        '<p class="hint">Definitions and guides are paraphrased in our own words. See the README for the full reference list.</p>';
    } else if (o) {
      body.innerHTML =
        '<h2 id="drawer-title">' + esc(o.name) + "</h2>" + '<p class="aka">' + esc(o.aka) + "</p>" +
        '<div class="badges"><span class="badge">Outcome rating (kept off the radar)</span></div>' +
        "<h3>Definition</h3><p>" + esc(o.definition) + "</p>" +
        "<h3>How to spot it in a playtester</h3><ul>" + o.signs.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        '<h3>Sources</h3><ul class="refs">' + o.sources.map(refHtml).join("") + "</ul>";
    } else return;
    var d = $("#drawer");
    d.classList.add("open"); d.setAttribute("aria-hidden", "false");
    $("#scrim").hidden = false;
    if (!opts || !opts.keepFocus) $("#drawer-close").focus();
  }
  function closeInfo() {
    var d = $("#drawer");
    d.classList.remove("open"); d.setAttribute("aria-hidden", "true");
    $("#scrim").hidden = true;
  }

  // ---------------------------------------------------------------- model dialog
  function openModel() {
    var rows = "";
    for (var p = 0; p < N / 2; p++) {
      var a = AXES[p], b = AXES[p + N / 2];
      rows += "<tr><td><strong>" + esc(a.pairName) + "</strong><br><small>" + esc(M.PAIR_TYPES[a.pairType].label) + "</small></td><td>" +
        chipHtml(a) + "</td><td>↔</td><td>" + chipHtml(b) + "</td><td><small>" + esc(a.pairWhy) + "</small></td></tr>";
    }
    $("#model-body").innerHTML =
      '<h2 id="model-title">How the model works</h2>' +
      "<p>The chart has <strong>" + N + " axes in " + (N / 2) + " opposing pairs</strong>. Each axis asks one question: <em>how strongly did this playtest make you feel X?</em> (0 = not at all, 10 = intensely; leave it blank if it doesn't apply). Opposite ends of a pair sit directly across the circle, joined by a line through the centre.</p>" +
      "<p><strong>Negative emotions are first-class axes</strong> (◆ shadow emotions: " + AXES.filter(function (a) { return a.shadow; }).map(function (a) { return a.name; }).join(", ") + "). Games research shows players seek and enjoy experiences built on fear, struggle, grudges and sadness, so the chart treats them as ingredients to design, not defects to minimise. Three pairs are <em>arcs</em> whose payoff needs the setup: Tension → Relief, Frustration → Fiero and Anger → Payback sit directly across from each other. A horror game, a soulslike or a revenge story should stretch along those diameters.</p>" +
      "<p><strong>Bigger is not better.</strong> Enjoyment of fear, for example, peaks at moderate levels. Set a <em>target shape</em> for your game (start from an illustrative preset or drag your own) and judge playtests by how well they match it. Overall fun and absorption are rated separately, so you can learn which shapes your testers actually enjoy.</p>" +
      '<table class="pairs-table"><thead><tr><th>Pair</th><th>One end</th><th></th><th>Other end</th><th>Why they are paired</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<p class="hint">Changes from Paul Ekman&rsquo;s sixteen enjoyable emotions: taste and smell are cut; visual, auditory and tactile pleasure are merged into Sensation; contentment becomes Calm; naches and gratitude fold into Connection; elevation into Meaning; schadenfreude gets its own axis, Payback, widened to include revenge; ecstasy is dropped (rare and hard to tell apart from peak Fiero, Wonder or Absorption). Added from games research: Tension, Frustration, Anger, Sadness, Curiosity, Mastery, Agency, Rivalry and Meaning. The README explains each decision with references.</p>';
    $all("#model-body .chip").forEach(function (b) {
      b.addEventListener("click", function () { $("#model-dialog").close(); openInfo(b.getAttribute("data-id")); });
    });
    $("#model-dialog").showModal();
  }
  function chipHtml(a) {
    return '<button type="button" class="chip' + (a.shadow ? " shadow" : "") + '" data-id="' + a.id + '">' + esc(a.name) + "</button>";
  }

  // ---------------------------------------------------------------- image export
  function exportCanvas() {
    // Everything is drawn onto a tall transparent sheet first, then cropped onto the card, so the
    // image grows to fit the testers' notes. Without notes it stays 1200 x 1400.
    var W = 1200, MIN_H = 1400;
    var sheet = document.createElement("canvas");
    sheet.width = W; sheet.height = 6000;
    var c = sheet.getContext("2d");
    var th = chartTheme();
    var bg = cssVar("--bg"), surface = cssVar("--surface");
    var font = "system-ui, 'Segoe UI', Roboto, sans-serif";

    // header
    var title = (currentGame() || "Untitled game") + (draft.build ? "  ·  build " + draft.build : "");
    var sub = [draft.tester ? "Tester: " + draft.tester : null, draft.date || null].filter(Boolean).join("   ·   ");
    c.fillStyle = th.text; c.font = "700 44px " + font; c.textBaseline = "top"; c.textAlign = "left";
    c.fillText(fitText(c, title, W - 140), 64, 60);
    c.fillStyle = th.textMuted; c.font = "26px " + font;
    c.fillText(fitText(c, sub || "Playtest emotion radar", W - 140), 64, 116);

    var target = gameTarget();
    var m = target ? matchScore(draft.ratings, target) : null;
    var enj = draft.outcomes.enjoyment, abs = draft.outcomes.absorption;
    var stats = [];
    if (m) stats.push(m.score + "% target match");
    if (isNum(enj)) stats.push("Overall fun " + enj + "/10");
    if (isNum(abs)) stats.push("Absorption " + abs + "/10");
    if (stats.length) {
      c.fillStyle = th.text; c.font = "600 26px " + font;
      c.fillText(stats.join("   ·   "), 64, 156);
    }

    // chart (drawn into an offscreen square, then composited)
    var size = 1040;
    var sq = document.createElement("canvas"); sq.width = size; sq.height = size;
    var sc = sq.getContext("2d");
    var savedHover = hoverAxis;
    C.draw(sc, size, size, chartSpec({
      activeAxis: null, hoverAxis: null, labelScale: 1.7, labelPad: C.labelPadFor(sc, AXES, 1.7),
      series: buildSeries().filter(function (s) { return Object.keys(s.ratings || {}).length; }).map(function (s) { return Object.assign({}, s, { lineWidth: (s.lineWidth || 2) * 1.6, points: s.kind === "current" || s.kind === "overlay", editable: false }); })
    }));
    hoverAxis = savedHover;
    c.drawImage(sq, (W - size) / 2, 196);

    // legend
    var ly = 196 + size + 6;
    c.font = "24px " + font; c.textBaseline = "middle";
    var x = 64, rowH = 38;
    var series = buildSeries().filter(function (s) { return Object.keys(s.ratings || {}).length; }).reverse();
    series.forEach(function (s) {
      var label = s.kind === "current" ? "This playtest" : s.label;
      label = fitText(c, label, 470);
      var w = 52 + c.measureText(label).width + 36;
      if (x + w > W - 64) { x = 64; ly += rowH; }
      c.strokeStyle = s.color; c.lineWidth = 5; c.setLineDash(s.dash && s.dash[1] ? s.dash.map(function (d) { return d * 1.4; }) : []);
      c.beginPath(); c.moveTo(x, ly); c.lineTo(x + 40, ly); c.stroke(); c.setLineDash([]);
      c.fillStyle = th.text; c.fillText(label, x + 52, ly);
      x += w;
    });
    ly += rowH;
    c.fillStyle = th.shadow; c.fillRect(64, ly - 6, 40, 12);
    c.fillStyle = th.textMuted; c.font = "22px " + font;
    c.fillText("◆ shadow emotion (unpleasant in the moment, but a game may want it)   ·   0–10 scale", 116, ly);
    var y = ly + 30;

    // the tester's own words: per-emotion "why" notes in two balanced columns, then general notes
    c.textBaseline = "top";
    var whys = AXES.filter(function (a) { return draft.why[a.id]; });
    if (whys.length) {
      y += 34;
      c.strokeStyle = th.grid; c.lineWidth = 2; c.beginPath(); c.moveTo(64, y - 18); c.lineTo(W - 64, y - 18); c.stroke();
      c.fillStyle = th.text; c.font = "700 30px " + font;
      c.fillText("Why these scores", 64, y);
      var hw = c.measureText("Why these scores").width;
      c.fillStyle = th.textMuted; c.font = "22px " + font;
      c.fillText("in the tester\u2019s words", 64 + hw + 16, y + 7);
      y += 54;
      var cols2 = whys.length > 1 ? 2 : 1, gap = 48;
      var colW = (W - 128 - gap * (cols2 - 1)) / cols2;
      var colY = [y, y];
      whys.forEach(function (a) {
        var col = cols2 === 2 && colY[1] < colY[0] ? 1 : 0;
        var cx = 64 + col * (colW + gap), cy = colY[col];
        var v = draft.ratings[a.id];
        c.font = "700 24px " + font; c.fillStyle = a.shadow ? th.shadowInk : th.text;
        var head = a.name + (a.shadow ? " ◆" : "");
        c.fillText(head, cx, cy);
        var headW = c.measureText(head).width;
        if (isNum(v)) { c.fillStyle = th.textMuted; c.font = "600 24px " + font; c.fillText(" \u2014 " + v + "/10", cx + headW, cy); }
        cy += 34;
        c.font = "23px " + font; c.fillStyle = th.text;
        wrapLines(c, draft.why[a.id], colW, 8).forEach(function (line) { c.fillText(line, cx, cy); cy += 32; });
        colY[col] = cy + 22;
      });
      y = Math.max(colY[0], cols2 === 2 ? colY[1] : 0);
    }
    if (draft.notes && draft.notes.trim()) {
      y += whys.length ? 4 : 34;
      c.fillStyle = th.text; c.font = "700 24px " + font;
      c.fillText("Notes", 64, y); y += 34;
      c.font = "23px " + font;
      wrapLines(c, draft.notes, W - 128, 6).forEach(function (line) { c.fillText(line, 64, y); y += 32; });
    }

    var H = Math.max(MIN_H, Math.ceil(y + 90));
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var out = cv.getContext("2d");
    out.fillStyle = bg; out.fillRect(0, 0, W, H);
    roundRect(out, 24, 24, W - 48, H - 48, 28); out.fillStyle = surface; out.fill();
    out.drawImage(sheet, 0, 0, W, H, 0, 0, W, H);
    out.fillStyle = th.textMuted; out.font = "22px " + font; out.textBaseline = "middle"; out.textAlign = "right";
    out.fillText("Theory of Fun · playtest radar", W - 64, H - 64);
    return cv;
  }
  // Word-wrap text to maxW, keeping the tester's line breaks; at most maxLines (last one gets "…").
  function wrapLines(c, text, maxW, maxLines) {
    var lines = [];
    String(text).split(/\r?\n/).forEach(function (para) {
      var words = para.trim().split(/\s+/).filter(Boolean), line = "";
      words.forEach(function (w) {
        while (c.measureText(w).width > maxW && w.length > 1) { // a single over-long word: hard-break it
          var k = w.length; while (k > 1 && c.measureText(w.slice(0, k)).width > maxW) k--;
          if (line) { lines.push(line); line = ""; }
          lines.push(w.slice(0, k)); w = w.slice(k);
        }
        var test = line ? line + " " + w : w;
        if (c.measureText(test).width <= maxW) line = test; else { if (line) lines.push(line); line = w; }
      });
      if (line) lines.push(line);
    });
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = fitText(c, lines[maxLines - 1] + " …", maxW); }
    return lines;
  }
  function roundRect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function fitText(c, s, maxW) {
    if (c.measureText(s).width <= maxW) return s;
    while (s.length > 1 && c.measureText(s + "…").width > maxW) s = s.slice(0, -1);
    return s + "…";
  }
  function canvasToBlob(cv) {
    return new Promise(function (resolve, reject) {
      cv.toBlob(function (b) { b ? resolve(b) : reject(new Error("toBlob failed")); }, "image/png");
    });
  }
  function fileStem() {
    var s = [currentGame() || "playtest", draft.build ? "b" + draft.build : null, draft.tester || null, draft.date || todayISO()].filter(Boolean).join("_");
    return s.replace(/[^\w.\-]+/g, "-").replace(/-+/g, "-").slice(0, 80);
  }
  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = el("a", { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function downloadImage() {
    canvasToBlob(exportCanvas()).then(function (b) {
      downloadBlob(b, "theory-of-fun_" + fileStem() + ".png");
      toast("PNG downloaded.");
    });
  }
  function copyImage() {
    var cv = exportCanvas();
    var blobPromise = canvasToBlob(cv);
    var canClip = window.isSecureContext && navigator.clipboard && navigator.clipboard.write && window.ClipboardItem;
    if (!canClip) {
      blobPromise.then(function (b) {
        downloadBlob(b, "theory-of-fun_" + fileStem() + ".png");
        toast("This browser blocked clipboard images, so the PNG was downloaded instead. Drag it into Discord.", 4200);
      });
      return;
    }
    var item;
    try { item = new ClipboardItem({ "image/png": blobPromise }); }
    catch (e) { item = null; }
    var p = item ? navigator.clipboard.write([item]) : blobPromise.then(function (b) { return navigator.clipboard.write([new ClipboardItem({ "image/png": b })]); });
    p.then(function () {
      window.__tofLastCopy = "clipboard";
      toast("Chart copied. Paste it into Discord with Ctrl+V.");
    }).catch(function () {
      window.__tofLastCopy = "download";
      blobPromise.then(function (b) {
        downloadBlob(b, "theory-of-fun_" + fileStem() + ".png");
        toast("Clipboard was blocked, so the PNG was downloaded instead. Drag it into Discord.", 4200);
      });
    });
  }

  // ---------------------------------------------------------------- data export / import
  function exportPayload() {
    var ids = checkedIds();
    var tests = ids.length ? store.playtests.filter(function (p) { return ids.indexOf(p.id) >= 0; }) : store.playtests.slice();
    var games = {};
    tests.forEach(function (p) { if (store.games[p.game]) games[p.game] = store.games[p.game]; });
    if (currentGame() && store.games[currentGame()]) games[currentGame()] = store.games[currentGame()];
    return {
      format: "theory-of-fun", version: 1, model: M.version, axes: AXES.map(function (a) { return a.id; }),
      exportedAt: new Date().toISOString(), games: games, playtests: tests
    };
  }
  function exportJSON() {
    var data = exportPayload();
    if (!data.playtests.length) { toast("Nothing to export yet. Save a playtest first."); return; }
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    downloadBlob(blob, "theory-of-fun_" + (checkedIds().length ? "selected" : "all") + "_" + todayISO() + ".json");
    toast("Exported " + data.playtests.length + " playtest" + (data.playtests.length === 1 ? "" : "s") + ".");
  }
  function copyJSON() {
    var data = exportPayload();
    if (!data.playtests.length) { toast("Nothing to export yet. Save a playtest first."); return; }
    var text = JSON.stringify(data);
    var done = function () { toast("Data copied as text (" + text.length + " characters). The other dev pastes it into Import."); };
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopyText(text) ? done() : toast("Copy blocked. Use Download .json instead."); });
    } else {
      fallbackCopyText(text) ? done() : toast("Copy blocked. Use Download .json instead.");
    }
  }
  function fallbackCopyText(text) {
    var ta = el("textarea", { style: "position:fixed;left:-9999px;top:0" });
    ta.value = text; document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  function validatePlaytest(p) {
    if (!p || typeof p !== "object" || !p.ratings || typeof p.ratings !== "object") return null;
    var ratings = {};
    AXES.forEach(function (a) { var v = p.ratings[a.id]; if (v != null && v !== "") { var c = clampRating(v); if (c != null) ratings[a.id] = c; } });
    var outcomes = {};
    M.OUTCOMES.forEach(function (o) { var v = p.outcomes && p.outcomes[o.id]; if (v != null && v !== "") { var c = clampRating(v); if (c != null) outcomes[o.id] = c; } });
    return {
      id: typeof p.id === "string" && p.id ? p.id.slice(0, 64) : uid(),
      game: String(p.game || "Untitled game").slice(0, 120), build: String(p.build || "").slice(0, 60),
      tester: String(p.tester || "").slice(0, 80), date: String(p.date || "").slice(0, 20),
      notes: String(p.notes || "").slice(0, 5000), ratings: ratings, outcomes: outcomes, why: cleanWhy(p.why),
      model: p.model || M.version, savedAt: p.savedAt || new Date().toISOString()
    };
  }
  function importData(text) {
    var data;
    try { data = JSON.parse(text); } catch (e) { toast("That isn't valid JSON. Paste the whole exported text."); return false; }
    var list = Array.isArray(data) ? data : (data && Array.isArray(data.playtests) ? data.playtests : (data && data.ratings ? [data] : null));
    if (!list) { toast("No playtests found in that data."); return false; }
    var added = 0, skipped = 0;
    list.forEach(function (raw) {
      var p = validatePlaytest(raw);
      if (!p) { skipped++; return; }
      var existing = store.playtests.find(function (x) { return x.id === p.id; });
      if (existing) {
        if (JSON.stringify(existing.ratings) === JSON.stringify(p.ratings) && existing.notes === p.notes &&
            JSON.stringify(cleanWhy(existing.why)) === JSON.stringify(p.why)) { skipped++; return; }
        p.id = uid(); // same id, different content: keep both
      }
      store.playtests.unshift(p); added++;
      ensureGame(p.game);
    });
    if (data && data.games && typeof data.games === "object") {
      Object.keys(data.games).forEach(function (g) {
        var src = data.games[g];
        if (!src || !src.target) return;
        var gm = ensureGame(String(g).slice(0, 120));
        if (!gm.target) {
          var t = {};
          AXES.forEach(function (a) { var c = clampRating(src.target[a.id]); if (src.target[a.id] != null && c != null) t[a.id] = c; });
          gm.target = Object.keys(t).length ? t : null;
          gm.preset = src.preset || null;
        }
      });
    }
    persist();
    syncFields(); renderSaved(); renderLegend(); syncPresetSelect(); render();
    toast("Imported " + added + " playtest" + (added === 1 ? "" : "s") + (skipped ? " (" + skipped + " duplicate or invalid skipped)" : "") + ".", 3600);
    if (added) selectTab("saved");
    return added > 0;
  }
  // ---------------------------------------------------------------- share links
  // A share link carries one playtest (and the game's target) in the URL fragment, which
  // browsers never send to the server. Opening it shows the playtest as an overlay with a
  // one-click "add to my playtests".
  var HOSTED_URL = "https://mahirnavworks.github.io/TheoryOfFun/";
  var sharedView = null, sharedTarget = null;
  function b64urlEncode(str) {
    return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64urlDecode(str) {
    str = str.replace(/-/g, "+").replace(/_/g, "/");
    while (str.length % 4) str += "=";
    return decodeURIComponent(escape(atob(str)));
  }
  function shareLink() {
    var rated = Object.keys(draft.ratings).length;
    if (!rated) return null;
    var payload = {
      f: "tof", v: 1, m: M.version, i: loadedId || undefined,
      g: currentGame() || "Untitled game", b: draft.build || "", t: draft.tester || "", d: draft.date || "",
      n: (draft.notes || "").slice(0, 280), r: draft.ratings, o: draft.outcomes,
      w: whyCount(draft) ? cleanWhy(draft.why, 280) : undefined,
      tg: gameTarget() || undefined
    };
    var base = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : HOSTED_URL;
    return base + "#share=" + b64urlEncode(JSON.stringify(payload));
  }
  function copyShareLink() {
    var url = shareLink();
    if (!url) { toast("Rate at least one emotion first. The link shares the playtest in the Rate panel."); return; }
    var done = function () { toast("Link copied (" + url.length + " characters). Anyone who opens it sees this playtest and can add it to theirs."); };
    var fail = function () { window.prompt("Copy this link:", url); };
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(done).catch(function () { fallbackCopyText(url) ? done() : fail(); });
    } else if (fallbackCopyText(url)) done(); else fail();
    window.__tofLastLink = url;
  }
  function readShareFromHash() {
    var m = /[#&]share=([A-Za-z0-9_-]+)/.exec(location.hash || "");
    if (!m) return;
    try {
      var data = JSON.parse(b64urlDecode(m[1]));
      if (!data || data.f !== "tof") throw new Error("not a Theory of Fun link");
      var p = validatePlaytest({ id: data.i, game: data.g, build: data.b, tester: data.t, date: data.d, notes: data.n, ratings: data.r, outcomes: data.o, why: data.w, model: data.m });
      if (!p) throw new Error("no ratings");
      sharedView = p;
      sharedTarget = data.tg || null;
      var bn = $("#share-banner");
      $("#share-banner-text").textContent = "Viewing a shared playtest: " + playtestLabel(p) + " \u2014 " + playtestSub(p) + ". It's drawn as a dotted overlay.";
      bn.hidden = false;
      var exists = store.playtests.some(function (x) { return x.id === p.id; });
      $("#btn-share-add").hidden = exists;
      if (exists) $("#share-banner-text").textContent += " (You already have it saved.)";
    } catch (e) {
      toast("That share link couldn't be read. It may have been cut off when it was pasted.", 4200);
    }
  }
  function closeShare() {
    sharedView = null; sharedTarget = null;
    $("#share-banner").hidden = true;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* ignore */ }
    renderLegend(); render();
  }
  function addShared() {
    if (!sharedView) return;
    var p = sharedView;
    if (!store.playtests.some(function (x) { return x.id === p.id; })) store.playtests.unshift(p);
    var gm = ensureGame(p.game);
    if (!gm.target && sharedTarget) {
      var t = {};
      AXES.forEach(function (a) { var c = clampRating(sharedTarget[a.id]); if (sharedTarget[a.id] != null && c != null) t[a.id] = c; });
      gm.target = Object.keys(t).length ? t : null;
    }
    var ids = checkedIds().filter(function (x) { return x !== p.id; });
    ids.unshift(p.id);
    store.ui.checked = ids.slice(0, MAX_OVERLAYS);
    if (!currentGame()) { draft.game = p.game; store.ui.lastGame = p.game; persistDraft(); }
    persist();
    toast("Added " + playtestLabel(p) + " to your playtests and ticked it for comparison.");
    closeShare();
    syncFields(); syncPresetSelect(); renderSaved(); renderLegend(); render();
  }

  function bindShare() {
    $("#btn-copy-link").addEventListener("click", copyShareLink);
    $("#btn-copy-link-2").addEventListener("click", copyShareLink);
    $("#btn-share-add").addEventListener("click", addShared);
    $("#btn-share-close").addEventListener("click", closeShare);
    window.addEventListener("hashchange", function () { readShareFromHash(); renderLegend(); render(); });
    $("#btn-export-json").addEventListener("click", exportJSON);
    $("#btn-copy-json").addEventListener("click", copyJSON);
    $("#btn-import-text").addEventListener("click", function () {
      var t = $("#import-text").value.trim();
      if (!t) { toast("Paste some exported data first."); return; }
      if (importData(t)) $("#import-text").value = "";
    });
    var fileInput = $("#import-file");
    fileInput.addEventListener("change", function () {
      var f = fileInput.files && fileInput.files[0];
      if (f) readFile(f);
      fileInput.value = "";
    });
    var dz = $("#dropzone");
    dz.addEventListener("click", function (e) { if (e.target.tagName !== "LABEL") fileInput.click(); });
    dz.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); } });
    ["dragenter", "dragover"].forEach(function (t) { dz.addEventListener(t, function (e) { e.preventDefault(); dz.classList.add("over"); }); });
    ["dragleave", "drop"].forEach(function (t) { dz.addEventListener(t, function (e) { e.preventDefault(); dz.classList.remove("over"); }); });
    dz.addEventListener("drop", function (e) { var f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f) readFile(f); });
    $("#btn-wipe").addEventListener("click", function () {
      if (!store.playtests.length && !Object.keys(store.games).length) { toast("Nothing saved."); return; }
      if (!window.confirm("Delete ALL " + store.playtests.length + " saved playtests and all game targets from this browser? This can't be undone. Export first if you want a backup.")) return;
      store.playtests = []; store.games = {}; store.ui.checked = [];
      loadedId = null; persist(); syncFields(); syncPresetSelect(); renderSaved(); renderLegend(); render();
      toast("All saved data deleted.");
    });
  }
  function readFile(f) {
    var rd = new FileReader();
    rd.onload = function () { importData(String(rd.result)); };
    rd.onerror = function () { toast("Couldn't read that file."); };
    rd.readAsText(f);
  }

  // ---------------------------------------------------------------- tabs
  function selectTab(name) {
    ["rate", "saved", "share"].forEach(function (t) {
      $("#tab-" + t).setAttribute("aria-selected", t === name ? "true" : "false");
      $("#" + t + "-panel").hidden = t !== name;
    });
    store.ui.tab = name;
  }
  function bindTabs() {
    ["rate", "saved", "share"].forEach(function (t) {
      $("#tab-" + t).addEventListener("click", function () { selectTab(t); persist(); });
    });
    $("#filter-game").addEventListener("change", renderSaved);
    $("#show-average").addEventListener("change", function (e) { store.ui.showAverage = e.target.checked; persist(); renderLegend(); render(); });
  }

  // ---------------------------------------------------------------- init
  function init() {
    load();
    applyTheme();
    showStorageWarning();
    bindChart();
    bindFields();
    bindTarget();
    bindTabs();
    bindShare();
    bindWhy();
    $("#btn-save").addEventListener("click", function () { savePlaytest(false); });
    $("#btn-save-new").addEventListener("click", function () { savePlaytest(true); });
    $("#btn-reset").addEventListener("click", resetChart);
    $("#btn-new").addEventListener("click", function () {
      var hasRatings = Object.keys(draft.ratings).length || whyCount(draft);
      if (hasRatings && !loadedId && !window.confirm("Clear the current unsaved ratings?")) return;
      draft = blankDraft(draft); loadedId = null; persistDraft();
      syncFields(); renderSliders(); renderSaved(); renderLegend(); render();
    });
    $("#btn-copy-image").addEventListener("click", copyImage);
    $("#btn-download-image").addEventListener("click", downloadImage);
    $("#btn-model").addEventListener("click", openModel);
    $("#btn-theme").addEventListener("click", function () {
      store.ui.theme = effectiveDark() ? "light" : "dark";
      applyTheme(); persist(); renderLegend(); render(); renderSaved();
    });
    $("#drawer-close").addEventListener("click", closeInfo);
    $("#scrim").addEventListener("click", closeInfo);
    $all("[data-close]").forEach(function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeInfo(); });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function () { if (!store.ui.theme) { renderLegend(); render(); } };
      if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
    }

    readShareFromHash();
    syncFields();
    syncPresetSelect();
    syncEditTargetUI();
    renderSliders();
    renderSaved();
    renderLegend();
    selectTab(store.ui.tab || "rate");
    render();

    // Small hook for automated tests and power users.
    window.TOF_APP = {
      getStore: function () { return JSON.parse(JSON.stringify(store)); },
      getDraft: function () { return JSON.parse(JSON.stringify(draft)); },
      setRating: function (id, v) { var i = AXES.findIndex(function (a) { return a.id === id; }); if (i >= 0) setRating(i, v); },
      importData: importData, exportPayload: exportPayload, shareLink: shareLink, addShared: addShared, reset: resetChart, activeAxis: function () { return activeAxis; }, geometry: function () { return C.geometry(cssSize, cssSize, chartSpec()); }, exportCanvas: exportCanvas, openInfo: openInfo, loadPlaytest: loadPlaytest
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
