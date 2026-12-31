/* دافور Study Hub — progress readout: XP, levels, and the progress board.
   Quiet by design: a hairline bar, a number that rolls, and a table that
   reorders itself. No overlay, no confetti, no weekly reset.

   XP comes from three places:
   - time actually spent on the hub (tab visible AND a real interaction in the
     last minute), 1 XP per minute;
   - the files the student ticks himself, and the exam models he finishes;
   - the first time he opens a lecture's file.
   Writes are batched: one Firestore write every couple of minutes at most. */
(function () {
  var SDK = "https://www.gstatic.com/firebasejs/11.8.0/";
  var LS_OPENS = "mnu.xp.opens.v1";
  var TICK_MS = 15000;
  var IDLE_MS = 60000;
  var FLUSH_MS = 120000;
  /* The number lives in the browser, so the rules can never trust it: they cap it
     at a plausible ceiling, and this is the same ceiling. A real student does not
     reach it; a write above it is refused rather than saved, so the client clamps
     here instead of firing a write that will be rejected. */
  var XP_MAX = 30000;
  /* The highest XP this device has ever shown for a uid. It is the guarantee
     that a number he has already seen never goes down, even if the write to
     the account fails or the tab closes before it lands. */
  var FLOOR_KEY = "mnu-xp-floor-v1";
  function floorGet(uid) {
    if (!uid) return 0;
    try { var j = JSON.parse(localStorage.getItem(FLOOR_KEY) || "{}"); return (j && j.uid === uid) ? Math.max(0, +j.xp || 0) : 0; } catch (e) { return 0; }
  }
  function floorSet(uid, v) {
    if (!uid || !(v > 0)) return;
    try { if (v > floorGet(uid)) localStorage.setItem(FLOOR_KEY, JSON.stringify({ uid: uid, xp: Math.round(v) })); } catch (e) {}
  }
  var retryTimer = 0;
  function retrySoon() {
    if (retryTimer) return;
    retryTimer = setTimeout(function () { retryTimer = 0; if (S.dirty) flush(true); }, 20000);
  }

  var S = {
    uid: null, xp: 0, t: 0, b: 0, lab: 0,
    db: null, fs: null, ready: false,
    acc: 0, lastInput: 0, lastFlush: 0, dirty: false,
    shown: null, lvl: 0, seenLvl: null,
    board: null, boardAt: 0, loading: false, error: null, waiting: false, appr: null,
    opens: null, bound: false, pending: false
  };

  /* ---------- levels ---------- */
  var NEED = [0, 80, 200, 380, 620, 920, 1280, 1700, 2180, 2720];
  function need(l) { return l <= 9 ? NEED[l] : 2720 + (l - 9) * 600; }
  function hintText(card, left, lv) {
    if (card && card.hasAttribute && card.hasAttribute("data-xp-row")) return t(num(left) + " XP to level " + (lv + 1), "\u0628\u0627\u0642\u064a " + num(left) + " XP \u0644\u0644\u0645\u0633\u062a\u0648\u0649 " + num(lv + 1));
    return t(left + " XP to level " + (lv + 1), "\u0628\u0627\u0642\u064a " + num(left) + " XP \u0644\u0644\u0645\u0633\u062a\u0648\u0649 " + num(lv + 1));
  }
  var BOOT_AT = Date.now();
  function levelOf(xp) { var l = 1; while (l < 99 && xp >= need(l)) l++; return l; }
  function levelBase(xp) { var l = levelOf(xp); return l > 1 ? need(l - 1) : 0; }
  function levelNext(xp) { return need(levelOf(xp)); }
  function levelPct(xp) {
    var a = levelBase(xp), z = levelNext(xp);
    if (z <= a) return 100;
    return Math.max(0, Math.min(100, Math.round((xp - a) / (z - a) * 100)));
  }

  /* ---------- text ---------- */
  function ar() {
    /* the stored language is the truth; the DOM attribute can lag the first paint */
    try {
      var raw = localStorage.getItem("mnu-hub-v1");
      if (raw) { var s = JSON.parse(raw); if (s && s.lang) return s.lang !== "en"; }
    } catch (e) {}
    return document.documentElement.getAttribute("dir") === "rtl";
  }
  function t(en, a) { return ar() ? a : en; }
  var AR_D = ["\u0660", "\u0661", "\u0662", "\u0663", "\u0664", "\u0665", "\u0666", "\u0667", "\u0668", "\u0669"];
  /* Western digits, same set as the rest of the site. */
  function num(n) {
    return String(Math.max(0, Math.round(n)));
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- the number that rolls ---------- */
  /* One column per digit, digits stacked, the column slides to the right digit.
     Same idea as a counter in a shipped product: the change reads as movement,
     not as a jump. */
  function digitColumn(d, active) {
    var chars = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
    var cells = chars.map(function (c) { return '<span class="xpn-s">' + c + "</span>"; }).join("");
    return '<span class="xpn-d" data-d="' + d + '"><span class="xpn-col" style="transform:translateY(' + (-d * 10) + '%)">' + cells + "</span></span>";
  }
  /* a lone Arabic-Indic 1 is the shape of an exclamation mark: small levels
     are written as words so nobody has to read a digit as a value. */
  var LVL_WORDS = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر"];
  function lvlWord(lv) { return (ar() && lv >= 1 && lv <= LVL_WORDS.length) ? LVL_WORDS[lv - 1] : null; }
  function lvlHTML(lv) {
    var w = lvlWord(lv);
    if (w) return '<span class="xp-lvl-n xp-lvl-w" data-v="' + lv + '">' + w + "</span>";
    return '<span class="xp-lvl-n">' + numHTML(lv) + "</span>";
  }
  function numHTML(v) {
    var s = String(Math.max(0, Math.round(v))), out = "", i;
    for (i = 0; i < s.length; i++) out += digitColumn(+s.charAt(i), true);
    return '<span class="xpn" dir="ltr" data-v="' + s + '">' + out + "</span>";
  }
  function numSet(el, v, animate) {
    if (!el) return;
    var s = String(Math.max(0, Math.round(v)));
    var cols = el.querySelectorAll(".xpn-d");
    if (cols.length !== s.length) {
      el.innerHTML = numHTML(v).replace(/^<span class="xpn"[^>]*>/, "").replace(/<\/span>$/, "");
      cols = el.querySelectorAll(".xpn-d");
      animate = false;
    }
    el.setAttribute("data-v", s);
    for (var i = 0; i < cols.length; i++) {
      var d = +s.charAt(i), col = cols[i].querySelector(".xpn-col");
      if (!col) continue;
      if (!animate) col.style.transition = "none";
      col.style.transform = "translateY(" + (-d * 10) + "%)";
      if (!animate) { void col.offsetHeight; col.style.transition = ""; }
    }
  }
  function numRoll(root, v) {
    var el = root.querySelector(".xpn");
    if (!el) return;
    var prev = el.getAttribute("data-v");
    if (prev === String(v)) return;
    if (prev == null || prev === "") { numSet(el, v, false); return; }
    numSet(el, v, true);
  }

  /* ---------- what the student has done ---------- */
  function snap() {
    try { return (typeof window.MNU_PROGRESS_SNAPSHOT === "function") ? (window.MNU_PROGRESS_SNAPSHOT() || {}) : {}; } catch (e) { return {}; }
  }
  function marksCount() { var m = snap().marks || {}, n = 0, k; for (k in m) if (m[k]) n++; return n; }
  function modelsDone() {
    var d = snap().done || {}, n = 0;
    ["m8", "m9"].forEach(function (k) { if (d[k] && d[k].every && d[k].every(Boolean)) n++; });
    return n;
  }
  function opens() {
    if (S.opens) return S.opens;
    var arr = [];
    try { arr = JSON.parse(localStorage.getItem(LS_OPENS) || "[]") || []; } catch (e) { arr = []; }
    S.opens = {};
    arr.forEach(function (k) { S.opens[k] = 1; });
    return S.opens;
  }
  function opensCount() { var o = opens(), n = 0, k; for (k in o) if (o[k]) n++; return Math.min(60, n); }
  function addOpen(key) {
    var o = opens();
    if (!key || o[key]) return false;
    o[key] = 1;
    try { localStorage.setItem(LS_OPENS, JSON.stringify(Object.keys(o))); } catch (e) {}
    return true;
  }
  function bonus() {
    return marksCount() * 3 + modelsDone() * 25 + Math.min(S.lab, 40) * 8 + opensCount() * 2;
  }
  function total() { return S.t + S.b; }

  /* ---------- firebase (the app is already initialised by auth.js) ---------- */
  function connect() {
    if (S.db || S.fs) return;
    Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-firestore.js")]).then(function (m) {
      var apps = m[0].getApps();
      if (!apps.length) return;
      S.fs = m[1];
      S.db = m[1].getFirestore(apps[0]);
      S.ready = true;
      onAuth();
    }).catch(function () {
      /* the data module never arrived: keep the student signed in on screen
         instead of falling back to the signed-out wall */
      S.error = "net"; S.pending = false;
      try { hydrate(); repaint(); } catch (e) {}
    });
  }

  function user() { try { return (window.MNUAUTH && window.MNUAUTH.user()) ? window.MNUAUTH.user() : null; } catch (e) { return null; } }
  /* A new account is held until the owner lets it in: the rules refuse the board
     and the XP record to an unapproved account, so nothing is read or written for
     one, and the page says why instead of showing an empty board. */
  function approved() {
    try { return !!(window.MNUAUTH && window.MNUAUTH.approved && window.MNUAUTH.approved()); } catch (e) { return false; }
  }
  function displayName(lang) {
    var n = "";
    try { n = (window.MNUAUTH && window.MNUAUTH.name) ? String(window.MNUAUTH.name(lang) || "") : ""; } catch (e) { n = ""; }
    return n.replace(/\s+/g, " ").trim().slice(0, 60);
  }
  /* The board shows the name saved in the profile, and the profile lands a moment
     after the session does. A write that lands in between must not stamp the
     Google display name over the name the student chose, so this is only the
     profile's own names: no fallbacks, and null until the profile is here. */
  function profileNames() {
    var p = {};
    try { p = (window.MNUAUTH && window.MNUAUTH.profile) ? (window.MNUAUTH.profile() || {}) : {}; } catch (e) { p = {}; }
    var a = String(p.nameAr || "").replace(/\s+/g, " ").trim().slice(0, 60);
    var e = String(p.nameEn || "").replace(/\s+/g, " ").trim().slice(0, 60);
    if (!a && !e) return null;
    return { nameAr: a || e, nameEn: e || a };
  }

  /* The view is rendered before Firebase has restored the session, so the board
     and the level card can be painted as if nobody were signed in. Once the real
     session lands, repaint whatever page is open. */
  function repaint() {
    try { if (typeof window.MNU_RENDER === "function") window.MNU_RENDER(); } catch (e) {}
  }
  function onAuth() {
    var u = user();
    var uid = u ? u.uid : null;
    if (uid === S.uid && !S.pending) return;
    S.pending = false;
    S.uid = uid;
    S.appr = approved();
    S.xp = 0; S.t = 0; S.b = 0; S.lab = 0; S.dirty = false; S.shown = null; S.board = null; S.boardAt = 0; S.waiting = false; S.hydrated = false;
    if (!uid) { hydrate(); repaint(); return; }
    if (!approved()) { S.waiting = true; hydrate(); repaint(); return; }
    if (!S.db) { S.pending = true; connect(); return; }
    S.fs.getDoc(S.fs.doc(S.db, "mnuXp", uid)).then(function (d) {
      var v = d.exists() ? (d.data() || {}) : {};
      S.xp = Math.max(0, +v.xp || 0);
      S.t = Math.max(0, +v.t || 0);
      S.lab = Math.max(0, +v.lab || 0);
      S.b = Math.max(bonus(), +v.b || 0);
      S.hydrated = true;
      var wasLvl = S.lvl || 0;
      S.lvl = levelOf(S.xp);
      /* the level-up card fires on a level that goes up while the student is here.
         wasLvl is 0 on the first hydrate, so opening the site never fires it, and the
         four-second floor keeps a stale local copy that catches up on load from firing
         either: only XP earned in this session can raise the level. */
      if (wasLvl && S.lvl > wasLvl && Date.now() - BOOT_AT > 4000 && window.MNU_LEVELUP) {
        try {
          var nx = levelNext(S.xp), lf = Math.max(0, nx - S.xp);
          window.MNU_LEVELUP(S.lvl, { sub: t(S.xp + " / " + nx + " XP \u00b7 " + lf + " to level " + (S.lvl + 1),
                                         S.xp + " \u0645\u0646 " + nx + " XP \u00b7 \u0628\u0627\u0642\u064a " + lf + " \u0644\u0644\u0645\u0633\u062a\u0648\u0649 " + (S.lvl + 1)) });
        } catch (e) {}
      }
      hydrate();
      repaint();
      /* a first document, so the student is on the board straight away */
      if (!d.exists()) { flush(true); return; }
      /* the account must never pull the number down on a device that already
         shows more: write the higher of the two back instead of only showing it */
      var floor = floorGet(uid);
      var local = Math.max(S.t + S.b, floor);
      if (local > S.xp) { S.xp = local; S.dirty = true; flush(true); }
    }).catch(function () { S.error = "read"; S.hydrated = true; hydrate(); repaint(); });
  }

  function flush(force) {
    if (!S.uid || !S.db || !S.fs) return;
    if (S.waiting || !approved()) return;
    var now = Date.now();
    if (!force && now - S.lastFlush < FLUSH_MS) return;
    var xp = Math.min(XP_MAX, Math.max(S.xp, total(), floorGet(S.uid)));
    floorSet(S.uid, xp);
    if (!force && xp === S.xp && !S.dirty) return;
    var nm = profileNames();
    var body = {
      xp: xp, t: S.t, b: S.b, lab: Math.min(S.lab, 40),
      updatedAt: S.fs.serverTimestamp()
    };
    if (nm) { body.nameAr = nm.nameAr; body.nameEn = nm.nameEn; }
    var grew = xp !== S.xp;
    S.xp = xp; S.dirty = false; S.lastFlush = now;
    /* the card is the thing he reads: never leave it on an older number */
    if (grew && document.querySelector("[data-xp]")) { try { repaint(); } catch (e) {} }
    /* the write is a max against what the account holds right now, inside a
       transaction: a second tab that loaded an older number can never pull the
       account back down */
    var ref = S.fs.doc(S.db, "mnuXp", S.uid);
    S.fs.runTransaction(S.db, function (tx) {
      return tx.get(ref).then(function (cur) {
        var d = cur.exists() ? (cur.data() || {}) : {};
        var patch = {
          xp: Math.max(Math.max(0, +d.xp || 0), body.xp),
          t: Math.max(Math.max(0, +d.t || 0), body.t),
          b: Math.max(Math.max(0, +d.b || 0), body.b),
          lab: Math.min(40, Math.max(Math.max(0, +d.lab || 0), body.lab)),
          updatedAt: S.fs.serverTimestamp()
        };
        if (nm) {
          patch.nameAr = body.nameAr; patch.nameEn = body.nameEn;
        } else if (!String(d.nameAr || "").trim() && !String(d.nameEn || "").trim()) {
          /* a brand new document can be written before the profile arrives: give it
             a name to show, but never overwrite a name the student already has */
          var dn = displayName("en");
          if (dn) patch.nameEn = dn;
        }
        tx.set(ref, patch, { merge: true });
      });
    }).catch(function () { S.dirty = true; retrySoon(); });
  }

  /* ---------- time on the hub ---------- */
  function markInput() { S.lastInput = Date.now(); }
  function tick() {
    if (!S.uid) return;
    if (document.visibilityState !== "visible") return;
    var now = Date.now();
    if (now - S.lastInput > IDLE_MS) return;      /* an open, untouched tab earns nothing */
    S.acc += TICK_MS;
    if (S.acc >= 60000) {
      var m = Math.floor(S.acc / 60000);
      S.acc -= m * 60000;
      S.t += m;
      S.dirty = true;
      paintLive();
    }
    if (S.dirty) flush(false);
  }

  function bind() {
    if (S.bound) return;
    S.bound = true;
    ["pointerdown", "keydown", "touchstart", "scroll", "mousemove"].forEach(function (ev) {
      document.addEventListener(ev, markInput, { passive: true, capture: true });
    });
    /* the approval flag arrives with the profile read, a moment after the session
       does: when it lands, read again so a board that was refused on the first
       attempt is drawn properly, and a waiting account says so */
    document.addEventListener("mnu:approval", function () {
      /* only when the answer actually changed: an approved account must not lose
         its numbers for a moment just because the profile arrived */
      if (approved() === S.appr) return;
      S.appr = approved();
      S.uid = null; onAuth();
    });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") { markInput(); }
      else { flush(true); }
    });
    window.addEventListener("pagehide", function () { flush(true); });
    setInterval(function () { onAuth(); tick(); }, TICK_MS);
    setInterval(function () { if (S.dirty) flush(false); }, 30000);
  }

  /* ---------- the readout ---------- */
  function levelName() { return t("Level ", "\u0627\u0644\u0645\u0633\u062a\u0648\u0649 ") + num(levelOf(Math.max(S.xp, total(), floorGet(S.uid)))); }

  /* The account is the only place a real number comes from. Until auth says who
     is on the page, a device number (0 on a fresh phone, an old local count on
     this one) is not his number, so the card holds a quiet placeholder instead
     and never swaps a wrong figure for the right one a second later. */
  function authKnown() {
    try {
      if (!window.MNUAUTH) return true;
      if (typeof window.MNUAUTH.resolved !== "function") return true;
      return window.MNUAUTH.resolved() === true || !!S.uid;
    } catch (e) { return true; }
  }

  function waitCardHTML(opts) {
    var board = !!(opts && opts.board);
    return '<div class="xp-card xp-wait' + (board ? " xp-card-board" : "") + '" data-xp-wait>' +
      '<div class="xp-head">' +
        '<span class="xp-lvl"><span class="xp-lvl-t">' + t("LEVEL", "\u0627\u0644\u0645\u0633\u062a\u0648\u0649") + '</span><span class="xp-lvl-n xp-lvl-w xp-pend">\u00b7\u00b7\u00b7</span></span>' +
        '<span class="xp-xpn"><span class="xp-pend">\u00b7\u00b7\u00b7</span><span class="xp-xpu">XP</span></span>' +
      "</div>" +
      '<div class="xp-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i data-xp-bar style="width:0%"></i></div>' +
      '<div class="xp-foot"><span class="xp-hint">' + esc(t("Reading your XP\u2026", "\u0628\u0646\u0642\u0631\u0627 \u0646\u0642\u0627\u0637\u0643\u2026")) + "</span>" +
      (board ? "" : '<button type="button" class="xp-link xp-link-wait" aria-hidden="true" tabindex="-1"></button>') +
      "</div></div>";
  }
  function waitRowHTML() {
    return '<div class="xp-row xp-wait" data-xp-wait>' +
      '<span class="xp-row-lvl"><span class="xp-lvl-t">' + t("LEVEL", "\u0627\u0644\u0645\u0633\u062a\u0648\u0649") + '</span><span class="xp-lvl-n xp-lvl-w xp-pend">\u00b7\u00b7\u00b7</span></span>' +
      '<span class="xp-row-bar"><i data-xp-bar style="width:0%"></i></span>' +
      '<span class="xp-row-xp"><b class="xp-pend">\u00b7\u00b7\u00b7</b><span class="xp-xpu">XP</span></span>' +
      '<span class="xp-hint xp-row-left">' + esc(t("Reading your XP\u2026", "\u0628\u0646\u0642\u0631\u0627 \u0646\u0642\u0627\u0637\u0643\u2026")) + "</span>" +
      '<span class="xp-row-link xp-link-wait" aria-hidden="true"></span>' +
      "</div>";
  }
  /* the moment the account is known, the placeholder is swapped for the real
     card in place, so the page keeps its height and nothing re-flows */
  function fillWait() {
    if (!authKnown()) return;
    var w = document.querySelector("[data-xp-wait]");
    if (!w || !w.parentNode) return;
    var html = w.classList.contains("xp-row") ? window.MNU_XP_HOME() : cardHTML({ board: w.classList.contains("xp-card-board") });
    var tmp = document.createElement("div");
    tmp.innerHTML = html;
    var fresh = tmp.firstChild;
    if (!fresh) return;
    w.parentNode.replaceChild(fresh, w);
    if (typeof window.MNU_RENDER_TOPBAR === "function") { try { window.MNU_RENDER_TOPBAR(); } catch (e) {} }
    try { hydrate(); } catch (e2) {}
    try { paintLive(); } catch (e3) {}
  }

  function cardHTML(opts) {
    if (!authKnown()) return waitCardHTML(opts);
    /* a signed-in account whose document has not landed yet has no number to show:
       a placeholder that says "reading" beats a 0 that reads as "you have nothing" */
    if (S.uid && !S.hydrated) return waitCardHTML(opts);
    var xp = Math.max(S.xp, total(), floorGet(S.uid));
    var lv = levelOf(xp), pct = levelPct(xp), next = levelNext(xp), base = levelBase(xp);
    var left = Math.max(0, next - xp);
    var signed = !!S.uid;
    return '<div class="xp-card' + (opts && opts.board ? " xp-card-board" : "") + '" data-xp>' +
      '<div class="xp-head">' +
        '<span class="xp-lvl" data-xp-lvlwrap><span class="xp-lvl-t">' + t("LEVEL", "\u0627\u0644\u0645\u0633\u062a\u0648\u0649") + "</span>" +
        lvlHTML(lv) + "</span>" +
        '<span class="xp-xpn"><span data-xp-xp>' + numHTML(xp) + '</span><span class="xp-xpu">XP</span></span>' +
      "</div>" +
      '<div class="xp-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="' + esc(t("Progress to the next level", "\u0627\u0644\u062a\u0642\u062f\u0645 \u0644\u0644\u0645\u0633\u062a\u0648\u0649 \u0627\u0644\u062c\u0627\u064a")) + '"><i data-xp-bar style="width:' + pct + '%"></i></div>' +
      '<div class="xp-foot">' +
        (signed
          ? '<span class="xp-hint" data-xp-hint>' + esc(t(left + " XP to level " + (lv + 1), "\u0628\u0627\u0642\u064a " + num(left) + " XP \u0644\u0644\u0645\u0633\u062a\u0648\u0649 " + num(lv + 1))) + "</span>"
          : '<span class="xp-hint">' + esc(t("Sign in so your XP is saved and shows on the board.", "\u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644\u0643 \u0639\u0634\u0627\u0646 \u0646\u0642\u0627\u0637\u0643 \u062a\u062a\u062d\u0641\u0638 \u0648\u062a\u0638\u0647\u0631 \u0641\u064a \u0627\u0644\u0644\u0648\u062d\u0629.")) + "</span>" +
            '<button type="button" class="btn btn-sm xp-signin" onclick="if(window.MNUAUTH)window.MNUAUTH.open()">' + esc(t("Sign in", "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644")) + "</button>") +
        (opts && opts.board ? "" : '<button class="xp-link" data-go="board">' + esc(t("Progress board", "\u0644\u0648\u062d\u0629 \u0627\u0644\u062a\u0642\u062f\u0645")) + "</button>") +
      "</div>" +
      "</div>";
  }

  /* The level, in the header, beside the profile. Signed out it draws nothing:
     a dead "level one, 0 XP" next to a sign-in button reads as unfinished. */
  window.MNU_XP_HEADER = function () {
    if (!authKnown() || !S.uid) return "";
    if (!S.hydrated) return "";
    var xp = Math.max(S.xp, total(), floorGet(S.uid)), lv = levelOf(xp), pct = levelPct(xp);
    var left = Math.max(0, levelNext(xp) - xp);
    /* the chip carries the one number only the board had, and taps through to the
       board where the rest of it lives */
    var tip = t("Level " + num(lv) + (left ? " \u00b7 " + num(left) + " XP to level " + num(lv + 1) : ""),
      "\u0627\u0644\u0645\u0633\u062a\u0648\u0649 " + num(lv) + (left ? " \u00b7 \u0628\u0627\u0642\u064a " + num(left) + " XP \u0644\u0644\u0645\u0633\u062a\u0648\u0649 " + num(lv + 1) : ""));
    return '<button type="button" class="lv-chip" data-lv-chip data-go="board" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' +
      '<span class="lv-chip-t">' + esc(t("LEVEL", "\u0627\u0644\u0645\u0633\u062a\u0648\u0649")) + "</span>" +
      "<b>" + (lvlWord(lv) || num(lv)) + "</b>" +
      '<i class="lv-chip-bar" style="width:' + pct + '%"></i></button>';
  };

  /* the card may only show a number once the XP state has actually been computed;
     until then the same quiet placeholder stands in, at the same height */
  window.MNU_XP_WAITROW = function () { return waitRowHTML(); };
  window.MNU_XP_READY = false;
  window.MNU_XP_HOME = function () {
    if (!authKnown()) return waitRowHTML();
    if (S.uid && !S.hydrated) return waitRowHTML();
    /* the ticks, the finished models and the opened files live on this device,
       so they count on the very first paint even before any save has run: a
       student who has worked signed out must never read zero */
    var xp = Math.max(S.xp, total(), bonus(), floorGet(S.uid));
    var lv = levelOf(xp), pct = levelPct(xp), left = Math.max(0, levelNext(xp) - xp);
    var signed = !!S.uid;
    return '<div class="xp-row" data-xp data-xp-row>' +
      '<span class="xp-row-lvl"><span class="xp-lvl-t">' + t("LEVEL", "\u0627\u0644\u0645\u0633\u062a\u0648\u0649") + "</span> " + lvlHTML(lv) + "</span>" +
      '<span class="xp-row-bar"><i data-xp-bar style="width:' + pct + '%"></i></span>' +
      '<span class="xp-row-xp"><b data-xp-xp>' + numHTML(xp) + '</b><span class="xp-xpu">XP</span></span>' +
      '<span class="xp-hint xp-row-left" data-xp-hint>' + esc(S.waiting ? t("Waiting for approval", "\u0645\u0633\u062a\u0646\u064a \u0645\u0648\u0627\u0641\u0642\u0629") : signed ? t(num(xp) + " / " + num(levelNext(xp)) + " XP \u00b7 " + num(left) + " to level " + (lv + 1), num(xp) + " \u0645\u0646 " + num(levelNext(xp)) + " XP \u00b7 \u0628\u0627\u0642\u064a " + num(left) + " \u0644\u0644\u0645\u0633\u062a\u0648\u0649 " + num(lv + 1)) : t("Saved on this device", "\u0645\u062d\u0641\u0648\u0638 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u062f\u0647")) + "</span>" +
      '<button class="xp-row-link" data-go="board" aria-label="' + esc(t("Progress board", "\u0644\u0648\u062d\u0629 \u0627\u0644\u062a\u0642\u062f\u0645")) + '" title="' + esc(t("Progress board", "\u0644\u0648\u062d\u0629 \u0627\u0644\u062a\u0642\u062f\u0645")) + '"><svg class="arw" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><polyline points="12 5 19 12 12 19"/></svg></button>' +
      "</div>";
  };

  /* the board */
  function rowHTML(r, i, me) {
    var lv = levelOf(r.xp);
    return '<div class="lb-row' + (me ? " lb-me" : "") + '" data-uid="' + esc(r.uid) + '">' +
      '<span class="lb-rank">' + num(i + 1) + "</span>" +
      '<span class="lb-av" aria-hidden="true">' + esc((r.name || "?").trim().charAt(0) || "?") + "</span>" +
      '<span class="lb-name">' + esc(r.name || t("Student", "\u0637\u0627\u0644\u0628")) + (me ? '<b class="lb-you">' + esc(t("you", "\u0623\u0646\u062a")) + "</b>" : "") + "</span>" +
      '<span class="lb-lvl">' + num(lv) + "</span>" +
      '<span class="lb-xp">' + num(r.xp) + "</span>" +
      "</div>";
  }
  function boardRows() {
    var list = (S.board || []).slice();
    var me = S.uid;
    /* The list is the shared mnuXp collection, so a student is only on it once
       their record has been written there. Until that write lands the card above
       shows a level the list says does not exist, so his own row is drawn from
       the same numbers the card uses, and the list can never disagree with it. */
    if (me) {
      var mine = Math.max(S.xp, total(), floorGet(S.uid)), seen = false;
      list = list.map(function (r) {
        if (r.uid !== me) return r;
        seen = true;
        return { uid: r.uid, name: r.name, xp: Math.max(mine, r.xp) };
      });
      if (!seen) list.push({ uid: me, name: displayName(ar() ? "ar" : "en"), xp: mine });
    }
    list.sort(function (a, b) {
      var la = levelOf(a.xp), lb = levelOf(b.xp);
      if (lb !== la) return lb - la;
      if (b.xp !== a.xp) return b.xp - a.xp;
      return String(a.name || "").localeCompare(String(b.name || ""));
    });
    return list.map(function (r, i) { return rowHTML(r, i, r.uid === me); }).join("");
  }

  window.MNU_XP_VIEW = function () {
    var signed = !!S.uid;
    var rows = signed && !S.waiting && !(S.loading && !S.board) ? boardRows() : "";
    var body = !signed
      ? '<div class="card xp-empty">' + esc(t("Sign in to see the board and start collecting XP.", "\u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644\u0643 \u0639\u0634\u0627\u0646 \u062a\u0634\u0648\u0641 \u0627\u0644\u0644\u0648\u062d\u0629 \u0648\u062a\u0628\u062f\u0623 \u062a\u062c\u0645\u0639 \u0646\u0642\u0627\u0637.")) +
          '<button type="button" class="btn btn-primary btn-sm xp-signin" onclick="if(window.MNUAUTH)window.MNUAUTH.open()">' + esc(t("Sign in", "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644")) + "</button>" +
          /* a guest sees a heading and a button and then nothing: one line says what is
             behind the button, so the empty page is a promise instead of a dead end */
          '<p class="xp-empty-say">' + esc(t("Behind it: your level and XP, the class board, and your study streak, kept with your account and following you to any device.",
            "\u062c\u0648\u0651\u0647: \u0627\u0644\u0645\u0633\u062a\u0648\u0649 \u0648\u0627\u0644\u0646\u0642\u0627\u0637\u060c \u0648\u0644\u0648\u062d\u0629 \u0627\u0644\u062f\u0641\u0639\u0629\u060c \u0648\u0633\u0644\u0633\u0644\u0629 \u0645\u0630\u0627\u0643\u0631\u062a\u0643 \u2014 \u0645\u062d\u0641\u0648\u0638\u064a\u0646 \u0639\u0644\u0649 \u062d\u0633\u0627\u0628\u0643 \u0648\u0628\u064a\u0645\u0634\u0648\u0627 \u0645\u0639\u0627\u0643 \u0639\u0644\u0649 \u0623\u064a \u062c\u0647\u0627\u0632.")) + "</p></div>"
      : (S.waiting
        ? '<div class="card xp-empty xp-pending">' + esc(t("Your account is waiting for approval. What you study on this device is kept, and it moves to your account as soon as it is approved.", "\u062d\u0633\u0627\u0628\u0643 \u0645\u0633\u062a\u0646\u064a \u0645\u0648\u0627\u0641\u0642\u0629. \u0627\u0644\u0644\u064a \u0628\u062a\u0630\u0627\u0643\u0631\u0647 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u062f\u0647 \u0645\u062d\u0641\u0648\u0638\u060c \u0648\u0647\u064a\u062a\u0631\u0641\u0639 \u0639\u0644\u0649 \u062d\u0633\u0627\u0628\u0643 \u0623\u0648\u0644 \u0645\u0627 \u064a\u062a\u0648\u0627\u0641\u0642 \u0639\u0644\u064a\u0647.")) + "</div>"
        : S.loading && !S.board
        ? '<div class="lb-list" data-lb>' + skeleton() + "</div>"
        : (rows
          ? '<div class="lb-list" data-lb>' + rows + "</div>"
          : '<div class="card xp-empty">' + esc(t("No XP on the board yet.", "\u0644\u0633\u0651\u0647 \u0645\u062d\u062f\u0634 \u062c\u0645\u0639 \u0646\u0642\u0627\u0637.")) + "</div>"));
    return '<h1 class="h">' + esc(t("Your progress", "\u062a\u0642\u062f\u0645\u0643")) + "</h1>" +
      '<p class="sub">' + esc(t("Sorted by level, then XP. Only the name you saved shows.", "\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0628\u0627\u0644\u0645\u0633\u062a\u0648\u0649 \u062b\u0645 \u0627\u0644\u0646\u0642\u0627\u0637. \u0628\u064a\u0638\u0647\u0631 \u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0644\u064a \u062d\u0641\u0638\u062a\u0647 \u0628\u0633.")) + "</p>" +
      (signed && !S.waiting ? cardHTML({ board: true }) : "") +
      /* the labels belong to the page, not to the data: drawn with the view so a
         fresh visit never shows a list of numbers with nothing saying what they are */
      (signed && !S.waiting
        ? '<div class="lb-head"><span class="lb-rank">' + esc(t("#", "\u0631\u0642\u0645")) + '</span><span class="lb-name">' + esc(t("Student", "\u0627\u0644\u0637\u0627\u0644\u0628")) + '</span><span class="lb-lvl">' + esc(t("LVL", "\u0627\u0644\u0645\u0633\u062a\u0648\u0649")) + '</span><span class="lb-xp">' + esc(t("XP", "\u0627\u0644\u0646\u0642\u0627\u0637")) + '</span></div>'
        : "") +
      body +
      '<div class="xp-note">' + esc(t("XP comes from the time you actually study on the hub, every file you tick, and every model you finish.", "\u0627\u0644\u0646\u0642\u0627\u0637 \u0628\u062a\u0632\u064a\u062f \u0645\u0639 \u0627\u0644\u0648\u0642\u062a \u0627\u0644\u0644\u064a \u0628\u062a\u0630\u0627\u0643\u0631 \u0641\u064a\u0647 \u0639\u0644\u0649 \u0627\u0644\u0645\u0631\u0643\u0632\u060c \u0648\u0643\u0644 \u0645\u0644\u0641 \u0628\u062a\u0639\u0644\u0651\u0645\u0647\u060c \u0648\u0643\u0644 \u0645\u0648\u062f\u064a\u0644 \u0628\u062a\u062e\u0644\u0651\u0635\u0647.")) +
        " " + esc(t("The board is indicative: each number is counted in the student's own browser, so treat it as a rough ranking, not a score.", "\u0627\u0644\u0644\u0648\u062d\u0629 \u062a\u0642\u062f\u064a\u0631\u064a\u0629: \u0643\u0644 \u0631\u0642\u0645 \u0628\u064a\u062a\u062d\u0633\u0628 \u0641\u064a \u0645\u062a\u0635\u0641\u062d \u0627\u0644\u0637\u0627\u0644\u0628 \u0646\u0641\u0633\u0647\u060c \u0641\u062e\u062f\u0647\u0627 \u0643\u062a\u0631\u062a\u064a\u0628 \u062a\u0642\u0631\u064a\u0628\u064a \u0645\u0634 \u0643\u0646\u062a\u064a\u062c\u0629.")) + "</div>";
  };

  function skeleton() {
    var out = "", i;
    for (i = 0; i < 6; i++) out += '<div class="lb-row lb-skel"><span></span><span></span><span></span></div>';
    return out;
  }

  /* ---------- board data ---------- */
  function loadBoard(force) {
    if (!S.uid || !S.db || !S.fs) return;
    if (S.waiting || !approved()) return;
    if (!force && S.board && Date.now() - S.boardAt < 60000) return;
    if (S.loading) return;
    S.loading = true;
    var q = S.fs.query(S.fs.collection(S.db, "mnuXp"), S.fs.orderBy("xp", "desc"), S.fs.limit(120));
    /* a score can outlive the student it belongs to: deleting a profile leaves its
       mnuXp document behind, and the board would keep showing a name nobody can
       find in the roster. The profiles are read alongside the scores so a score
       with no profile behind it never reaches the board. If that read is not
       allowed the board is drawn exactly as before. */
    var profiles = S.fs.getDocs(S.fs.query(S.fs.collection(S.db, "mnuUsers"), S.fs.limit(400)))
      .catch(function () { return null; });
    Promise.all([S.fs.getDocs(q), profiles]).then(function (both) {
      var snap = both[0], known = null;
      if (both[1]) {
        known = {};
        both[1].forEach(function (d) { known[d.id] = 1; });
        if (!Object.keys(known).length) known = null;
      }
      var out = [];
      snap.forEach(function (d) {
        if (known && !known[d.id]) return;
        var v = d.data() || {};
        out.push({
          uid: d.id,
          xp: Math.max(0, +v.xp || 0),
          name: (ar() ? (v.nameAr || v.nameEn) : (v.nameEn || v.nameAr)) || ""
        });
      });
      /* an empty answer is not an answer: the first query can come back before the
         session has settled, and trusting that for a minute is what leaves the
         board saying nobody has points under a card that shows his level */
      S.board = out; S.boardAt = out.length ? Date.now() : Date.now() - 55000; S.loading = false;
      paintBoard(true);
    }).catch(function () { S.loading = false; S.error = "board"; paintBoard(false); });
  }

  /* rows slide to their new place instead of jumping */
  function paintBoard(animate) {
    var box = document.querySelector("[data-lb]");
    if (!box) return;
    var before = {};
    if (animate) {
      box.querySelectorAll(".lb-row[data-uid]").forEach(function (r) {
        before[r.getAttribute("data-uid")] = r.getBoundingClientRect().top;
      });
    }
    box.innerHTML = boardRows();
    if (!animate) return;
    box.querySelectorAll(".lb-row[data-uid]").forEach(function (r) {
      var id = r.getAttribute("data-uid"), y0 = before[id];
      if (y0 == null) return;
      var dy = y0 - r.getBoundingClientRect().top;
      if (!dy) return;
      r.style.transition = "none";
      r.style.transform = "translateY(" + dy + "px)";
      void r.offsetHeight;
      r.style.transition = "transform .45s cubic-bezier(.22,.8,.2,1)";
      r.style.transform = "";
    });
  }

  /* ---------- painting what is on screen ---------- */
  function paintLive() {
    fillWait();
    if (!authKnown()) return;
    /* signed out, S.b is only ever set by a save(); without this a reload puts
       the card back to 0 while the ticks are still in localStorage */
    S.b = Math.max(S.b, bonus());
    window.MNU_XP_READY = true;
    var card = document.querySelector("[data-xp]");
    var xp = Math.max(S.xp, total(), floorGet(S.uid));
    var lv = levelOf(xp), pct = levelPct(xp);
    /* the header chip is the only place the level shows on the home page, so it
       repaints whether or not there is a card on this page */
    var chipN = document.querySelector("[data-lv-chip] b");
    var chipTxt = lvlWord(lv) || num(lv);
    if (chipN && chipN.textContent !== chipTxt) chipN.textContent = chipTxt;
    if (!card) return;
    var lvlEl = card.querySelector(".xp-lvl-n .xpn");
    if (lvlEl && lvlEl.getAttribute("data-v") !== String(lv)) { numRoll(card.querySelector(".xp-lvl-n"), lv); levelMoment(card, lv); noteLevel(lv); }
    var lvlW = card.querySelector(".xp-lvl-w");
    if (lvlW && lvlW.getAttribute("data-v") !== String(lv)) {
      var nw = lvlWord(lv);
      if (nw) { lvlW.textContent = nw; lvlW.setAttribute("data-v", String(lv)); levelMoment(card, lv); noteLevel(lv); }
      else { lvlW.parentNode.innerHTML = lvlHTML(lv); levelMoment(card, lv); noteLevel(lv); }
    }
    var xpEl = card.querySelector("[data-xp-xp] .xpn");
    if (xpEl) numRoll(card.querySelector("[data-xp-xp]"), xp);
    var bar = card.querySelector("[data-xp-bar]");
    if (bar) bar.style.width = pct + "%";
    var hint = card.querySelector("[data-xp-hint]");
    if (hint && !card.classList.contains("xp-up")) {
      var left = Math.max(0, levelNext(xp) - xp);
      hint.textContent = hintText(card, left, lv);
    }
  }

  /* the level-up moment, inline and quiet: the numeral has already rolled,
     the ring pulses once, and the line under the bar says the level for a
     couple of seconds before it goes back to the usual hint. */
  /* ---------- the level-up card ----------
     One small card near the top when the level actually changes during the
     session. Not a takeover: no backdrop, pointer-events only on the card,
     tap it or its x to dismiss, and it leaves on its own. It never fires for
     a level the student already had before this page load, and never twice
     for the same level on this device. */
  var LS_LVL = "mnu.xp.levelup.v1";
  var upEl = null, upTimer = 0;
  function celebrated() {
    try { return Math.max(0, parseInt(localStorage.getItem(LS_LVL) || "0", 10) || 0); } catch (e) { return 0; }
  }
  function setCelebrated(l) { try { localStorage.setItem(LS_LVL, String(l)); } catch (e) {} }
  function hideLevelUp() {
    if (!upEl) return;
    var el = upEl; upEl = null;
    if (upTimer) { clearTimeout(upTimer); upTimer = 0; }
    el.classList.add("lvup-out");
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
  }
  function showLevelUp(lv) {
    lv = Math.round(+lv || 0);
    if (lv < 1 || lv <= celebrated()) return;
    setCelebrated(lv);
    hideLevelUp();
    var el = document.createElement("div");
    el.className = "lvup";
    el.setAttribute("role", "status");
    el.innerHTML =
      '<img class="lvup-face" src="faces/proud.png?v=2" alt="" width="52" height="52">' +
      '<div class="lvup-t"><b>' + esc(t("Level " + lv, "\u0627\u0644\u0645\u0633\u062a\u0648\u0649 " + num(lv))) + "</b>" +
      "<span>" + esc(t("You moved up. Keep going.", "\u0637\u0644\u0639\u062a \u0645\u0633\u062a\u0648\u0649 \u062c\u062f\u064a\u062f. \u0643\u0645\u0651\u0644.")) + "</span></div>" +
      '<button class="lvup-x" type="button" aria-label="' + esc(t("Close", "\u0625\u063a\u0644\u0627\u0642")) + '">\u00d7</button>';
    document.body.appendChild(el);
    upEl = el;
    el.addEventListener("click", hideLevelUp);
    upTimer = setTimeout(hideLevelUp, 4200);
  }
  function noteLevel(lv) {
    if (S.seenLvl == null) { S.seenLvl = lv; return; }   /* first paint of this page load: say nothing */
    if (lv > S.seenLvl) { S.seenLvl = lv; showLevelUp(lv); }
    else S.seenLvl = lv;
  }

  function levelMoment(card, lv) {
    if (Date.now() < (S.momentUntil || 0)) return;
    S.momentUntil = Date.now() + 2400;
    var hint = card.querySelector("[data-xp-hint]");
    card.classList.add("xp-up");
    if (hint) {
      hint.textContent = t("Level " + num(lv), "\u0648\u0635\u0644\u062a \u0644\u0644\u0645\u0633\u062a\u0648\u0649 " + num(lv));
      hint.classList.add("xp-hint-up");
    }
    setTimeout(function () {
      card.classList.remove("xp-up");
      if (hint) hint.classList.remove("xp-hint-up");
      paintLive();
    }, 2400);
  }

  /* called after every render of the app shell */
  function hydrate() {
    if (!authKnown()) return;
    var card = document.querySelector("[data-xp]");
    if (!card) return;
    var xp = Math.max(S.xp, total(), floorGet(S.uid));
    var lv = levelOf(xp);
    if (S.shown != null && S.shown !== xp) {
      /* start the digits at the old value, then roll to the new one */
      var old = S.shown;
      numSet(card.querySelector("[data-xp-xp] .xpn"), old, false);
      requestAnimationFrame(function () { requestAnimationFrame(function () { numSet(card.querySelector("[data-xp-xp] .xpn"), xp, true); }); });
      var oldLv = levelOf(old);
      if (oldLv !== lv) {
        numSet(card.querySelector(".xp-lvl-n .xpn"), oldLv, false);
        requestAnimationFrame(function () { numSet(card.querySelector(".xp-lvl-n .xpn"), lv, true); });
        levelMoment(card, lv);
        noteLevel(lv);
      }
    }
    var bar = card.querySelector("[data-xp-bar]");
    if (bar) bar.style.width = levelPct(xp) + "%";
    S.shown = xp;
    floorSet(S.uid, xp);
  }

  /* test hook: fires the card on demand, and only on a local build. On the
     live site the hostname is not local and no flag is set, so no listener
     is attached at all. */
  var TEST_HOOK = (function () {
    try {
      var h = location.hostname;
      if (h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "" || location.protocol === "file:") return true;
      return window.MNU_LEVELUP_TEST === true;
    } catch (e) { return false; }
  })();
  if (TEST_HOOK) {
    document.addEventListener("mnu:levelup", function (e) {
      var d = (e && e.detail) || {};
      if (d.level) showLevelUp(+d.level);
    });
  }

  window.MNU_XP_AFTER_RENDER = function () {
    hydrate();
    if (location.hash.indexOf("#/board") === 0) loadBoard(false);
  };

  /* app.js calls this from save(), i.e. on every change of the student's ticks */
  /* The sidebar is drawn after this module has painted once, so its card can sit on
     the placeholder with nobody to fill it. Look for it for a few seconds and fill it;
     the moment a real card exists the loop stops touching anything. */
  (function watchSidebarCard() {
    var n = 0;
    var t = setInterval(function () {
      n++;
      if (document.querySelector("[data-xp-wait]")) { try { paintLive(); } catch (e) {} }
      if (n > 40) clearInterval(t);
    }, 400);
  })();

  window.MNU_XP_TOUCH = function () {
    var b = bonus();
    if (b !== S.b) { S.b = Math.max(S.b, b); S.dirty = true; flush(false); }
    paintLive();
  };

  /* a lecture file was opened for the first time */
  window.MNU_XP_OPEN = function (key) {
    if (addOpen(key)) { S.dirty = true; window.MNU_XP_TOUCH(); }
  };

  /* the coding lab passed every check */
  window.MNU_XP_LAB_PASS = function () {
    S.lab = Math.min(40, S.lab + 1);
    S.dirty = true;
    window.MNU_XP_TOUCH();
    flush(true);
  };

  /* ---------- boot ---------- */
  function boot() {
    bind();
    var tries = 0;
    (function wait() {
      var u = user();
      var ready = false;
      try { ready = !!(window.MNUAUTH && window.MNUAUTH.ready && window.MNUAUTH.ready()); } catch (e) {}
      if (u && !S.db) connect();
      onAuth();
      /* keep watching for the session even after the auth module is ready: it is
         restored a moment later, and the page has already been painted by then */
      if (!u && tries++ < 75) { setTimeout(wait, 400); return; }
      if (u) { connect(); }
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
