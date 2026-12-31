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
     A study page opens in a new tab, so the browser's own back arrow has nothing to
     go back to: the tab was born on that page. The hub adds ?from=<route> when it
     opens one. The back control then works in three steps: step back one if this tab
     really has history behind it, else go to the screen named in ?from=, else to the
     subject the page belongs to, and only then to the hub's front page. */
  function subjectOf() {
    var m = /\/files\/([a-z0-9_-]+)\//i.exec(location.pathname || "");
    if (!m) return "";
    /* the folder a page sits in is not always the id the hub routes by */
    var ALIAS = { network: "net", web: "prog2", database: "db" };
    return ALIAS[m[1].toLowerCase()] || m[1];
  }
  /* the hub is found from the page's own address, not assumed to be two folders
     up: a page at the site root sits one level away, and "../../index.html" there
     lands outside the site entirely (a 404 with nothing to go back to) */
  function hubRoot() {
    var p = location.pathname || "";
    var i = p.indexOf("/mnu/");
    return i >= 0 ? p.slice(0, i) + "/mnu/index.html" : "";
  }
  function backTarget() {
    var hub = hubRoot();
    var from = "";
    try { from = new URLSearchParams(location.search || "").get("from") || ""; } catch (e) {}
    if (from && /^[a-z0-9\/_-]+$/i.test(from)) return (hub || "../../index.html") + "#/" + from;
    var sid = subjectOf();
    if (sid && hub) return hub + "#/subject/" + sid;
    /* nothing better than the link the page already carries */
    return "";
  }
  var BACK_SEL = "a.back, a.hubback, a.hub, a.hubbar-back, a.brand[href*='index.html'], " +
    ".top a[href*='index.html'], .hubtop a[href*='index.html'], header a[href*='index.html']";
  /* a page with no header of its own gets the same back control every other study
     page has: an arrow and the subject's name, in the flow of the page, not floating
     over the content. */
  /* the back line is read in the page's own language: an English page says the
     subject in English, never an Arabic word in the middle of an English row */
  var SUBJ_EN = { discrete: "Discrete Maths", os: "Operating Systems", oop: "Object-Oriented Programming",
    net: "Networks", prog2: "Programming 2, Web", db: "Database Management" };
  var SUBJ_NAME = { discrete: "\u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u0627\u0644\u0645\u062a\u0642\u0637\u0639\u0629",
    os: "\u0646\u0638\u0645 \u0627\u0644\u062a\u0634\u063a\u064a\u0644", oop: "\u0627\u0644\u0628\u0631\u0645\u062c\u0629 \u0627\u0644\u0643\u0627\u0626\u0646\u064a\u0629",
    net: "\u0627\u0644\u0634\u0628\u0643\u0627\u062a", prog2: "\u0628\u0631\u0645\u062c\u0629 2\u060c \u0648\u064a\u0628",
    db: "\u0642\u0648\u0627\u0639\u062f \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a" };
  function chip(href) {
    if (document.getElementById("mnuBackChip")) return;
    var sid = subjectOf();
    var a = document.createElement("a");
    a.id = "mnuBackChip";
    a.href = href;
    a.setAttribute("data-mnu-back", "1");
    a.textContent = "\u2192 " + (SUBJ_NAME[sid] || "\u0631\u062c\u0648\u0639");
    /* on the 8-point grid, like every other control on the hub */
    a.style.cssText = "display:inline-flex;align-items:center;gap:8px;margin:16px;padding:8px 16px;" +
      "border:1px solid rgba(128,128,128,.45);border-radius:8px;background:rgba(128,128,128,.12);" +
      "color:inherit;font:600 13px/1.4 \"Alexandria\",\"Segoe UI\",Tahoma,sans-serif;text-decoration:none;" +
      "min-height:40px;width:max-content;max-width:calc(100% - 32px)";
    var host = document.querySelector("header, .top, .hero, .hdr, .band, main, .wrap, .container");
    if (host) host.insertBefore(a, host.firstChild);
    else document.body.insertBefore(a, document.body.firstChild);
  }
  function backToFrom() {
    var href = backTarget(), links = document.querySelectorAll(BACK_SEL);
    if (href) {
      for (var i = 0; i < links.length; i++) {
        var a = links[i];
        if (a.getAttribute("data-mnu-back")) continue;
        a.setAttribute("href", href);
        a.setAttribute("data-mnu-back", "1");
      }
    } else {
      for (var j = 0; j < links.length; j++) links[j].setAttribute("data-mnu-back", "1");
    }
    /* a page with no way back at all gets one: the student should never be stuck in
       a tab that has no route to the hub */
    if (!document.querySelector("a[data-mnu-back]")) chip(href || hubRoot() || "../../index.html");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", backToFrom);
  else backToFrom();
  /* the browser's back arrow is the real history; the link is the fallback */
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[data-mnu-back]") : null;
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    var behind = false;
    try { behind = history.length > 1; } catch (x) {}
    if (!behind) return;
    e.preventDefault();
    history.back();
  }, false);

  /* Wide tables and code blocks slide sideways on a phone. A student who sees a
     table cut at the edge does not know it slides, so a soft inner shadow marks
     the side where more content waits, and goes away once that side is reached.
     No wrapper, no extra row, nothing that moves the content. */
  var XS = [], xTimer = null;
  function paintX(el) {
    var max = el.scrollWidth - el.clientWidth;
    if (max <= 2) { el.style.maskImage = el.style.webkitMaskImage = ""; return; }
    var pos = Math.min(max, Math.abs(el.scrollLeft));
    var rtl = getComputedStyle(el).direction === "rtl";
    /* fade only the side where more content waits: left while there is more to
       the left, right once the reader has reached the end */
    var more = max - pos;
    var g = "";
    if (more > 2) {
      var side = rtl ? "left" : "right";
      g = "linear-gradient(to " + side + ", #000 calc(100% - 24px), rgba(0,0,0,0) 100%)";
    }
    el.style.maskImage = g;
    el.style.webkitMaskImage = g;
  }
  function scanX() {
    if (!document.body) return;
    var all = document.body.getElementsByTagName("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.__xh) continue;
      var cs = getComputedStyle(el);
      if ((cs.overflowX === "auto" || cs.overflowX === "scroll") && el.scrollWidth > el.clientWidth + 2) {
        el.__xh = 1; XS.push(el);
      }
    }
    for (var j = 0; j < XS.length; j++) paintX(XS[j]);
  }
  function queueX() { if (xTimer) return; xTimer = setTimeout(function () { xTimer = null; scanX(); }, 120); }
  document.addEventListener("scroll", function (e) {
    var t = e.target;
    if (t && t.nodeType === 1 && t.__xh) paintX(t);
  }, true);
  window.addEventListener("resize", queueX, false);
  window.addEventListener("hashchange", queueX, false);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", queueX);
  else queueX();
  window.addEventListener("load", queueX, false);
  try {
    new MutationObserver(queueX).observe(document.documentElement, { childList: true, subtree: true });
  } catch (x) {}

  /* دافور's face: one character, five states, one per screen */
  var FACES = { neutral: "wave", pleased: "proud", corrective: "stuck", encouraging: "calm", celebrating: "laugh" };
  var faceState = "neutral", faceEls = [];
  function faceBase() {
    var p = location.pathname, i = p.indexOf("/mnu/");
    return i > -1 ? p.slice(0, i + 5) + "faces/" : "/study-hub/mnu/faces/";
  }
  function faceHTML(state, big) {
    var name = FACES[state] || FACES.neutral, b = faceBase(), px = big ? 72 : 36;
    return '<picture><source srcset="' + b + name + '.webp" type="image/webp">' +
      '<img class="mnu-face' + (big ? ' mnu-face-lg' : '') + '" src="' + b + name + '.png" alt="" width="' + px + '" height="' + px + '" loading="lazy" decoding="async" data-face-state="' + state + '"></picture>';
  }
  function paintFaces() {
    /* re-collect every time: slots are added by views that render after load */
    faceEls = [];
    var slots = document.querySelectorAll("[data-mnu-face]");
    for (var i = 0; i < slots.length; i++) faceEls.push(slots[i]);
    var hasReaction = !!document.querySelector('[data-mnu-face="reaction"]');
    faceEls.forEach(function (el) {
      var role = el.getAttribute("data-mnu-face") || "presence";
      var big = role === "reaction";
      /* the header face is a presence marker: it stays, and it stays neutral whenever
         a big reaction face is on the page carrying the meaning */
      var state = (role === "presence" && hasReaction) ? "neutral" : faceState;
      el.innerHTML = faceHTML(state, big);
      el.hidden = false;
    });
    paintLines();
  }
  function mountFaces() { paintFaces(); }
  var faceLine = "";
  function setFace(state, text) {
    if (FACES[state]) faceState = state;
    if (typeof text === "string") faceLine = text;
    paintFaces();
  }
  function paintLines() {
    var slots = document.querySelectorAll("[data-mnu-face-line]");
    for (var i = 0; i < slots.length; i++) slots[i].textContent = faceLine;
    for (var j = 0; j < slots.length; j++) slots[j].hidden = !faceLine;
  }
  document.addEventListener("mnu:face", function (e) {
    var d = e && e.detail;
    if (!d) return;
    if (d.state || typeof d.text === "string") setFace(d.state || faceState, d.text);
  }, false);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountFaces); else mountFaces();
  /* ---------- shared page chrome: one header and one footer for every study page ----------
     The header is in the flow, not fixed: these are study pages and on a phone every row
     of vertical space counts. It carries the face, the wordmark, the mode switch and the
     subject back line, so the character is on every page without the page declaring it. */
  function chromeHub() { return hubRoot() || "../../index.html"; }
  function chromeBack() { return backTarget() || chromeHub(); }
  function chromeLang() { return (document.documentElement.getAttribute("lang") || "ar").toLowerCase().indexOf("en") === 0 ? "en" : "ar"; }
  function mountChrome() {
    var root = document.documentElement;
    var mode = root.getAttribute("data-mnu-chrome");
    if (mode !== "1" && mode !== "replace") return;
    if (document.getElementById("mnuChrome")) return;
    var en = chromeLang() === "en";
    var subject = (en ? SUBJ_EN[subjectOf()] : SUBJ_NAME[subjectOf()]) || (en ? "Back" : "رجوع");
    /* the arrow sits on the side the eye starts from: the label carries its own
       direction, so an Arabic row puts the arrow on the right and an English one
       on the left, whatever the page around it does */
    var backDir = en ? "ltr" : "rtl";
    var backArrow = en ? "\u2190" : "\u2192";
    var css = document.createElement("style");
    css.id = "mnuChromeCss";
    css.textContent = [
      '#mnuChrome{display:block;background:var(--card,#fff);border-bottom:1px solid var(--line,rgba(0,0,0,.12));',
      'font-family:"Alexandria","Segoe UI",Tahoma,sans-serif;color:var(--ink,#1b1b1b)}',
      '[data-theme="dark"] #mnuChrome{background:#141812;border-bottom-color:rgba(255,255,255,.14);color:#EDE8DE}',
      '#mnuChrome .mnu-chrome-in{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:8px 16px;max-width:1100px;margin:0 auto}',
      '#mnuChrome .mnu-chrome-brand{display:inline-flex;align-items:center;gap:8px;min-height:44px;min-width:44px;color:inherit;text-decoration:none}',
      '#mnuChrome .mnu-chrome-name{font-weight:700;font-size:18px;line-height:1}',
      '#mnuChrome .mnu-chrome-tools{display:flex;align-items:center;gap:8px}',
      '#mnuChrome .mnu-chrome-btn{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;',
      'border:1px solid rgba(128,128,128,.4);border-radius:8px;background:transparent;color:inherit;font:600 14px/1 inherit;cursor:pointer}',
      '#mnuChrome .mnu-chrome-back{max-width:1100px;margin:0 auto;padding:0 16px 8px}',
      '#mnuChrome .mnu-chrome-back a{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:inherit;opacity:.85;text-decoration:none;font:600 13px/1.4 inherit}',
      '#mnuChrome .mnu-chrome-back a:hover{opacity:1}',
      '#mnuChrome [data-mnu-face]{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;flex:0 0 auto}',
      '#mnuChrome .mnu-face{display:block;width:36px;height:36px;object-fit:contain}',
      '#mnuChrome .mnu-chrome-inline-back{display:none;align-items:center;gap:8px;min-height:44px;color:inherit;opacity:.85;text-decoration:none;font:600 13px/1.4 inherit;flex:1 1 auto;justify-content:flex-start}',
      '@media (max-width:520px){',
      '#mnuChrome .mnu-chrome-in{padding:8px 16px;gap:16px}',
      '#mnuChrome .mnu-chrome-back-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '#mnuChrome .mnu-chrome-name{font-size:16px;white-space:nowrap}',
      '#mnuChrome .mnu-chrome-brand{flex:0 0 auto}',
      '#mnuChrome [data-mnu-face],#mnuChrome .mnu-face{width:24px;height:24px}',
      '#mnuChrome .mnu-chrome-brand{min-height:44px;gap:8px}',
      '#mnuChrome .mnu-chrome-back{display:none}',
      '#mnuChrome .mnu-chrome-inline-back{display:inline-flex}',
      '}',
      'html[data-mnu-chrome] a.back,html[data-mnu-chrome] a.hubback,html[data-mnu-chrome] .hubbar,',
      'html[data-mnu-chrome] .hubtop,html[data-mnu-chrome] .topbar,html[data-mnu-chrome] #mnuBackChip{display:none!important}',
      'html[data-mnu-chrome] header.top .brand,html[data-mnu-chrome] header.top [data-lang]{display:none!important}',
      '[data-mnu-hide="1"]{display:none!important}',
      'html[data-mnu-chrome] #themeBtn,html[data-mnu-chrome] .icon-tg,html[data-mnu-chrome] #langBtn,',
      'html[data-mnu-chrome] [data-theme-toggle],html[data-mnu-chrome] [data-mnu-lang-toggle],',
      'html[data-mnu-chrome] button[aria-label="\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0644\u064a\u0644\u064a"]:not(.mnu-chrome-btn){display:none!important}',
      '.mnu-chrome-ft{display:block;padding:16px;text-align:center;font:500 12px/1.6 "Alexandria","Segoe UI",Tahoma,sans-serif;',
      'color:inherit;opacity:.7;border-top:1px solid rgba(128,128,128,.25);margin-top:32px}'
    ].join("");
    try { document.head.appendChild(css); } catch (e) {}
    /* one face per screen: where the page carries its own دافور artwork, the header shows
       the wordmark and the switches only, and the big illustration keeps the role */
    var heroFace = document.querySelector('img[src*="faces/"], picture img[src*="faces/"]');
    var h = document.createElement("header");
    h.id = "mnuChrome";
    h.innerHTML = '<div class="mnu-chrome-in">' +
      '<a class="mnu-chrome-brand" href="' + chromeHub() + '">' +
        (heroFace ? "" : '<span class="mnu-face-slot" data-mnu-face="presence" aria-hidden="true"></span>') +
        '<span class="mnu-chrome-name" dir="rtl" lang="ar">دافور</span></a>' +
      '<a class="mnu-chrome-inline-back" data-mnu-back href="' + chromeBack() + '"><span class="mnu-chrome-back-t" dir="' + backDir + '">' + backArrow + ' ' + subject + '</span></a>' +
      '<div class="mnu-chrome-tools">' +
        '<button type="button" class="mnu-chrome-btn" data-mnu-chrome-theme aria-label="' +
          (en ? "Dark mode" : "الوضع الليلي") + '">☾</button>' +
      '</div></div>' +
      '<div class="mnu-chrome-back"><a data-mnu-back="1" href="' + chromeBack() + '"><span class="mnu-chrome-back-t" dir="' + backDir + '">' + backArrow + ' ' + subject + '</span></a></div>';
    if (mode === "replace") {
      /* a page's top bar steps aside, but a header that carries the page's own title or
         artwork is content, not chrome, and stays */
      document.querySelectorAll("header:not(#mnuChrome)").forEach(function (old) {
        var text = (old.innerText || "").trim();
        if (old.querySelector("h1,h2,h3,h4,img,picture,svg") || text.length > 120) return;
        old.setAttribute("data-mnu-hide", "1");
      });
    }
    var oldChip = document.getElementById("mnuBackChip");
    if (oldChip && oldChip.parentNode) oldChip.parentNode.removeChild(oldChip);
    document.body.insertBefore(h, document.body.firstChild);
    var f = document.createElement("footer");
    f.className = "mnu-chrome-ft";
    f.textContent = en ? "Made by Baraa Taher" : "صنعه براء طاهر";
    document.body.appendChild(f);
    var pageLang = document.querySelector("#langBtn, [data-mnu-lang-toggle], button[data-lang]");
    if (pageLang) {
      var lb = document.createElement("button");
      lb.type = "button";
      lb.className = "mnu-chrome-btn mnu-chrome-lang";
      lb.setAttribute("aria-label", en ? "Switch language" : "\u062a\u063a\u064a\u064a\u0631 \u0627\u0644\u0644\u063a\u0629");
      var lbl = function () { var t = (pageLang.textContent || "").trim(); lb.textContent = t || (en ? "AR" : "EN"); };
      lbl();
      lb.addEventListener("click", function () {
        /* a page may offer a row of language buttons (both / en / ar); click the next
           one that is not already pressed so the chrome's single control cycles too */
        try {
          var list = [].slice.call(document.querySelectorAll('#langBtn, [data-mnu-lang-toggle], button[data-lang]'));
          var at = -1;
          for (var i = 0; i < list.length; i++) {
            if (list[i].getAttribute('aria-pressed') === 'true') at = i;
          }
          var next = list.length > 1 ? list[(at + 1) % list.length] : (list[0] || pageLang);
          next.click();
        } catch (e) {}
        setTimeout(lbl, 60);
      }, false);
      try { new MutationObserver(lbl).observe(pageLang, { childList: true, characterData: true, subtree: true, attributes: true }); } catch (e) {}
      var tools = h.querySelector(".mnu-chrome-tools");
      if (tools) tools.insertBefore(lb, tools.firstChild);
    }
    [".top", ".hubbar", ".hubtop", ".topbar"].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (row) {
        if (row.closest("#mnuChrome")) return;
        var kids = [].slice.call(row.children).filter(function (k) {
          return getComputedStyle(k).display !== "none" && (k.innerText || "").trim().length > 0;
        });
        if (!kids.length) row.style.display = "none";
      });
    });
    var btn = h.querySelector("[data-mnu-chrome-theme]");
    if (btn) btn.addEventListener("click", function () {
      var pt = document.querySelector("#themeBtn, .icon-tg, [data-theme-toggle]");
      if (pt && pt !== btn) { try { pt.click(); return; } catch (e) {} }
      var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      var commit = function () {
        document.documentElement.setAttribute("data-theme", cur);
        try {
          var k = "mnu-hub-v1", st = JSON.parse(localStorage.getItem(k) || "{}");
          st.theme = cur; localStorage.setItem(k, JSON.stringify(st));
        } catch (e2) {}
      };
      try {
        if (window.MNU_THEME && window.MNU_THEME.flip) window.MNU_THEME.flip(btn, commit); else commit();
      } catch (e3) { commit(); }
    }, false);
    if (typeof mountFaces === "function") mountFaces();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountChrome); else mountChrome();
  window.MNU_FACE = { set: setFace, mount: mountFaces, states: Object.keys(FACES), say: function (st, txt) { setFace(st, txt); } };
  window.MNU_THEME = { flip: flip, flipLayer: flipLayer, watch: watch, origin: origin };
  window.MNU_CHROME = { mount: mountChrome };
})();
