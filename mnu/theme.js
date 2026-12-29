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
  window.MNU_THEME = { flip: flip, origin: origin };
})();
