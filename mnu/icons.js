/* دافور · the icon set — one file, every icon the site draws.
   Canonical shape, locked here and nowhere else:
     viewBox 0 0 24 24 · fill none · stroke currentColor · round caps and joins
     stroke 1.7 at 14-19px · 2 at 11-12px · 2.2 for the check (it is a tick, not a line)
   Use:  <span data-ic="moon"></span>          paints at the size below
         <span data-ic="moon" data-ic-size="20"></span>
         MNU_ICON("moon", 20)                 returns the svg markup
         MNU_ICON_SIZE.moon                   the optical size
   Same pattern as mark.js: one source, painted into the page. */
(function () {
  "use strict";
  /* name: [optical size, stroke, extra class, drawing] */
  var S = {
    menu: [17, 1.7, "", '<path d="M4 7h16M4 12h16M4 17h16"/>'],
    home: [15, 1.7, "", '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>'],
    cal: [15, 1.7, "", '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'],
    flask: [15, 1.7, "", '<path d="M9 3h6M10 3v6l-5 8.5A2 2 0 0 0 6.7 21h10.6a2 2 0 0 0 1.7-3.5L14 9V3"/><path d="M7.5 15h9"/>'],
    board: [15, 1.7, "", '<circle cx="6" cy="7" r="2.1"/><circle cx="6" cy="17" r="2.1"/><path d="M11 7h9M11 17h9"/>'],
    book: [15, 1.7, "", '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 18.5V5.5"/>'],
    layers: [15, 1.7, "", '<path d="M12 3 3 8l9 5 9-5z"/><path d="M3 13l9 5 9-5"/>'],
    chev: [11, 2, "", '<polyline points="9 6 15 12 9 18"/>'],
    chevL: [11, 2, "", '<polyline points="15 6 9 12 15 18"/>'],
    arrow: [12, 2, "arw", '<path d="M5 12h13"/><polyline points="12 5 19 12 12 19"/>'],
    chat: [19, 1.7, "", '<path d="M21 12a8 8 0 0 1-8 8H8l-4 3v-5.5A8 8 0 0 1 4 12a8 8 0 0 1 8-8h1a8 8 0 0 1 8 8z"/><path d="M9 11h6M9 14.5h4"/>'],
    send: [14, 1.7, "", '<path d="M4 12h15"/><polyline points="13 6 19 12 13 18"/>'],
    close: [15, 1.7, "", '<path d="M6 6l12 12M18 6L6 18"/>'],
    refresh: [12, 2, "", '<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/>'],
    file: [11, 2, "", '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>'],
    ext: [11, 2, "", '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v6H4V6h6"/>'],
    globe: [12, 2, "", '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/>'],
    user: [15, 1.7, "", '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4S18.3 16.4 19.5 20"/>'],
    code: [15, 1.7, "", '<polyline points="9 7 4 12 9 17"/><polyline points="15 7 20 12 15 17"/>'],
    idea: [14, 1.7, "", '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1v.5h6v-.5c0-.4.1-.8.5-1.1A6 6 0 0 0 12 3Z"/>'],
    shield: [12, 2, "", '<path d="M12 3l7 3v5c0 4-3 7.5-7 9-4-1.5-7-5-7-9V6l7-3z"/>'],
    search: [18, 1.7, "", '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>'],
    check: [12, 2.2, "", '<polyline points="4 12.5 9.5 18 20 6"/>'],
    x: [12, 2, "", '<path d="M6 6l12 12M18 6 6 18"/>'],
    info: [14, 1.7, "", '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'],
    clock: [11, 2, "", '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
    pin: [11, 2, "", '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/>'],
    seat: [11, 2, "", '<path d="M4 9h16M6 9v9h12V9M8 9V6h8v3"/>'],
    bulb: [14, 1.7, "", '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9V15h7v-1.1A6 6 0 0 0 12 3z"/>'],
    moon: [15, 1.7, "", '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'],
    install: [15, 1.7, "", '<path d="M12 3v10"/><polyline points="8 9 12 13 16 9"/><path d="M5 16v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>'],
    sun: [15, 1.7, "", '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>'],
  };
  function icon(name, size) {
    var e = S[name];
    if (!e) return "";
    var s = size || e[0];
    return '<svg' + (e[2] ? ' class="' + e[2] + '"' : '') + ' width="' + s + '" height="' + s + '"'
      + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + e[1] + '"'
      + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
      + e[3] + '</svg>';
  }
  function paint(root) {
    var els = (root || document).querySelectorAll("[data-ic]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.getAttribute("data-ic-painted")) continue;
      var size = parseInt(el.getAttribute("data-ic-size"), 10) || 0;
      el.innerHTML = icon(el.getAttribute("data-ic"), size);
      el.setAttribute("data-ic-painted", "1");
    }
  }
  var sizes = {};
  for (var k in S) sizes[k] = S[k][0];
  window.MNU_ICON = icon;
  window.MNU_ICON_SIZE = sizes;
  window.MNU_ICON_NAMES = Object.keys(S);
  window.MNU_ICON_PAINT = paint;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { paint(); });
  else paint();
})();
