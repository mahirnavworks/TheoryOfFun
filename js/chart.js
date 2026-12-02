/* Theory of Fun: radar chart renderer (Canvas 2D).
 *
 * One drawing routine is used both for the on-screen chart and for the PNG export,
 * so what you share is exactly what you saw.
 *
 * Geometry:
 *  - Axis i points at angle  -90deg + i * 360/N  (clockwise from the top).
 *  - Axis i and axis i + N/2 are exactly 180deg apart (opposites sit across).
 *  - A rating r is drawn at radius R * r / 10.
 *  - Between two neighbouring axes the outline is interpolated linearly in POLAR
 *    coordinates (radius changes linearly with angle). When two neighbours have the
 *    same value the segment is drawn with ctx.arc, i.e. an exact circular arc, so all
 *    10s produce a perfect circle rather than a 16-sided polygon.
 */
(function () {
  "use strict";

  var TAU = Math.PI * 2;

  function axisAngle(i, n) { return -Math.PI / 2 + (i * TAU) / n; }

  function geometry(width, height, opts) {
    var pad = opts && opts.labelPad != null ? opts.labelPad : Math.max(64, Math.min(width, height) * 0.155);
    var R = Math.max(40, Math.min(width, height) / 2 - pad);
    return { cx: width / 2, cy: height / 2, R: R };
  }

  // Trace the closed outline of a series. values: array of numbers (0..10) per axis.
  function traceShape(ctx, g, values) {
    var n = values.length;
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var a0 = axisAngle(i, n), a1 = axisAngle(i + 1, n);
      var r0 = g.R * values[i] / 10, r1 = g.R * values[(i + 1) % n] / 10;
      if (i === 0) ctx.moveTo(g.cx + r0 * Math.cos(a0), g.cy + r0 * Math.sin(a0));
      if (Math.abs(r0 - r1) < 1e-9) {
        if (r0 > 0) ctx.arc(g.cx, g.cy, r0, a0, a1, false);
        else ctx.lineTo(g.cx, g.cy);
      } else {
        var steps = 36;
        for (var s = 1; s <= steps; s++) {
          var t = s / steps;
          var a = a0 + (a1 - a0) * t, r = r0 + (r1 - r0) * t;
          ctx.lineTo(g.cx + r * Math.cos(a), g.cy + r * Math.sin(a));
        }
      }
    }
    ctx.closePath();
  }

  function pointFor(g, i, n, v) {
    var a = axisAngle(i, n), r = g.R * v / 10;
    return { x: g.cx + r * Math.cos(a), y: g.cy + r * Math.sin(a) };
  }

  function valuesArray(axes, ratings) {
    return axes.map(function (a) {
      var v = ratings ? ratings[a.id] : null;
      return typeof v === "number" ? v : 0;
    });
  }

  /*
   * draw(ctx, width, height, spec)
   * spec = {
   *   axes, theme: {...colors}, series: [{label, color, ratings, dash, fill, points, editable, kind}],
   *   activeAxis, hoverAxis, showValues, font, labelScale
   * }
   */
  function draw(ctx, width, height, spec) {
    var axes = spec.axes, n = axes.length, th = spec.theme;
    var g = geometry(width, height, spec);
    var font = spec.font || "system-ui, 'Segoe UI', Roboto, sans-serif";
    var ls = spec.labelScale || 1;

    ctx.save();
    ctx.clearRect(0, 0, width, height);
    if (spec.background) { ctx.fillStyle = spec.background; ctx.fillRect(0, 0, width, height); }

    // --- Shadow ring: a band just outside the 10-circle marking negative-valence axes.
    var bandIn = g.R + 4, bandOut = g.R + 11;
    for (var i = 0; i < n; i++) {
      if (!axes[i].shadow) continue;
      var half = Math.PI / n;
      var a = axisAngle(i, n);
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, bandOut, a - half * 0.92, a + half * 0.92, false);
      ctx.arc(g.cx, g.cy, bandIn, a + half * 0.92, a - half * 0.92, true);
      ctx.closePath();
      ctx.fillStyle = th.shadow;
      ctx.fill();
    }

    // --- Grid: concentric circles at 2,4,6,8,10.
    ctx.lineWidth = 1;
    for (var k = 2; k <= 10; k += 2) {
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, g.R * k / 10, 0, TAU);
      ctx.strokeStyle = k === 10 ? th.gridStrong : th.grid;
      ctx.stroke();
    }
    // Diameters: one line per opposing pair.
    for (var p = 0; p < n / 2; p++) {
      var A = pointFor(g, p, n, 10), B = pointFor(g, p + n / 2, n, 10);
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
      ctx.strokeStyle = (spec.activeAxis != null && (spec.activeAxis % (n / 2)) === p) ? th.gridStrong : th.grid;
      ctx.lineWidth = (spec.activeAxis != null && (spec.activeAxis % (n / 2)) === p) ? 1.5 : 1;
      ctx.stroke();
    }
    // Ring numbers along the top axis.
    ctx.fillStyle = th.textMuted;
    ctx.font = Math.round(10 * ls) + "px " + font;
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    for (var k2 = 2; k2 <= 10; k2 += 2) {
      ctx.fillText(String(k2), g.cx + 4, g.cy - g.R * k2 / 10 + 7);
    }

    // --- Series: fills first, then outlines, then points (so points stay on top).
    var series = spec.series || [];
    series.forEach(function (s) {
      if (!s.fill) return;
      traceShape(ctx, g, valuesArray(axes, s.ratings));
      ctx.fillStyle = s.fill; ctx.fill();
    });
    series.forEach(function (s) {
      traceShape(ctx, g, valuesArray(axes, s.ratings));
      ctx.setLineDash(s.dash || []);
      ctx.lineWidth = s.lineWidth || 2;
      ctx.lineJoin = "round";
      // 2px surface halo keeps overlapping outlines legible.
      ctx.strokeStyle = th.surface; ctx.lineWidth = (s.lineWidth || 2) + 2.5; ctx.stroke();
      ctx.strokeStyle = s.color; ctx.lineWidth = s.lineWidth || 2; ctx.stroke();
      ctx.setLineDash([]);
    });
    series.forEach(function (s) {
      if (!s.points) return;
      for (var i = 0; i < n; i++) {
        var v = s.ratings ? s.ratings[axes[i].id] : null;
        var rated = typeof v === "number";
        var pt = pointFor(g, i, n, rated ? v : 0);
        if (!rated && !s.editable) continue;
        var big = s.editable && (spec.activeAxis === i || spec.hoverAxis === i);
        var rad = s.editable ? (big ? 7.5 : 5.5) : 4;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, rad + 2, 0, TAU); ctx.fillStyle = th.surface; ctx.fill();
        ctx.beginPath(); ctx.arc(pt.x, pt.y, rad, 0, TAU);
        if (rated) { ctx.fillStyle = s.color; ctx.fill(); }
        else { ctx.strokeStyle = th.textMuted; ctx.lineWidth = 1.5; ctx.stroke(); }
      }
    });

    // --- Labels around the outside.
    var labelR = g.R + 18;
    for (var j = 0; j < n; j++) {
      var ax = axes[j];
      var ang = axisAngle(j, n);
      var cos = Math.cos(ang), sin = Math.sin(ang);
      var lx = g.cx + labelR * cos, ly = g.cy + labelR * sin;
      ctx.textAlign = Math.abs(cos) < 0.2 ? "center" : (cos > 0 ? "left" : "right");
      ctx.textBaseline = Math.abs(sin) < 0.2 ? "middle" : (sin > 0 ? "top" : "bottom");
      var emph = spec.activeAxis === j || spec.hoverAxis === j;
      ctx.font = (emph ? "700 " : "600 ") + Math.round(13 * ls) + "px " + font;
      ctx.fillStyle = th.text;
      var name = ax.name + (ax.shadow ? " ◆" : "");
      ctx.fillText(name, lx, ly);
      if (spec.valueText) {
        // value line under (or above, for labels in the top half) the name
        var txt = spec.valueText(ax);
        if (txt) {
          ctx.font = Math.round(11.5 * ls) + "px " + font;
          ctx.fillStyle = th.textMuted;
          var dy = Math.round(15 * ls);
          var vy = ctx.textBaseline === "bottom" ? ly - dy : ly + dy;
          ctx.fillText(txt, lx, vy);
        }
      }
    }
    ctx.restore();
    return g;
  }

  // Label hit boxes (approximate) for click-to-open-info.
  function labelHit(ctx, width, height, spec, x, y) {
    var axes = spec.axes, n = axes.length;
    var g = geometry(width, height, spec);
    var labelR = g.R + 18;
    var font = spec.font || "system-ui, 'Segoe UI', Roboto, sans-serif";
    ctx.save();
    ctx.font = "600 " + Math.round(13 * (spec.labelScale || 1)) + "px " + font;
    for (var j = 0; j < n; j++) {
      var ang = axisAngle(j, n), cos = Math.cos(ang), sin = Math.sin(ang);
      var lx = g.cx + labelR * cos, ly = g.cy + labelR * sin;
      var w = ctx.measureText(axes[j].name + "  ").width + 6, h = 34;
      var x0 = Math.abs(cos) < 0.2 ? lx - w / 2 : (cos > 0 ? lx - 4 : lx - w + 4);
      var y0 = Math.abs(sin) < 0.2 ? ly - 10 : (sin > 0 ? ly - 4 : ly - h + 4);
      if (x >= x0 && x <= x0 + w && y >= y0 && y <= y0 + h) { ctx.restore(); return j; }
    }
    ctx.restore();
    return -1;
  }

  // Map a pointer position to {axis, value} for rating by click/drag.
  function pick(width, height, spec, x, y, lockedAxis) {
    var n = spec.axes.length, g = geometry(width, height, spec);
    var dx = x - g.cx, dy = y - g.cy;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var axis = lockedAxis;
    if (axis == null) {
      var ang = Math.atan2(dy, dx) + Math.PI / 2;
      ang = ((ang % TAU) + TAU) % TAU;
      axis = Math.round(ang / (TAU / n)) % n;
    }
    var a = axisAngle(axis, n);
    // project onto the axis direction so dragging slightly off-axis still works
    var proj = dx * Math.cos(a) + dy * Math.sin(a);
    var value = Math.round(Math.max(0, proj) / g.R * 10);
    value = Math.max(1, Math.min(10, value));
    return { axis: axis, value: value, dist: dist, R: g.R, inside: dist <= g.R * 1.12 };
  }

  window.TOF_CHART = {
    draw: draw, traceShape: traceShape, pick: pick, labelHit: labelHit, geometry: geometry,
    axisAngle: axisAngle, pointFor: pointFor
  };
})();
