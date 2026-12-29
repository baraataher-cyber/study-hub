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
  /* A page can carry its own colour transition (the standalone study pages do,
     body{transition:background .2s,color .2s}). During the swap that makes text and
     background cross through the same shade and the page reads blank for a moment,
     so transitions are switched off for the duration of the swap and restored after. */
  function holdTransitions() {
    var root = document.documentElement, done = false;
    if (!root || root.__mnuHeld) return function () {};
    var st = document.createElement("style");
    st.id = "mnu-swap-hold";
    st.textContent = "html.mnu-swapping *,html.mnu-swapping{transition:none!important}";
    try { document.head.appendChild(st); } catch (e) {}
    root.classList.add("mnu-swapping");
    root.__mnuHeld = true;
    return function () {
      if (done) return;
      done = true;
      try { root.classList.remove("mnu-swapping"); } catch (e) {}
      setTimeout(function () { try { if (st.parentNode) st.parentNode.removeChild(st); } catch (e) {} }, 400);
      root.__mnuHeld = false;
    };
  }
  function flip(el, commit) {
    var release = holdTransitions();
    if (reduce() || !document.startViewTransition || !document.documentElement.animate) { try { commit(); } finally { setTimeout(release, 60); } return; }
    var o = origin(el), t;
    try { t = document.startViewTransition(commit); } catch (e2) { try { commit(); } finally { setTimeout(release, 60); } return; }
    try { if (t.finished && t.finished.then) t.finished.then(release, release); } catch (e4) {}
    setTimeout(release, 900);
    try {
      t.ready.then(function () {
        document.documentElement.animate(
          { clipPath: ["circle(0px at " + o.x + "px " + o.y + "px)", "circle(" + o.r + "px at " + o.x + "px " + o.y + "px)"] },
          { duration: 450, easing: "cubic-bezier(.24,.66,.3,1)", fill: "both", pseudoElement: "::view-transition-new(root)" }
        );
      })["catch"](function () {});
    } catch (e3) {}
  }

  function flipLayer(el, commit) {
    /* Kept as the name every page already calls: the circle that draws the new page
       inside itself, not the flat sheet that used to cover the page and blank it. */
    return flip(el, commit);
  }
  /* Pages that toggle the theme their own way - every standalone page under the hub
     does - get the same circle without rewriting their handler: watch the theme
     attribute, put it back before the browser paints, run the circle, and land the
     new value inside it. Reduced motion leaves the page alone. */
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
      var prev = last === null ? "light" : last;
      applying = true;
      try { root.setAttribute("data-theme", prev); } catch (e) {}
      var done = function () {
        try { root.setAttribute("data-theme", target); } catch (e) {}
        last = target;
        applying = false;
      };
      try { flip(lastEl, done); } catch (e) { done(); }
    }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }
  /* ---- the way back into the screen you came from ----
     A study page opens in a new tab, so the browser's back arrow has nothing to go
     back to: the tab was born on that page. The hub adds ?from=<route> when it opens
     one, and every standalone page carries a back link - this points that link at
     the exact screen instead of the hub's front page. */
  function backToFrom() {
    try {
      var from = new URLSearchParams(location.search || "").get("from");
      if (!from) return;
      if (!/^[a-z0-9\/_-]+$/i.test(from)) return;
      var href = "../../index.html#/" + from;
      var links = document.querySelectorAll("a.back, a.hubback, a.hub, .top a[href*='index.html'], a[href*='index.html#']");
      for (var i = 0; i < links.length; i++) {
        var a = links[i];
        if (a.getAttribute("data-mnu-back")) continue;
        a.setAttribute("href", href);
        a.setAttribute("data-mnu-back", "1");
      }
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", backToFrom);
  else backToFrom();

  window.MNU_THEME = { flip: flip, flipLayer: flipLayer, watch: watch, origin: origin };
})();
