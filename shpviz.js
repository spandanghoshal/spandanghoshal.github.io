/* Spandan Ghoshal: animated Shortest Hamiltonian Path & asymptotic locality demo
   for arXiv:2612.23958 ("Change-Point Detection with the Shortest Hamiltonian Path:
   Exact Inference and Optimal Localisation in Any Dimension").

   Three-phase smooth animation (matching cpviz.js) + full manual scrubbing:
     Phase 1: Shortest Hamiltonian path draws smoothly through the 2D sample
     Phase 2: Split index t sweeps across the sequence, recoloring points/edges
              and drawing the exact distribution-free scan statistic Z(t)
     Phase 3: Locks onto tau_hat, highlighting the minimal gold bridge edge(s)
              and the localized change-point band; drag slider or scan plot anytime. */

(function () {
  "use strict";

  var root = document.querySelector(".shpviz");
  if (!root) return;

  var pathC = root.querySelector(".shpviz-path");
  var scanC = root.querySelector(".shpviz-scan");
  var slider = root.querySelector(".shpviz-slider");
  var splitVal = root.querySelector(".shpviz-tval");
  var playBtn = root.querySelector(".shpviz-play");
  var newBtn = root.querySelector(".shpviz-new");
  var scenarioBtns = root.querySelectorAll("[data-shp-scenario]");
  var readout = root.querySelector(".shpviz-readout");

  var N = 44;
  var MIN_T = 5;
  var MAX_T = N - 5;

  var PALETTES = {
    light: {
      paper:     "#fbf8f0",
      moss:      "#3e5d48",
      mossSoft:  "rgba(62,93,72,.52)",
      mossFill:  "rgba(62,93,72,.14)",
      accent:    "#97441f",
      accSoft:   "rgba(151,68,31,.52)",
      gold:      "#c68f1e",
      goldGlow:  "rgba(198,143,30,.28)",
      goldFill:  "rgba(173,138,59,.17)",
      neutral:   "rgba(93,84,67,.48)",
      ink:       "#292317",
      faint:     "#8a8070",
      rule:      "#d9cdb4",
      grid:      "rgba(217,205,180,.35)",
      nodeRing:  "#fbf8f0",
      pillBg:    "rgba(251,248,240,.92)",
      confBand:  "rgba(151,68,31,.10)"
    },
    dark: {
      paper:     "#1e1a14",
      moss:      "#7fb08d",
      mossSoft:  "rgba(127,176,141,.54)",
      mossFill:  "rgba(127,176,141,.16)",
      accent:    "#e08454",
      accSoft:   "rgba(224,132,84,.54)",
      gold:      "#f0c55b",
      goldGlow:  "rgba(240,197,91,.30)",
      goldFill:  "rgba(207,169,84,.18)",
      neutral:   "rgba(184,173,152,.45)",
      ink:       "#ece4d4",
      faint:     "#8a7f6c",
      rule:      "#342c22",
      grid:      "rgba(52,44,34,.52)",
      nodeRing:  "#1e1a14",
      pillBg:    "rgba(30,26,20,.92)",
      confBand:  "rgba(224,132,84,.14)"
    }
  };

  function getPalette() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? PALETTES.dark : PALETTES.light;
  }
  var COL = getPalette();
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- PRNG ---------- */
  var rand;
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss() {
    var u = Math.max(1e-9, 1 - rand()), v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  /* ---------- geometry & 2-opt shortest Hamiltonian path ---------- */
  var pts, distM, activeOrder, tau, crossArr, zArr, estT, confLo, confHi, bounds;
  var scenario = "mean"; /* "mean" | "scale" | "random" */

  function dist(i, j) { return distM[i * N + j]; }

  function pathLen(ord) {
    var s = 0;
    for (var i = 0; i < N - 1; i++) s += dist(ord[i], ord[i + 1]);
    return s;
  }

  function buildSHP() {
    var best = null, bestL = Infinity;
    var starts = 4;
    for (var sIdx = 0; sIdx < starts; sIdx++) {
      var startNode = Math.floor(sIdx * N / starts);
      var used = new Uint8Array(N);
      var ord = [startNode];
      used[startNode] = 1;
      for (var step = 1; step < N; step++) {
        var cur = ord[ord.length - 1], nxt = -1, bd = Infinity;
        for (var j = 0; j < N; j++) {
          if (!used[j]) {
            var d = dist(cur, j);
            if (d < bd) { bd = d; nxt = j; }
          }
        }
        used[nxt] = 1;
        ord.push(nxt);
      }
      var improved = true, guard = 0;
      while (improved && guard++ < 25) {
        improved = false;
        for (var j = 1; j < N - 1; j++) {
          if (dist(ord[0], ord[j + 1]) < dist(ord[j], ord[j + 1]) - 1e-9) {
            for (var l = 0, r = j; l < r; l++, r--) {
              var tmp = ord[l]; ord[l] = ord[r]; ord[r] = tmp;
            }
            improved = true;
          }
        }
        for (var i = 0; i < N - 2; i++) {
          for (var k = i + 2; k < N; k++) {
            var oldD = dist(ord[i], ord[i + 1]) + (k + 1 < N ? dist(ord[k], ord[k + 1]) : 0);
            var newD = dist(ord[i], ord[k]) + (k + 1 < N ? dist(ord[i + 1], ord[k + 1]) : 0);
            if (newD < oldD - 1e-9) {
              for (var l2 = i + 1, r2 = k; l2 < r2; l2++, r2--) {
                var tmp2 = ord[l2]; ord[l2] = ord[r2]; ord[r2] = tmp2;
              }
              improved = true;
            }
          }
        }
      }
      var L = pathLen(ord);
      if (L < bestL) { bestL = L; best = ord; }
    }
    return best;
  }

  function computeStats(ord) {
    crossArr = new Int32Array(N);
    zArr = new Float64Array(N);
    var bestZ = -Infinity;
    estT = MIN_T;
    for (var t = MIN_T; t <= MAX_T; t++) {
      var c = 0;
      for (var i = 0; i < N - 1; i++) {
        if ((ord[i] < t) !== (ord[i + 1] < t)) c++;
      }
      crossArr[t] = c;
      var n1 = t, n2 = N - t;
      var mean = (2 * n1 * n2) / N;
      var var0 = (2 * n1 * n2 * (2 * n1 * n2 - N)) / (N * N * (N - 1));
      var z = var0 > 0 ? (mean - c) / Math.sqrt(var0) : 0;
      zArr[t] = z;
      if (z > bestZ) { bestZ = z; estT = t; }
    }
    /* localized near-peak confidence band where Z(t) stays within 1.15 of peak */
    confLo = estT; confHi = estT;
    if (bestZ > 2.5) {
      while (confLo > MIN_T && zArr[confLo - 1] >= bestZ - 1.15) confLo--;
      while (confHi < MAX_T && zArr[confHi + 1] >= bestZ - 1.15) confHi++;
    }
  }

  function simulate(seed) {
    rand = mulberry(seed);
    tau = Math.round(N * (0.42 + 0.16 * rand()));
    pts = [];
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (var i = 0; i < N; i++) {
      var x, y;
      if (scenario === "scale") {
        if (i < tau) {
          x = 0.42 * gauss();
          y = 0.42 * gauss();
        } else {
          var ang = rand() * Math.PI * 2;
          var rad = 1.48 + 0.42 * rand();
          x = rad * Math.cos(ang);
          y = rad * Math.sin(ang);
        }
      } else {
        if (i < tau) {
          x = -1.18 + 0.56 * gauss();
          y = -0.58 + 0.56 * gauss();
        } else {
          x = 1.18 + 0.56 * gauss();
          y = 0.58 + 0.56 * gauss();
        }
      }
      pts.push([x, y]);
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    /* preserve isotropic aspect ratio */
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    var span = Math.max(maxX - minX, maxY - minY) * 0.58;
    bounds = { cx: cx, cy: cy, half: span };

    distM = new Float64Array(N * N);
    for (var a = 0; a < N; a++) {
      for (var b = a + 1; b < N; b++) {
        var dx = pts[a][0] - pts[b][0], dy = pts[a][1] - pts[b][1];
        var d = Math.sqrt(dx * dx + dy * dy);
        distM[a * N + b] = d;
        distM[b * N + a] = d;
      }
    }

    if (scenario === "random") {
      activeOrder = [];
      for (var k = 0; k < N; k++) activeOrder.push(k);
      for (var m = N - 1; m > 0; m--) {
        var r = Math.floor(rand() * (m + 1));
        var tmp = activeOrder[m]; activeOrder[m] = activeOrder[r]; activeOrder[r] = tmp;
      }
    } else {
      activeOrder = buildSHP();
    }
    computeStats(activeOrder);
  }

  /* ---------- cached canvas sizing (no per-frame layout reflow) ---------- */
  var sizeCache = {};
  function measureAll() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    [ ["path", pathC], ["scan", scanC] ].forEach(function (pair) {
      var key = pair[0], c = pair[1];
      var cw = c.clientWidth || 320, ch = c.clientHeight || 240;
      var w = Math.round(cw * dpr), h = Math.round(ch * dpr);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      var ctx = c.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeCache[key] = { ctx: ctx, w: cw, h: ch };
    });
  }
  function fit(c) {
    var key = c === pathC ? "path" : "scan";
    if (!sizeCache[key]) measureAll();
    return sizeCache[key];
  }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }

  /* ---------- timeline (ms) ---------- */
  var T_DRAW = 2400;   /* phase 1: draw SHP ink through points */
  var T_SWEEP = 8600;  /* phase 2: sweep split t across MIN_T..MAX_T */
  var T_LOCK = 9300;   /* phase 3: glide to estT and hold */
  var T_HOLD = 14200;
  var T_FADE = 14900;

  var manual = reduce;
  var manualT = estT;

  function drawPath(t, pathProg, showSplit, fade) {
    var f = fit(pathC), ctx = f.ctx, w = f.w, h = f.h;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = fade;

    var scale = Math.min(w, h) / (2 * bounds.half);
    function mx(x) { return w / 2 + (x - bounds.cx) * scale; }
    function my(y) { return h / 2 - (y - bounds.cy) * scale; }

    /* subtle crosshair axes */
    ctx.strokeStyle = COL.grid;
    ctx.lineWidth = 1;
    var gx = mx(0), gy = my(0);
    if (gx > 12 && gx < w - 12) { ctx.beginPath(); ctx.moveTo(gx, 8); ctx.lineTo(gx, h - 8); ctx.stroke(); }
    if (gy > 12 && gy < h - 12) { ctx.beginPath(); ctx.moveTo(8, gy); ctx.lineTo(w - 8, gy); ctx.stroke(); }

    /* how many path edges to draw (smooth fractional tip) */
    var totalEdges = N - 1;
    var edgeFloat = Math.max(0, Math.min(totalEdges, pathProg * totalEdges));
    var fullEdges = Math.floor(edgeFloat);
    var frac = edgeFloat - fullEdges;

    /* pass 1: non-crossing edges (or neutral ink during phase 1) */
    ctx.lineCap = "round";
    ctx.lineWidth = scenario === "random" ? 1.0 : 2.0;
    for (var i = 0; i < totalEdges; i++) {
      if (i > fullEdges) break;
      var u = activeOrder[i], v = activeOrder[i + 1];
      var isCross = showSplit && ((u < t) !== (v < t));
      if (isCross) continue;

      var x1 = mx(pts[u][0]), y1 = my(pts[u][1]);
      var x2 = mx(pts[v][0]), y2 = my(pts[v][1]);
      if (i === fullEdges) { x2 = x1 + (x2 - x1) * frac; y2 = y1 + (y2 - y1) * frac; }

      if (!showSplit) ctx.strokeStyle = COL.neutral;
      else ctx.strokeStyle = (u < t) ? COL.mossSoft : COL.accSoft;

      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }

    /* pass 2: gold crossing edges with subtle luminous halo */
    if (showSplit) {
      for (var pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass === 0 ? COL.goldGlow : COL.gold;
        ctx.lineWidth = pass === 0 ? (scenario === "random" ? 2.4 : 7.0) : (scenario === "random" ? 1.25 : 2.6);
        for (var j = 0; j < fullEdges; j++) {
          var a = activeOrder[j], b = activeOrder[j + 1];
          if ((a < t) === (b < t)) continue;
          ctx.beginPath();
          ctx.moveTo(mx(pts[a][0]), my(pts[a][1]));
          ctx.lineTo(mx(pts[b][0]), my(pts[b][1]));
          ctx.stroke();
        }
      }
    }

    /* pass 3: points */
    for (var k = 0; k < N; k++) {
      var px = mx(pts[k][0]), py = my(pts[k][1]);
      ctx.fillStyle = !showSplit ? COL.ink : (k < t ? COL.moss : COL.accent);
      ctx.strokeStyle = COL.nodeRing;
      ctx.lineWidth = 1.5;
      var r = (showSplit && (k === t - 1 || k === t)) ? 5.6 : 4.2;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    /* top-left legend pill */
    ctx.font = "600 10px Inter, -apple-system, sans-serif";
    ctx.fillStyle = COL.pillBg;
    ctx.fillRect(8, 8, 178, 22);
    var lx = 16, ly = 19;
    [
      { col: COL.moss, txt: "i \u2264 t" },
      { col: COL.accent, txt: "i > t" },
      { col: COL.gold, txt: "crossing" }
    ].forEach(function (it) {
      ctx.fillStyle = it.col;
      ctx.beginPath(); ctx.arc(lx, ly, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = COL.faint;
      ctx.fillText(it.txt, lx + 7, ly + 3.5);
      lx += 57;
    });

    ctx.restore();
  }

  /* store scan layout for interactive click/drag scrubbing on the scan canvas */
  var scanGeom = { padL: 30, padR: 14, pw: 1 };

  function drawScan(t, sweepProg, locked, fade) {
    var f = fit(scanC), ctx = f.ctx, w = f.w, h = f.h;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = fade;

    var padL = 30, padR = 14, padT = 26, padB = 26;
    var pw = w - padL - padR, ph = h - padT - padB;
    var base = padT + ph;
    scanGeom = { padL: padL, padR: padR, pw: pw };

    var minZ = -0.6, maxZ = 3.0;
    for (var s = MIN_T; s <= MAX_T; s++) {
      if (zArr[s] < minZ) minZ = zArr[s];
      if (zArr[s] > maxZ) maxZ = zArr[s];
    }
    var lo = minZ - 0.35;
    var hi = maxZ * 1.14;

    function sx(k) { return padL + (k - MIN_T) / (MAX_T - MIN_T) * pw; }
    function sy(v) { return base - (v - lo) / (hi - lo) * ph; }

    /* confidence set band once locked (or in manual mode) */
    if ((locked || manual) && scenario !== "random" && confHi > confLo) {
      ctx.fillStyle = COL.confBand;
      ctx.fillRect(sx(confLo), padT, sx(confHi) - sx(confLo), ph);
    }

    /* z = 0 dashed reference */
    var y0 = sy(0);
    ctx.strokeStyle = COL.rule;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(padL, y0); ctx.lineTo(w - padR, y0); ctx.stroke();
    ctx.setLineDash([]);

    /* bottom axis */
    ctx.beginPath(); ctx.moveTo(padL, base + 0.5); ctx.lineTo(w - padR, base + 0.5); ctx.stroke();

    /* curve up to sweepProg */
    var upto = manual || locked ? MAX_T : Math.max(MIN_T, Math.min(MAX_T, Math.round(MIN_T + sweepProg * (MAX_T - MIN_T))));
    if (sweepProg > 0 || manual || locked) {
      ctx.beginPath();
      for (var i = MIN_T; i <= upto; i++) {
        var cx = sx(i), cy = sy(zArr[i]);
        if (i === MIN_T) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
      }
      ctx.strokeStyle = COL.ink;
      ctx.lineWidth = 1.9;
      ctx.lineJoin = "round";
      ctx.stroke();

      ctx.lineTo(sx(upto), y0);
      ctx.lineTo(sx(MIN_T), y0);
      ctx.closePath();
      ctx.fillStyle = COL.goldFill;
      ctx.fill();
    }

    /* true tau triangle below axis */
    if (locked || manual) {
      var tx = sx(tau);
      ctx.fillStyle = COL.moss;
      ctx.beginPath();
      ctx.moveTo(tx, base + 1);
      ctx.lineTo(tx - 4.5, base + 8);
      ctx.lineTo(tx + 4.5, base + 8);
      ctx.closePath();
      ctx.fill();
    }

    /* detected peak tau_hat line + proper hat notation */
    if ((locked || manual) && scenario !== "random") {
      var ex = sx(estT), ey = sy(zArr[estT]);
      ctx.strokeStyle = COL.accent;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(ex, padT); ctx.lineTo(ex, base); ctx.stroke();
      ctx.setLineDash([]);

      var serif = "Fraunces, Georgia, serif";
      ctx.font = "italic 600 13px " + serif;
      var lx = Math.min(w - padR - 36, Math.max(padL + 2, ex - 10));
      ctx.fillStyle = COL.pillBg;
      ctx.fillRect(lx - 3, padT - 18, 40, 18);
      ctx.fillStyle = COL.accent;
      ctx.fillText("\u03C4 = " + estT, lx, padT - 5);
      /* draw circumflex hat cleanly over tau */
      var tw = ctx.measureText("\u03C4").width;
      ctx.strokeStyle = COL.accent;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(lx + 0.5, padT - 13.5);
      ctx.lineTo(lx + tw / 2, padT - 16.5);
      ctx.lineTo(lx + tw - 0.5, padT - 13.5);
      ctx.stroke();

      ctx.fillStyle = COL.accent;
      ctx.beginPath(); ctx.arc(ex, ey, 3.8, 0, Math.PI * 2); ctx.fill();
    }

    /* active split cursor */
    if (sweepProg > 0 || manual || locked) {
      var curX = sx(t), curY = sy(zArr[t]);
      ctx.strokeStyle = COL.gold;
      ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(curX, padT); ctx.lineTo(curX, base); ctx.stroke();
      ctx.fillStyle = COL.gold;
      ctx.strokeStyle = COL.nodeRing;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(curX, curY, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    /* ticks */
    ctx.font = "500 10px Inter, -apple-system, sans-serif";
    ctx.fillStyle = COL.faint;
    [MIN_T, Math.round(N / 2), MAX_T].forEach(function (tick) {
      var lbl = "t = " + tick;
      var lw = ctx.measureText(lbl).width;
      ctx.fillText(lbl, Math.max(padL - 4, Math.min(w - padR - lw, sx(tick) - lw / 2)), h - 6);
    });
    ctx.fillText("0", 12, y0 + 3.5);

    ctx.restore();
  }

  var lastReadout = "";
  function updateReadout(t, phaseLabel) {
    if (splitVal) splitVal.textContent = "t = " + t;
    var c = crossArr[t], z = zArr[t];
    var purity = 1 - c / (N - 1);
    var statusText = scenario === "random"
      ? "non-local (no peak)"
      : ("true \u03C4 = " + tau + ", detected \u03C4\u0302 = " + estT);
    var html =
      '<div><b>Crossings C(t)</b><span>' + c + ' of ' + (N - 1) + ' edges</span></div>' +
      '<div><b>Path purity</b><span>' + (purity * 100).toFixed(1) + '% local</span></div>' +
      '<div><b>Exact null Z(t)</b><span>' + z.toFixed(2) + (phaseLabel ? ' \u00B7 ' + phaseLabel : '') + '</span></div>' +
      '<div><b>Localization</b><span>' + statusText + '</span></div>';
    if (html !== lastReadout) { readout.innerHTML = html; lastReadout = html; }
  }

  /* ---------- frame & state (throttled ~30fps, zero reflow) ---------- */
  var seed = 202612;
  var start = null, pausedAt = null, visible = false, raf = null, lastDraw = 0;

  function syncPlayBtn() {
    if (!playBtn) return;
    playBtn.textContent = manual ? "Play" : "Pause";
    playBtn.setAttribute("aria-pressed", manual ? "false" : "true");
  }

  function renderAtTime(time) {
    var fade = time > T_HOLD ? 1 - ease((time - T_HOLD) / (T_FADE - T_HOLD)) : 1;
    if (time < T_DRAW) {
      var p = ease(time / T_DRAW);
      drawPath(MIN_T, p, false, fade);
      drawScan(MIN_T, 0, false, fade);
      updateReadout(MIN_T, "tracing SHP");
    } else if (time < T_SWEEP) {
      var sp = (time - T_DRAW) / (T_SWEEP - T_DRAW);
      var tNow = Math.round(MIN_T + sp * (MAX_T - MIN_T));
      if (slider) slider.value = String(tNow);
      drawPath(tNow, 1, true, fade);
      drawScan(tNow, sp, false, fade);
      updateReadout(tNow, "scanning");
    } else {
      var lp = ease(Math.min(1, (time - T_SWEEP) / (T_LOCK - T_SWEEP)));
      var tLock = Math.round(MAX_T + (estT - MAX_T) * lp);
      if (slider) slider.value = String(tLock);
      drawPath(tLock, 1, true, fade);
      drawScan(tLock, 1, lp > 0.65, fade);
      updateReadout(tLock, scenario === "random" ? "no signal" : "locked");
    }
  }

  function renderManual() {
    if (slider) slider.value = String(manualT);
    drawPath(manualT, 1, true, 1);
    drawScan(manualT, 1, true, 1);
    updateReadout(manualT, "manual");
  }

  function frame(now) {
    if (!visible || manual) { raf = null; return; }
    raf = window.requestAnimationFrame(frame);
    if (now - lastDraw < 34) return;
    lastDraw = now;
    if (start === null) start = now;
    var time = now - start;
    if (time > T_FADE + 220) {
      seed += 7919;
      simulate(seed);
      start = now;
      time = 0;
    }
    renderAtTime(time);
  }

  function ensureLoop() {
    if (visible && !manual && !raf) {
      if (pausedAt !== null && start !== null) start += performance.now() - pausedAt;
      pausedAt = null;
      raf = window.requestAnimationFrame(frame);
    }
  }

  function enterManual(tVal) {
    if (!manual) {
      manual = true;
      pausedAt = performance.now();
      syncPlayBtn();
    }
    manualT = Math.max(MIN_T, Math.min(MAX_T, Math.round(tVal)));
    renderManual();
  }

  /* ---------- init & interactive controls ---------- */
  simulate(seed);
  manualT = estT;
  if (slider) {
    slider.min = String(MIN_T);
    slider.max = String(MAX_T);
    slider.value = String(manualT);
    slider.addEventListener("input", function () {
      enterManual(parseInt(slider.value, 10));
    });
  }

  /* drag or click directly on the scan plot to scrub t */
  var draggingScan = false;
  function scrubFromPointer(e) {
    var rect = scanC.getBoundingClientRect();
    var x = (e.clientX !== undefined ? e.clientX : e.touches[0].clientX) - rect.left;
    var frac = (x - scanGeom.padL) / Math.max(1, scanGeom.pw);
    enterManual(MIN_T + frac * (MAX_T - MIN_T));
  }
  scanC.style.cursor = "ew-resize";
  scanC.addEventListener("pointerdown", function (e) {
    draggingScan = true;
    if (scanC.setPointerCapture) scanC.setPointerCapture(e.pointerId);
    scrubFromPointer(e);
  });
  scanC.addEventListener("pointermove", function (e) {
    if (draggingScan) scrubFromPointer(e);
  });
  scanC.addEventListener("pointerup", function () { draggingScan = false; });
  scanC.addEventListener("pointercancel", function () { draggingScan = false; });

  if (playBtn) {
    syncPlayBtn();
    playBtn.addEventListener("click", function () {
      manual = !manual;
      syncPlayBtn();
      if (!manual) {
        start = performance.now() - T_DRAW;
        pausedAt = null;
        ensureLoop();
      } else {
        manualT = slider ? parseInt(slider.value, 10) : estT;
        renderManual();
      }
    });
  }

  if (newBtn) {
    newBtn.addEventListener("click", function () {
      seed += 7919;
      simulate(seed);
      manualT = estT;
      start = performance.now();
      pausedAt = null;
      if (manual) renderManual(); else ensureLoop();
    });
  }

  scenarioBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var sc = btn.getAttribute("data-shp-scenario");
      if (!sc || sc === scenario) return;
      scenario = sc;
      scenarioBtns.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
      simulate(seed);
      manualT = estT;
      start = performance.now();
      pausedAt = null;
      if (manual) renderManual(); else ensureLoop();
    });
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting && !document.hidden;
      if (visible) {
        if (manual) renderManual(); else ensureLoop();
      } else {
        pausedAt = performance.now();
      }
    }, { threshold: 0.15 }).observe(root);
  } else {
    visible = true;
    if (manual) renderManual(); else ensureLoop();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      visible = false;
      pausedAt = performance.now();
    } else {
      var r = root.getBoundingClientRect();
      visible = r.bottom > 0 && r.top < window.innerHeight;
      if (visible && !manual) ensureLoop();
    }
  });
  measureAll();
  if (manual) renderManual();
  window.addEventListener("resize", function () {
    measureAll();
    if (manual) renderManual();
    else if (start !== null) renderAtTime(performance.now() - start);
  });
  window.addEventListener("themechange", function () {
    COL = getPalette();
    if (manual) renderManual();
    else if (start !== null) renderAtTime(performance.now() - start);
  });
})();
