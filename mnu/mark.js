/* دافور Study Hub — the mark. One source for every page that shows it.
   Usage: <span data-mnu-mark></span>            light surface, inherits currentColor
          <span data-mnu-mark="on-green"></span> on the green band
   Optional: data-mnu-mark-bg="var(--surface)"   the counter colour when the page
             data-mnu-mark-tan="#C8A878"        has no --card / --tan-fill        */
(function () {
  "use strict";
  var D = "M15 5h13a27 27 0 0 1 0 54H15A7 7 0 0 1 8 52V12a7 7 0 0 1 7-7z";
  var WIN = "M18 12h10a20 20 0 0 1 0 40H18a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3z";
  var FOLDER = "M42 31h10a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H42a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3z";
  var TAB = "M42 29.6a2.6 2.6 0 0 1 2.6-2.6h2.4l1.8 2.6h4.6a2.4 2.4 0 0 1 2.4 2.4v.4H42z";
  var CELLS = [[17.5, 18], [25.5, 18], [33.5, 18], [17.5, 26], [25.5, 26], [17.5, 34], [25.5, 34], [33.5, 34]];
  function svg(onGreen, bgColor, tanColor) {
    var fg = onGreen ? "var(--paper)" : "currentColor";
    var bg = onGreen ? "currentColor" : (bgColor || "var(--card)");
    var tan = tanColor || "var(--tan-fill)";
    var cells = CELLS.map(function (c) {
      return '<rect x="' + c[0] + '" y="' + c[1] + '" width="6" height="6" rx="1.3"/>';
    }).join("");
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<path fill="' + fg + '" d="' + D + '"/>' +
      '<path fill="' + bg + '" d="' + WIN + '"/>' +
      '<g fill="' + fg + '">' + cells + "</g>" +
      '<rect x="33.5" y="26" width="6" height="6" rx="1.3" fill="' + tan + '"/>' +
      '<path fill="' + tan + '" d="' + FOLDER + '"/>' +
      '<path fill="' + tan + '" d="' + TAB + '"/></svg>';
  }
  function paint(root) {
    var els = (root || document).querySelectorAll("[data-mnu-mark]");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.getAttribute("data-mnu-mark-done")) continue;
      e.innerHTML = svg(e.getAttribute("data-mnu-mark") === "on-green",
        e.getAttribute("data-mnu-mark-bg"), e.getAttribute("data-mnu-mark-tan"));
      e.setAttribute("data-mnu-mark-done", "1");
    }
  }
  window.MNU_MARK_SVG = svg;
  window.MNU_MARK_PAINT = paint;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { paint(); });
  else paint();
})();
