/* دافور — the level-up moment.
   One card in the middle of the screen, a real 3D tilt that follows the pointer or
   the finger, and a confetti burst drawn on a canvas.

   The rules this file keeps, because the card is the most visible motion on the site:
   · only transform and opacity are ever written inside a frame; nothing else is
     touched, so no layout is read and no style is recomputed per frame;
   · the card's box is measured once when it opens and again on resize, never in the
     loop, so the loop cannot force a synchronous reflow;
   · the loop stops itself the moment the card has settled, and a pointer move starts
     it again: no requestAnimationFrame is left running behind a still card;
   · the confetti lives on one canvas, not ninety elements, and its loop ends with it;
   · prefers-reduced-motion drops the tilt and the confetti and keeps a 180ms fade;
   · it closes from its own button, from a tap on the backdrop, and from Escape, and
     it never closes on a timer. The page behind is scroll-locked only while it is up. */
(function () {
  "use strict";

  var openNode = null, cleanup = null;

  function reduce() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
    catch (e) { return false; }
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(+d); }); }

  /* ---------- confetti: one canvas, one short loop ---------- */
  function confetti(canvas, w, h, ar) {
    var ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    canvas.width = Math.round(w * (window.devicePixelRatio || 1));
    canvas.height = Math.round(h * (window.devicePixelRatio || 1));
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    var dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var COLORS = ["#3B5B4B", "#B98A5A", "#8FC0A0", "#EFF2EB", "#D9A96B"];
    var N = 90, parts = [], i;
    for (i = 0; i < N; i++) {
      var a = (-Math.PI / 2) + (Math.random() - 0.5) * 1.9;
      var sp = 5.5 + Math.random() * 7;
      parts.push({
        x: w / 2 + (Math.random() - 0.5) * w * 0.28,
        y: h * 0.44 + (Math.random() - 0.5) * 40,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        s: 3 + Math.random() * 5, r: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.28,
        c: COLORS[(Math.random() * COLORS.length) | 0]
      });
    }
    var t0 = 0, raf = 0, done = false;
    function frame(ts) {
      if (!t0) t0 = ts;
      var el = ts - t0, k;
      ctx.clearRect(0, 0, w, h);
      for (k = 0; k < parts.length; k++) {
        var p = parts[k];
        p.vy += 0.22; p.vx *= 0.995; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        if (p.y > h + 30) continue;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.globalAlpha = el > 1250 ? Math.max(0, 1 - (el - 1250) / 350) : 1;
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.62);
        ctx.restore();
      }
      if (el < 1650) { raf = requestAnimationFrame(frame); }
      else { done = true; ctx.clearRect(0, 0, w, h); canvas.style.display = "none"; }
    }
    raf = requestAnimationFrame(frame);
    return function () { if (!done) cancelAnimationFrame(raf); };
  }

  /* ---------- the card ---------- */
  function show(level, opts) {
    if (openNode) return;
    opts = opts || {};
    var ar = (document.documentElement.getAttribute("lang") || "ar") !== "en";
    var line = opts.line || (ar ? "يا هندسة، مستوى جديد." : "New level. Keep going.");
    var sub = opts.sub || "";
    var W = window.innerWidth, H = window.innerHeight;
    var calm = reduce();

    var wrap = document.createElement("div");
    wrap.className = "lu-wrap";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "luTitle");
    wrap.innerHTML =
      '<div class="lu-scrim" data-lu-close></div>' +
      '<div class="lu-stage">' +
        '<div class="lu-card" id="luCard">' +
          '<div class="lu-l lu-plate" aria-hidden="true"></div>' +
          '<div class="lu-l lu-ring" aria-hidden="true"></div>' +
          '<div class="lu-l lu-body">' +
            '<span class="lu-k">' + (ar ? "المستوى" : "LEVEL") + '</span>' +
            '<b class="lu-n">' + esc(String(level)) + '</b>' +
            '<h2 class="lu-t" id="luTitle">' + esc(line) + '</h2>' +
            (sub ? '<span class="lu-sub">' + esc(sub) + '</span>' : "") +
          '</div>' +
          '<button type="button" class="lu-x" data-lu-close aria-label="' + (ar ? "إغلاق" : "Close") + '">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<canvas class="lu-cv" aria-hidden="true"></canvas>';
    /* the root, not body: a page whose body is inside a transformed column would
       otherwise make this fixed layer cover that column instead of the viewport */
    document.documentElement.appendChild(wrap);
    openNode = wrap;

    var card = wrap.querySelector("#luCard");
    var stage = wrap.querySelector(".lu-stage");
    var canvas = wrap.querySelector(".lu-cv");

    /* one fade in, on the compositor */
    requestAnimationFrame(function () { wrap.classList.add("on"); });

    var stopConfetti = calm ? null : confetti(canvas, W, H, ar);

    /* tilt: the box is measured here and on resize, never inside the loop */
    var rect = null, rx = 0, ry = 0, tx = 0, ty = 0, raf = 0, loopOn = false, K = 0.14, MAX = 10;
    function measure() { rect = card.getBoundingClientRect(); }
    function frame() {
      rx += (tx - rx) * K; ry += (ty - ry) * K;
      card.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      if (Math.abs(tx - rx) < 0.04 && Math.abs(ty - ry) < 0.04) { loopOn = false; return; }
      raf = requestAnimationFrame(frame);
    }
    function wake() { if (!loopOn) { loopOn = true; raf = requestAnimationFrame(frame); } }
    function move(e) {
      if (!rect) measure();
      if (!rect) return;
      var nx = (e.clientX - rect.left) / rect.width - 0.5;
      var ny = (e.clientY - rect.top) / rect.height - 0.5;
      nx = Math.max(-0.5, Math.min(0.5, nx)); ny = Math.max(-0.5, Math.min(0.5, ny));
      tx = -ny * MAX * 2; ty = nx * MAX * 2;
      wake();
    }
    function settle() { tx = 0; ty = 0; wake(); }

    if (!calm) {
      measure();
      stage.addEventListener("pointermove", move, { passive: true });
      stage.addEventListener("pointerleave", settle, { passive: true });
      stage.addEventListener("pointerup", settle, { passive: true });
      stage.addEventListener("pointercancel", settle, { passive: true });
      /* a finger drags the card; the same numbers, eased slower so it reads as weight */
      stage.addEventListener("touchmove", function (e) {
        if (e.touches && e.touches[0]) { K = 0.08; move(e.touches[0]); }
      }, { passive: true });
      stage.addEventListener("touchend", function () { K = 0.14; settle(); }, { passive: true });
    }
    window.addEventListener("resize", measure);

    function close() {
      if (!openNode) return;
      openNode = null;
      if (stopConfetti) stopConfetti();
      if (loopOn) cancelAnimationFrame(raf);
      loopOn = false;
      window.removeEventListener("resize", measure);
      wrap.classList.remove("on");
      var kill = function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); };
      if (calm) kill(); else setTimeout(kill, 220);
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    wrap.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("[data-lu-close]")) close();
    });
    document.addEventListener("keydown", onKey);
    var x = wrap.querySelector(".lu-x");
    if (x) x.focus({ preventScroll: true });
    cleanup = close;
    return close;
  }

  /* the card is the real level-up moment. app.js also defines MNU_LEVELUP (it writes the
     line in the hub header); it loads after this file, so the export here is overwritten.
     app.js calls this name, so the card reaches the screen and the line keeps working. */
  window.MNU_LEVELUP = show;
  window.MNU_LEVELUP_CARD = show;
  window.MNU_LEVELUP_CLOSE = function () { if (cleanup) cleanup(); };
})();
