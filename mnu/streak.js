/* دافور — the study streak.

   The rule this file keeps, and the reason it is written this way:
   · A study day is a calendar date in the student's own timezone. The IANA zone name is
     stored, never a fixed offset, and the date is read through Intl, not through the
     device's offset, so a student who travels does not lose a day to it.
   · A day is a fact that happened, so it is stored as a fact: one key per date in a map.
     There is no running counter anywhere. The current streak and the best streak are
     both DERIVED from the map every time they are read, so a missed write, a second tab
     or a repeated save cannot make the number wrong.
   · Nothing is ever deleted for being old. A gap makes the current streak read zero and
     the history and the best streak stay, so a reset never looks like lost work.
   · Only real work counts: finishing a lecture step, ticking a file, answering a quiz
     question, opening a lecture summary. Opening the site counts for nothing — a streak
     that a visit can satisfy is worth nothing.
   · The device clock is a claim, not the truth. A day key more than one day ahead of the
     device's own today is refused on the way in from an account, so setting the clock
     forward cannot buy a streak. The account's own write carries the server's timestamp.

   Signed in, the days ride in the same progress document the rest of the student's work
   uses (see MNU_STREAK_DAYS / MNU_STREAK_APPLY and auth.js). Signed out they live on the
   device, and the line says so instead of pretending they will follow the student. */
(function () {
  "use strict";

  var KEY = "mnu.streak.v1";       /* the device's copy of the days */
  var HINT_KEY = "mnu.streak.hint.v1"; /* the one quiet evening line, once a day */
  var KEEP = 400;                  /* days kept: a long history, a small record */
  var LATE_HOUR = 20;              /* from 8pm local the day is running out */
  var FUTURE = 1;                  /* days ahead of today that are still believed */

  var S = { tz: "", days: {}, today: "", cur: 0, best: 0, ready: false, error: "", fromAccount: false };

  /* ---------- text ---------- */
  function ar() {
    try {
      var raw = localStorage.getItem("mnu-hub-v1");
      if (raw) { var s = JSON.parse(raw); if (s && s.lang) return s.lang !== "en"; }
    } catch (e) {}
    return document.documentElement.getAttribute("dir") === "rtl";
  }
  function t(en, a) { return ar() ? a : en; }
  /* Western digits, the same set the rest of the site uses */
  function num(n) { return String(Math.max(0, Math.round(n))); }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------- the day key ---------- */
  function zone() {
    try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z) return z; } catch (e) {}
    return "UTC";
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  /* the student's own calendar date, read through the zone */
  function dayOf(d, z) {
    try {
      var p = new Intl.DateTimeFormat("en-CA", { timeZone: z || S.tz || zone(), year: "numeric", month: "2-digit", day: "2-digit" })
        .formatToParts(d || new Date());
      var o = {};
      p.forEach(function (x) { if (x.type !== "literal") o[x.type] = x.value; });
      if (o.year && o.month && o.day) return o.year + "-" + o.month + "-" + o.day;
    } catch (e) {}
    var t2 = d || new Date();
    return t2.getFullYear() + "-" + pad(t2.getMonth() + 1) + "-" + pad(t2.getDate());
  }
  /* one day back on a date key. Parsed at UTC noon and stepped in UTC, so no daylight
     saving hour can ever move a key by a day. */
  function back(key) {
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key || "");
    if (!p) return key;
    var d = new Date(Date.UTC(+p[1], +p[2] - 1, +p[3], 12) - 864e5);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function keyMs(key) {
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key || "");
    return p ? Date.UTC(+p[1], +p[2] - 1, +p[3], 12) : 0;
  }
  function valid(key) { return /^\d{4}-\d{2}-\d{2}$/.test(String(key || "")); }

  /* ---------- the store ---------- */
  function load() {
    S.tz = zone();
    S.days = {};
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var j = JSON.parse(raw) || {};
        var d = (j && j.days && typeof j.days === "object") ? j.days : {};
        Object.keys(d).forEach(function (k) { if (valid(k) && d[k]) S.days[k] = true; });
        if (j && j.tz) S.tz = String(j.tz);
      }
    } catch (e) { S.error = "read"; }
    S.ready = true;
    derive();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, tz: S.tz, days: S.days })); }
    catch (e) { S.error = "write"; }
  }
  function prune() {
    var keys = Object.keys(S.days).sort();
    if (keys.length <= KEEP) return;
    keys.slice(0, keys.length - KEEP).forEach(function (k) { delete S.days[k]; });
  }
  function push() {
    /* the account already owns a save path, its failure notice and its merge rules:
       hand it the days and let it write them */
    if (window.MNUAUTH && window.MNUAUTH.queueSave) { try { window.MNUAUTH.queueSave(); } catch (e) {} }
  }

  /* ---------- derived numbers ---------- */
  function derive() {
    S.tz = zone();
    S.today = dayOf();
    /* today counts if it has something in it; otherwise the run is read from yesterday,
       so the number does not drop to zero at midnight before the student has studied */
    var k = S.today, n = 0;
    if (!S.days[k]) k = back(k);
    while (S.days[k]) { n++; k = back(k); if (n > KEEP + 2) break; }
    S.cur = n;
    /* the best run is read off the same map, oldest first */
    var keys = Object.keys(S.days).sort(), run = 0, best = 0, prev = "";
    keys.forEach(function (key) {
      run = (prev && back(key) === prev) ? run + 1 : 1;
      if (run > best) best = run;
      prev = key;
    });
    S.best = best;
  }

  /* ---------- the words ---------- */
  /* Arabic counts its days in three shapes, and a number in front of a word changes it:
     1 يوم واحد, 2 يومين, 3–10 أيام, 11+ يوم. The numeral is only printed where it belongs. */
  function parts(n) {
    if (ar()) {
      if (n === 1) return { n: "", u: "يوم واحد" };
      if (n === 2) return { n: "", u: "يومين" };
      if (n >= 3 && n <= 10) return { n: num(n), u: "أيام" };
      return { n: num(n), u: "يوم" };
    }
    return { n: num(n), u: n === 1 ? "day" : "days" };
  }
  function phrase(n) {
    if (ar()) {
      if (n === 1) return "يوم واحد";
      if (n === 2) return "يومين";
      if (n >= 3 && n <= 10) return num(n) + " أيام";
      return num(n) + " يوم";
    }
    return num(n) + " " + (n === 1 ? "day" : "days");
  }

  /* ---------- the line on home ---------- */
  function state() {
    if (!S.cur) return "off";
    if (!S.days[S.today]) return "risk";
    return "on";
  }
  function signedIn() {
    try { return !!(window.MNUAUTH && window.MNUAUTH.user && window.MNUAUTH.user()); } catch (e) { return false; }
  }
  function hintHTML() {
    if (!S.cur || S.days[S.today]) return "";
    var h = new Date().getHours();
    if (h < LATE_HOUR) return "";
    try { if (localStorage.getItem(HINT_KEY) === S.today) return ""; } catch (e) {}
    try { localStorage.setItem(HINT_KEY, S.today); } catch (e) {}
    return '<p class="sk-hint">' + esc(t("Today is still empty. One lecture or one question keeps it going.",
      "النهارده لسه مفيهوش حاجة. محاضرة واحدة أو سؤال واحد وبتفضل ماشية.")) + "</p>";
  }
  function lineHTML() {
    var p = parts(S.cur), st = state();
    var flame = (window.MNU_STREAK_FLAME && window.MNU_STREAK_FLAME.render)
      ? window.MNU_STREAK_FLAME.render(st, { size: 28, tier: S.cur })
      : "";
    var best = S.best > 0
      ? t("Best " + phrase(S.best), "أطول سلسلة " + phrase(S.best))
      : t("No best yet", "لسه مفيش أطول سلسلة");
    /* the line says where the days really are. Signed in is not enough: until the
       account has actually handed over days, this device is still the only copy. */
    var where = (signedIn() && S.fromAccount)
      ? t("Saved to your account", "محفوظ على حسابك")
      : t("Saved on this device", "محفوظ على الجهاز ده");
    return '<div class="sk-line" data-sk data-sk-state="' + st + '">' +
      '<span class="sk-fire">' + flame + "</span>" +
      '<span class="sk-count">' +
        (p.n ? '<b class="sk-n">' + p.n + "</b>" : "") +
        '<span class="sk-u">' + esc(p.u) + "</span>" +
      "</span>" +
      '<span class="sk-meta"><span class="sk-best">' + esc(best) + '</span><span class="sk-where">' + esc(where) + "</span></span>" +
      "</div>";
  }
  function blockHTML() {
    /* nothing started and nothing ever reached: a zero on the first screen says
       nothing a student can act on, so the block stays away until there is a day */
    if (!S.cur && !S.best) return "";
    try { return '<div class="sk-block" data-sk-block>' + lineHTML() + hintHTML() + "</div>"; }
    catch (e) { return ""; }
  }
  /* a hit changes one number, so the line is repainted where it stands: the page is
     never re-rendered from under the student, which would lose a quiz mid-answer */
  function refresh() {
    try {
      var el = document.querySelector("[data-sk-block]");
      if (el) { var h = blockHTML(); if (h) el.outerHTML = h; }
    } catch (e) {}
  }

  /* ---------- the moment ----------
     One small card at the bottom, never a full screen and never a backdrop: it fires
     when a streak starts or when it passes the best ever, it closes itself, and the
     page behind it stays usable the whole time. No motion in this build: the fire's
     own motion comes from the flame file, and this card only holds it. */
  var POP_KEY = "mnu.streak.popup.v1";
  function popSeen(day) {
    try { return localStorage.getItem(POP_KEY) === day; } catch (e) { return false; }
  }
  function popMark(day) {
    try { localStorage.setItem(POP_KEY, day); } catch (e) {}
  }
  function face(kind) {
    /* the mascot's own faces, named once here so a better set is a one-line change */
    return kind === "best" ? "proud" : "wave";
  }
  function showPop(kind, n) {
    var old = document.getElementById("skPop");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var d = document.createElement("div");
    d.id = "skPop";
    d.className = "sk-pop";
    d.setAttribute("role", "status");
    d.setAttribute("aria-live", "polite");
    var title = kind === "best"
      ? t("A new best streak", "أطول سلسلة جديدة")
      : t("Your streak started", "السلسلة بدأت");
    var line = kind === "best"
      ? t("You are on " + phrase(n) + " now, more than ever before.", "إنت دلوقتي على " + phrase(n) + "، أكتر من أي وقت فات.")
      : t("One day in. Come back tomorrow and it keeps going.", "أول يوم خلص. ارجع بكرة تكمّل.");
    var flame = (window.MNU_STREAK_FLAME && window.MNU_STREAK_FLAME.render)
      ? window.MNU_STREAK_FLAME.render("on", { size: 34, ignite: true, tier: n }) : "";
    d.innerHTML = '<span class="sk-pop-fire">' + flame + "</span>" +
      '<img class="sk-pop-face" src="faces/' + face(kind) + '.png?v=2" alt="" width="64" height="64" decoding="async">' +
      '<span class="sk-pop-body"><b class="sk-pop-t">' + esc(title) + "</b>" +
      '<span class="sk-pop-s">' + esc(line) + "</span></span>" +
      '<button type="button" class="sk-pop-x" aria-label="' + esc(t("Close", "إغلاق")) + '">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    document.body.appendChild(d);
    /* the bottom tab bar belongs to the page, not to us: sit above it rather than on
       top of it, and fall back to 16px on a page that has none */
    try {
      var tb = document.querySelector(".tabbar");
      var gap = 16;
      if (tb) {
        var r = tb.getBoundingClientRect();
        if (r.height > 0 && Math.abs(r.bottom - window.innerHeight) < 6) gap = Math.round(r.height) + 16;
      }
      d.style.bottom = "calc(" + gap + "px + env(safe-area-inset-bottom,0px))";
    } catch (e) {}
    var t1 = setTimeout(close, 5200), t2 = setTimeout(close, 9000);
    function close() {
      clearTimeout(t1); clearTimeout(t2);
      document.removeEventListener("keydown", onKey);
      if (d.parentNode) d.parentNode.removeChild(d);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    d.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
  }

  /* ---------- a day is earned ---------- */
  /* kind is only ever a note for whoever reads this later: every one of them is work */
  function hit(kind) {
    if (!S.ready) load();
    derive();
    if (S.days[S.today]) return false;   /* already counted today: nothing to add */
    var wasCur = S.cur, wasBest = S.best;
    S.days[S.today] = true;
    prune();
    save();
    derive();
    refresh();
    push();
    /* the moment is worth one card: the first day, or a run that passed the best ever.
       It is remembered per day, so a reload or a second tab cannot repeat it. */
    if (!popSeen(S.today)) {
      if (S.cur === 1 && wasCur === 0) { popMark(S.today); showPop("start", S.cur); }
      else if (S.cur > wasBest) { popMark(S.today); showPop("best", S.cur); }
    }
    return true;
  }

  /* ---------- what the account carries ---------- */
  window.MNU_STREAK_DAYS = function () {
    try { return { tz: S.tz, days: S.days }; } catch (e) { return null; }
  };
  /* The account's days are added to this device's, never the other way round: a day that
     happened cannot unhappen because another device did not see it. A key from the future
     is refused, because the only way to hold one is a clock that was moved. */
  window.MNU_STREAK_APPLY = function (v) {
    if (!v || typeof v !== "object") return;
    if (!S.ready) load();
    var d = (v.days && typeof v.days === "object") ? v.days : {};
    var today = dayOf(), limit = today, i = 0;
    for (i = 0; i < FUTURE; i++) limit = nextDay(limit);
    var added = 0;
    Object.keys(d).forEach(function (k) {
      if (!valid(k) || !d[k]) return;
      if (keyMs(k) > keyMs(limit)) return;      /* a day that has not happened yet */
      if (!S.days[k]) { S.days[k] = true; added++; }
    });
    if (v.tz) S.tz = String(v.tz);
    if (Object.keys(d).filter(function (k) { return valid(k) && d[k]; }).length) S.fromAccount = true;
    if (added) { prune(); save(); }
    derive();
    refresh();
    /* the account was missing days this device holds: send them up once */
    var mine = Object.keys(S.days).length, theirs = Object.keys(d).filter(function (k) { return !!d[k]; }).length;
    if (mine > theirs) push();
  };
  function nextDay(key) {
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key || "");
    if (!p) return key;
    var d = new Date(Date.UTC(+p[1], +p[2] - 1, +p[3], 12) + 864e5);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }

  /* ---------- the hooks the rest of the site calls ---------- */
  window.MNU_STREAK_HIT = function (kind) { try { return hit(kind); } catch (e) { return false; } };
  window.MNU_STREAK_HOME = function () { return blockHTML(); };

  /* opening a lecture's summary is real work, and the link is drawn by the lecture
     list, so it is heard here instead of the list being edited for it */
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a.lec-sum") : null;
    if (a) hit("summary");
  }, true);

  function boot() {
    load();
    refresh();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
