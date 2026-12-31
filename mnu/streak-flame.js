/* دافور — the streak flame. ONE file owns the fire.

   Why this is its own file: the fire will change again, and changing it must never mean
   touching the streak, the widget or a page. Everything the site knows about the fire
   lives here — the paths, the three tones, the core, and (next commit) the motion. Swap
   the paths and the keyframes below and the whole streak wears the new fire.

   The drawing, as Baraa asked for it: layers, not one flat shape. An outer body in the
   deepest green, a second body inside it a step lighter, and a small warm core low in
   the middle so the light comes from inside the fire rather than sitting on top of it.
   Flat fills only — no gradient, no glow, no orange-red — because the site's whole
   surface is flat and a glowing blob would be the one plastic thing on the page.

   It is drawn to be read at 24–32px: the layers are far enough apart to survive the
   small size, and the core is big enough not to disappear into the body.

   States are carried by the drawing, never by colour alone:
     "on"    lit — the streak is alive today
     "risk"  the same fire, quieter — today has nothing in it yet
     "off"   no fill at all, a cold outline — the zero state, still and unlit */
(function () {
  "use strict";

  /* the three bodies, outermost first. Every path is on the same 24 grid. */
  var OUTER = "M13.4 2c-1.4 3.6-4 5.2-5.2 7.8-1.2 2.6-3.6 4.8-3.6 7.4 0 2.8 3.4 4.4 7.6 4.4 4.4 0 7.4-2 7.4-5 0-3-2.2-5-3.6-7.2-1.4-2.2-1.8-4.8-2.6-7.4Z";
  var INNER = "M13 6.4c-1 2.4-2.8 3.6-3.6 5.4-.8 1.8-2.4 3.4-2.4 5.2 0 2 2.4 3.2 5.2 3.2 3 0 5-1.4 5-3.6 0-2-1.4-3.4-2.4-5-1-1.6-1.3-3.4-1.8-5.2Z";
  var CORE = "M12.6 12c-.6 1.8-1.8 2.6-2.2 4-.4 1.6.6 2.8 1.9 2.8 1.3 0 2.2-1.1 2.1-2.5-.1-1.5-1.1-2.5-1.8-4.3Z";

  var CSS_ID = "sk-flame-css";
  /* the tones belong to the fire, so they live with it: deep body, a step lighter inside,
     a warm core. Both themes are named here, once, and nothing else in the site sets a
     colour for a flame. */
  var CSS =
    ".sk-fire{--fl-1:#2E4A3C;--fl-2:#4F7A63;--fl-core:#E9C77E;--fl-edge:#BFC9B4}" +
    "html[data-theme=\"dark\"] .sk-fire{--fl-1:#4E7C63;--fl-2:#6FA184;--fl-core:#F1DA9E;--fl-edge:#7E8F79}" +
    ".sk-fire-svg{display:block}" +
    ".sk-fire-svg .sk-fl-a{fill:var(--fl-1)}" +
    ".sk-fire-svg .sk-fl-b{fill:var(--fl-2)}" +
    ".sk-fire-svg .sk-fl-core{fill:var(--fl-core)}" +
    ".sk-fire-svg[data-sk-state=\"risk\"] .sk-fl-a,.sk-fire-svg[data-sk-state=\"risk\"] .sk-fl-b{opacity:.5}" +
    ".sk-fire-svg[data-sk-state=\"risk\"] .sk-fl-core{opacity:.55}" +
    ".sk-fire-svg[data-sk-state=\"off\"] .sk-fl-out{fill:none;stroke:var(--fl-edge);stroke-width:1.5;stroke-linejoin:round}";

  function inject() {
    if (document.getElementById(CSS_ID)) return;
    var s = document.createElement("style");
    s.id = CSS_ID;
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function pick(state) {
    if (state === "off") return "off";
    if (state === "risk") return "risk";
    return "on";
  }

  window.MNU_STREAK_FLAME = {
    version: 2,
    states: ["on", "risk", "off"],

    /* render(state, opts) -> inline SVG markup.
       opts: { size: px (default 28), cls: extra class } */
    render: function (state, opts) {
      opts = opts || {};
      inject();
      var s = pick(state);
      var size = Math.round(+opts.size || 28);
      var cls = "sk-fire-svg" + (opts.cls ? " " + opts.cls : "");
      var inner;
      if (s === "off") {
        /* unlit: the outline of the whole fire, nothing inside it, so the zero state
           reads as a fire that is not burning rather than a fire in another colour */
        inner = '<path class="sk-fl-out" d="' + OUTER + '"/>' +
          '<path class="sk-fl-out" d="' + CORE + '" stroke-width="1.1"/>';
      } else {
        inner = '<path class="sk-fl-a" d="' + OUTER + '"/>' +
          '<path class="sk-fl-b" d="' + INNER + '"/>' +
          '<path class="sk-fl-core" d="' + CORE + '"/>';
      }
      return '<svg class="' + cls + '" data-sk-state="' + s + '" width="' + size + '" height="' + size +
        '" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' + inner + "</svg>";
    }
  };
})();
