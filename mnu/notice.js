/* دافور Study Hub — the standing notice that the site is being updated.
   One file, loaded by every page. Take the notice down by deleting this file
   and its script tag, or by emptying COPY below. */
(function () {
  "use strict";
  var COPY = {
    head: "الموقع شغال عادي",
    body: "بنطوّر حاجات صغيرة في الخلفية، ممكن تلاقي حاجة اتحركت أو شكلها اتغير مؤقتًا. كمّل عادي، كل حاجة بترجع مكانها."
  };
  /* The notice belongs to the home page only, where it can be closed for good
     (the siteNote block in index.html, painted by paintNote in app.js). No other
     page shows it: a notice on every page makes a real defect look like the
     notice. */
  if (true) return;
  if (!COPY.head || document.getElementById("siteNote")) return;
  /* Lecture summary pages and the quiz carry their own heading and are read in one
     sitting; the standing notice stays on the ordinary content pages only. */
  if (/summary\.html$/i.test(location.pathname) || /\/quiz(\.html)?$/i.test(location.pathname)) return;

  var st = document.createElement("style");
  st.textContent = ".site-note{display:flex;flex-direction:column;gap:2px;padding:10px 16px;background:#EFF2EB;border-bottom:1px solid #d9dfd2;text-align:center;line-height:1.5;font-family:Alexandria,system-ui,-apple-system,'Segoe UI',sans-serif}.site-note b{font-size:13px;font-weight:700;color:#26302a}.site-note span{font-size:12px;color:#4a554d}.site-note.is-dark{background:#131c38;border-bottom-color:#24335f}.site-note.is-dark b{color:#e8eefc}.site-note.is-dark span{color:#9fb0d8}@media(max-width:767px){.site-note{padding:8px 12px}.site-note b{font-size:12px}.site-note span{font-size:11.5px}}";
  document.head.appendChild(st);

  var n = document.createElement("div");
  n.className = "site-note";
  n.id = "siteNote";
  n.setAttribute("role", "note");
  var b = document.createElement("b");
  b.lang = "ar"; b.dir = "rtl"; b.textContent = COPY.head;
  var s = document.createElement("span");
  s.lang = "ar"; s.dir = "rtl"; s.textContent = COPY.body;
  n.appendChild(b); n.appendChild(s);

  function dark() {
    try {
      var c = getComputedStyle(document.body).backgroundColor || "";
      var m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) return false;
      var l = (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
      return l < 0.45;
    } catch (e) { return false; }
  }
  if (dark()) n.className += " is-dark";

  var put = function () {
    if (document.getElementById("siteNote")) return;
    document.body.insertBefore(n, document.body.firstChild);
  };
  if (document.body) put(); else document.addEventListener("DOMContentLoaded", put);
})();
