/* دافور Study Hub — one theme transition for the whole site.
   The student pages and the owner page switch theme through this, so the circle
   grows from the button with the same timing and the same curve everywhere, and
   reduced motion turns it into an instant change instead of a different animation. */
(function () {
  "use strict";
  function reduce() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }
  function origin(el) {
    var x = window.innerWidth / 2, y = 0;
    try {
      var b = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (b && (b.width || b.height)) { x = b.left + b.width / 2; y = b.top + b.height / 2; }
    } catch (e) {}
    var dx = Math.max(x, window.innerWidth - x), dy = Math.max(y, window.innerHeight - y);
    return { x: Math.round(x), y: Math.round(y), r: Math.ceil(Math.sqrt(dx * dx + dy * dy)) };
  }
  function flip(el, commit) {
    if (reduce() || !document.startViewTransition || !document.documentElement.animate) { commit(); return; }
    var o = origin(el), t;
    try { t = document.startViewTransition(commit); } catch (e2) { commit(); return; }
    try {
      t.ready.then(function () {
        document.documentElement.animate(
          { clipPath: ["circle(0px at " + o.x + "px " + o.y + "px)", "circle(" + o.r + "px at " + o.x + "px " + o.y + "px)"] },
          { duration: 450, easing: "cubic-bezier(.24,.66,.3,1)", fill: "both", pseudoElement: "::view-transition-new(root)" }
        );
      })["catch"](function () {});
    } catch (e3) {}
  }

  /* A circle with no snapshot behind it, for the owner page: a flat layer in the
     colour the page is about to become grows out of the tapped button, the theme
     swaps while the layer covers the viewport, and the layer fades out. Nothing is
     captured and nothing is re-painted through the circle, so it composites. */
  function flipLayer(el, commit) {
    var root = document.documentElement;
    if (reduce() || !document.createElement || !Element.prototype.animate) { commit(); return; }
    var target = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    var o = origin(el), was = root.getAttribute("data-theme"), bg;
    /* the colour the page is about to become: the page's own paper token first, because
       a page can paint its background from something other than body's background-color
       (the owner page does), which would hand back the old theme's colour. */
    try {
      root.setAttribute("data-theme", target);
      bg = (getComputedStyle(root).getPropertyValue("--paper") || "").trim();
      if (!bg) bg = getComputedStyle(document.body).backgroundColor;
      root.setAttribute("data-theme", was);
    } catch (e) { commit(); return; }
    if (!bg || bg === "rgba(0, 0, 0, 0)" || bg === "transparent") bg = target === "dark" ? "#141812" : "#EFF2EB";
    /* a solid disc scaled out of nothing: transform and opacity only, so the browser
       composites it and the page changes behind it instead of being repainted through
       a moving shape. The disc is drawn small and scaled up, so the first raster is
       cheap even on a 1280 screen; a flat colour loses nothing when it is enlarged. */
    var vw = root.clientWidth || window.innerWidth, vh = root.clientHeight || window.innerHeight;
    var dx = Math.max(o.x, vw - o.x), dy = Math.max(o.y, vh - o.y);
    var R = Math.sqrt(dx * dx + dy * dy) + 2, BASE = 200, grow = (R * 2) / BASE;
    var layer = document.createElement("div");
    layer.className = "mnu-flip-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:fixed;left:" + (o.x - BASE / 2) + "px;top:" + (o.y - BASE / 2) + "px;width:" + BASE +
      "px;height:" + BASE + "px;border-radius:50%;background:" + bg + ";z-index:2147483000;pointer-events:none;" +
      "transform:scale(0);transform-origin:50% 50%;will-change:transform,opacity;backface-visibility:hidden";
    document.body.appendChild(layer);
    var anim;
    try {
      anim = layer.animate([{ transform: "scale(0)" }, { transform: "scale(" + grow + ")" }],
        { duration: 450, easing: "cubic-bezier(.24,.66,.3,1)", fill: "both" });
    } catch (e) { if (layer.parentNode) layer.parentNode.removeChild(layer); commit(); return; }
    anim.onfinish = function () {
      try { commit(); } catch (e) {}
      var out;
      try {
        out = layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "linear", fill: "both" });
        out.onfinish = function () { if (layer.parentNode) layer.parentNode.removeChild(layer); };
      } catch (e) { if (layer.parentNode) layer.parentNode.removeChild(layer); }
    };
  }
  /* Pages that toggle the theme their own way - every standalone page under the hub
     does - get the same circle without rewriting their handler: watch the theme
     attribute, put it back before the browser paints, grow the disc, and set the
     new value while the disc covers the page. Reduced motion leaves the page alone. */
  function watch() {
    var root = document.documentElement;
    if (!window.MutationObserver || reduce() || root.__mnuFlipWatch) return;
    root.__mnuFlipWatch = true;
    var last = root.getAttribute("data-theme"), lastEl = null, applying = false;
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button,a,[role='button']") : null;
      if (b) lastEl = b;
    }, true);
    new MutationObserver(function () {
      if (applying) return;
      var target = root.getAttribute("data-theme");
      if (target === null || target === last) return;
      var prev = last, el = lastEl;
      applying = true;
      try { root.setAttribute("data-theme", prev === null ? "light" : prev); } catch (e) {}
      var bg = "";
      try {
        root.setAttribute("data-theme", target);
        bg = (getComputedStyle(root).getPropertyValue("--paper") || "").trim();
        if (!bg) bg = getComputedStyle(document.body).backgroundColor;
        root.setAttribute("data-theme", prev === null ? "light" : prev);
      } catch (e) {}
      if (!bg || bg === "rgba(0, 0, 0, 0)" || bg === "transparent") bg = target === "dark" ? "#141812" : "#EFF2EB";
      var o = origin(el), vw = root.clientWidth || window.innerWidth, vh = root.clientHeight || window.innerHeight;
      var dx = Math.max(o.x, vw - o.x), dy = Math.max(o.y, vh - o.y);
      var R = Math.sqrt(dx * dx + dy * dy) + 2, BASE = 200, grow = (R * 2) / BASE;
      var layer = document.createElement("div");
      layer.setAttribute("aria-hidden", "true");
      layer.style.cssText = "position:fixed;left:" + (o.x - BASE / 2) + "px;top:" + (o.y - BASE / 2) + "px;width:" + BASE +
        "px;height:" + BASE + "px;border-radius:50%;background:" + bg + ";z-index:2147483000;pointer-events:none;" +
        "transform:scale(0);transform-origin:50% 50%;will-change:transform,opacity;backface-visibility:hidden";
      document.body.appendChild(layer);
      var anim = null;
      try {
        anim = layer.animate([{ transform: "scale(0)" }, { transform: "scale(" + grow + ")" }],
          { duration: 450, easing: "cubic-bezier(.24,.66,.3,1)", fill: "both" });
      } catch (e) {}
      var done = function () {
        root.setAttribute("data-theme", target);
        last = target;
        applying = false;
        var out = null;
        try {
          out = layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "linear", fill: "both" });
          out.onfinish = function () { if (layer.parentNode) layer.parentNode.removeChild(layer); };
        } catch (e) { if (layer.parentNode) layer.parentNode.removeChild(layer); }
      };
      if (anim) anim.onfinish = done; else setTimeout(done, 450);
    }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }
  window.MNU_THEME = { flip: flip, flipLayer: flipLayer, watch: watch, origin: origin };
})();
