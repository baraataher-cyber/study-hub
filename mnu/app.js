/* دافور Study Hub — app shell, router, views */
(function () {
  "use strict";

  /* ---------- state ---------- */
  var LS = "mnu-hub-v1";
  var st = { theme: "light", lang: "ar", route: "home", concept: 0, model: "m8", step: 0, tab: "practical", wk: 0, wkDay: "", labTab: "html", done: { m8: [false, false, false], m9: [false, false, false] }, lab: null, marks: {}, marksDirty: {}, lastMark: null, chatOpen: false, chat: [], whoQuery: "", whoPick: null, labLang: "", labCodes: {}, lastSubject: "", runOut: null, chatTyping: false, chatSeen: false };
  try { var saved = JSON.parse(localStorage.getItem(LS) || "{}"); Object.keys(saved).forEach(function (k) { st[k] = saved[k]; }); } catch (e) {}
  /* the ask panel never opens itself: it was restored open on every visit once it
     had been opened once, and on a phone it then covered the card underneath */
  st.chatOpen = false;
  if (!st.marks || typeof st.marks !== "object") st.marks = {};
  /* keys whose value changed here since the account last took them: only these go up */
  if (!st.marksDirty || typeof st.marksDirty !== "object") st.marksDirty = {};
  if (!Array.isArray(st.chat)) st.chat = [];
  function save() { try { localStorage.setItem(LS, JSON.stringify({ theme: st.theme, lang: st.lang, concept: st.concept, model: st.model, step: st.step, tab: st.tab, done: st.done, lab: st.lab, marks: st.marks, marksDirty: st.marksDirty, lastMark: st.lastMark, chatOpen: st.chatOpen, chat: st.chat, labLang: st.labLang, labCodes: st.labCodes, lastSubject: st.lastSubject, chatSeen: st.chatSeen, planOpen: st.planOpen, wk: st.wk, wkDay: st.wkDay, welcomeSeen: st.welcomeSeen })); } catch (e) {}  if (window.MNUAUTH && window.MNUAUTH.queueSave) { try { window.MNUAUTH.queueSave(progressSnapshot()); } catch (e2) {} }  if (window.MNU_XP_TOUCH) { try { window.MNU_XP_TOUCH(); } catch (e3) {} } }
  function progressSnapshot() { return { marks: st.marks || {}, marksDirty: st.marksDirty || {}, done: st.done || {}, labCodes: st.labCodes || {}, labLang: st.labLang || "", lastSubject: st.lastSubject || "" }; }

  var L = function () { return st.lang; };
  var T = function (p) { return p && (p[st.lang] != null ? p[st.lang] : p.en); };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); };

  /* ---------- icons ---------- */
  var I = {
    menu: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    user: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4S18.3 16.4 19.5 20"/></svg>',
    close: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    home: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></svg>',
    code: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 7 4 12 9 17"/><polyline points="15 7 20 12 15 17"/></svg>',
    book: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 18.5V5.5"/></svg>',
    cal: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    layers: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3 3 8l9 5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
    board: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="7" r="2.1"/><circle cx="6" cy="17" r="2.1"/><path d="M11 7h9M11 17h9"/></svg>',
    flask: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5 8.5A2 2 0 0 0 6.7 21h10.6a2 2 0 0 0 1.7-3.5L14 9V3"/><path d="M7.5 15h9"/></svg>',
    moon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    sun: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/></svg>',
    globe: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/></svg>',
    chev: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>',
    chevL: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 6 9 12 15 18"/></svg>',
    check: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12.5 9.5 18 20 6"/></svg>',
    x: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    info: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    bulb: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9V15h7v-1.1A6 6 0 0 0 12 3z"/></svg>',
    clock: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    pin: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    seat: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 9h16M6 9v9h12V9M8 9V6h8v3"/></svg>',
    idea: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1v.5h6v-.5c0-.4.1-.8.5-1.1A6 6 0 0 0 12 3Z"/></svg>',
    file: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
    refresh: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/></svg>',
    ext: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v6H4V6h6"/></svg>',
    arrow: '<svg class="arw" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><polyline points="12 5 19 12 12 19"/></svg>',
    chat: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8H8l-4 3v-5.5A8 8 0 0 1 4 12a8 8 0 0 1 8-8h1a8 8 0 0 1 8 8z"/><path d="M9 11h6M9 14.5h4"/></svg>',
    send: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15"/><polyline points="13 6 19 12 13 18"/></svg>'
  };

  /* ---------- helpers ---------- */
  function hi(s) {
    var e = esc(s);
    var re = /(&lt;\/?)([a-zA-Z][\w-]*)|([a-zA-Z-]+)=("[^"]*")|([a-zA-Z-]+)(\s*):/g;
    return e.replace(re, function (m, lt, tag, at, val, prop, ws) {
      if (tag) return lt + '<span class="tk-tag">' + tag + "</span>";
      if (at) return '<span class="tk-att">' + at + "</span>=<span class=\"tk-str\">" + val + "</span>";
      if (prop) return '<span class="tk-p">' + prop + "</span>" + ws + ":";
      return m;
    });
  }
  function ring(pct, label, small) {
    return '<div class="ring' + (small ? " small" : "") + '" style="--p:' + pct + '"><div>' + label + "</div></div>";
  }
  /* numbers are written as numbers: «محاضرة 4», not «محاضرة 04» */
  function pad(n) { return String(n); }
  /* a lecture whose file carries no number of its own is labelled by its title
     alone, never by a number we made up for it */
  function lecNo(l) { return l && l.num !== undefined ? String(l.num) : String(l ? l.n : ""); }
  /* The practical page names the extra overriding lecture «11ب», so every label
     here says the same. A row keeps its own number, letter included. */
  function numText(n, ar) { var s = String(n); return ar ? s.replace(/b$/i, "\u0628") : s; }
  /* the Dafour mark itself lives in mark.js, one source for every page */
  function markSVG(onGreen) { return window.MNU_MARK_SVG(onGreen); }
  /* what a file really is, and whether tapping it opens or downloads it */
  var FILE_KINDS = { pdf:["ملف PDF","PDF",0], html:["صفحة","page",0], htm:["صفحة","page",0],
    txt:["ملف نصي","text file",0], jpg:["صورة","image",0], jpeg:["صورة","image",0], png:["صورة","image",0],
    pkt:["ملف Packet Tracer","Packet Tracer file",1], pkz:["ملف Packet Tracer","Packet Tracer file",1],
    docx:["مستند Word","Word document",1], doc:["مستند Word","Word document",1],
    zip:["ملف مضغوط","zip file",1], pptx:["عرض","slides",1] };
  function kindOf(name) {
    var m = /\.([A-Za-z0-9]+)$/.exec(String(name || "")), e = m ? m[1].toLowerCase() : "";
    return FILE_KINDS[e] || [e ? e.toUpperCase() : "ملف", e ? e.toUpperCase() : "file", 1];
  }
  /* One set of digits across the whole site: Western. A few places used to
     switch to Arabic-Indic (٠١٢٣) while everything else stayed Western, so the
     page mixed two systems. */
  function digits(v) {
    return String(v);
  }
  /* Arabic counts agree with the number: 1 and 2 are the word alone, 3–10 take
     the plural (محاضرات / ساعات / أيام), 11 and up go back to the singular. */
  var COUNT_WORDS = {
    lec: { one: "محاضرة واحدة", bare: "محاضرة", two: "محاضرتين", few: "محاضرات", many: "محاضرة", en: ["lecture", "lectures"] },
    sec: { one: "سكشن واحد", bare: "سكشن", two: "سكشنين", few: "سكاشن", many: "سكشن", en: ["section", "sections"] },
    hr: { one: "ساعة واحدة", bare: "ساعة", two: "ساعتين", few: "ساعات", many: "ساعة", en: ["hour", "hours"] },
    day: { one: "يوم واحد", bare: "يوم", two: "يومين", few: "أيام", many: "يوم", en: ["day", "days"] },
    file: { one: "ملف واحد", bare: "ملف", two: "ملفين", few: "ملفات", many: "ملف", en: ["file", "files"] },
    page: { one: "صفحة واحدة", bare: "صفحة", two: "صفحتين", few: "صفحات", many: "صفحة", en: ["page", "pages"] },
    min: { one: "دقيقة واحدة", bare: "دقيقة", two: "دقيقتين", few: "دقائق", many: "دقيقة", en: ["minute", "minutes"] }
  };
  /* the word on its own, for counters that already print the number */
  function countWord(n, kind, isAr) {
    var w = COUNT_WORDS[kind] || COUNT_WORDS.lec;
    n = Number(n) || 0;
    if (!isAr) return n === 1 ? w.en[0] : w.en[1];
    if (n === 1) return w.bare;
    if (n === 2) return w.two;
    return n >= 3 && n <= 10 ? w.few : w.many;
  }
  /* number and word together, for running text */
  function count(n, kind, isAr) {
    var w = COUNT_WORDS[kind] || COUNT_WORDS.lec;
    n = Number(n) || 0;
    if (!isAr) return digits(n) + " " + (n === 1 ? w.en[0] : w.en[1]);
    if (n === 1) return w.one;
    if (n === 2) return w.two;
    return digits(n) + " " + (n >= 3 && n <= 10 ? w.few : w.many);
  }
  function bytes(b, ar) {
    var mb = b / 1048576;
    var s = mb >= 1 ? (Math.round(mb * 10) / 10) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
    return digits(s, ar);
  }
  /* Latin inside an Arabic sentence needs isolating or it flips: C++ came out
     as (++C) in the Arabic exam title. */
  function nameHTML(s) {
    return String(s == null ? "" : s).replace(/[A-Za-z][A-Za-z0-9+#.\/&_-]*/g, function (m) { return "<bdi>" + m + "</bdi>"; });
  }
  /* the countdown for one exam: calendar days, then hours and minutes */
  function cdExam(e, cm) {
    var start = examDateTime(e, cm).getTime(), now = Date.now();
    if (start <= now) return null;
    var mins = Math.floor((start - now) / 6e4);
    return { d: daysAway(start), h: Math.floor(mins / 60) % 24, m: mins % 60, mi: mins };
  }
  function cd(iso) {
    var ms = new Date(iso).getTime() - Date.now();
    if (ms <= 0) return null;
    var mins = Math.floor(ms / 6e4);
    var h = Math.floor(mins / 60), d = Math.floor(h / 24);
    return { d: d, h: h % 24, m: mins % 60, mi: mins };
  }
  /* Calendar days in Cairo, not twenty-four-hour blocks: an exam tomorrow reads
     «بكرة» from the moment the clock passes midnight, whatever hour the schedule
     file carries as a placeholder. */
  function cairoDayIndex(ts) {
    var s = cairoDay(ts);
    return Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5);
  }
  function daysAway(ts) { return cairoDayIndex(ts) - cairoDayIndex(Date.now()); }
  /* Under a day a whole-hour countdown stands still, so it counts hours and
     minutes, and under an hour it counts minutes. A day or more stays in days,
     counted on the calendar. */
  /* One order everywhere: the earlier clock time first, whatever the row or the
     data says. A range printed backwards is a range printed wrong. */
  function hmMinutes(t) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(t || ""));
    return m ? (+m[1]) * 60 + (+m[2]) : -1;
  }
  function hmEarly(a, b) {
    if (!a) return b; if (!b) return a;
    return hmMinutes(a) <= hmMinutes(b) ? a : b;
  }
  function hmLate(a, b) {
    if (!a) return b; if (!b) return a;
    return hmMinutes(a) >= hmMinutes(b) ? a : b;
  }
  function rangeText(a, b) {
    if (!a) return "";
    if (!b) return String(a);
    return hmEarly(a, b) + " – " + hmLate(a, b);
  }

  function leftFor(at, known, ar) {
    var ms = at - Date.now();
    if (ms <= 0) return ar ? "النهاردة" : "Today";
    var days = daysAway(at);
    if (!known) {
      if (days <= 0) return ar ? "النهاردة" : "Today";
      return days === 1 ? (ar ? "بكرة" : "tomorrow") : (ar ? "فاضل " + count(days, "day", true) : digits(days) + "d left");
    }
    if (days >= 1) return days === 1 ? (ar ? "بكرة" : "tomorrow") : (ar ? "فاضل " + count(days, "day", true) : digits(days) + "d left");
    var h = Math.floor(ms / 36e5), m = Math.floor((ms % 36e5) / 6e4);
    if (h < 1) {
      var mm = Math.max(1, m);
      return ar ? "فاضل " + count(mm, "min", true) : mm + "m left";
    }
    if (!ar) return digits(h) + "h " + (m > 0 ? digits(m) + "m " : "") + "left";
    var hp = h === 1 ? "ساعة" : countWord(h, "hr", true);
    return "فاضل " + hp + (m > 0 ? " و" + count(m, "min", true) : "");
  }
  /* An exam whose time the university has not announced still carries a placeholder
     start in the schedule file. Counting hours to that placeholder would invent a
     start time, so those exams count in days only. */
  function timeKnown(e) {
    var t = e && e.time ? T(e.time) : "";
    return !!t && !/not announced|لم يعلن|متعلنش/i.test(t);
  }
  function hourNow() {
    return Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Cairo" }).format(new Date()));
  }
  function greetPart(h) { return h < 4 ? "night" : h < 12 ? "morning" : h < 18 ? "afternoon" : "night"; }
  function acctFirst() {
    try {
      var u = (window.MNUAUTH && typeof window.MNUAUTH.user === "function") ? window.MNUAUTH.user() : null;
      if (!u) return "";
      var lang = L();
      var prof = (typeof window.MNUAUTH.profile === "function") ? (window.MNUAUTH.profile() || {}) : {};
      var full = String(lang === "ar" ? (prof.nameAr || "") : (prof.nameEn || "")).trim();
      if (!full && typeof window.MNUAUTH.name === "function") full = String(window.MNUAUTH.name(lang) || "").trim();
      if (!full) full = String(u.displayName || "").trim();
      if (!full && u.email) full = String(u.email).split("@")[0].replace(/[._\-]+/g, " ").trim();
      /* an Arabic sentence never carries a Latin name: with no Arabic name yet the
         greeting stays plain until the profile lands */
      if (lang === "ar" && full && !/[\u0600-\u06FF]/.test(full)) full = "";
      return full ? full.split(/\s+/)[0] : "";
    } catch (e) { return ""; }
  }
  function isPhone() { try { return window.matchMedia("(max-width:700px)").matches; } catch (e) { return false; } }
  function greeting() {
    var h = hourNow(), nm = acctFirst(), p = greetPart(h);
    var g = p === "morning" ? { en: "Good morning", ar: "صباح الخير" }
      : p === "afternoon" ? { en: "Good afternoon", ar: "نهارك سعيد" }
        : { en: "Good evening", ar: "مساء الخير" };
    return { en: nm ? g.en + ", " + nm : g.en, ar: nm ? g.ar + " يا " + nm : g.ar };
  }
  /* the character waves once, on the first visit only */
  /* The face beside the greeting is the page's one piece of branding, so it is
     there on every visit rather than only on the first one. */
  function waveOnce() {
    return '<img class="h-face" src="faces/wave.png" alt="" width="34" height="34">';
  }
  function modelsDone() { var d = st.done; return (d.m8.every(Boolean) ? 1 : 0) + (d.m9.every(Boolean) ? 1 : 0); }

  /* ---------- shell ---------- */
  function contentOf(s) {
    var key = s.manifestId || s.id;
    var c = SUBJ_CONTENT.filter(function (x) { return x.id === key; })[0];
    return c || { lectures: [], sections: [] };
  }
  function counts(s) {
    var c = contentOf(s);
    return { l: c.lectures.length, sec: c.sections.length };
  }
  /* progress = only what he ticked himself, over the real number of files */
  function markKey(sid, kind, n) { return sid + "|" + kind + "|" + n; }
  function isMarked(sid, kind, n) { return st.marks[markKey(sid, kind, n)] === true; }
  /* a removed mark is stored as false, never as a missing key, so a merge write can
     only ever set one key and can never empty the map */
  function setMark(key, on) { st.marks[key] = !!on; st.marksDirty[key] = true; }
  function totalOf(s) { var n = counts(s); return n.l + n.sec; }
  function doneOf(s) {
    var c = contentOf(s), d = 0;
    c.lectures.forEach(function (l) { if (isMarked(s.id, "L", l.n)) d++; });
    c.sections.forEach(function (x) { if (isMarked(s.id, "S", x.n)) d++; });
    return d;
  }
  function pctOf(s) { var t = totalOf(s); return t ? Math.round(doneOf(s) / t * 100) : 0; }
  function markBtn(sid, kind, n, ar, quiet) {
    var on = isMarked(sid, kind, n);
    return '<button class="mark' + (quiet ? " quiet" : "") + (on ? " on" : "") + '" data-mark="' + kind + ":" + n + '" aria-pressed="' + (on ? "true" : "false") + '">' +
      '<span class="box">' + (on ? I.check : "") + "</span><span>" + (on ? (ar ? "خلصت" : "Done") : (ar ? "علّم خلصت" : "Mark done")) + "</span></button>";
  }
  function navItem(route, icon, label, badge) {
    var on = st.route === route || (route === "web" && /^(web|models|lab|concepts|quiz)$/.test(st.route));
    return '<button class="nav-item' + (on ? " active" : "") + '" data-go="' + route + '">' + I[icon] + "<span>" + label + "</span>" + (badge != null ? '<span class="count">' + badge + "</span>" : "") + "</button>";
  }
  function renderSidebar() {
    var L2 = L();
    var subj = D.subjects.map(function (s) {
      var on = st.route === "subject/" + s.id;
      var fin = contentDone(s);
      return '<button class="nav-item' + (on ? " active" : "") + '" data-go="subject/' + s.id + '"><span class="sn"><span>' + (s.id === "prog2" ? T({ en: "Programming 2", ar: "\u0628\u0631\u0645\u062c\u0629 2" }) : T(s.name)) + "</span>" + exTag(s, L2 === "ar") + '</span><span class="count' + (fin ? " done-c" : "") + '">' + (fin ? (L2 === "ar" ? "\u0645\u0643\u062a\u0645\u0644" : "done") : '<bdi dir="ltr">' + pctOf(s) + "%</bdi>") + "</span></button>";
    }).join("");
    var plan = D.plan.map(function (p) {
      return '<button class="plan-item" data-go="models"><span class="plan-num">' + p.n + '</span><span><span class="plan-t">' + T(p.name) + '</span><br><span class="plan-s">' + T(p.topic) + "</span></span></button>";
    }).join("");
    document.getElementById("sidebar").innerHTML =
      '<div class="brand">' + (isPhone() ? '<button class="icon-btn brand-menu" id="mnuMenuBtn" aria-label="' + (L2 === "ar" ? "القائمة" : "Menu") + '">' + I.menu + "</button>" + '<span class="lv-slot" id="lvSlot">' + (window.MNU_XP_HEADER ? window.MNU_XP_HEADER() : "") + "</span>" : "") + '<div class="brand-mark">' + markSVG(false) + '</div><div><div class="brand-title">' + (L2 === "ar" ? "دافور" : "DAFOUR") + "</div></div></div>" +
      '<div class="uni"><b>' + T(D.uni) + "</b><span>" + T(D.faculty) + "</span></div>" +
      '<nav class="nav nav-main">' +
      navItem("home", "home", L2 === "ar" ? "الرئيسية" : "Home") +
      navItem("exams", "cal", L2 === "ar" ? "الامتحانات" : "Exams") +
      navItem("lab", "flask", L2 === "ar" ? "جرّب كود" : "Try code") +
      navItem("board", "board", L2 === "ar" ? "التقدّم" : "Progress") +
      "</nav>" +
      '<div class="side-label">' + (L2 === "ar" ? "المواد" : "Subjects") + "</div>" +
      '<nav class="nav nav-subj">' + subj + "</nav>" +
      '<div class="side-label plan-label">' + (L2 === "ar" ? "خطة دراستك" : "Your study plan") + "</div>" +
      '<div class="plan"><button class="plan-item" data-go="home"><span class="plan-num">' + I.check + '</span><span><span class="plan-t">' + (L2 === "ar" ? "خطة المذاكرة" : "Study plan") + '</span><br><span class="plan-s">' + (L2 === "ar" ? "اللي فاضل قبل الامتحان الجاي" : "What is left before your next exam") + "</span></span></button></div>" +
      '<button class="side-idea' + (st.route === "ideas" ? " active" : "") + '" data-go="ideas">' + I.idea + "<span>" + (L2 === "ar" ? "اقتراحات" : "Suggestions") + "</span></button>" +
      '<div class="night-card"><span class="moon">' + I.moon + "</span><p>" + (L2 === "ar" ? "شوية تقدّم كل يوم بيوصلوا بعيد." : "A little progress goes a long way.") + '</p><span class="tiny">' + (L2 === "ar" ? "إنت قدها" : "You've got this") + "</span></div>" +
      '<div class="side-fig"><img src="faces/dafor-standing.png" alt="" width="120" height="284" loading="lazy" decoding="async"></div>';
  }

  var CRUMBS = {
    home: [{ t: { en: "DAFOUR", ar: "دافور" } }],
    web: [{ t: { en: "DAFOUR", ar: "دافور" } }, { t: { en: "Programming 2 · Web", ar: "برمجة 2 · ويب" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }],
    concepts: [{ t: { en: "DAFOUR", ar: "دافور" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }, { t: { en: "HTML & CSS", ar: "HTML & CSS" } }],
    exams: [{ t: { en: "DAFOUR", ar: "دافور" } }, { t: { en: "Exam schedule", ar: "جدول الامتحانات" } }],
    models: [{ t: { en: "DAFOUR", ar: "دافور" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }, { t: { en: "Exam models", ar: "موديلات الامتحان" } }],
    lab: [{ t: { en: "DAFOUR", ar: "دافور" } }, { t: { en: "Try code", ar: "جرّب كود" } }],
    board: [{ t: { en: "DAFOUR", ar: "دافور" } }, { t: { en: "Progress", ar: "التقدّم" } }]
    ,ideas: [{ t: { en: "DAFOUR", ar: "دافور" } }, { t: { en: "Suggestions", ar: "اقتراحات" } }]
    ,quiz: [{ t: { en: "DAFOUR", ar: "دافور" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }, { t: { en: "Revision quiz", ar: "مراجعة" } }]
  };
  function signedIn() { return !!(window.MNUAUTH && window.MNUAUTH.user && window.MNUAUTH.user()); }
  /* The owner area link exists only for the owner's account. No one else gets a
     link to it, and the page itself still checks the account server-side. */
  function isOwnerNow() { try { return !!(window.MNUAUTH && window.MNUAUTH.isOwner && window.MNUAUTH.isOwner()); } catch (e) { return false; } }
  function phoneMenuEl() {
    var el = document.getElementById("phoneMenu");
    if (el) return el;
    el = document.createElement("div"); el.id = "phoneMenu"; el.className = "phone-menu";
    document.body.appendChild(el);
    var sc = document.createElement("div"); sc.id = "pmScrim"; sc.className = "pm-scrim";
    sc.onclick = closePhoneMenu; document.body.appendChild(sc);
    return el;
  }
  /* the ask panel opens from the header now, so nothing floats over the content */
  function openAsk() {
    st.chatOpen = true; st.chatSeen = true; save(); renderChat();
    var i0 = document.getElementById("chatInput");
    if (i0) i0.focus();
  }
  function openPhoneMenu() {
    var el = document.getElementById("phoneMenu"), sc = document.getElementById("pmScrim");
    if (el) el.classList.add("open");
    if (sc) sc.classList.add("open");
  }
  function closePhoneMenu() {
    var el = document.getElementById("phoneMenu"), sc = document.getElementById("pmScrim");
    if (el) el.classList.remove("open");
    if (sc) sc.classList.remove("open");
  }
  function renderPhoneMenu() {
    var el = phoneMenuEl(), ar = L() === "ar";
    var subj = D.subjects.map(function (s) {
      var fin = contentDone(s);
      return '<button class="pm-subj' + (st.route === "subject/" + s.id ? " on" : "") + '" data-go="subject/' + s.id + '"><span class="pm-name"><span>' +
        (s.id === "prog2" ? T({ en: "Programming 2", ar: "\u0628\u0631\u0645\u062c\u0629 2" }) : T(s.name)) + "</span>" + exTag(s, ar) + "</span><b>" +
        (fin ? (ar ? "\u0645\u0643\u062a\u0645\u0644" : "done") : '<bdi dir="ltr">' + pctOf(s) + "%</bdi>") + "</b></button>";
    }).join("");
    var nav = [
      ["home", "home", ar ? "\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629" : "Home"],
      ["exams", "cal", ar ? "\u0627\u0644\u0627\u0645\u062a\u062d\u0627\u0646\u0627\u062a" : "Exams"],
      ["lab", "flask", ar ? "\u062c\u0631\u0651\u0628 \u0643\u0648\u062f" : "Try code"],
      ["board", "board", ar ? "\u0627\u0644\u062a\u0642\u062f\u0651\u0645" : "Progress"],
      ["home", "check", ar ? "\u062e\u0637\u0629 \u062f\u0631\u0627\u0633\u062a\u0643" : "Study plan"],
      ["ideas", "idea", ar ? "\u0627\u0642\u062a\u0631\u0627\u062d\u0627\u062a" : "Suggestions"]
    ].map(function (n) {
      return '<button class="pm-btn' + (st.route === n[0] ? " on" : "") + '" data-go="' + n[0] + '">' + I[n[1]] + "<span>" + n[2] + "</span></button>";
    }).join("");
    el.innerHTML =
      '<div class="pm-head"><span>' + (ar ? "\u0627\u0644\u0642\u0627\u0626\u0645\u0629" : "MENU") + '</span><button class="pm-x" id="pmClose" aria-label="' + (ar ? "\u0642\u0641\u0644" : "Close") + '">' + I.close + "</button></div>" +
      '<div class="pm-body">' +
      '<div><div class="pm-lbl">' + (ar ? "\u0631\u0648\u062d \u0644\u064a\u0646" : "GO TO") + '</div><div class="pm-grid">' + nav + "</div></div>" +
      '<div><div class="pm-lbl">' + (ar ? "\u0627\u0644\u0645\u0648\u0627\u062f" : "SUBJECTS") + '</div><div class="pm-subjlist">' + subj + "</div></div>" +
      '<div><div class="pm-lbl">' + (ar ? "\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a" : "SETTINGS") + '</div><div class="pm-grid">' +
      '<button class="pm-btn" id="pmTheme">' + (st.theme === "dark" ? I.sun : I.moon) + "<span>" + (ar ? "\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0644\u064a\u0644\u064a" : "Dark mode") + "</span></button>" +
      '<button class="pm-btn" id="pmLang">' + I.globe + "<span>" + (ar ? "English" : "\u0627\u0644\u0639\u0631\u0628\u064a\u0629") + "</span></button>" +
      '<button class="pm-btn" id="pmAcct">' + I.user + "<span>" + (signedIn() ? (ar ? "\u062d\u0633\u0627\u0628\u064a" : "My account") : (ar ? "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644" : "Sign in")) + "</span></button>" +
      (isOwnerNow() ? '<a class="pm-btn" href="owner.html">' + (ar ? "\u0635\u0641\u062d\u0629 \u0627\u0644\u0645\u0627\u0644\u0643" : "Owner area") + "</a>" : "") +
      "</div></div>" +
      '<div class="pm-foot"><div class="pm-fig"><img src="faces/dafor-standing.png" alt="" width="120" height="284" loading="lazy" decoding="async"></div><b>' + T(D.uni) + "</b><br>" + T(D.faculty) + "<br>" +
      (signedIn() ? (ar ? "\u0627\u0644\u062a\u0642\u062f\u0651\u0645 \u0645\u062d\u0641\u0648\u0638 \u0639\u0644\u0649 \u062d\u0633\u0627\u0628\u0643." : "Progress saved to your account.") : (ar ? "\u0627\u0644\u062a\u0642\u062f\u0651\u0645 \u0645\u062d\u0641\u0648\u0638 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u062f\u0647 \u0628\u0633." : "Progress saved on this device only.")) + "</div>" +
      "</div>";
    var cl = document.getElementById("pmClose");
    if (cl) cl.onclick = closePhoneMenu;
    var th = document.getElementById("pmTheme");
    if (th) th.onclick = function () { st.theme = st.theme === "dark" ? "light" : "dark"; applyTheme(); save(); renderTopbar(); renderPhoneMenu(); };
    var lg = document.getElementById("pmLang");
    if (lg) lg.onclick = function () { st.lang = st.lang === "ar" ? "en" : "ar"; save(); applyLang(); render(); if (window.MNU_REBUILD_WELCOME) { try { window.MNU_REBUILD_WELCOME(); } catch (e) {} } };
    var ac = document.getElementById("pmAcct");
    if (ac) ac.onclick = function () { closePhoneMenu(); if (window.MNUAUTH) window.MNUAUTH.open(); };
  }
  function layoutChrome() {
    var sb = document.getElementById("sidebar"), main = document.querySelector(".main"), view = document.getElementById("view");
    if (!sb || !main || !view) return;
    var tb = document.getElementById("topbar");
    if (!tb) { tb = document.createElement("header"); tb.id = "topbar"; tb.className = "topbar"; }
    var phone = window.matchMedia("(max-width:700px)").matches;
    if (phone) { if (tb.parentNode !== sb) sb.appendChild(tb); }
    else if (tb.parentNode !== main) main.insertBefore(tb, view);
  }
  window.addEventListener("resize", function () { layoutChrome(); renderTopbar(); });

  /* The ask button steps aside while the page is moving and comes back when the
     scroll stops, so it never sits on top of a row the student is reading. */
  var fabIdle = 0;
  function fabAway(on) {
    var b = document.querySelector(".chat-fab");
    if (!b) return;
    if (on) b.classList.add("fab-away"); else b.classList.remove("fab-away");
  }
  window.addEventListener("scroll", function () {
    if (document.querySelector(".chat-fab")) fabAway(true);
    clearTimeout(fabIdle);
    fabIdle = setTimeout(function () { fabAway(false); }, 420);
  }, { passive: true });
  function renderTopbar() {
    var base = st.route.split("/")[0] === "subject" ? "home" : st.route;
    var items = (CRUMBS[base] || CRUMBS.home).slice();
    /* the lab belongs to the subject he opened it from, so the trail says which */
    if (base === "lab" && st.lastSubject) {
      var lsub = D.subjects.filter(function (x) { return x.id === st.lastSubject; })[0];
      if (lsub) items.splice(1, 0, { t: lsub.name });
    }
    if (st.route.split("/")[0] === "subject") {
      var s = D.subjects.filter(function (x) { return "subject/" + x.id === st.route; })[0];
      if (s) items.push({ t: s.name });
    }
    var crumbs = items.map(function (c, i) {
      return (i ? '<span class="sep">' + I.chev + "</span>" : "") + '<span class="' + (i === items.length - 1 ? "cur" : "") + '">' + T(c.t) + "</span>";
    }).join("");
    if (window.matchMedia("(max-width:700px)").matches) {
      var last = items[items.length - 1];
      document.getElementById("topbar").innerHTML = '<div class="crumbs"><span class="cur">' + T(last.t) + '</span></div>' +
        '<div class="topbar-right">' +
        '<button class="ask-btn" id="askBtn" type="button" aria-label="' + (L() === "ar" ? "اسألني" : "Ask me") + '">' + I.chat + "</button></div>";
      var lvSlot = document.getElementById("lvSlot");
      if (lvSlot) lvSlot.innerHTML = window.MNU_XP_HEADER ? window.MNU_XP_HEADER() : "";
      else {
        /* resized into the phone layout after the sidebar was built: keep the level in the bar */
        var trp = document.querySelector("#topbar .topbar-right");
        if (trp) trp.insertAdjacentHTML("afterbegin", window.MNU_XP_HEADER ? window.MNU_XP_HEADER() : "");
      }
      var mb = document.getElementById("mnuMenuBtn");
      if (mb) mb.onclick = openPhoneMenu;
      var abp = document.getElementById("askBtn");
      if (abp) abp.onclick = openAsk;
      return;
    }
    var lvSlotW = document.getElementById("lvSlot");
    if (lvSlotW) lvSlotW.innerHTML = "";
    document.getElementById("topbar").innerHTML =
      '<div class="crumbs">' + crumbs + "</div>" +
      '<div class="topbar-right">' +
      '<button class="ask-btn" id="askBtn" type="button">' + I.chat + "<span>" + (L() === "ar" ? "اسألني" : "Ask me") + "</span></button>" +
      '<span class="saved" title="' + (signedIn() ? (L() === "ar" ? "بيتحفظ على حسابك" : "Saved to your account") : (L() === "ar" ? "بيتحفظ في المتصفح ده بس" : "Stored in this browser only")) + '"><i class="dot"></i>' + (signedIn() ? (L() === "ar" ? "التقدّم محفوظ على حسابك" : "Progress saved to your account") : (L() === "ar" ? "التقدّم محفوظ على الجهاز ده" : "Progress saved on this device")) + "</span>" +
      (isOwnerNow() ? '<a class="owner-link" href="owner.html" title="' + (L() === "ar" ? "صفحة المالك" : "Owner area") + '"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4-3 7.5-7 9-4-1.5-7-5-7-9V6l7-3z"/></svg><span>' + (L() === "ar" ? "المالك" : "Owner") + "</span></a>" : "") +
      '<button class="icon-btn" id="themeBtn" aria-label="theme">' + (st.theme === "dark" ? I.sun : I.moon) + "</button>" +
      '<button class="lang-btn" id="langBtn">' + I.globe + "<span>" + (L() === "ar" ? "English" : "العربية") + "</span></button>" +
      (window.MNU_XP_HEADER ? window.MNU_XP_HEADER() : "") +
      '<button class="mnu-acct-btn" id="acctBtn" type="button"></button>' +
      "</div>";
    document.getElementById("themeBtn").onclick = function () { st.theme = st.theme === "dark" ? "light" : "dark"; applyTheme(); save(); renderTopbar(); };
    document.getElementById("langBtn").onclick = function () { st.lang = st.lang === "ar" ? "en" : "ar"; save(); applyLang(); render(); if (window.MNU_REBUILD_WELCOME) { try { window.MNU_REBUILD_WELCOME(); } catch (e) {} } };
    var askD = document.getElementById("askBtn");
    if (askD) askD.onclick = openAsk;
    var ab = document.getElementById("acctBtn");
    if (ab) ab.onclick = function () { if (window.MNUAUTH) window.MNUAUTH.open(); };
    if (window.MNUAUTH && window.MNUAUTH.paintChip) window.MNUAUTH.paintChip();
  }
  function applyTheme() { document.documentElement.setAttribute("data-theme", st.theme); }
  function applyLang() {
    document.documentElement.setAttribute("lang", st.lang);
    document.documentElement.setAttribute("dir", st.lang === "ar" ? "rtl" : "ltr");
    document.getElementById("footL").textContent = "Made by Baraa Taher \u{1F5A4}";
    document.getElementById("footR").textContent = "";
  }

  /* ---------- views ---------- */
  function nextExam(ar) {
    var all = D.exams.practical.concat(D.exams.final).map(function (e) {
      var cm = committeeFor(e);
      var when = examDateTime(e, cm);
      return { e: e, cm: cm, when: when.getTime(), end: examEndMs(e, cm) };
    }).filter(function (x) { return x.end > Date.now(); });
    all.sort(function (a, b) { return a.when - b.when; });
    if (!all.length) return null;
    var top = all[0], out = {};
    Object.keys(top.e).forEach(function (k) { out[k] = top.e[k]; });
    out.when = top.when;
    out.committee = top.cm;
    out.kind = D.exams.practical.indexOf(top.e) > -1 ? "practical" : "final";
    return out;
  }
  function subjForExam(e) {
    if (e && e.subjId) {
      var direct = D.subjects.filter(function (s) { return s.id === e.subjId; })[0];
      if (direct) return direct.id;
      if (e.subjId === "network") return "net";
      if (e.subjId === "web") return "prog2";
    }
    var nm = e && e.name ? T(e.name) : "";
    var hit = D.subjects.filter(function (s) { return T(s.name) === nm || T(s.short) === nm; })[0];
    return hit ? hit.id : null;
  }
  function subjById(id) { return D.subjects.filter(function (s) { return s.id === id; })[0]; }
  function upcomingExams() {
    return D.exams.practical.concat(D.exams.final).map(function (e) {
      var cm = committeeFor(e);
      return { e: e, when: examDateTime(e, cm).getTime(), sid: subjForExam(e) };
    }).filter(function (x) { return x.when > Date.now() && x.sid; }).sort(function (a, b) { return a.when - b.when; });
  }
  function unticked(s) {
    var c = contentOf(s), out = [];
    c.lectures.forEach(function (l) { if (!isMarked(s.id, "L", l.n)) out.push({ kind: "L", n: l.n, num: l.num, d: l.d, title: l.title, pdf: l.pdf }); });
    c.sections.forEach(function (x) { if (!isMarked(s.id, "S", x.n)) out.push({ kind: "S", n: x.n, d: x.d, title: x.title, pdf: x.pdf }); });
    return out;
  }
  /* suggestions: only real files that are already on that subject page, tied to the
     format the schedule file records. Networks' format was never confirmed. */
  function planSuggest(s, ar) {
    var id = s.id, A = (typeof SUBJ_ASSETS !== "undefined" && SUBJ_ASSETS[id]) || { sections: [], solutions: [], other: [] };
    function asset(re) {
      var pool = [].concat(A.sections || [], A.solutions || [], A.other || [], A.practice || [], A.exams || []);
      for (var i = 0; i < pool.length; i++) if (re.test(pool[i].n)) return pool[i];
      return null;
    }
    function lecture(n) {
      var l = contentOf(s).lectures.filter(function (x) { return String(x.n) === String(n); })[0];
      return l && l.pdf ? { n: l.title || ("Lecture " + n), u: l.pdf } : null;
    }
    var picks = [];
    if (id === "net") { picks = [asset(/practice-92/i), asset(/practical-sheet/i)]; }
    else if (id === "os") { picks = [asset(/five-shapes|six-shapes/i), lecture(6) || lecture(5)]; }
    else if (id === "oop") { picks = [asset(/checklist-30/i), asset(/review-lec1-11/i)]; }
    else if (id === "prog2") { picks = [asset(/practical-checklist/i), asset(/quiz-explained/i)]; }
    else if (id === "db") { picks = [lecture(5) || lecture("5-6"), lecture(3) || lecture("3-4")]; }
    else if (id === "discrete") { picks = [asset(/100q-bank/i), asset(/oral-full-review/i)]; }
    picks = picks.filter(Boolean);
    var fmt = {
      net: { ar: "الشكل مش متأكد منه من الدكتور", en: "the format was never confirmed by the doctor", unsure: true },
      os: { ar: "المذاكرة على آخر ٣ محاضرات", en: "revision is on the last three lectures" },
      oop: { ar: "أسئلة اختيار من متعدد أو أسئلة كود", en: "MCQ or output questions" },
      prog2: { ar: "اختيار من متعدد", en: "MCQ" },
      db: { ar: "خمسة صح/غلط ومعاهم SQL بس", en: "five true/false plus SQL only" },
      discrete: null
    }[id];
    if (!picks.length) return "";
    return '<div class="plan-sugg"><div class="plan-sugg-h">' + (ar ? "اقتراحات للامتحان ده" : "Suggestions for this exam") +
      (fmt ? ' <span class="plan-fmt">' + (ar ? fmt.ar : fmt.en) + (fmt.unsure ? " · " + (ar ? "غير مؤكد" : "unconfirmed") : "") + "</span>" : "") + "</div>" +
      picks.map(function (p) {
        return '<a class="plan-sug" href="' + p.u + '" target="_blank" rel="noopener">' + I.ext + "<span>" + esc(p.n) + "</span></a>";
      }).join("") + "</div>";
  }
  /* signed out: one quiet line in the slot the level row used to hold, so the
     exam card keeps the top of the page. Signed in it draws nothing. */
  function signInRow(ar) {
    if (signedIn()) return "";
    return '<div class="card signin-row">' +
      '<span class="signin-t">' + (ar ? "سجّل دخولك عشان تقدّمك يتحفظ ويبان على أي جهاز." : "Sign in so your progress is saved and follows you to any device.") + "</span>" +
      '<button type="button" class="btn btn-primary btn-sm xp-signin" onclick="if(window.MNUAUTH)window.MNUAUTH.open()">' + (ar ? "تسجيل الدخول" : "Sign in") + "</button>" +
      "</div>";
  }

  function planCard(ar) {
    var ex = upcomingExams();
    if (!ex.length) return "";
    /* One subject at a time. The card names a subject, so the number it shows is
       that subject's own count — never a total across two subjects under one name. */
    var first = null, firstAny = null;
    ex.forEach(function (x) {
      var s = subjById(x.sid);
      if (!s || subjectOver(s)) return;
      var items = unticked(s);
      if (!firstAny) firstAny = { x: x, s: s, items: items };
      if (!first && items.length) first = { x: x, s: s, items: items };
    });
    /* the nearest exam's subject only holds the card while it still has work
       left; once it is finished the card moves to the next subject that has any */
    var pick = first;
    if (!pick) {
      /* nothing left anywhere: say so instead of dropping the card */
      return '<section class="card plan-card" id="planCard"><div class="plan-done">' +
        '<span class="plan-ico">' + I.check + '</span>' +
        "<span><b>" + (ar ? "خطة دراستك" : "Your study plan") + "</b><i>" +
        (ar ? "خلصت كل المحاضرات والسكاشن — مفيش حاجة فاضلة" : "Every lecture and section is ticked — nothing left") +
        "</i></span></div></section>";
    }
    var s1 = pick.s, items1 = pick.items;
    /* the one item to open next: the first unticked for the nearest exam */
    /* course order, not manifest order: a combined lecture sits at the end of the
       manifest, and a card that jumps from 04 back to 03 reads as broken */
    function crsNo(i) { return Number(i.d || String(i.n).split("-")[0]) || 0; }
    var ordered = items1.slice().sort(function (a, b) {
      if (a.kind !== b.kind) return a.kind === "L" ? -1 : 1;
      return crsNo(a) - crsNo(b);
    });
    var nextOne = ordered[0] || null;
    /* an exam that names its own files wins over the first unticked one */
    var fo1 = focusStudy();
    if (fo1 && fo1.s.id === s1.id && fo1.open.length) nextOne = fo1.open[0];
    var all = items1.map(function (i) { return { i: i, s: s1 }; });
    var open = st.planOpen === true;
    var nLec = all.filter(function (o) { return o.i.kind === "L"; }).length, nSec = all.length - nLec;
    var rest = !all.length
      ? (ar ? "خلصت كل المحاضرات والسكاشن" : "All lectures and sections ticked")
      : (ar
        ? "فاضل " + (nLec && nSec ? count(nLec, "lec", true) + " و" + count(nSec, "sec", true) : count(nLec || nSec, nLec ? "lec" : "sec", true))
        : all.length + (nLec && nSec ? " lectures and sections left" : (nLec ? (nLec === 1 ? " lecture left" : " lectures left") : (nSec === 1 ? " section left" : " sections left"))));
    var fileHref = nextOne ? (nextOne.pdf || "") : "";
    /* a card that covers two lectures says so once, not "محاضرة 03 · Lectures 3 and 4" */
    var combined = !!(nextOne && String(nextOne.n).indexOf("-") > -1);
    var kindWord = nextOne ? (nextOne.kind === "L"
      ? (ar ? (combined ? "محاضرات " : "محاضرة ") : (combined ? "Lectures " : "Lecture "))
      : (ar ? "سكشن " : "Section ")) : "";
    var nextTitle = nextOne ? (combined ? "" : (nextOne.title || (kindWord + pad(nextOne.n)))) : "";
    var nextNo = nextOne ? lecNo(nextOne) : "";
    var nextKind = nextOne ? (nextNo ? kindWord + "<bdi>" + esc(nextNo) + "</bdi>" : "") : "";
    /* the date has to belong to the exam of the subject this card names, never to
       whichever exam happens to be nearest — the two can be different subjects */
    var pickExam = pick.x.e;
    if (!pickExam || subjForExam(pickExam) !== s1.id) {
      var pPrac = examOf(s1, "practical"), pFin = examOf(s1, "final"), nowMs = Date.now();
      pickExam = (pPrac && examWhen(pPrac) > nowMs) ? pPrac : ((pFin && examWhen(pFin) > nowMs) ? pFin : (pPrac || pFin || pickExam));
    }
    var head =
      '<div class="nc-top"><span class="nc-k">' + (ar ? "ذاكر دلوقتي" : "STUDY NOW") + "</span>" +
        '<span class="nc-when"><bdi>' + T(pickExam && pickExam.day) + "</bdi></span></div>" +
      '<div class="nc-subj">' + T(s1.name) + "</div>" +
      (nextOne
        ? '<div class="nc-file"><span class="nc-kind">' + nextKind + "</span>" +
            (nextTitle ? '<span class="nc-name">' + esc(nextTitle) + "</span>" : "") + "</div>" +
          '<button class="nc-go"' + (fileHref ? ' data-open-file="' + fileHref + '"' : ' data-go="subject/' + s1.id + '"') + '>' + (ar ? "افتح الملف" : "Open the file") + " " + I.arrow + "</button>" +
          '<button class="nc-done" data-next-done="' + nextOne.kind + ":" + nextOne.n + '" data-next-subj="' + s1.id + '">' + (ar ? "خلصتها" : "I finished it") + "</button>"
        : '<div class="nc-file"><span class="nc-name">' + (ar ? "مفيش ملف فاضل في المادة دي" : "Nothing left in this subject") + "</span></div>") +
      '<span class="nc-check" aria-hidden="true">' + I.check + "</span>";
    var body = "";
    if (open) {
      var one = all[0];
      var inner = "";
      if (one) {
        var lbl = (one.i.kind === "L" ? (ar ? "محاضرة " : "Lecture ") : (ar ? "سكشن " : "Section ")) + "<bdi>" + numText(one.i.n, ar) + "</bdi>";
        var generic = /^lecture \d+$/i.test(String(one.i.title || ""));
        inner = '<div class="plan-next">' +
          '<span class="plan-next-k">' + (ar ? "اللي بعد كده" : "Next up") + "</span>" +
          '<span class="plan-t">' + (generic ? lbl : esc(one.i.title || lbl)) + "</span>" +
          markBtn(one.s.id, one.i.kind, one.i.n, ar).replace('data-mark="', 'data-mark-subj="' + one.s.id + '" data-mark="') +
          "</div>" +
          (all.length > 1 ? '<p class="plan-rest">' + (ar ? "وبعد كده فاضل " + (all.length - 1) + " كمان" : (all.length - 1) + " more after this") + "</p>" : "");
      } else {
        inner = '<p class="plan-rest">' + (ar ? "كل الملفات متعلمة خلصت" : "Everything is ticked") + "</p>";
      }
      body = '<div class="plan-body">' + inner +
        '<button class="plan-more" data-go="subject/' + s1.id + '">' + (ar ? "افتح المادة" : "Open the subject") + " " + I.arrow + "</button></div>";
    }
    return '<section class="card plan-card nc" id="planCard">' + head + body + "</section>";
  }
  /* One card, one dominant surface: the exam on top, the study step under a
     divider. The primary button opens the file, not the subject — the exam is the
     urgent thing and the next file is the work. Both the schedule and the whole
     subject stay one tap away as text links. */
  function nextExamCard(ar) {
    var e = nextExam(ar);
    /* the study step: the first unticked file for the nearest exam */
    var pick = null;
    upcomingExams().forEach(function (x) {
      if (pick) return;
      var s = subjById(x.sid);
      if (!s) return;
      var items = unticked(s);
      if (items.length) pick = { s: s, items: items };
    });
    var one = null, pSid = null;
    if (pick) {
      var s2 = pick.s;
      function crsNo(i) { return Number(i.d || String(i.n).split("-")[0]) || 0; }
      var ordered = pick.items.slice().sort(function (a, b) {
        if (a.kind !== b.kind) return a.kind === "L" ? -1 : 1;
        return crsNo(a) - crsNo(b);
      });
      one = ordered[0];
      var fo0 = focusStudy();
      if (fo0 && fo0.s.id === s2.id && fo0.open.length) one = fo0.open[0];
      pSid = s2.id;
    }
    var study = "";
    if (one) {
      var combined = String(one.n).indexOf("-") > -1;
      var kindWord = one.kind === "L" ? (ar ? (combined ? "محاضرات " : "محاضرة ") : (combined ? "Lectures " : "Lecture "))
        : (ar ? "سكشن " : "Section ");
      var title = combined ? "" : (one.title || "");
      var oneNo = lecNo(one);
      var href = one.pdf || one.sum || "";
      study = '<div class="xe-study">' +
        '<span class="xs-k">' + (ar ? "ذاكر دلوقتي" : "STUDY NOW") + "</span>" +
        '<span class="xs-t">' + (oneNo ? kindWord + "<bdi>" + esc(numText(oneNo, ar)) + "</bdi>" : "") + (title ? (oneNo ? " · " : "") + esc(title) : "") + "</span>" +
        '<div class="xs-acts">' +
          '<button class="xs-go"' + (href ? ' data-open-file="' + href + '"' : ' data-go="subject/' + pSid + '"') + ">" + (ar ? "افتح ملف المحاضرة" : "Open the lecture file") + "</button>" +
          '<button class="xs-done" data-next-done="' + one.kind + ":" + one.n + '" data-next-subj="' + pSid + '">' + (ar ? "خلصتها" : "I finished it") + "</button>" +
        "</div>" +
        '<button class="xs-all" data-go="subject/' + pSid + '">' + (ar ? "كل ملفات المادة" : "All files in the subject") + "</button>" +
        "</div>";
    }
    if (!e) {
      return '<section class="card hero-exam" id="nextExamCard">' +
        '<div class="xe-head"><span class="xe-k">' + (ar ? "امتحانك الجاي" : "YOUR NEXT EXAM") + "</span></div>" +
        '<p class="xe-empty">' + (ar ? "مفيش امتحان جاي على الجدول دلوقتي." : "No upcoming exam on the schedule right now.") + "</p>" +
        '<button class="xe-link" data-go="exams">' + (ar ? "الجدول كله" : "The full schedule") + "</button>" +
        "</section>";
    }
    var cm = e.committee;
    var leftAt = (e.when || new Date(e.date).getTime());
    var leftKnown = !!(cm || timeKnown(e));
    var roomKnown = !!(cm || !/متعلنش|not announced/i.test(String((e.room && e.room.en) || "")));
    var d = daysAway(leftAt);
    var rel = d <= 0 ? (ar ? "النهارده" : "today") : d === 1 ? (ar ? "بكرة" : "tomorrow")
      : (ar ? "بعد " + digits(d) + " أيام" : "in " + digits(d) + " days");
    var isPrac = e.kind ? e.kind === "practical" : D.exams.practical.indexOf(e) > -1;
    var kindChip = '<span class="xe-kind">' + (isPrac ? (ar ? "عملي" : "Practical") : (ar ? "نهائي" : "Final")) + "</span>";
    var startsAt = cm ? rangeText(cm.start, cm.end) : T(e.time);
    var startsKnown = !!(cm || timeKnown(e));
    var when = T(e.day) + " · <bdi>" + (startsKnown ? startsAt : (roomKnown ? (ar ? "الوقت لسه متعلنش" : "time not announced") : (ar ? "الوقت والقاعة لسه متعلنش" : "time and room not announced"))) + "</bdi>";
    var where = cm ? (ar ? "معمل " : "Lab ") + cm.lab + " · " + (ar ? "رقم " : "No. ") + cm.n
      : (roomKnown ? T(e.room) : (startsKnown ? (ar ? "القاعة لسه متعلنش" : "room not announced") : ""));
    var sid = subjForExam(e), sObj = sid ? D.subjects.filter(function (x) { return x.id === sid; })[0] : null;
    return '<section class="card hero-exam" id="nextExamCard">' +
      '<div class="xe-head">' +
        '<div class="xe-top"><span class="xe-k">' + (ar ? "امتحانك الجاي" : "YOUR NEXT EXAM") + '</span>' +
          '<span class="xe-day ec-left" data-left="' + leftAt + '" data-left-known="' + (leftKnown ? "1" : "0") + '">' + rel + "</span></div>" +
        '<h2 class="xe-name">' + nameHTML(T(e.name)) + kindChip + "</h2>" +
        '<div class="xe-meta"><span>' + when + '</span>' + (where ? '<span class="xe-sep">·</span><span>' + where + "</span>" : "") + "</div>" +
        '<div class="xe-foot"><button class="xe-link" data-go="exams">' + (ar ? "الجدول كله" : "The full schedule") + "</button></div>" +
      "</div>" +
      "</section>";
  }

  /* the level strip: the existing values, drawn as a line on the page */
  function xpStrip() {
    var f = window.MNU_XP_HOME;
    if (typeof f !== "function") return "";
    return '<div class="home-xp">' + f() + "</div>";
  }

  function homeSections(ar) {
    function block(title, meta, cards, face) {
      return '<div class="section-head"><h2>' + (face ? '<img class="sh-i" src="faces/' + face + '.png" alt="">' : "") + title + '</h2><span class="meta">' + meta + '</span></div><div class="list-surface home-sec">' + cards + "</div>";
    }
    var soonIds = {};
    upcomingExams().forEach(function (x) { if (x.when - Date.now() < 7 * 864e5) soonIds[x.sid] = true; });
    var subs = D.subjects.map(function (s) {
      var n = counts(s), d = doneOf(s), tot = n.l + n.sec, fin = contentDone(s), pct = pctOf(s);
      return '<button class="card subj-row" data-go="subject/' + s.id + '">' +
        '<span class="sr-ico">' + I.book + "</span>" +
        '<span class="sr-main"><b>' + T(s.name) + "</b><i>" + count(n.l, "lec", ar) + " · " + (n.sec ? count(n.sec, "sec", ar) + " · " : "") +
          (fin ? (ar ? "خلصت كلها" : "all done") : (ar ? "خلصت " + digits(d) + " من " + digits(tot) : digits(d) + " of " + digits(tot) + " done")) +
          (soonIds[s.id] ? ' <span class="sr-tag">' + (ar ? "امتحان قريب" : "exam soon") + "</span>" : "") + "</i></span>" +
        '<span class="sr-pct' + (fin ? " done" : "") + '"><bdi dir="ltr">' + digits(pct) + "%</bdi></span>" +
        '<span class="chev">' + I.chev + "</span></button>";
    }).join("");
    var exams = '<button class="card subj-row exam-row" data-go="exams"><span class="sr-ico">' + I.cal + '</span><span class="sr-main"><b>' + (ar ? "جدول الامتحانات" : "Exam schedule") + "</b><i>" + (ar ? "العملي والنهائي، وكشوف المقاعد" : "Practicals, finals and the seating lists") + '</i></span><span class="chev">' + I.chev + "</span></button>";
    return block(ar ? "المواد" : "SUBJECTS", ar ? "كل مادة وملفاتها" : "Every subject and its files", subs, "calm") +
      block(ar ? "الامتحانات" : "EXAMS", ar ? "الجدول" : "The schedule", exams, "determined");
  }

  function viewHome() {
    var g = greeting(), ar = L() === "ar";

    /* One block failing must not take the page down with it: each one falls back
       to its own quiet message and a retry, and the rest of the page still shows. */
    function safe(fn, fb) {
      try { var h = fn(); if (h) return h; } catch (e) {}
      return fb;
    }
    var retryBtn = '<div><button type="button" class="btn btn-sm" data-retry>' + (ar ? "إعادة المحاولة" : "Try again") + "</button></div>";
    /* the first viewport is composed, not stacked: greeting, the exam as the one
       dominant surface, the study step as a line, the level as a line, then the way
       into a subject. Everything else waits below it. */
    return '<h1 class="h">' + waveOnce() + esc(T(g)) + "</h1>" +
      '<p class="home-lede">' + (ar ? "جاهز تكمّل مذاكرتك؟" : "Ready to keep going?") + "</p>" +
      '<div class="home-top"><div class="ht-main">' +
        safe(function () { return nextExamCard(ar); },
          '<div class="card hero-exam"><div class="wk-msg">' + (ar ? "تعذر تحميل الامتحان الجاي" : "Could not load the next exam") + "</div>" + retryBtn + "</div>") +
      '</div><div class="ht-side">' +
        safe(function () { return xpStrip(); }, "") +
      "</div></div>" +
      safe(function () { return homeSections(ar); }, "") +
      safe(function () { return signInRow(ar); }, "") +
      safe(function () { return planCard(ar); }, "") +
      safe(function () { return pickUpCard(ar); },
        '<div class="section-head"><h2>' + (ar ? "كمّل من حيث وقفت" : "CONTINUE WHERE YOU LEFT OFF") + "</h2></div>" +
        '<div class="card continue"><div class="cont-main"><h3>' + (ar ? "تعذر استرجاع آخر نشاط" : "Could not read your last activity") + "</h3>" +
        '<div class="s">' + (ar ? "جرّب تاني، أو افتح أي مادة وكمّل عادي." : "Try again, or open any subject and carry on.") + "</div></div>" +
        '<div class="right">' + retryBtn + "</div></div>") +
      '<div class="section-head"><h2>' + (ar ? "الأسبوع" : "THE WEEK") + '</h2><span class="meta">' + (ar ? "امتحانات الأسبوعين من الجدول" : "Exam days this week and next, from the schedule") + "</span></div>" +
      weekBlock(ar);
  }

  function viewWeb() {
    var ar = L() === "ar", done = modelsDone();
    var cards = ["m8", "m9"].map(function (k, i) {
      var m = D.models[k];
      return '<button class="card model-card" data-go="models" data-model="' + k + '">' +
        '<div class="mc-top"><span class="n">' + pad(i + 1) + '</span><span class="chip">' + m.tool + "</span></div>" +
        "<h3>" + T(m.name) + "</h3>" +
        '<p class="m">' + T(m.desc) + "</p>" +
        '<div class="mc-foot"><span class="tag-n">MODEL ' + m.n + '</span><span class="go">' + (ar ? "افتح الموديل" : "Open model") + " " + I.chev + "</span></div></button>";
    }).join("");
    return '<h1 class="h">' + (ar ? "خطوة هادية كل مرة." : "One calm step at a time.") + "</h1>" +
      '<p class="sub">' + (ar ? "مراجعة عملي برمجة الويب · جامعة المنيا الوطنية" : "Web Programming practical review · Minya National University") + "</p>" +
      '<div class="card hero" style="margin-top:var(--s5)"><div style="flex:1"><div class="hero-top"><span class="hero-eyebrow">' + (ar ? "موديلات د. أسماء" : "Dr. Asmaa's exam models") + '</span><span class="hero-idx">WEB / 01</span></div>' +
      '<h2>' + (ar ? "افهم الفكرة.<br>اكتب الكود." : "Understand the idea.<br>Write the code.") + "</h2>" +
      '<p>' + (ar ? "محلول خطوة بخطوة، ومعاك مساحة تجرب فيها بنفسك." : "Solved step by step, with room to try it yourself.") + "</p>" +
      '<div><button class="btn btn-primary" data-go="models">' + (ar ? "كمّل الدراسة" : "Continue studying") + " " + I.arrow + "</button></div>" +
      '<div class="hero-note">' + (ar ? "كمّل من حيث وقفت · موديلات الامتحان" : "Pick up where you left off · Exam models") + "</div></div>" +
      '<div class="hero-ring"><div class="ring" style="--p:' + done / 2 * 100 + '"><div>' + done + "/2</div></div><div class=\"ring-cap\">" + (ar ? "موديلات مكتملة" : "models completed") + '</div><div class=\"ring-cap2\">' + (ar ? "تقدّمك" : "Your progress") + "</div></div></div>" +
      '<div class="section-head"><h2>01 — ' + (ar ? "خطة دراستك" : "YOUR STUDY PLAN") + '</h2></div>' +
      '<div class="row" style="margin-bottom:var(--s3)"><b style="font-size:13px;font-weight:500">' + (ar ? "موديلات د. أسماء" : "Dr. Asmaa's exam models") + '</b><span class="right linkish">' + (ar ? "كل الموديلات" : "All models") + " " + I.chev + "</span></div>" +
      '<div class="grid-2">' + cards + "</div>" +
      '<div class="grid-2" style="margin-top:var(--s3)">' +
      '<button class="card wide-card" data-go="concepts"><div class="ico">' + I.book + '</div><div><h3>' + (ar ? "مرجع سريع" : "Quick reference") + '</h3><p>' + (ar ? "10 مفاهيم · 2 موديل امتحان" : "10 concepts · 2 exam models") + '</p></div><span class="chev right">' + I.chev + "</span></button>" +
      '<button class="card wide-card" data-go="lab"><div class="ico">' + I.flask + '</div><div><h3>' + (ar ? "جرّب كود" : "Try code") + '</h3><p>' + (ar ? "جرّب كودك واعمل فحوصات حقيقية" : "Try your code and run real checks") + '</p></div><span class="chev right">' + I.chev + "</span></button>" +
      "</div>";
  }

  function viewConcepts() {
    var ar = L() === "ar", c = D.concepts[st.concept] || D.concepts[0];
    var list = D.concepts.map(function (x, i) {
      return '<button class="concept-item' + (i === st.concept ? " on" : "") + '" data-concept="' + i + '"><span class="tag">' + x.tag + "</span><span>" + T(x.name) + '</span><span class="chev">' + I.chev + "</span></button>";
    }).join("");
    var lines = c.code.map(function (ln, i) {
      return '<div class="cline' + (i === 0 ? " on" : "") + '" data-line="' + i + '"><span class="ln">' + pad(i + 1) + '</span><span class="ct">' + hi(ln.t) + "</span></div>";
    }).join("");
    var first = c.code[0];
    return '<h1 class="h">' + (ar ? "HTML و CSS في صفحة واحدة" : "HTML & CSS in one page") + "</h1>" +
      '<p class="sub">' + (ar ? "المفاهيم اللي محتاجها، مع أمثلة تقدر تلمسها." : "The concepts you need, with examples you can touch.") + "</p>" +
      '<div class="split" style="margin-top:var(--s5)">' +
      '<div class="concept-list">' + list + "</div>" +
      '<div><div class="card card-pad"><div class="row" style="justify-content:space-between"><div class="kicker">' + c.tag + " / " + pad(st.concept + 1) + '</div><span class="badge-soft">' + (ar ? "مفهوم" : "Concept") + "</span></div>" +
      '<h2 style="font-size:22px;font-weight:500;margin-top:var(--s2)">' + T(c.name) + "</h2>" +
      '<p class="sub" style="margin-bottom:var(--s4)">' + T(c.desc) + "</p>" +
      '<div class="code-wrap"><div class="pane"><div class="pane-head"><span class="fname">' + I.file + " index.html</span><span class=\"right\">" + (ar ? "اضغط على سطر" : "Click a line") + '</span></div><div class="code">' + lines + '</div></div>' +
      '<div class="pane"><div class="pane-head"><span class="fname"><i class="dot"></i> ' + (ar ? "معاينة" : "Preview") + '</span><span class="right">LIVE</span></div><div class="browser" style="border:0;border-radius:0"><div class="screen">' + c.demo + "</div></div></div></div>" +
      '<div class="explain" id="explain"><span class="ico">' + I.info + '</span><div><h4>' + (ar ? "السطر " : "Line ") + pad(1) + "</h4><p>" + T(first.ex) + '</p><div class="why">' + T(first.why) + "</div></div></div>" +
      '<div class="pager"><button class="btn btn-sm" data-concept="' + (st.concept - 1) + '" ' + (st.concept === 0 ? "disabled" : "") + ">" + I.chevL + " " + (ar ? "السابق" : "Previous") + '</button><span class="mid">' + (st.concept + 1) + " / " + D.concepts.length + '</span><button class="btn btn-sm" data-concept="' + (st.concept + 1) + '" ' + (st.concept === D.concepts.length - 1 ? "disabled" : "") + ">" + (ar ? "التالي" : "Next") + " " + I.chev + "</button></div>" +
      "</div></div></div>";
  }

  /* every practical in one list, so the page answers "when are all my practicals"
     without a tab and without the week strip */
  function practicalList(ar) {
    var rows = D.exams.practical.slice().sort(function (a, b) { return examDateTime(a, committeeFor(a)) - examDateTime(b, committeeFor(b)); });
    if (!rows.length) return "";
    var body = rows.map(function (e) {
      var sb = subjById(e.subjId);
      var nm = sb ? T(sb.name) : T(e.name);
      var listed = !!(e.listKey || committeeFor(e));
      var timeKnown2 = !!committeeFor(e) || timeKnown(e);
      var roomKnown2 = !!committeeFor(e) || !/متعلنش|not announced/i.test(String((e.room && e.room.en) || ""));
      var state = listed ? (ar ? "كشف المقاعد منشور" : "Seating list published") : (ar ? "الكشف لسه مش منشور" : "Seating list not published");
      var when = [];
      if (timeKnown2) when.push(committeeFor(e) ? committeeFor(e).start : T(e.time));
      if (roomKnown2) when.push(committeeFor(e) ? ((ar ? "معمل " : "Lab ") + committeeFor(e).lab) : T(e.room));
      if (!when.length) when.push(ar ? "الوقت والقاعة لسه متعلنش" : "Time and room not announced");
      return '<div class="pl-row"><span class="pl-date">' + esc(T(e.day)) + '</span>' +
        '<span class="pl-main"><b>' + esc(nm) + '</b><span>' + esc(when.join(" · ")) + '</span></span>' +
        '<span class="pl-state' + (listed ? " ok" : "") + '">' + esc(state) + '</span></div>';
    }).join("");
    return '<div class="card plist"><div class="pl-head">' +
      '<h3>' + (ar ? "كل العملي" : "All practicals") + '</h3></div>' + body + '</div>';
  }

  function viewExams() {
    var ar = L() === "ar", list = D.exams[st.tab] || D.exams.practical;
    var nowMs = Date.now();
    /* the next exam sits above the tabs, whichever tab is open: a visitor should
       never have to guess which tab holds the exam that is actually coming */
    var nxAny = null;
    D.exams.practical.concat(D.exams.final).forEach(function (e) {
      var cm = committeeFor(e), t = examDateTime(e, cm).getTime();
      if (examEndMs(e, cm) <= nowMs) return;
      if (!nxAny || t < nxAny.t) nxAny = { e: e, cm: cm, t: t, k: D.exams.practical.indexOf(e) > -1 ? "practical" : "final" };
    });
    var strip = nxAny ? '<button type="button" class="card next-strip" data-tab="' + nxAny.k + '">' +
      '<span class="ns-k">' + (ar ? "امتحانك الجاي" : "YOUR NEXT EXAM") + "</span>" +
      '<span class="ns-main"><b>' + esc(T(nxAny.e.name)) + "</b><span>" + esc(T(nxAny.e.day)) + "</span></span>" +
      '<span class="ns-when">' + leftFor(nxAny.t, !!(nxAny.cm || timeKnown(nxAny.e)), ar) + "</span></button>" : "";
    function endOf(x) { return examEndMs(x, committeeFor(x)); }
    list = list.slice().sort(function (x, y) {
      var ex = endOf(x), ey = endOf(y), px = ex <= nowMs, py = ey <= nowMs;
      if (px !== py) return px ? 1 : -1;
      return px ? (ey - ex) : (ex - ey);
    });
    /* one exam is "the next one" across the whole site, not once per tab: the
       home card names it, and only that card here wears the same badge */
    var gNext = nextExam(ar), gWhen = gNext ? gNext.date : null;
    var cards = list.map(function (e, idx) {
      var cm = committeeFor(e);
      var c = cdExam(e, cm), past = endOf(e) <= nowMs, next = !!gWhen && e.date === gWhen;
      var badge = past ? (ar ? "مكتمل" : "Done") : next ? (ar ? "الجاي" : "Next up") : (ar ? "قادم" : "Upcoming");
      var label = next ? (ar ? "الوقت للامتحان" : "Time to exam") : (ar ? "لحد تاريخ الامتحان" : "Until exam date");
      var showTime = cm ? ("<bdi>" + rangeText(cm.start, cm.end) + "</bdi>") : "<bdi>" + T(e.time) + "</bdi>";
      var showRoom = cm ? ((ar ? "معمل " : "Lab ") + cm.lab) : T(e.room);
      var showSeat = cm ? String(cm.n) : (signedIn() ? e.seat : null);
      /* an exam whose time and room are not out yet: the card says the day once and
         says plainly that the rest is still unannounced, instead of a day countdown
         sitting next to "not announced" */
      var timeUnknown = !cm && !timeKnown(e);
      var roomUnknown = !cm && /متعلنش|not announced/i.test(String((e.room && e.room.en) || ""));

      var facts;
      if (timeUnknown && roomUnknown) {
        facts = '<div class="facts"><div class="fact" style="grid-column:1/-1"><div class="lbl">' + I.clock + " " + (ar ? "الوقت والقاعة" : "Time and room") + '</div><b>' + (ar ? "لسه متعلنش" : "Not announced yet") + "</b></div>" +
          (showSeat ? '<div class="fact"><div class="lbl">' + I.seat + " " + (ar ? "المقعد" : "Seat") + "</div><b>" + showSeat + "</b></div>" : "") + "</div>";
      } else {
        facts = '<div class="facts">' +
          '<div class="fact"><div class="lbl">' + I.clock + " " + (ar ? "الوقت" : "Time") + "</div><b>" + showTime + "</b></div>" +
          '<div class="fact"><div class="lbl">' + I.pin + " " + (ar ? "المعمل" : "Room / lab") + "</div><b>" + showRoom + "</b></div>" +
          (showSeat ? '<div class="fact"><div class="lbl">' + I.seat + " " + (ar ? "المقعد" : "Seat") + "</div><b>" + showSeat + "</b></div>" : "") +
          "</div>";
      }
      if (e.subjId === "os" && !past) facts += '<div class="cm-line oral-line">' + oralLine(ar) + "</div>";
      if (cm) facts += '<div class="cm-line">' + (ar ? "مقعدك في الامتحان: معمل " : "Your committee from the list: Lab ") + cm.lab + " · " + (ar ? "رقم " : "No. ") + cm.n + " · " + rangeText(cm.start, cm.end) + "</div>";
      else if (e.listKey && signedIn()) facts += '<div class="cm-line muted">' + (ar ? "اختار اسمك من كشف المقاعد فوق عشان تشوف مقعدك في الامتحان ده." : "Pick your name in the seating list above to see your seat for this exam.") + "</div>";
      else if (e.listKey) facts += '<div class="cm-line muted">' + (ar ? "كشف المقاعد للطلبة المسجّلين — سجّل دخولك وشوف مقعدك." : "The seating list is for signed-in students — sign in to see your seat.") + "</div>";
      else if (timeUnknown) facts += '<div class="cm-line muted">' + (ar ? "أول ما الوقت والقاعة ينزلوا هيظهروا هنا على الكارت." : "Once the time and room are announced they show up here on this card.") + "</div>";
      return '<div class="card exam' + (past ? " done" : next ? " next" : "") + '">' +
        '<div class="top"><span class="date">' + I.cal + " " + T(e.day) + '</span><span class="badge">' + badge + "</span></div>" +
        "<h3>" + nameHTML(T(e.name)) + "</h3>" +
        (timeUnknown && !past ? '<div class="countdown">' + I.clock + " " + (ar ? "الامتحان" : "Exam") + '<span class="v">' + leftFor(examDateTime(e, cm).getTime(), false, ar) + "</span></div>" : "") +
        (!timeUnknown && c ? (function () {
          var showH = !!(cm || timeKnown(e));
          var bits = [];
          function unit(n, kind) {
            var w = countWord(n, kind, ar);
            if (ar && n === 1) return "<span>" + w + "</span>";
            return "<b>" + digits(n) + "</b><span>" + w + "</span>";
          }
          /* under twenty-four hours the day word lies: fourteen hours left is not
             "a day", and on exam eve the hours are what he needs */
          if (c.d > 0 && c.mi >= 1440) bits.push(unit(c.d, "day"));
          else if (showH) {
            if (c.h > 0) {
              bits.push(unit(c.h, "hr"));
              if (c.m > 0) bits.push(unit(c.m, "min"));
            } else bits.push(unit(Math.max(1, c.mi), "min"));
          }
          return '<div class="countdown">' + I.clock + " " + label + '<span class="v">' + bits.join(ar ? '<em class="cnt-and">و</em>' : "") + "</span></div>";
        })() : "") +
        facts + "</div>";
    }).join("");
    return '<h1 class="h">' + (ar ? "جدول الامتحانات" : "Exam schedule") + "</h1>" +
      '<p class="sub">' + (ar ? "مواعيد العملي والنهائي، مع عدّاد مباشر بتوقيت القاهرة." : "Practical and final dates, with a live countdown in Cairo time.") + "</p>" +
      strip + '<div class="tabs"><button class="tab' + (st.tab === "practical" ? " on" : "") + '" data-tab="practical">' + (ar ? "العملي" : "Practicals") + '<span class="pill">' + D.exams.practical.length + '</span></button><button class="tab' + (st.tab === "final" ? " on" : "") + '" data-tab="final">' + (ar ? "النهائي" : "Finals") + '<span class="pill">' + D.exams.final.length + "</span></button></div>" +
      (signedIn() ? whoCard(ar) : "") +
      '<div class="list-surface exam-grid">' + cards + "</div>" +
      (signedIn() ? "" : whoCard(ar));
  }

  function viewModels() {
    var ar = L() === "ar", m = D.models[st.model] || D.models.m8, step = m.steps[st.step] || m.steps[0];
    var tabs = ["m8", "m9"].map(function (k) {
      return '<button class="model-tab' + (k === st.model ? " on" : "") + '" data-model="' + k + '"><b>MODEL ' + D.models[k].n + "</b>" + T(D.models[k].name) + "</button>";
    }).join("");
    var reqs = m.reqs.map(function (r) { return '<div class="req"><span class="ck">' + I.check + "</span>" + T(r) + "</div>"; }).join("");
    var steps = m.steps.map(function (s, i) {
      return '<button class="step' + (i === st.step ? " on" : "") + (st.done[st.model][i] ? " done" : "") + '" data-step="' + i + '"><span class="n">' + (st.done[st.model][i] ? "✓" : i + 1) + "</span>" + T(s.name) + "</button>";
    }).join("");
    var lines = step.lines.map(function (ln, i) {
      return '<div class="cline' + (i === 0 ? " on" : "") + '" data-line="' + i + '"><span class="ln">' + pad(i + 1) + '</span><span class="ct">' + hi(ln.t) + "</span></div>";
    }).join("");
    var first = step.lines[0];
    var segs = m.steps.map(function (s, i) { return '<i class="' + (i <= st.step ? "on" : "") + '"></i>'; }).join("");
    return m.n + "</div>" +
      '<div class="row" style="justify-content:space-between;align-items:flex-start"><div><h1 class="h">' + T(m.name) + '</h1><p class="sub">' + (ar ? "حلّها خطوة بخطوة. افهم كل سطر." : "Solve it step by step. Understand every line.") + '</p></div><span class="tag-green">' + m.tool + "</span></div>" +
      '<div class="model-tabs">' + tabs + "</div>" +
      '<div class="split split-model">' +
      "<div>" +
      '<div class="card task-card"><div class="lbl">' + I.info + " " + (ar ? "المطلوب" : "The task") + '</div><blockquote>' + T(m.task) + '</blockquote><div class="by">' + T(m.by) + "</div></div>" +
      '<div class="section-head"><h2>' + (ar ? "المتطلبات" : "Requirements") + '</h2><span class="meta">' + m.reqs.length + (ar ? " بنود" : " items") + "</span></div>" +
      '<div class="reqs">' + reqs + "</div>" +
      '<div class="section-head"><h2>' + (ar ? "امشي في الحل" : "Walk through the solution") + "</h2><span class=\"meta\">" + pad(st.step + 1) + " / " + pad(m.steps.length) + "</span></div>" +
      '<div class="steps">' + steps + "</div>" +
      '<h3 style="font-size:14px;font-weight:500">' + T(step.name) + '</h3><p class="sub" style="margin-bottom:var(--s3)">' + T(step.sub) + "</p>" +
      '<div class="code-wrap" style="grid-template-columns:minmax(0,1fr)"><div class="pane"><div class="pane-head"><span class="fname">' + I.file + " " + step.file + '</span><span class="right">' + (ar ? "اضغط على أي سطر تعرف وظيفته" : "Click any code line to learn what it does") + '</span></div><div class="code">' + lines + "</div></div></div>" +
      '<div class="explain" id="explain"><span class="ico">' + I.info + '</span><div><h4>' + (ar ? "السطر " : "Line ") + pad(1) + "</h4><p>" + T(first.ex) + '</p><div class="why">' + T(first.why) + "</div></div></div>" +
      '<div class="pager"><button class="btn btn-sm" id="prevStep" ' + (st.step === 0 ? "disabled" : "") + ">" + I.chevL + " " + (ar ? "الخطوة السابقة" : "Previous step") + '</button><button class="btn btn-primary btn-sm right" id="nextStep">' + (st.step === m.steps.length - 1 ? (ar ? "خلّصت الموديل" : "Finish model") : (ar ? "الخطوة الجاية" : "Next step")) + " " + I.chev + "</button></div>" +
      "</div>" +
      '<div class="stack">' +
      '<div class="card side-card"><div class="lbl">' + (ar ? "معاينة نهائية" : "Final preview") + '<span class="live"><i class="dot"></i>LIVE</span></div>' +
      '<div class="browser"><div class="bar-top"><div class="dots"><i></i><i></i><i></i></div><span class="url">' + (ar ? "mnu.study" : "mnu.study") + '.local</span><span class="chev">' + I.ext + '</span></div><div class="screen">' + m.preview + "</div></div></div>" +
      '<div class="focus"><span class="ico">' + I.bulb + '</span><div><h4>' + (ar ? "تركيز الامتحان" : "Exam focus") + "</h4><p>" + T(m.focus) + "</p></div></div>" +
      '<div class="card side-card"><div class="lbl">' + (ar ? "تقدّم الموديل" : "Model progress") + '</div><div class="segs">' + segs + '</div><div class="tiny muted" style="margin-top:var(--s2)">' + (st.step + 1) + (ar ? " من " : " of ") + m.steps.length + (ar ? " خطوات" : " steps") + "</div></div>" +
      "</div></div>";
  }

  function viewLab() {
    var ar = L() === "ar", id = defaultLabLang(), spec = langSpec(id);
    if (!st.lab) st.lab = { html: D.lab.html, css: D.lab.css };
    var tabs = LAB_LANGS.map(function (l) {
      return '<button class="lang-tab' + (l.id === id ? " on" : "") + '" data-lang="' + l.id + '"><bdi>' + l.label + "</bdi></button>";
    }).join("");
    var isHtml = id === "html";
    var code = labCode(id);
    var gutter = code.split("\n").map(function (_, i) { return i + 1; }).join("<br>");
    var edTabs = isHtml
      ? '<div class="ed-tabs"><button class="ed-tab' + (st.labTab === "html" ? " on" : "") + '" data-labtab="html">index.html</button><button class="ed-tab' + (st.labTab === "css" ? " on" : "") + '" data-labtab="css">style.css</button></div>'
      : '<div class="ed-tabs"><span class="ed-tab on">' + spec.file + "</span></div>";
    var right = isHtml
      ? '<div class="preview-col"><div class="pv"><div class="pv-top"><div class="dots"><i></i><i></i><i></i></div><span class="url">localhost:3000</span><button class="icon-btn" style="width:22px;height:22px;border:0;background:none" id="reloadPv">' + I.refresh + '</button></div><iframe class="pv-frame" id="pvFrame" sandbox="allow-same-origin"></iframe><div class="pv-foot"><i class="dot"></i>' + (ar ? "معاينة" : "Preview") + '<span class="right">' + I.check + " " + (ar ? "صحّح شغلي" : "Check my work") + "</span></div></div>" +
        '<div class="checks" id="checks"></div>' +
        '<div class="out" id="labOut"><div class="out-note">' + (ar ? "المعاينة على الشمال بتستخدم HTML و CSS بتوعك." : "The preview on the right uses your own HTML and CSS.") + "</div></div></div>"
      : '<div class="preview-col"><div class="out tall" id="labOut"><div class="out-note">' + (ar ? "اضغط تشغيل عشان تشوف الناتج الحقيقي." : "Press Run to see the real output.") + "</div></div>" +
        (id === "sql" ? '<div class="note warn">' + I.info + " " + (ar ? "ده SQLite شغّال في المتصفح، مش SQL Server بتاع الكورس. الـ SQL الأساسي زي ما هو، بس أنواع البيانات وبعض الدوال مختلفة." : "This is SQLite running in your browser, not the SQL Server your course uses. Core SQL is the same, but data types and some functions differ.") + "</div>" : "") +
        "</div>";
    return '<div class="lab-head"><div><h1 class="h">' + (ar ? "اكتب، شغّل، وشوف الناتج." : "Write it, run it, see the output.") + '</h1><p class="sub">' + (ar ? "اكتب الكود وشغّله وشوف نتيجة الفحوصات. لو الخدمة وقعت، الكود بتاعك بيفضل زي ما هو." : "Write the code, run it, and see the checks. If the service is down, your code stays exactly as you typed it.") + "</p></div>" +
      '<div class="actions"><button class="btn btn-sm ref-btn" id="labRefBtn">' + I.book + " " + (ar ? "المرجع" : "Reference") + '</button><button class="btn btn-sm" id="resetLab">' + I.refresh + " " + (ar ? "رجّع البداية" : "Reset code") + '</button><button class="btn btn-primary btn-sm" id="runLab">' + I.arrow + " " + (ar ? "شغّل" : "Run") + "</button></div></div>" +
      '<div class="lang-tabs">' + tabs + "</div>" +
      '<div class="lab-warn" id="labWarn"></div>' +
      '<div class="lab lab-with-ref">' +
      '<div class="editor"><div class="ed-top"><div class="dots"><i></i><i></i><i></i></div><span class="file">' + I.file + " " + spec.file + '</span><span class="right"><bdi>' + spec.label + "</bdi></span></div>" +
      edTabs +
      '<div class="ed-body"><div class="gutter" id="gutter">' + gutter + '</div><textarea class="code-area" id="codeArea" dir="ltr" spellcheck="false">' + esc(code) + "</textarea></div>" +
      '<div class="ed-status"><span id="labStatus">' + (ar ? "جاهز" : "Ready") + "</span><span>" + spec.label + '</span><span>UTF-8</span><span class="right" id="lnCount">Ln ' + code.split("\n").length + "</span></div></div>" +
      '<aside class="lab-ref" id="labRef"></aside>' +
      right + "</div>" +
      '<div class="note">' + I.code + " " + (ar ? "C++ و C# و JavaScript بيتشغلوا على Wandbox (مجاني، بدون مفتاح). SQL بيشتغل بـ SQLite جوه المتصفح." : "C++, C# and JavaScript compile and run on Wandbox (free, no key). SQL runs in the browser with SQLite.") + "</div>";
  }



  /* a section named only by its number says which file it is instead */
  function sectionFileLabel(x) {
    var f = String(x.pdf || x.sum || "").split("/").pop();
    try { f = decodeURIComponent(f); } catch (e) {}
    f = f.replace(/\.[a-z0-9]+$/i, "").replace(/[_%]+/g, " ").replace(/\s+/g, " ").trim();
    return f ? esc(f) : String(x.title || "");
  }

  /* The OS oral, as his class announcement put it: three named lectures, the
     question bank, and true/false in place of multiple choice. */
  var OS_ORAL = {
    ar: "الامتحان جزئين: العملي على السكاشن، والشفوي على محاضرة Threads ومحاضرة CPU Scheduling ومحاضرة Process Synchronization. بنك الأسئلة هو اللي بيتذاكر، والاختيارات ممكن تيجي صح وغلط.",
    en: "The exam has two parts: the practical on the sections, and the oral on Threads, CPU Scheduling and Process Synchronization. The question bank is what to study, and the choices may come as true/false."
  };

  function oralLine(ar) {
    var w = examDayWord(ar);
    if (ar) return w + " " + OS_ORAL.ar;
    return w + " " + OS_ORAL.en.replace(/^The /, "");
  }

  /* the practical is behind him the moment its end time passes, not when the next
     day starts: from then on the subject page stops telling him to revise it */
  function osPracDone() {
    var s = subjById("os"), e = s ? practicalExam(s) : null;
    return !!(e && examEndMs(e, committeeFor(e)) <= Date.now());
  }
  function osFinalExam() {
    var s = subjById("os");
    return s ? examOf(s, "final") : null;
  }
  /* the seating list is for a sitting he has not sat yet: it goes away once every
     OS practical on the schedule is behind him, and comes back if another is added */
  function osSeatLive() {
    return D.exams.practical.some(function (e) {
      return subjForExam(e) === "os" && examEndMs(e, committeeFor(e)) > Date.now();
    });
  }
  /* before the paper: the day-word card and the brief. After it: one quiet card
     that says it is done and points at the final. */
  function osFocusCards(ar) {
    if (osPracDone()) {
      var fin = osFinalExam(), when = fin ? T(fin.day) : "";
      return '<div class="card os-done">' +
        '<span class="od-k">' + (ar ? "العملي خلص" : "THE PRACTICAL IS DONE") + "</span>" +
        "<b>" + (ar ? "اللي جاي: النظري" + (when ? " — " + when : "") : "Next up: the final" + (when ? " — " + when : "")) + "</b>" +
        '<div class="od-links">' +
          '<a href="/study-hub/mnu/files/os/os-practical-doctor-list.html?v=6">' + (ar ? "قايمة العملي ↗" : "The practical list ↗") + "</a>" +
          '<a href="/study-hub/mnu/files/os/os-question-bank-6-8.html">' + (ar ? "بنك الأسئلة — 84 سؤال ↗" : "The question bank — 84 questions ↗") + "</a>" +
        "</div></div>";
    }
    return '<a class="card focus-list" href="/study-hub/mnu/files/os/os-practical-doctor-list.html?v=6">' +
      '<span class="fl-k">' + (ar ? "امتحان " + examDayWord(true) + " · من كلام الدكتور" : examDayWord(false).toUpperCase() + " EXAM · WHAT THE DOCTOR SAID") + "</span>" +
      "<b>" + (ar ? "العملي — اللي الدكتور قال عليه" : "The practical — what the doctor named") + "</b>" +
      '<span class="fl-topics">Process · Kill · File write/read · Thread · Semaphore · Paging</span>' +
      '<span class="fl-go">' + (ar ? "افتح الصفحة ↗" : "Open the page ↗") + "</span></a>" +
      '<div class="card oral-note"><span class="on-k">' + (ar ? "امتحان " + examDayWord(true) : examDayWord(false).toUpperCase() + " EXAM") + "</span><p>" + oralLine(ar) + "</p></div>";
  }

  function viewSubject(id) {
    var ar = L() === "ar", s = D.subjects.filter(function (x) { return x.id === id; })[0];
    if (!s) return viewHome();
    var c = contentOf(s), L2 = c.lectures, S = c.sections;
    /* a finished lecture or section shrinks to one quiet line with a way back
       into the file, so the list he still has to do stays the thing he sees */
    var lecOpen = [], lecDone = [], secOpen = [], secDone = [];
    L2.forEach(function (l) {
      var links = "";
      var lk = ' data-lec="' + s.id + '|L|' + l.n + '"';
      if (l.pdf) links += '<a class="btn btn-sm"' + lk + ' href="' + l.pdf + '" target="_blank" rel="noopener">PDF</a>';
      if (l.sum) links += '<a class="btn btn-sm lec-sum"' + lk + ' href="' + l.sum + '" target="_blank" rel="noopener">' + (ar ? "ملخص المحاضرة" : "Summary") + "</a>";
      var lt = l.title || (ar ? "محاضرة " : "Lecture ") + numText(l.n, ar);
      var lno = lecNo(l);
      var lkl = lno ? (ar ? "محاضرة " : "LECTURE ") + "<bdi>" + numText(lno, ar) + "</bdi>" : "";
      if (isMarked(s.id, "L", l.n)) {
        var lrev = l.pdf || l.sum || "";
        var lrow = '<span class="ld-t"><bdi>' + lt + "</bdi></span>" +
          (lno ? '<span class="ld-k">' + (ar ? "محاضرة " : "LECTURE ") + numText(lno, ar) + "</span>" : "");
        lecDone.push('<div class="lec-done">' +
          (lrev ? '<a class="ld-main"' + lk + ' href="' + lrev + '" target="_blank" rel="noopener">' + lrow + "</a>" : '<span class="ld-main">' + lrow + "</span>") +
          markBtn(s.id, "L", l.n, ar) + "</div>");
      } else {
        lecOpen.push('<div class="lec-row">' + (lkl ? '<span class="lr-k">' + lkl + "</span>" : "") +
          '<span class="lr-t"><bdi>' + lt + "</bdi></span>" +
          '<span class="lr-links">' + links + (l.sum ? "" : '<span class="lr-none">' + (ar ? "الملخص لسه مش موجود" : "Summary not up yet") + "</span>") + "</span>" +
          markBtn(s.id, "L", l.n, ar) + "</div>");
      }
    });
    S.forEach(function (x) {
      var links = "";
      var sk = ' data-lec="' + s.id + '|S|' + x.n + '"';
      if (x.pdf) links += '<a class="btn btn-sm"' + sk + ' href="' + x.pdf + '" target="_blank" rel="noopener">PDF</a>';
      if (x.sum) links += '<a class="btn btn-sm lec-sum"' + sk + ' href="' + x.sum + '" target="_blank" rel="noopener">' + (ar ? "ملخص السكشن" : "Summary") + "</a>";
      var skl = (ar ? "سكشن " : "SECTION ") + pad(x.n);
      if (isMarked(s.id, "S", x.n)) {
        var srev = x.pdf || x.sum || "";
        var srow = '<span class="ld-t"><bdi>' + x.title + "</bdi></span>" +
          '<span class="ld-k">' + (ar ? "سكشن " : "SECTION ") + pad(x.n) + "</span>";
        secDone.push('<div class="lec-done">' +
          (srev ? '<a class="ld-main"' + sk + ' href="' + srev + '" target="_blank" rel="noopener">' + srow + "</a>" : '<span class="ld-main">' + srow + "</span>") +
          markBtn(s.id, "S", x.n, ar) + "</div>");
      } else {
        var genericTitle = /^(section|lab)\s*\d+$/i.test(String(x.title || "").trim());
        var secTitle = genericTitle ? sectionFileLabel(x) : x.title;
        secOpen.push('<div class="lec-row"><span class="lr-k">' + skl + '</span>' +
          '<span class="lr-t"><bdi>' + secTitle + "</bdi></span>" +
          '<span class="lr-links">' + links + (x.sum ? "" : '<span class="lr-none">' + (ar ? "الملخص لسه مش موجود" : "Summary not up yet") + "</span>") + "</span>" +
          markBtn(s.id, "S", x.n, ar) + "</div>");
      }
    });
    function doneBox(rows, kind, ar, total) {
      if (!rows.length) return "";
      /* the list starts open: a student should not have to open a row to find the
         lectures, and the row counts what is ticked instead of calling it done */
      var openD = st["doneOpen" + kind] !== false;
      var tot = total || rows.length, all = rows.length >= tot;
      var noun = countWord(tot, kind === "L" ? "lec" : "sec", true);
      var ticked = ar ? ("خلصت " + digits(rows.length) + " من " + digits(tot) + " " + noun)
        : (digits(rows.length) + " of " + digits(tot) + (kind === "L" ? (tot === 1 ? " lecture" : " lectures") : (tot === 1 ? " section" : " sections")) + " done");
      /* the tick only rides along when every one of them is ticked: the row counts
         what is done, it never claims the whole thing is finished when it is not */
      return '<div class="lec-done-box">' +
        '<button type="button" class="lec-done-head" data-done-toggle="' + kind + '" aria-expanded="' + (openD ? "true" : "false") + '">' +
          (all ? '<span class="ldh-i">' + I.check + "</span>" : "") +
          '<span class="ldh-t">' + ticked + "</span>" +
          '<span class="ldh-x">' + (openD ? (ar ? "اخفي" : "Hide") : (ar ? "اعرض" : "Show")) + "</span>" +
          '<span class="chev' + (openD ? " up" : "") + '">' + I.chev + "</span></button>" +
        (openD ? '<div class="lec-done-list">' + rows.join("") + "</div>" : "") +
        "</div>";
    }
    var A = (typeof SUBJ_ASSETS !== "undefined" && SUBJ_ASSETS[s.id]) || { sections: [], solutions: [], other: [] };
    /* the same two numbers the subject shows in the app's own list and on the
       root site: lecture rows, and every file this page links for the subject */
    var filesTotal = 0;
    L2.forEach(function (l) { filesTotal += (l.pdf ? 1 : 0) + (l.sum ? 1 : 0); });
    S.forEach(function (x) { filesTotal += (x.pdf ? 1 : 0) + (x.sum ? 1 : 0); });
    ["sections", "solutions", "other", "extra"].forEach(function (k) { filesTotal += (A[k] || []).length; });
    var lectLabel = count(L2.length, "lec", ar) + " · " + count(filesTotal, "file", ar);
    function assetGroup(key, title) {
      var list = A[key] || [];
      if (!list.length) return "";
      return '<div class="section-head"><h2>' + title + '</h2><span class="meta">' + (ar ? count(list.length, "file", true) : digits(list.length) + (list.length === 1 ? " item" : " items")) + "</span></div>" +
        '<div class="grid-3">' + list.map(function (x) {
          var isPdf = /\.pdf$/i.test(x.n), k = kindOf(x.n), isTxt = /\.txt$/i.test(x.n);
          var href = isTxt ? "text.html?f=" + encodeURIComponent(String(x.u).replace("/study-hub/mnu/", "")) : x.u;
          var bits = [ar ? k[0] : k[1]];
          if (x.s) bits.push(bytes(x.s, ar));
          if (x.p) bits.push(count(x.p, "page", ar));
          if (k[2]) bits.push(ar ? "ينزّل" : "downloads");
          return '<a class="card extra-card" href="' + href + '" target="_blank" rel="noopener"' + (k[2] && !isTxt ? " download" : "") + ">" +
            "<span><b><bdi>" + esc(x.n) + "</bdi></b><i>" + bits.map(function (t) { return "<bdi>" + esc(t) + "</bdi>"; }).join(" · ") + "</i></span></a>";
        }).join("") + "</div>";
    }
    /* the Database page is read the night before the practical: the one file that
       gathers everything goes first, above the lectures, not at the bottom */
    var pinnedBlock = s.id === "db" ? assetGroup("other", ar ? "ملخصات وصفحات وأدوات" : "SUMMARIES & PAGES") : "";
    var extrasBlock = assetGroup("sections", ar ? "أسئلة السكاشن وملفاتها" : "SECTION QUESTIONS & FILES") +
      assetGroup("solutions", ar ? "الحلول والموديلات" : "SOLUTIONS & MODELS") +
      assetGroup("extra", ar ? "قراءة إضافية" : "EXTRA READING") +
      (s.id === "db" ? "" : assetGroup("other", ar ? "ملخصات وصفحات وأدوات" : "SUMMARIES & PAGES"));
    /* section questions can live as loose files with no section rows behind them;
       the empty-state line is only true when neither exists */
    var secFiles = (A.sections || []).length;
    var secBlock = (S.length || secFiles)
      ? (secOpen.length ? '<div class="list-surface">' + secOpen.join("") + "</div>" : "") + (S.length ? doneBox(secDone, "S", ar, S.length) : "")
      : '<div class="card empty-note">' + I.info + "<p>" + (ar ? "مفيش ملفات سكشن للمادة دي على الموقع لحد دلوقتي." : "No section files for this subject on the hub yet.") + "</p></div>";
    var lecBlock = L2.length
      ? (lecOpen.length ? '<div class="list-surface">' + lecOpen.join("") + "</div>" : "") + doneBox(lecDone, "L", ar, L2.length)
      : '<div class="card empty-note">' + I.info + "<p>" + (ar ? "مفيش محاضرات مرفوعة للمادة دي." : "No lecture files for this subject yet.") + "</p></div>";
    return '<h1 class="h">' + T(s.name) + "</h1>" +
      '<p class="sub">' + lectLabel + (S.length ? " · " + count(S.length, "sec", ar) : "") + (examStatus(s) ? " · " + exTag(s, ar) : "") + "</p>" +
      '<div class="subj-actions"><button class="btn btn-sm" data-labfor="' + s.id + '">' + I.code + " " + (ar ? "جرّب كود في المعمل" : "Practice in the coding lab") + "</button>" +
        (s.id === "prog2" ? '<button class="btn btn-sm" data-go="quiz">' + (ar ? "امتحن نفسك · " + ((window.MNU_QUIZ_MCQ || []).length) + " سؤال" : "Test yourself · " + ((window.MNU_QUIZ_MCQ || []).length) + " questions") + "</button>" +
          '<button class="btn btn-sm" data-go="models">' + I.layers + " " + (ar ? "موديلات الامتحان" : "Exam models") + "</button>" +
          '<button class="btn btn-sm" data-go="web">' + I.code + " " + (ar ? "برمجة الويب العملي" : "Web practical") + "</button>" +
          '<button class="btn btn-sm" data-go="concepts">' + I.book + " HTML &amp; CSS</button>" : "") + "</div>" +
      (s.id === "os" ? osFocusCards(ar) : "") +
      (s.id === "oop" ? '<a class="card focus-list" href="/study-hub/mnu/files/oop/oop-practical-programs.html">' +
        '<span class="fl-k">' + (ar ? "العملي · من كل المحاضرات" : "THE PRACTICAL · FROM ALL THE LECTURES") + "</span>" +
        "<b>" + (ar ? "برامج العملي — 66 برنامج" : "The practical programs — 66 programs") + "</b>" +
        '<span class="fl-topics">Structures · Classes · Constructors · Inheritance · Polymorphism</span>' +
        '<span class="fl-go">' + (ar ? "افتح الصفحة ↗" : "Open the page ↗") + "</span></a>" : "") +
      (s.id === "os" ? '<a class="card doc-site" href="https://ali-aahmed.github.io/OperatingSystemsLab/" target="_blank" rel="noopener">' +
        '<span class="ds-k">' + (ar ? "موقع الدكتور" : "THE DOCTOR'S SITE") + "</span>" +
        "<b>" + (ar ? "مراجعة نظم التشغيل — شرح تفاعلي وبنك أسئلة لكل محاضرة" : "Operating Systems review — interactive explainers and a question bank per lecture") + "</b>" +
        '<span class="ds-go">' + (ar ? "افتح الموقع ↗" : "Open the site ↗") + "</span></a>" : "") +
      '<div class="card prog"><div class="prog-line"><b>' + (ar
        ? "خلصت " + digits(doneOf(s)) + " من " + digits(L2.length + S.length) + " — " + digits(L2.length) + " ملفات محاضرات و" + digits(S.length) + " سكاشن"
        : digits(doneOf(s)) + " of " + digits(L2.length + S.length) + " done — " + digits(L2.length) + " lecture files and " + digits(S.length) + (S.length === 1 ? " section" : " sections")) + '</b></div><div class="bar"><i style="width:' + pctOf(s) + '%"></i></div></div>' +
      subjTip(s, ar) +
      pinnedBlock +
      '<div class="section-head"><h2>' + (ar ? "المحاضرات" : "LECTURES") + "</h2></div>" + lecBlock +
      (s.id === "os" ? '<a class="card bank-link" href="/study-hub/mnu/files/os/os-question-bank-6-8.html">' +
        '<span class="bl-k">' + (ar ? "بنك أسئلة الدكتور" : "THE DOCTOR'S QUESTION BANK") + "</span>" +
        "<b>" + (ar ? "الشفوي — 84 سؤال بالتوضيح" : "The oral — 84 questions with explanations") + "</b>" +
        '<span class="bl-topics">Threads · CPU Scheduling · Process Synchronization</span>' +
        '<span class="bl-go">' + (ar ? "ذاكر الأسئلة ↗" : "Practise the questions ↗") + "</span></a>" : "") +
      (s.id === "os" && osSeatLive() ? '<a class="card bank-link seat-link" href="/study-hub/mnu/files/os/os-practical-seating.html?v=2">' +
        '<span class="bl-k">' + (ar ? "كشف الجلوس" : "SEATING") + "</span>" +
        "<b>" + (ar ? "دور على اسمك في كشف العملي — 20 معمل" : "Find your seat in the practical list — 20 labs") + "</b>" +
        '<span class="bl-topics">Lab 5-8 · 9:00 to 3:30 · 23 Dec</span>' +
        '<span class="bl-go">' + (ar ? "افتح الكشف ↗" : "Open the list ↗") + "</span></a>" : "") +
      '<div class="section-head"><h2>' + (ar ? "السكاشن" : "SECTIONS") + "</h2></div>" + secBlock +
      extrasBlock;
  }

  /* ---------- lab behaviour ---------- */
  function renderChecks(result) {
    var ar = L() === "ar", box = document.getElementById("checks");
    if (!box) return;
    var rows = D.checks.map(function (c) {
      var ok = result ? c.test(st.lab) : null;
      return '<div class="check-row ' + (ok === null ? "" : ok ? "ok" : "no") + '"><span class="st">' + (ok === null ? "" : ok ? I.check : I.x) + "</span>" + T(c) + "</div>";
    }).join("");
    var passed = result ? D.checks.filter(function (c) { return c.test(st.lab); }).length : 0;
    if (result && passed === D.checks.length && window.MNU_XP_LAB_PASS) { try { window.MNU_XP_LAB_PASS(String(st.lab.html || "") + "\u0000" + String(st.lab.css || "")); } catch (e) {} }
    box.innerHTML = '<div class="head">' + I.check + " " + (ar ? "المتطلبات" : "Requirements") + "<b>" + (result ? passed + " / " + D.checks.length : (ar ? "لسه مااتفحصتش" : "not checked yet")) + "</b></div>" + rows;
  }
  function updatePreview() {
    var f = document.getElementById("pvFrame");
    if (!f) return;
    var html = st.lab.html.replace(/<link[^>]*stylesheet[^>]*>/i, "<style>" + st.lab.css + "</style>");
    f.srcdoc = html;
  }
  function wireLab() {
    var ta = document.getElementById("codeArea");
    if (!ta) return;
    var id = defaultLabLang(), isHtml = id === "html";
    ta.value = labCode(id);
    ta.oninput = function () { labSync(ta.value, id, isHtml); };
    ta.onkeydown = function (e) {
      if (e.key === "Tab") {
        e.preventDefault();
        var s2 = ta.selectionStart, en = ta.selectionEnd;
        ta.value = ta.value.slice(0, s2) + "  " + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = s2 + 2;
        ta.oninput();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); }
    };
    ta.onscroll = function () { var g = document.getElementById("gutter"); if (g) g.scrollTop = ta.scrollTop; };
    if (isHtml) { updatePreview(); renderChecks(false); }
    mountLabKit(id, ta, isHtml);
  }
  function labSync(v, id, isHtml) {
    setLabCode(id, v);
    var g = document.getElementById("gutter");
    if (g) g.innerHTML = v.split("\n").map(function (_, i) { return i + 1; }).join("<br>");
    var lc = document.getElementById("lnCount");
    if (lc) lc.textContent = "Ln " + v.split("\n").length;
    if (isHtml) { updatePreview(); renderChecks(false); }
  }
  /* reference panel + autocomplete + pre-run checks: labkit.js, loaded on first lab open */
  var LABKIT_P = null;
  function mountLabKit(id, ta, isHtml) {
    if (!LABKIT_P) LABKIT_P = new Promise(function (res) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "labkit.css?v=4"; document.head.appendChild(l);
      var s2 = document.createElement("script"); s2.src = "labkit.js?v=2"; s2.onload = res; s2.onerror = res; document.head.appendChild(s2);
    });
    LABKIT_P.then(function () {
      if (!window.MNU_LABKIT || !document.getElementById("codeArea")) return;
      var spec = langSpec(id);
      window.MNU_LABKIT.mount({ lang: id, langTab: st.labTab, isAr: L() === "ar",
        label: spec.label + (id === "html" ? " \u00b7 " + (st.labTab === "css" ? "style.css" : "index.html") : ""),
        code: labCode(id), starter: id === "html" ? (st.labTab === "css" ? D.lab.css : D.lab.html) : (spec.sample || ""),
        panel: document.getElementById("labRef"), warn: document.getElementById("labWarn"),
        editorBody: document.querySelector(".ed-body"), textarea: ta,
        sync: function (v) { labSync(v, id, isHtml); }, save: save });
    });
  }
  /* ---------- exam seating lists: parsed rows only, no guessing ---------- */
  /* Name normalisation: fold the Arabic presentation forms PDFs copy out,
     drop tashkeel, tatweel, bidi controls and zero-width marks, unify the
     alef / ya / ta-marbuta variants, then compare token by token. */
  function normAr(s) {
    var t = String(s == null ? "" : s);
    if (t.normalize) { try { t = t.normalize("NFKC"); } catch (e) {} }
    return t.toLowerCase()
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u00A0\u061C\u00AD]/g, " ")
      .replace(/[\u0622\u0623\u0625\u0671\u0672\u0673\u0675]/g, "\u0627")
      .replace(/[\u0649\u064A\u06CC]/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/\u0624/g, "\u0648")
      .replace(/\u0626/g, "\u064A")
      .replace(/[^\u0621-\u064A0-9a-z\s]/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  var AR2LAT = { "\u0627": "a", "\u0623": "a", "\u0625": "a", "\u0622": "a", "\u0671": "a", "\u0621": "", "\u0624": "u", "\u0626": "i",
    "\u0628": "b", "\u062A": "t", "\u062B": "th", "\u062C": "j", "\u062D": "h", "\u062E": "kh", "\u062F": "d", "\u0630": "dh",
    "\u0631": "r", "\u0632": "z", "\u0633": "s", "\u0634": "sh", "\u0635": "s", "\u0636": "d", "\u0637": "t", "\u0638": "z",
    "\u0639": "a", "\u063A": "gh", "\u0641": "f", "\u0642": "q", "\u0643": "k", "\u0644": "l", "\u0645": "m", "\u0646": "n",
    "\u0647": "h", "\u0629": "a", "\u0648": "u", "\u0649": "a", "\u064A": "i" };
  function arToLat(s) {
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (AR2LAT[c] !== undefined) out += AR2LAT[c];
      else if (/[a-z0-9]/i.test(c)) out += c;
    }
    return out;
  }
  /* one comparison key for both scripts: latin letters only, lower case, 3 -> a,
     doubled letters collapsed, vowels dropped. Never shown to anyone. */
  function soundKey(s) {
    var t = arToLat(normAr(s).replace(/\s+/g, "")).toLowerCase().replace(/[^a-z0-9]/g, "");
    t = t.replace(/3/g, "a").replace(/7/g, "h").replace(/2/g, "a")
      .replace(/ph/g, "f").replace(/x/g, "ks").replace(/[qc]/g, "k").replace(/j/g, "g")
      .replace(/(.)\1+/g, "$1").replace(/[aeiou]/g, "");
    return t;
  }
  function hasLatin(s) { return /[a-z]/i.test(s); }
  function hasArabic(s) { return /[\u0621-\u064A]/.test(s); }
  // Compare whole name parts, not substrings. An explicit alias cannot collide
  // with an unrelated name just because their vowel-free keys look alike.
  var LATIN_NAME_ALIASES = Object.create(null);
  [
    "أحمد|ahmed|ahmad",
    "محمد|mohamed|mohammed|mohammad|mohamad|muhammad|muhammed|muhamed|m7md",
    "محمود|mahmoud|mahmood|mahmud|mehmoud",
    "يوسف|youssef|yousuf|yousef|yusuf|yusef|youssif|yosef|yousseph",
    "ثروت|tharwat|sarwat|tharwet|sarwet|tharwath",
    "علي|ali|aly|3ali|3aly",
    "عمر|omar|umar|3omar",
    "عمرو|amr|amro|3amr|3amro",
    "مصطفى|mostafa|mustafa|moustafa",
    "إبراهيم|ibrahim|ebrahim|ibraheem",
    "خالد|khaled|khalid|5aled",
    "حسن|hassan|hasan",
    "حسين|hussein|hussain|husain|husein",
    "حسام|hossam|hussam|hosam|husam",
    "هشام|hesham|hisham",
    "يحيى|yehia|yehya|yahya",
    "أسامة|osama|usama|oussama",
    "إسماعيل|ismail|ismael|esmail",
    "براء|baraa|bara|baraah",
    "طاهر|taher|tahir",
    "أيمن|ayman|aiman|aimen|aymen",
    "إيمان|eman|iman|eiman",
    "فاطمة|fatma|fatima|fatmah",
    "شريف|sherif|sharif|shareef",
    "آلاء|alaa|ala'a|alaa'",
    "آية|aya|ayah|aaya",
    "مريم|mariam|maryam|meryem",
    "نور|nour|noor|nur",
    "عبد الله|عبدالله|abdallah|abdullah|abdellah|abd allah|abd el lah",
    "عبد الرحمن|عبدالرحمن|abdulrahman|abdurrahman|abdelrahman|abd el rahman|abd al rahman",
    "عبد الغني|عبدالغني|abdelghani|abdelghany|abdulghani|abd el ghani|abd el ghany",
    "عبد العزيز|عبدالعزيز|abdelaziz|abdulaziz|abdelazeez|abd el aziz|abd al aziz"
  ].forEach(function (group, i) {
    group.split("|").forEach(function (v) { LATIN_NAME_ALIASES[normAr(v.replace(/['’]/g, ""))] = "@" + i; });
  });
  function latinNameKeys(name) {
    var words = normAr(String(name).replace(/['’]/g, "")).split(" ").filter(function (w) { return w && !/^[0-9]+$/.test(w); });
    if (words.length > 12) return [];
    var keys = [];
    for (var i = 0; i < words.length; i++) {
      var length = Math.min(3, words.length - i);
      for (; length > 0; length--) {
        var alias = LATIN_NAME_ALIASES[words.slice(i, i + length).join(" ")];
        if (alias) { keys.push(alias); i += length - 1; break; }
      }
      if (!length) keys.push(soundKey(words[i]));
    }
    return keys;
  }
  function latinScore(query, name) {
    if (!query.length || query.some(function (k) { return k.length < 2; })) return 0;
    var words = latinNameKeys(name);
    var next = 0, first = -1, last = -1;
    for (var i = 0; i < words.length && next < query.length; i++) {
      if (words[i] === query[next]) { if (first < 0) first = i; last = i; next++; }
    }
    if (next !== query.length) return 0;
    if (query.length === words.length) return 1;
    if (first === 0 && last === query.length - 1) return 0.97;
    if (first === 0) return 0.94;
    if (last - first + 1 === query.length) return 0.92;
    return 0.9;
  }
  function nameTokens(s) {
    return normAr(s).split(" ").filter(function (t) { return t && !/^[0-9]+$/.test(t); });
  }
  function hasLists() { return signedIn() && typeof mnuHasSeats === "function" && mnuHasSeats(); }
  var seatsUid = null;
  var seatsRequest = null;
  function repaintSeats() {
    if (st.route !== "exams") return;
    var scroll = window.scrollY;
    render();
    window.scrollTo(0, scroll);
  }
  function ensureSeats() {
    if (!signedIn() || typeof mnuLoadSeats !== "function" || MNU_SEATS_STATE !== "idle") return;
    var request = mnuLoadSeats();
    seatsRequest = request;
    request.then(function () {
      if (seatsRequest !== request || !signedIn()) return;
      seatsRequest = null;
      repaintSeats();
    });
  }
  window.MNU_SEATS_AUTH_CHANGED = function (uid) {
    if (uid === seatsUid) return;
    seatsUid = uid;
    seatsRequest = null;
    st.whoQuery = "";
    st.whoPick = null;
    if (typeof mnuClearSeats === "function") mnuClearSeats();
    repaintSeats();
    ensureSeats();
  };
  function searchLists(q) {
    if (!hasLists()) return [];
    var toks = nameTokens(q);
    var qLatin = hasLatin(q) && !hasArabic(q);
    var qKeys = qLatin ? latinNameKeys(q) : null;
    if (!toks.length && !qKeys) return [];
    var byId = {};
    Object.keys(EXAM_LISTS).forEach(function (k) {
      var L2 = EXAM_LISTS[k];
      L2.blocks.forEach(function (b) {
        b.s.forEach(function (row) {
          var score;
          if (qLatin) { score = latinScore(qKeys, row[0]); }
          else {
            var nm = normAr(row[0]);
            var nt = nm.split(" ");
            var hit = 0;
            toks.forEach(function (t) {
              var found = nm.indexOf(t) > -1 || nt.some(function (w) { return w.indexOf(t) === 0 && t.length >= 3; });
              if (found) hit++;
            });
            // every word of the query matches, or a strong majority does
            // (a pasted row can carry a label or a seat number the name lacks)
            var arabicScore = toks.length ? (hit === toks.length || (hit >= 2 && hit / toks.length >= 0.6) ? hit / toks.length : 0) : 0;
            score = arabicScore;
          }
          if (!score) return;
          var id = k + "|" + b.lab + "|" + b.start + "|" + row[1] + "|" + row[0];
          if (byId[id] && byId[id].score >= score) return;
          byId[id] = { key: k, examName: L2.name, date: L2.date, lab: b.lab, start: b.start, end: b.end, n: row[1], name: row[0], score: score };
        });
      });
    });
    var out = Object.keys(byId).map(function (id) { return byId[id]; });
    out.sort(function (a, b) { return b.score - a.score || String(a.name).localeCompare(String(b.name)); });
    return out;
  }
  /* ---------- seat lookup for the assistant: same matcher as the search box ---------- */
  function seatStopWords() {
    return ["فين", "فينه", "مقعدي", "مقعدى", "مقعد", "جلوس", "قاعه", "لجنه", "لجان", "كشف", "كشوف", "رقم", "بتاعي", "بتاعى", "انا", "اسمي", "اسمى", "اسم",
      "my", "seat", "sitting", "where", "is", "are", "the", "committee", "list", "lists", "in", "of", "and", "exam", "امتحان", "الامتحان", "امتحانات"];
  }
  function seatIntent(s) { return /(مقعد|جلوس|قاعه|لجنه|لجان|كشف|كشوف|seat|sitting|committee)/.test(s); }
  function seatTimeIntent(s) { return /(امتي|امتى|متي|وقت|ساعه|يوم|when|time|date|day)/.test(s); }
  function nameFromQuestion(q) {
    var stop = seatStopWords();
    return normAr(q).split(/\s+/).filter(function (t) {
      return t && t.length > 1 && stop.indexOf(t) === -1 && !/^[0-9]+$/.test(t);
    }).join(" ").trim();
  }
  /* The seating sheets write his name in full; the profile keeps the short one.
     This one alias answers for his own row only — no other student's matching changes. */
  var OWN_SHEET_NAME = "براء طاهر فاروق حسن عبد الغنى";
  function profileNames() {
    var out = [];
    try {
      if (window.MNUAUTH && typeof window.MNUAUTH.user === "function" && window.MNUAUTH.user()) {
        var p = (window.MNUAUTH.profile ? window.MNUAUTH.profile() : null) || {};
        if (p.nameAr) out.push(String(p.nameAr));
        if (p.nameEn) out.push(String(p.nameEn));
        if (!out.length && window.MNUAUTH.name) { var nm = String(window.MNUAUTH.name("ar") || ""); if (nm) out.push(nm); }
      }
    } catch (e) {}
    if (out.length && out.indexOf(OWN_SHEET_NAME) === -1) out.push(OWN_SHEET_NAME);
    return out;
  }
  /* Is the question about him? Empty means «my seat»; otherwise the name asked for
     has to be his own name or the start of it. Another student's name is not his. */
  function askedIsMe(asked) {
    if (!asked) return true;
    var q = normAr(asked);
    if (!q) return true;
    return profileNames().some(function (n) {
      var nm = normAr(n);
      return !!nm && (nm.indexOf(q) === 0 || q.indexOf(nm) === 0);
    });
  }
  function seatRowsFor(q) {
    var asked = nameFromQuestion(q);
    var names = [];
    if (asked) names.push(asked);
    if (profileNames().length && (!asked || asked.split(" ").length < 2)) {
      var mine = askedIsMe(asked);
      profileNames().forEach(function (n) {
        /* the full sheet name answers for his own row only, never for a name he typed about someone else */
        if (n === OWN_SHEET_NAME && !mine) return;
        names = names.concat([n]);
      });
    }
    var seen = {}, rows = [];
    names.forEach(function (nm) {
      searchLists(nm).forEach(function (r) {
        var id = r.key + "|" + r.lab + "|" + r.start + "|" + r.n + "|" + r.name;
        var rank = nameRank(r.name, nm);
        if (seen[id] !== undefined) {
          if (rank < rows[seen[id]].rank) rows[seen[id]].rank = rank;
          return;
        }
        seen[id] = rows.length;
        r.rank = rank;
        rows.push(r);
      });
    });
    rows.sort(function (a, b) { return a.rank - b.rank || b.score - a.score || String(a.name).localeCompare(String(b.name)); });
    return { asked: asked, names: names, rows: rows };
  }
  /* how well a list name answers the query: 0 exact, 1 starts with it, 2 has the
     words inside it, 3 only a loose substring (ابراء for براء is a different person). */
  function nameRank(name, q) {
    if (hasLatin(q) && !hasArabic(q)) {
      var score = latinScore(latinNameKeys(q), name);
      return score === 1 ? 0 : score >= 0.94 ? 1 : score ? 2 : 9;
    }
    var nm = normAr(name), qq = normAr(q);
    if (!qq) return 9;
    if (nm === qq) return 0;
    var toks = nm.split(" "), qt = qq.split(" ");
    var starts = qt.every(function (t, i) { return toks[i] === t; });
    if (starts) return 1;
    if (qt.length === 1) {
      if (toks[0] === qt[0]) return 1;
      if (toks.indexOf(qt[0]) > -1) return 2;
      return 3;
    }
    var inside = qt.every(function (t) { return toks.indexOf(t) > -1; });
    return inside ? 2 : 3;
  }
  function seatLine(r) {
    var ar = L() === "ar";
    return (ar ? "كشف " : "") + T(r.examName) + (ar ? " · معمل " : " · Lab ") + r.lab + " · " + r.start +
      (ar ? " · رقم " : " · seat ") + r.n + (ar ? " · الاسم في الكشف: " : " · name in the list: ") + r.name;
  }
  function seatAnswer(q) {
    if (!hasLists()) {
      var sq0 = normAr(q);
      if (signedIn() && seatIntent(sq0) && !seatTimeIntent(sq0)) {
        ensureSeats();
        return { t: { en: "I'm loading the seating lists — ask me again in a second.", ar: "بجيب الكشوف دلوقتي — اسألني تاني بعد ثانية." }, acts: [] };
      }
      return null;
    }
    var s = normAr(q);
    if (!seatIntent(s) || seatTimeIntent(s)) return null;
    var res = seatRowsFor(q);
    var ar = L() === "ar";
    var openExams = { label: ar ? "افتح جدول الامتحانات" : "Open the exam schedule", route: "exams" };
    if (!res.rows.length) {
      return {
        t: {
          en: "No name in the seating lists matches " + (res.asked ? "\u00ab" + res.asked + "\u00bb" : "your account name") + ". Try it the way it is written in the list, or search on the exam page.",
          ar: "مفيش اسم في الكشوف بيطابق " + (res.asked ? "\u00ab" + res.asked + "\u00bb" : "الاسم اللي على حسابك") + ". جرّبه زي ما هو مكتوب في الكشف، أو دوّر من صفحة الامتحانات."
        },
        acts: [openExams]
      };
    }
    if (res.rows.length === 1) {
      return {
        t: { en: "Found it: " + seatLine(res.rows[0]) + ".", ar: "لقيتك: " + seatLine(res.rows[0]) + "." },
        acts: [openExams]
      };
    }
    var best = res.rows.filter(function (r) { return r.rank === res.rows[0].rank; });
    var shown = best.length ? best : res.rows;
    var top = shown.slice(0, 5).map(function (r) { return "\u2022 " + seatLine(r); }).join("\n");
    return {
      t: {
        en: shown.length + " rows match. Pick yours by lab and time:\n" + top + (shown.length > 5 ? "\n\u2026and " + (shown.length - 5) + " more." : ""),
        ar: shown.length + " نتيجة بالاسم ده. اختار بتاعك بالمعمل والوقت:\n" + top + (shown.length > 5 ? "\nوفيه " + (shown.length - 5) + " كمان." : "")
      },
      acts: [openExams]
    };
  }

  function myRows(listKey) {
    if (!st.whoPick) return [];
    return [st.whoPick].filter(function (r) { return !listKey || r.key === listKey; });
  }
  function committeeFor(e) {
    if (!e || !e.listKey || !st.whoPick) return null;
    return st.whoPick.key === e.listKey ? st.whoPick : null;
  }
  /* An exam runs until its end time, not until its start: at 09:05 the paper
     he is sitting is still his next exam, and only after it is over is it done.
     With no announced time it stays current until the end of its Cairo day. */
  function examEndMs(e, row) {
    var day = e.date.slice(0, 10);
    var start = examDateTime(e, row).getTime();
    var end = row && row.end ? hmLate(row.start, row.end) : null;
    if (!end) {
      var m = /(\d{1,2}:\d{2})\s*[–—-]\s*(\d{1,2}:\d{2})/.exec(String((e.time && e.time.en) || ""));
      if (m) end = m[2];
    }
    if (end) return new Date(day + "T" + end + ":00+02:00").getTime();
    if (timeKnown(e) || (row && row.start)) return start + 36e5;
    return new Date(day + "T23:59:59+02:00").getTime();
  }
  function examDateTime(e, row) {
    var d = e.date.slice(0, 10);
    var t = row && row.start ? hmEarly(row.start, row.end) : (e.date.slice(11, 16) || "09:00");
    return new Date(d + "T" + t + ":00+02:00");
  }
  function listExams() {
    return D.exams.practical.concat(D.exams.final).filter(function (e) { return e.listKey; });
  }
  /* only a list whose exam is still ahead can feed the countdown */
  function examAhead(key) {
    var all = D.exams.practical.concat(D.exams.final);
    for (var i = 0; i < all.length; i++) {
      if (all[i].listKey === key) return examWhen(all[i]) > Date.now();
    }
    return false;
  }
  function listCounts() {
    var out = {};
    if (!hasLists()) return out;
    Object.keys(EXAM_LISTS).forEach(function (k) {
      var n = 0, labs = {};
      EXAM_LISTS[k].blocks.forEach(function (b) { n += b.s.length; labs[b.lab] = (labs[b.lab] || 0) + b.s.length; });
      out[k] = { total: n, labs: labs };
    });
    return out;
  }
  function whoCard(ar) {
    if (!signedIn()) {
      return '<div class="card who">' +
        '<div class="who-head"><span class="kicker">' + (ar ? "كشوف الامتحانات" : "SEATING LISTS") + '</span><h3>' + (ar ? "الكشوف للطلبة اللي مسجّلين دخول" : "The seating lists are for signed-in students") + "</h3></div>" +
        '<div class="who-note">' + I.info + "<p>" + (ar ? "الكشوف فيها أسماء الطلبة، فمش منشورة على النت. سجّل دخولك بحسابك وشوف مقعدك. باقي الهَب — الجدول والمواد والملفات وخطة المذاكرة — شغّال من غير حساب." : "The lists hold students' names, so they are not public. Sign in with your account to see your seat. The rest of the hub — schedule, subjects, files and the study plan — works without an account.") + "</p></div>" +
        '<button class="btn btn-primary btn-sm" id="whoSignIn">' + (ar ? "تسجيل الدخول" : "Sign in") + "</button>" +
        "</div>";
    }
    if (!hasLists()) {
      var failed = typeof MNU_SEATS_STATE !== "undefined" && MNU_SEATS_STATE === "error";
      return '<div class="card who">' +
        '<div class="who-head"><span class="kicker">' + (ar ? "كشوف الامتحانات" : "SEATING LISTS") + '</span><h3 aria-live="polite">' +
        (failed ? (ar ? "الكشوف ما اتحمّلتش" : "Could not load the seating lists") : (ar ? "بجيب الكشوف…" : "Loading the lists…")) + "</h3></div>" +
        (failed ? '<button class="btn btn-primary btn-sm" type="button" id="whoRetry">' + (ar ? "حاول تاني" : "Try again") + '</button>' : "") +
        "</div>";
    }
    var q = st.whoQuery || "";
    var rows = q ? searchLists(q) : [];
    /* the account carries his name and the page greets him by it, so the list
       marks the rows that are his: several students share the first name, and
       one tap on the wrong card hands him someone else's lab and seat */
    var myToks = (function () {
      try {
        var prof = (window.MNUAUTH && window.MNUAUTH.profile) ? (window.MNUAUTH.profile() || {}) : {};
        var nm = String(prof.nameAr || prof.nameEn || "").trim();
        if (!nm && window.MNUAUTH && window.MNUAUTH.name) nm = String(window.MNUAUTH.name("ar") || "").trim();
        var t = normAr(nm).split(" ").filter(function (x) { return x.length >= 2; });
        return t.length >= 2 ? t : [];
      } catch (e) { return []; }
    })();
    function isMine(r) {
      if (!myToks.length) return false;
      var nm = normAr(r.name);
      for (var i = 0; i < myToks.length; i++) if (nm.indexOf(myToks[i]) < 0) return false;
      return true;
    }
    if (rows.length > 1 && myToks.length) {
      rows = rows.slice().sort(function (x, y) { return (isMine(y) ? 1 : 0) - (isMine(x) ? 1 : 0); });
    }
    var out = "";
    var CAP = hasLatin(q) && !hasArabic(q) ? 12 : 30;
    if (q && rows.length) {
      var shown = rows.slice(0, CAP);
      out = (rows.length > 1 ? '<div class="who-hint">' + (ar ? "دي الأسماء اللي طلعت من الكشوف — اختار اللي مطابق لاسمك بالظبط." : "These are the names the lists returned — pick the one that matches your name exactly.") + "</div>" : "") +
        (!myToks.length && rows.length > 1 ? '<div class="who-hint warn">' + (ar ? "في أكتر من طالب بنفس الاسم الأول. الكارت مش بيقول أنهي واحد أنت، فبص على الاسم الكامل قبل ما تختار." : "More than one student shares that first name. The cards cannot tell which one is you, so read the full name before picking.") + "</div>" : "") +
        (rows.length > CAP ? '<div class="who-hint">' + (ar ? "ده أول " + CAP + " من " + rows.length + " اسم — كمّل اسمك عشان القايمة تقلّ." : "First " + CAP + " of " + rows.length + " names — add more of your name to narrow it.") + "</div>" : "") +
        '<div class="who-out">' + shown.map(function (r) {
        var picked = st.whoPick && st.whoPick.key === r.key && st.whoPick.n === r.n && st.whoPick.lab === r.lab && st.whoPick.start === r.start;
        var mine = isMine(r);
        return '<div class="who-row' + (picked ? " picked" : "") + (mine ? " mine" : "") + '">' +
          (mine ? '<span class="who-mine">' + (ar ? "ده أنت" : "This is you") + "</span>" : (myToks.length ? '<span class="who-other">' + (ar ? "مش أنت" : "Not you") + "</span>" : "")) +
          '<span class="who-lab">' + (ar ? "معمل " : "Lab ") + r.lab + "</span>" +
          '<span class="who-num">' + (ar ? "رقم " : "No. ") + r.n + "</span>" +
          '<span class="who-time">' + rangeText(r.start, r.end) + "</span>" +
          '<span class="who-exam">' + T(r.examName) + " · " + r.date + "</span>" +
          '<span class="who-name">' + esc(r.name) + "</span>" +
          (examAhead(r.key) ? '<button class="who-use" data-pick="' + r.key + "|" + r.lab + "|" + r.start + "|" + r.n + '">' + (ar ? "استخدم الميعاد ده في العدّاد" : "Use this row's time in the countdown") + "</button>" : "") +
          "</div>";
      }).join("") + "</div>";
    } else if (q) {
      out = '<div class="who-note">' + faceImg("thinking") + I.info + "<p>" + (ar ? "الاسم ده مش موجود في الكشوف المنشورة. مش هخمّن لجنة ولا ميعاد." : "That name is not in the published lists. I will not guess a committee or a time.") + "</p></div>";
    }
    var missing = D.exams.practical.filter(function (e) { return !e.listKey; }).map(function (e) {
      return '<div class="who-row muted"><span class="who-name">' + nameHTML(T(e.name)) + '</span><span class="who-note-t">' + (ar ? "الكشف لسه مش منشور" : "List not published yet") + "</span></div>";
    }).join("");
    var pickNote = st.whoPick
      ? '<div class="who-picked">' + (ar ? "العدّاد دلوقتي بيحسب على صف: معمل " : "Countdown is using this row: Lab ") + st.whoPick.lab + " · " + (ar ? "رقم " : "No. ") + st.whoPick.n + " · " + st.whoPick.start + ' <button class="who-clear" data-pick="clear">' + (ar ? "شيل" : "Clear") + "</button></div>"
      : "";
    return '<div class="card who">' +
      '<div class="who-head"><span class="kicker">' + (ar ? "كشوف الامتحانات" : "SEATING LISTS") + "</span><h3>" + (ar ? "اكتب اسمك وشوف مقعدك" : "Type your name to see your seat") + "</h3></div>" +
      '<form class="who-form" id="whoForm"><input id="whoInput" type="text" autocomplete="off" value="' + esc(q) + '" placeholder="' + (ar ? "اكتب الاسم زي ما هو في الكشف" : "Type a name as it appears in the list") + '">' +
      '<button class="btn btn-primary btn-sm" type="submit">' + (ar ? "دوّر" : "Search") + "</button></form>" +
      pickNote + out +
      "" +
      '<div class="who-src">' + (ar ? "ده بحث في الكشوف اللي بعتها بس. مش تسجيل ولا تحقق من الهوية، ومش بيتحفظ أي حاجة." : "This only searches the lists you sent. It is not a sign-up or identity check, and nothing is saved.") + "</div>" +
      "</div>";
  }

  /* ---------- subject practical status, from the real schedule ---------- */
  /* Two different things, kept apart: content progress (his own ticks) and the
     exam status (from the schedule already on the hub). A passed practical is not
     "completed" - only the ticks say that. */
  function contentDone(s) { var n = counts(s), tot = n.l + n.sec; return tot > 0 && doneOf(s) === tot; }
  function examOf(s, kind) {
    var list = D.exams[kind] || [];
    for (var i = 0; i < list.length; i++) if (subjForExam(list[i]) === s.id) return list[i];
    return null;
  }
  function examWhen(e) { return e ? examDateTime(e, committeeFor(e)).getTime() : 0; }
  function subjectOver(s) { var f = examOf(s, "final"); return !!(f && examWhen(f) < Date.now()); }
  function examStatus(s) {
    var fin = examOf(s, "final"), prac = examOf(s, "practical"), now = Date.now();
    if (fin && examWhen(fin) < now) return { k: "over", ar: "\u0627\u0646\u062a\u0647\u0649", en: "Over" };
    if (!prac) return null;
    var w = examWhen(prac);
    if (w < now) return null;  /* a practical that already happened says nothing useful under the title */
    var d = Math.round((Date.parse(cairoDay(w) + "T00:00:00Z") - Date.parse(cairoToday() + "T00:00:00Z")) / 864e5);
    if (d <= 0) return { k: "prac-today", ar: "\u0627\u0644\u0639\u0645\u0644\u064a \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629", en: "Practical today" };
    if (d === 1) return { k: "prac-tmr", ar: "\u0627\u0644\u0639\u0645\u0644\u064a \u0628\u0643\u0631\u0629", en: "Practical tomorrow" };
    if (d <= 10) return { k: "prac-in", ar: "\u0627\u0644\u0639\u0645\u0644\u064a \u0628\u0639\u062f " + d + " \u0623\u064a\u0627\u0645", en: "Practical in " + d + " days" };
    return null;
  }
  function exTag(s, ar) {
    var e = examStatus(s);
    return e ? '<span class="ex-tag">' + (ar ? e.ar : e.en) + "</span>" : "";
  }
  /* the day word for the next practical, computed: «النهاردة» on the day, «بكرة»
     the day before, the count further out. Nothing on the site should hardcode it. */
  function examDayWord(ar) {
    var s = subjById("os"), e = s ? practicalExam(s) : null;
    if (!e) return ar ? "الامتحان" : "The";
    var d = daysAway(examWhen(e));
    if (d <= 0) return ar ? "النهاردة" : "Today's";
    if (d === 1) return ar ? "بكرة" : "Tomorrow's";
    if (d <= 10) return ar ? (d === 2 ? "بعد يومين" : "بعد " + d + " أيام") : ("In " + d + " days'");
    return ar ? "الامتحان" : "The";
  }
  function practicalExam(s) {
    var all = D.exams.practical;
    for (var i = 0; i < all.length; i++) if (all[i].subjId === s.id) return all[i];
    return null;
  }
  function activeSubjects() { return D.subjects.filter(function (s) { return !subjectOver(s); }); }

  /* ---------- one tip per subject, his words, with the face that fits ---------- */
  var SUBJ_TIPS = {
    oop: { face: "thinking", ar: "\u0627\u0644\u0643\u0648\u062f \u0632\u064a \u0627\u0644\u0648\u0627\u0642\u0639: \u0643\u0644 \u0643\u0644\u0627\u0633 \u062d\u0627\u062c\u0629 \u062d\u0642\u064a\u0642\u064a\u0629. \u0627\u0633\u0623\u0644 \u0646\u0641\u0633\u0643 \u0645\u064a\u0646 \u0628\u064a\u0639\u0645\u0644 \u0625\u064a\u0647\u060c \u0628\u062f\u0644 \u0645\u0627 \u062a\u062d\u0641\u0638 \u0627\u0644\u0633\u0637\u0648\u0631." },
    prog2: { face: "wave", ar: "\u0645\u0634 \u062d\u0641\u0638 \u062a\u0627\u062c\u0627\u062a. \u0627\u0641\u062a\u0643\u0631 \u0627\u0644\u0634\u0643\u0644: \u0627\u0644\u0635\u0641\u062d\u0629 \u0645\u062d\u062a\u0648\u0649 \u0648 \u0644\u0628\u0633\u060c \u0648\u0627\u0646\u062a \u0627\u0644\u0644\u064a \u0628\u062a\u0644\u0628\u0651\u0633\u0647\u0627." },
    discrete: { face: "thinking", ar: "\u0643\u0644 \u0645\u0633\u0623\u0644\u0629 \u062e\u0637\u0648\u062a\u064a\u0646: \u0627\u0641\u0647\u0645 \u0627\u0644\u0645\u0637\u0644\u0648\u0628 \u0627\u0644\u0623\u0648\u0644\u060c \u0648\u0628\u0639\u062f\u064a\u0646 \u0637\u0628\u0651\u0642 \u0627\u0644\u0642\u0627\u0639\u062f\u0629. \u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u0644\u0648\u062d\u062f\u0647\u0627 \u0645\u0634 \u0643\u0641\u0627\u064a\u0629." },
    os: { face: "stuck", ar: "\u0627\u0631\u0633\u0645 \u0627\u0644\u0639\u0645\u0644\u064a\u0629 \u0639\u0644\u0649 \u0648\u0631\u0642 \u0642\u0628\u0644 \u0645\u0627 \u062a\u062d\u0644. \u0627\u0644\u0631\u0633\u0645 \u0628\u064a\u0648\u0635\u0644\u0643 \u0623\u0633\u0631\u0639 \u0645\u0646 \u0627\u0644\u0643\u0644\u0627\u0645." },
    db: { face: "determined", ar: "\u0642\u0628\u0644 \u0623\u064a \u0627\u0633\u062a\u0639\u0644\u0627\u0645 \u0627\u0633\u0623\u0644: \u0645\u064a\u0646 \u0628\u064a\u0645\u0633\u0643 \u0645\u064a\u0646\u061f \u0627\u0644\u062c\u062f\u0627\u0648\u0644 \u0639\u0644\u0627\u0642\u0627\u062a \u0645\u0634 \u0623\u0639\u0645\u062f\u0629." },
    net: { face: "thinking", ar: "\u0645\u0646 \u0641\u0648\u0642 \u0644\u062a\u062d\u062a. \u0643\u0644 \u0637\u0628\u0642\u0629 \u0628\u062a\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0644\u064a \u062a\u062d\u062a\u0647\u0627\u060c \u0648\u0645\u062d\u062f\u0634 \u0628\u064a\u0642\u0641\u0632 \u0641\u0648\u0642 \u062d\u062f." }
  };
  function subjTip(s, ar) {
    var tp = SUBJ_TIPS[s.id];
    if (!tp || !ar) return "";
    return '<div class="card subj-tip"><img class="subj-face" src="faces/' + tp.face + '.png" alt="" width="30" height="30"><p>' + tp.ar + "</p></div>";
  }

  /* ---------- coding lab: real execution ---------- */
  var LAB_LANGS = [
    { id: "cpp", label: "C++", wb: "C++", file: "main.cpp", subj: "oop",
      sample: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello from C++" << endl;\n    for (int i = 1; i <= 3; i++) cout << i * i << " ";\n    cout << endl;\n    return 0;\n}\n' },
    { id: "csharp", label: "C#", wb: "C#", file: "Program.cs", subj: "os",
      sample: 'using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello from C#");\n        int sum = 0;\n        for (int i = 1; i <= 5; i++) sum += i;\n        Console.WriteLine("sum 1..5 = " + sum);\n    }\n}\n' },
    { id: "js", label: "JavaScript", wb: "JavaScript", file: "main.js", subj: "discrete",
      sample: 'console.log("Hello from JavaScript");\nconst xs = [1, 2, 3, 4];\nconsole.log("sum", xs.reduce((a, b) => a + b, 0));\n' },
    { id: "sql", label: "SQL (SQLite)", wb: null, file: "query.sql", subj: "db",
      sample: 'SELECT s.name, c.title, e.grade\nFROM enrollments e\nJOIN students s ON s.id = e.student_id\nJOIN courses c ON c.id = e.course_id\nORDER BY s.name;\n' },
    { id: "html", label: "HTML & CSS", wb: null, file: "index.html", subj: "prog2", sample: null }
  ];
  function langSpec(id) { return LAB_LANGS.filter(function (l) { return l.id === id; })[0] || LAB_LANGS[0]; }
  function defaultLabLang() {
    /* where he came from decides the language; his last choice only stands in when
       the subject he came from has no language of its own */
    var s = D.subjects.filter(function (x) { return x.id === st.lastSubject; })[0];
    if (s) {
      var hit = LAB_LANGS.filter(function (l) { return l.subj === s.id; })[0];
      if (hit) return hit.id;
    }
    if (st.labLang) return langSpec(st.labLang).id;
    return "cpp";
  }
  function labCode(id) {
    if (id === "html") return st.labTab === "css" ? (st.lab && st.lab.css) : (st.lab && st.lab.html);
    if (st.labCodes[id] != null) return st.labCodes[id];
    return langSpec(id).sample || "";
  }
  function setLabCode(id, v) {
    if (id === "html") { if (!st.lab) st.lab = { html: D.lab.html, css: D.lab.css }; st.lab[st.labTab === "css" ? "css" : "html"] = v; }
    else st.labCodes[id] = v;
    save();
  }
  var SEED_SQL = [
    "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, section TEXT);",
    "CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT);",
    "CREATE TABLE enrollments (student_id INTEGER, course_id INTEGER, grade INTEGER);",
    "INSERT INTO students VALUES (1,'Baraa','A'),(2,'Nour','A'),(3,'Youssef','B'),(4,'Mariam','B');",
    "INSERT INTO courses VALUES (1,'Database Management'),(2,'Operating System');",
    "INSERT INTO enrollments VALUES (1,1,88),(1,2,91),(2,1,75),(3,2,64),(4,1,93);"
  ].join("\n");
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var el = document.createElement("script");
      el.src = src; el.onload = res; el.onerror = function () { rej(new Error("could not load " + src)); };
      document.head.appendChild(el);
    });
  }
  function fmtTable(res) {
    if (!res.length) return "(no rows returned)";
    return res.map(function (r) {
      var head = r.columns.join(" | ");
      var rule = r.columns.map(function (c) { return new Array(String(c).length + 1).join("-"); }).join("-+-");
      var rows = r.values.map(function (v) { return v.map(function (x) { return x === null ? "NULL" : String(x); }).join(" | "); });
      return [head, rule].concat(rows).join("\n");
    }).join("\n\n");
  }
  var SQL_P = null;
  function sqlEngine() {
    if (SQL_P) return SQL_P;
    SQL_P = loadScript("../sql-wasm.js")
      .then(function () {
        if (!window.initSqlJs) throw new Error("sql.js did not load");
        return window.initSqlJs({ locateFile: function (f) { return "../" + f; } });
      })
      .catch(function () {
        return loadScript("https://cdn.jsdelivr.net/npm/sql.js@1.10.2/dist/sql-wasm.js").then(function () {
          if (!window.initSqlJs) throw new Error("sql.js did not load");
          return window.initSqlJs({ locateFile: function (f) { return "https://cdn.jsdelivr.net/npm/sql.js@1.10.2/dist/" + f; } });
        });
      });
    SQL_P.catch(function () { SQL_P = null; });
    return SQL_P;
  }
  /* The sample tables exist so a student can practise SELECT on real rows. A
     student who writes their own CREATE TABLE for one of them is not making a
     mistake, so the sample copy steps aside and their statement runs on an
     empty database instead of answering "table students already exists". */
  var SEED_NAMES = /create\s+table\s+(if\s+not\s+exists\s+)?["'`\[]?(students|courses|enrollments)\b/i;
  function sqlSeedFits(code) { return !SEED_NAMES.test(String(code || "")); }
  /* SQL Server takes a comma before the closing bracket of a CREATE TABLE and
     SQLite does not, so course-style DDL would fail here for no reason a student
     can see. A comma before ")" is never valid SQL, so it is safe to drop. */
  function sqlTidy(code) {
    return String(code || "").replace(/,[ \t]*\r?\n[ \t]*\)/g, "\n)").replace(/,[ \t]*\)/g, ")");
  }
  function sqlRun(code) {
    var sql = sqlTidy(code);
    return sqlEngine()
      .then(function (SQL) {
        var out = [], err = "", seeded = false;
        var db = new SQL.Database();
        if (sqlSeedFits(sql)) {
          try { db.run(SEED_SQL); seeded = true; } catch (e) { /* the sample rows are a convenience, never a reason to fail the run */ }
        }
        try { out = db.exec(sql); } catch (e) { err = String((e && e.message) || e); }
        /* if a name still clashes with a sample table, run it again on its own */
        if (err && seeded && /already exists/i.test(err)) {
          try {
            db.close();
          } catch (e2) {}
          db = new SQL.Database();
          try { out = db.exec(sql); err = ""; } catch (e3) { err = String((e3 && e3.message) || e3); }
        }
        try { db.close(); } catch (e4) {}
        return { stdout: err ? "" : fmtTable(out), stderr: err, code: err ? 1 : 0, compiler: null };
      });
  }
  var WB_LIST = null;
  function wbList() {
    if (WB_LIST) return Promise.resolve(WB_LIST);
    return fetch("https://wandbox.org/api/list.json")
      .then(function (r) { if (!r.ok) throw new Error("compiler list HTTP " + r.status); return r.json(); })
      .then(function (l) { WB_LIST = l; return l; });
  }
  function wbPick(list, lang) {
    var prefs = { "C++": ["gcc-13.2.0", "gcc-head"], "C#": ["mono-6.12.0.199", "mono-head"], "JavaScript": ["nodejs-20.17.0", "nodejs-head"] };
    var want = prefs[lang] || [], i, hit;
    for (i = 0; i < want.length; i++) {
      hit = list.filter(function (x) { return x.name === want[i]; })[0];
      if (hit) return hit;
    }
    return list.filter(function (x) { return x.language === lang; })[0] || null;
  }
  var RUN_CTL = null;
  function wbRun(spec, code, ctlIn) {
    var ctrl = ctlIn || (typeof AbortController !== "undefined" ? new AbortController() : null);
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 60000) : null;
    return wbList().then(function (list) {
      var comp = wbPick(list, spec.wb);
      if (!comp) throw new Error("no compiler available for " + spec.wb);
      return fetch("https://wandbox.org/api/compile.json", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code, compiler: comp.name, options: spec.id === "cpp" ? "warning,c++17" : "" }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (r.status === 429) throw new Error("rate-limited");
        if (!r.ok) return r.text().then(function (t) { throw new Error("HTTP " + r.status + ": " + t.slice(0, 200)); });
        return r.json();
      }).then(function (d) {
        if (timer) clearTimeout(timer);
        var ec = (d.status === null || d.status === "" || d.status === undefined) ? null : parseInt(d.status, 10);
        var cerr = String(d.compiler_error || "").trim();
        return {
          stdout: d.program_output || "",
          stderr: ((d.program_error || "") + (cerr ? (d.program_error ? "\n" : "") + cerr : "")).trim(),
          code: isNaN(ec) ? null : ec,
          compiler: comp.name + (comp.version ? " " + comp.version : "")
        };
      });
    }).catch(function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  /* one quiet retry, because the free service drops the odd request */
  function withRetry(fn, onRetry) {
    return fn().catch(function (e) {
      var msg = String((e && e.message) || e);
      if (/abort/i.test(msg) || /rate-limited|429/.test(msg)) throw e;
      if (onRetry) onRetry();
      return new Promise(function (res) { setTimeout(res, 1200); }).then(fn);
    });
  }
  function runLab() {
    var id = defaultLabLang(), spec = langSpec(id), out = document.getElementById("labOut"), ar = L() === "ar";
    if (!out) return;
    var code = labCode(id);
    if (window.MNU_LABKIT && window.MNU_LABKIT.preRun) window.MNU_LABKIT.preRun(code, id, ar);
    if (spec.wb === null && id !== "sql") { out.innerHTML = '<div class="out-note">' + (ar ? "شوف المعاينة على الشمال." : "Use the preview on the right.") + "</div>"; return; }
    var t0 = performance.now();
    RUN_CTL = typeof AbortController !== "undefined" ? new AbortController() : null;
    function stage(txt) { var n = out.querySelector(".out-note"); if (n) n.textContent = txt; }
    out.innerHTML = '<div class="out-note running">' + (id === "sql"
      ? (ar ? "بنشغّل الاستعلام على SQLite اللي في المتصفح…" : "Running the query on the SQLite in your browser…")
      : (ar ? "بنجيب المترجم من Wandbox…" : "Fetching a compiler from Wandbox…")) + "</div>" +
      '<button type="button" class="btn btn-sm out-cancel" id="labCancel">' + (ar ? "إلغاء التشغيل" : "Cancel the run") + "</button>";
    var cancelBtn = document.getElementById("labCancel");
    if (cancelBtn) cancelBtn.onclick = function () {
      if (RUN_CTL) { try { RUN_CTL.abort(); } catch (e) {} }
      out.innerHTML = '<div class="out-note">' + (ar ? "اتلغى التشغيل. الكود بتاعك زي ما هو." : "Run cancelled. Your code is exactly as you left it.") + "</div>";
    };
    if (id !== "sql") setTimeout(function () {
      if (!document.getElementById("labCancel")) return;
      stage(ar ? "بنبعت الكود وبنستنى الناتج… الخدمة بتاخد حوالي 10 لـ 20 ثانية" : "Sending your code and waiting for the result… the service takes about 10 to 20 seconds");
    }, 2200);
    var p = id === "sql" ? sqlRun(code)
      : withRetry(function () { return wbRun(spec, code, RUN_CTL); }, function () { stage(ar ? "ما جاش رد، بنحاول مرة كمان…" : "No answer yet, trying once more…"); });
    p.then(function (r) {
      var ms = Math.round(performance.now() - t0);
      st.runOut = { id: id, ms: ms, code: r.code };
      renderRunOut(out, id, r, ms, spec);
      showOut(out);
    }).catch(function (err) {
      var msg = String((err && err.message) || err);
      if (/abort/i.test(msg)) return; /* the student cancelled it; the message is already there */
      var why = /rate-limited|429/.test(msg)
        ? (ar ? "خدمة التشغيل مشغولة دلوقتي (rate limit). الكود بتاعك محفوظ زي ما هو." : "The run service is rate-limited right now. Your code is kept exactly as you typed it.")
        : (ar ? "مش قادر أوصل لخدمة التشغيل. الكود بتاعك محفوظ زي ما هو." : "Could not reach the run service. Your code is kept exactly as you typed it.");
      out.innerHTML = '<div class="out-err">' + esc(why) + "</div>";
      showOut(out);
    });
  }
  function showOut(out) {
    try { if (out && window.matchMedia("(max-width:700px)").matches) out.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
  }
  function renderRunOut(out, id, r, ms, spec) {
    var ar = L() === "ar", ok = r.code === 0;
    var head = '<div class="out-head"><span class="out-badge ' + (ok ? "ok" : "bad") + '">' + (ar ? "خروج " : "exit ") + (r.code == null ? "?" : r.code) + "</span>" +
      '<span class="out-meta">' + ms + " ms · " + (r.compiler || (ar ? "SQLite في المتصفح" : "SQLite in the browser")) + "</span></div>";
    var so = r.stdout ? '<pre class="out-stdout">' + esc(r.stdout) + "</pre>" : '<div class="out-none">' + (ar ? "(مفيش stdout)" : "(no stdout)") + "</div>";
    var se = r.stderr ? '<div class="out-label">' + (ar ? "الأخطاء / المترجم" : "stderr / compiler") + '</div><pre class="out-stderr">' + esc(r.stderr) + "</pre>" : "";
    out.innerHTML = head + so + se;
  }

  /* ---------- real week strip + real "pick up" card ---------- */
  function cairoDay(ts) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ts));
  }
  function cairoToday() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }
  /* ---------- the week block ----------
     Two weeks (this one and the next), seven readable day cells in a strip that
     scrolls inside its own card, and a day opens its own exam details. Nothing
     here is invented: every label comes from the schedule data. */
  var wkLast = null;
  var AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function wkDayLabel(dt, ar) { return dt.getUTCDate() + " " + (ar ? AR_MONTHS[dt.getUTCMonth()] : EN_MONTHS[dt.getUTCMonth()]); }
  function weekBlock(ar) {
    var html;
    try { html = weekStrip(ar); wkLast = html; return html; }
    catch (e) {
      if (wkLast) return wkLast;
      return '<div class="card wk"><div class="wk-msg">' + (ar ? "تعذر تحميل الأسبوع" : "Could not load the week") + '</div>' +
        '<div><button type="button" class="btn btn-sm" data-retry>' + (ar ? "إعادة المحاولة" : "Try again") + "</button></div></div>";
    }
  }
  function weekStrip(ar) {
    var today = cairoToday();
    var d0 = new Date(today + "T00:00:00Z");
    var off = (d0.getUTCDay() + 6) % 7;
    var monday = new Date(d0.getTime() - off * 864e5);
    var which = st.wk === 1 ? 1 : 0;
    var start = new Date(monday.getTime() + which * 7 * 864e5);
    var names = [{ en: "Mon", ar: "الاتنين" }, { en: "Tue", ar: "الثلاثاء" }, { en: "Wed", ar: "الأربع" }, { en: "Thu", ar: "الخميس" }, { en: "Fri", ar: "الجمعة" }, { en: "Sat", ar: "السبت" }, { en: "Sun", ar: "الحد" }];
    var all = allExams();
    var subs = {};
    D.subjects.forEach(function (x) { subs[x.id] = x; });
    var days = [], total = 0;
    for (var i = 0; i < 7; i++) {
      var dt = new Date(start.getTime() + i * 864e5), iso = dt.toISOString().slice(0, 10);
      var ex = all.filter(function (x) { return String(x.e.date).slice(0, 10) === iso; });
      total += ex.length;
      days.push({ dt: dt, iso: iso, ex: ex, i: i });
    }
    var first = days[0].dt, last = days[6].dt;
    var rng = wkDayLabel(first, ar) + " – " + wkDayLabel(last, ar);
    var cells = days.map(function (dd) {
      var has = dd.ex.length > 0, lbl = "";
      if (has) {
        var seen = [];
        dd.ex.forEach(function (x) {
          var sb = subs[x.e.subjId];
          var nm = sb ? T(sb.short) : T(x.e.name);
          if (seen.indexOf(nm) < 0) seen.push(nm);
        });
        lbl = seen.slice(0, 2).join(" · ") + (seen.length > 2 ? " +" + (seen.length - 2) : "");
      }
      var cls = "wk-day" + (dd.iso === today ? " today" : "") + (has ? " has" : "") + (st.wkDay === dd.iso && has ? " on" : "");
      var inner = '<span class="wd-dow">' + names[dd.i][ar ? "ar" : "en"] + '</span><span class="wd-num">' + dd.dt.getUTCDate() + "</span>" +
        (has ? '<span class="wd-lbl">' + esc(lbl) + "</span>" : '<span class="wd-dash">—</span>');
      return has
        ? '<button type="button" class="' + cls + '" data-wkday="' + dd.iso + '" data-wkex="' + (dd.ex[0].kind === "final" ? "final" : "practical") + '">' + inner + "</button>"
        : '<div class="' + cls + '">' + inner + "</div>";
    }).join("");
    var sel = null;
    days.forEach(function (dd) { if (st.wkDay === dd.iso && dd.ex.length) sel = dd; });
    var detail = "";
    if (sel) {
      detail = '<div class="wk-detail">' + sel.ex.map(function (x) {
        var e = x.e, sb = subs[e.subjId];
        var kind = x.kind === "final" ? (ar ? "نهائي" : "final") : (ar ? "عملي" : "practical");
        var nm = sb ? T(sb.name) : T(e.name);
        var meta = [T(e.day), T(e.time), T(e.room)].filter(function (v) { return v && v !== "—"; }).join(" · ");
        return '<div class="wk-d-row"><b>' + esc(nm) + " · " + kind + "</b><span>" + esc(meta) + "</span></div>";
      }).join("") +
        '<div><button type="button" class="btn btn-sm" data-go="exams">' + (ar ? "افتح جدول الامتحانات" : "Open the exam schedule") + " " + I.arrow + "</button></div></div>";
    }
    return '<div class="card wk">' +
      '<div class="wk-seg">' +
        '<button type="button" class="wk-tab' + (which === 0 ? " on" : "") + '" data-wk="0">' + (ar ? "الأسبوع ده" : "This week") + "</button>" +
        '<button type="button" class="wk-tab' + (which === 1 ? " on" : "") + '" data-wk="1">' + (ar ? "الأسبوع الجاي" : "Next week") + "</button>" +
        '<span class="wk-range">' + esc(rng) + "</span>" +
      "</div>" +
      '<div class="wk-strip">' + cells + "</div>" +
      (total ? "" : '<div class="wk-empty">' + (ar ? "مفيش امتحانات الأسبوع ده" : "No exams this week") + "</div>") +
      detail +
      "</div>";
  }
  function faceImg(n) {
    return '<img class="face-i" src="faces/' + n + '.png" alt="" width="28" height="28" loading="lazy" decoding="async">';
  }
  /* the subject the next exam is about, so the home page gives one answer, not two */
  function nextExamSubject() {
    var ex = upcomingExams();
    for (var i = 0; i < ex.length; i++) {
      var sj = subjById(ex[i].sid);
      if (sj && !subjectOver(sj)) return sj;
    }
    return null;
  }
  /* what the nearest exam is actually on. An exam that names its files gets that
     list; the study card and the start card both read it from here, so the home
     page cannot say two different things on the same evening. */
  function examFocus(x) {
    var s = x && x.sid ? subjById(x.sid) : null;
    var codes = x && x.e && x.e.focus;
    if (!s || !codes || !codes.length) return null;
    var c = contentOf(s), items = [];
    codes.forEach(function (code) {
      var kind = code.charAt(0) === "S" ? "S" : "L", num = String(code).slice(1);
      (kind === "L" ? c.lectures : c.sections).forEach(function (it) {
        if (String(it.n) === num) items.push({ kind: kind, n: it.n, num: it.num, d: it.d, title: it.title, pdf: it.pdf, sum: it.sum });
      });
    });
    return items.length ? { s: s, items: items } : null;
  }
  /* only an exam close enough to matter: inside two days */
  function focusStudy() {
    var ex = upcomingExams(), now = Date.now();
    for (var i = 0; i < ex.length; i++) {
      if (ex[i].when - now > 48 * 3600000) break;
      var f = examFocus(ex[i]);
      if (!f) continue;
      return { s: f.s, items: f.items, open: f.items.filter(function (it) { return !isMarked(f.s.id, it.kind, it.n); }), exam: ex[i] };
    }
    return null;
  }
  function pickUpCard(ar) {
    var s = null;
    if (st.lastMark) s = D.subjects.filter(function (x) { return x.id === st.lastMark.sid; })[0] || null;
    var pool = activeSubjects();
    if (!pool.length) pool = D.subjects;
    if (!s) s = pool.filter(function (x) { return doneOf(x) > 0; })[0] || nextExamSubject() || pool[0];
    var fo = focusStudy();
    if (fo) s = fo.s;
    var n = counts(s), done = doneOf(s), tot = n.l + n.sec;
    var started = done > 0;
    var c = contentOf(s);

    function findItem(kind, num) {
      var list = kind === "L" ? c.lectures : c.sections;
      for (var i = 0; i < list.length; i++) if (String(list[i].n) === String(num)) return list[i];
      return null;
    }
    function hrefOf(it, kind) {
      if (!it) return "";
      if (kind === "S" && it.sum) return it.sum;
      return it.pdf || it.sum || "";
    }
    function labelOf(it, kind) {
      if (!it) return "";
      var base = (kind === "L" ? (ar ? "محاضرة " : "Lecture ") : (ar ? "سكشن " : "Section ")) + numText(it.n, ar);
      var generic = /^(lecture|section) \d+$/i.test(String(it.title || ""));
      return generic || !it.title ? base : base + " · " + esc(it.title);
    }

    var last = st.lastMark ? findItem(st.lastMark.kind, st.lastMark.n) : null;
    var lastKind = st.lastMark ? st.lastMark.kind : "L";
    var target = null, targetKind = lastKind, note = "", doneAll = false;

    if (last && !isMarked(s.id, lastKind, last.n)) {
      target = last;
    } else if (last) {
      var open = unticked(s);
      if (open.length) { target = findItem(open[0].kind, open[0].n); targetKind = open[0].kind; note = ar ? "اللي بعدها" : "Next one"; }
      else doneAll = true;
    } else {
      var open0 = unticked(s);
      if (open0.length) { target = findItem(open0[0].kind, open0[0].n); targetKind = open0[0].kind; }
      else doneAll = true;
    }

    if (fo && fo.s.id === s.id && fo.open.length) {
      target = findItem(fo.open[0].kind, fo.open[0].n) || target;
      targetKind = fo.open[0].kind;
      note = ar ? "على امتحانك الجاي" : "For your next exam";
    }
    var href = target ? hrefOf(target, targetKind) : "";
    var title, sub, cta;
    if (doneAll) {
      title = ar ? "خلصت كل حاجة في " + T(s.short) : "Everything in " + T(s.short) + " is ticked";
      sub = done + " / " + tot + " " + (ar ? "مكتمل" : "done");
      cta = '<button class="btn btn-sm" data-go="subject/' + s.id + '">' + (ar ? "افتح المادة" : "Open subject") + " " + I.arrow + "</button>";
    } else if (target) {
      title = labelOf(target, targetKind);
      sub = (note ? note + " · " : "") + done + " / " + tot + " " + (ar ? "مكتمل في " + T(s.short) : "done in " + T(s.short));
      cta = href
        ? '<a class="btn btn-primary btn-sm" href="' + href + '" target="_blank" rel="noopener">' + (ar ? "افتح الملف" : "Open the file") + " " + I.arrow + "</a>"
        : '<button class="btn btn-primary btn-sm" data-go="subject/' + s.id + '">' + (ar ? "افتح المادة" : "Open subject") + " " + I.arrow + "</button>";
    } else {
      title = ar ? "لسه مبدأتش مذاكرة" : "You have not started yet";
      sub = ar ? "اختار مادة وابدأ من أول ملف" : "Pick a subject and start with its first file";
      cta = '<button class="btn btn-sm" data-go="subject/' + s.id + '">' + (ar ? "اختار مادة" : "Choose a subject") + " " + I.arrow + "</button>";
    }

    return '<div class="section-head"><h2>' + (ar ? (started ? "كمّل من حيث وقفت" : "ابدأ من هنا") : (started ? "CONTINUE WHERE YOU LEFT OFF" : "START HERE")) + "</h2></div>" +
      '<div class="card continue"><div class="cont-main"><div class="k">' + T(s.name) + " · " + count(n.l, "lec", ar) + " · " + (n.sec ? count(n.sec, "sec", ar) : "") + "</div>" +
      "<h3>" + title + "</h3>" +
      '<div class="s">' + sub + "</div></div>" +
      '<div class="right">' + cta +
        (target && href ? '<button class="btn btn-sm" data-go="subject/' + s.id + '">' + (ar ? "المادة" : "Subject") + "</button>" : "") +
      "</div></div>";
  }

  /* ---------- chat assistant: answers from the site's own data only ---------- */
  function allExams() {
    return D.exams.practical.map(function (e) { return { e: e, kind: "practical" }; })
      .concat(D.exams.final.map(function (e) { return { e: e, kind: "final" }; }))
      .sort(function (a, b) { return new Date(a.e.date) - new Date(b.e.date); });
  }
  function daysTo(iso) { return daysAway(new Date(iso).getTime()); }
  function chatSeed() {
    if (!st.chat.length) st.chat.push({ r: "a", t: { en: "Hi. Ask me about your next exam, the full schedule, a subject's lectures and sections, or your own progress. I only answer from your hub files.", ar: "أهلاً. اسألني عن الامتحان الجاي، الجدول كله، محاضرات وسكاشن أي مادة، أو تقدّمك. بجاوب من ملفات الموقع بس." } });
  }
  /* A signed-out visitor's own exchange lives in memory for this visit only: it is
     shown back to them, and it is never written to the device, so a shared phone
     cannot show one student's questions to the next one. */
  var guestChat = null;
  function chatSay(role, t, acts) {
    var m = { r: role, t: t, acts: acts || [] };
    if (!signedIn()) { if (!guestChat) guestChat = st.chat.slice(0, 1); guestChat.push(m); if (guestChat.length > 60) guestChat.shift(); return; }
    st.chat.push(m); if (st.chat.length > 60) st.chat.shift(); save();
  }
  function subjFromText(q) {
    var map = [
      ["programming 2", "prog2"], ["برمجة 2", "prog2"], ["web", "prog2"], ["ويب", "prog2"],
      ["object", "oop"], ["oop", "oop"], ["كائنية", "oop"],
      ["discrete", "discrete"], ["متقطع", "discrete"],
      ["operating", "os"], ["نظم", "os"],
      ["database", "db"], ["db", "db"], ["داتا", "db"], ["قواعد", "db"],
      ["network", "network"], ["شبك", "network"]
    ];
    for (var i = 0; i < map.length; i++) if (q.indexOf(map[i][0]) > -1) return D.subjects.filter(function (s) { return s.id === map[i][1]; })[0] || null;
    return null;
  }
  function chatAnswer(q) {
    var ar = L() === "ar", s = String(q).toLowerCase();
    var has = function () { for (var i = 0; i < arguments.length; i++) if (s.indexOf(arguments[i]) > -1) return true; return false; };
    var T2 = function (o) { return o[ar ? "ar" : "en"]; };
    var next = nextExam(ar), all = allExams();
    var openExams = { label: ar ? "افتح جدول الامتحانات" : "Open the exam schedule", route: "exams" };

    if (has("help", "مساعدة", "بتعرف", "what can you", "تقدر تعمل")) {
      return { t: { en: "I can answer: the next exam and its time and room, the full exam schedule, the real lecture and section counts for each subject, and how much you have ticked as done. I can also open any subject page or the schedule for you.", ar: "بجاوب على: الامتحان الجاي ووقته وقاعته، جدول الامتحانات كله، عدد المحاضرات والسكاشن الحقيقي لكل مادة، وقد إيه علّمت خلصت. وبقدر أفتحلك أي مادة أو الجدول." }, acts: [openExams] };
    }
    if (has("progress", "تقدّم", "تقدم", "خلصت", "done", "علّمت", "علمت")) {
      var lines = D.subjects.map(function (x) { return T(x.name) + " — " + doneOf(x) + "/" + (counts(x).l + counts(x).sec) + " (" + pctOf(x) + "%)"; }).join("\n");
      return { t: (ar ? "تقدّمك من اللي علّمته بنفسك:\n" : "Your progress, only from what you ticked:\n") + lines };
    }
    var subj = subjFromText(s);
    if (subj && has("link", "لينك", "افتح", "open", "صفحة", "page")) {
      return { t: T2({ en: "Opening " + T(subj.name) + ".", ar: "بفتحلك " + T(subj.name) + "." }), acts: [{ label: T2({ en: "Open " + T(subj.name), ar: "افتح " + T(subj.name) }), route: "subject/" + subj.id }] };
    }
    if (has("room", "hall", "قاعة", "معمل", "لجنة", "مكان", "فين", "seat", "رقم")) {
      if (!next) return { t: T2({ en: "No upcoming exam on the schedule, so no room to show.", ar: "مفيش امتحان جاي في الجدول، فمفيش قاعة أقولها." }) };
      if (next.committee) {
        var cmm = next.committee;
        return { t: T2({ en: "Your committee from the list: Lab " + cmm.lab + " · number " + cmm.n + " · " + rangeText(cmm.start, cmm.end) + ".\n" + T(next.name) + ", " + T(next.day) + ".", ar: "مقعدك في الامتحان: معمل " + cmm.lab + " · رقم " + cmm.n + " · " + rangeText(cmm.start, cmm.end) + ".\n" + T(next.name) + "، " + T(next.day) + "." }), acts: [openExams] };
      }
      return { t: T2({ en: "Next exam room: " + T(next.room) + (next.seat && signedIn() ? " · your seat: " + next.seat : "") + ".\n" + T(next.name) + ", " + T(next.day) + ", " + T(next.time) + ".", ar: "قاعة الامتحان الجاي: " + T(next.room) + (next.seat && signedIn() ? " · رقمك: " + next.seat : "") + ".\n" + T(next.name) + "، " + T(next.day) + "، " + T(next.time) + "." }), acts: [openExams] };
    }
    if (has("next exam", "next", "الجاي", "القادم", "امتى", "إمتى", "متى", "when", "امتحاني", "exam")) {
      if (!next) return { t: T2({ en: "No upcoming exam on the schedule right now.", ar: "مفيش امتحان جاي في الجدول دلوقتي." }), acts: [openExams] };
      var dd = daysTo(next.date);
      return { t: T2({ en: "Next exam: " + T(next.name) + "\n" + T(next.day) + " · time: " + T(next.time) + " · room: " + T(next.room) + (next.seat ? " · seat: " + next.seat : "") + "\n" + (dd <= 0 ? "Today." : dd === 1 ? "Tomorrow." : dd + " days left."), ar: "الامتحان الجاي: " + T(next.name) + "\n" + T(next.day) + " · الوقت: " + T(next.time) + " · القاعة: " + T(next.room) + (next.seat && signedIn() ? " · رقمك: " + next.seat : "") + "\n" + (dd <= 0 ? "النهاردة." : dd === 1 ? "بكرة." : "فاضل " + dd + " يوم.") }), acts: [openExams] };
    }
    if (has("schedule", "جدول", "كل الامتحانات", "all exams", "exams", "امتحانات", "الامتحانات")) {
      var lines2 = all.map(function (x) {
        return (x.kind === "final" ? T2({ en: "FINAL", ar: "نهائي" }) : T2({ en: "PRACTICAL", ar: "عملي" })) + " · " + T(x.e.day) + " · " + T(x.e.name) + " · " + T(x.e.time) + " · " + T(x.e.room);
      }).join("\n");
      return { t: (ar ? "الجدول كله من بيانات الموقع:\n" : "The full schedule from your hub data:\n") + lines2, acts: [openExams] };
    }
    if (subj && has("lecture", "محاضر", "section", "سكشن", "سكاشن", "ملف", "files", "كام", "how many", "count")) {
      var c = contentOf(subj), n2 = counts(subj);
      var t2 = T(subj.name) + ": " + n2.l + T2({ en: n2.l === 1 ? " lecture" : " lectures", ar: " " + countWord(n2.l, "lec", true) }) + " · " + n2.sec + T2({ en: n2.sec === 1 ? " section" : " sections", ar: " " + countWord(n2.sec, "sec", true) });
      if (!n2.sec) t2 += "\n" + T2({ en: "No section files for this subject on the hub yet.", ar: "مفيش ملفات سكشن للمادة دي على الموقع لحد دلوقتي." });
      return { t: t2, acts: [{ label: T2({ en: "Open " + T(subj.name), ar: "افتح " + T(subj.name) }), route: "subject/" + subj.id }] };
    }
    if (has("lecture", "محاضر", "section", "سكشن", "سكاشن", "ملف", "files", "كام", "how many", "count")) {
return T(x.name) + " — " + k.l + T2({ en: " lectures, ", ar: " " + countWord(k.l, "lec", true) + "، " }) + k.sec + T2({ en: " sections", ar: " " + countWord(k.sec, "sec", true) });
      return { t: (ar ? "الأرقام الحقيقية من ملفات الموقع:\n" : "Real counts from your hub:\n") + lines3 };
    }
    if (subj) {
      var c3 = contentOf(subj), k3 = counts(subj);
      return { t: T(subj.name) + ": " + k3.l + T2({ en: k3.l === 1 ? " lecture" : " lectures", ar: " " + countWord(k3.l, "lec", true) }) + " · " + k3.sec + T2({ en: k3.sec === 1 ? " section" : " sections", ar: " " + countWord(k3.sec, "sec", true) }) + "\n" + doneOf(subj) + "/" + (k3.l + k3.sec) + T2({ en: " done", ar: " مكتمل" }), acts: [{ label: T2({ en: "Open " + T(subj.name), ar: "افتح " + T(subj.name) }), route: "subject/" + subj.id }] };
    }
    return { t: T2({ en: "I don't have that. I only answer from your hub: the next exam, the full schedule, a subject's lecture and section counts, or your progress. Try \"next exam\" or \"OOP lectures\".", ar: "معنديش ده. بجاوب بس من الموقع: الامتحان الجاي، الجدول كله، عدد المحاضرات والسكاشن لأي مادة، أو تقدّمك. جرّب \"الامتحان الجاي\" أو \"محاضرات OOP\"." }), acts: [openExams] };
  }
  var CHAT_API = "https://mnu-chat.baraataher.workers.dev/";
  function chatContext(q) {
    var ar = L() === "ar", lines = [];
    lines.push("Site: دافور Study Hub (DAFOUR). Faculty of Computer Science and Artificial Intelligence, Minya National University.");
    var nx = nextExam(ar);
    if (nx) {
      var cm = nx.committee;
      lines.push("Next exam: " + T(nx.name) + " | " + T(nx.day) + " | time " + (cm ? cm.start + (cm.end ? "-" + cm.end : "") : T(nx.time) + (nx.listKey ? " (general, no committee match)" : "")) + " | room " + (cm ? "Lab " + cm.lab : T(nx.room)));
    } else lines.push("No upcoming exam on the schedule.");
    lines.push("Full exam schedule:");
    allExams().forEach(function (x) {
      lines.push("- " + (x.kind === "final" ? "final" : "practical") + ": " + T(x.e.name) + " | " + T(x.e.day) + " | " + T(x.e.time) + " | " + T(x.e.room));
    });
    lines.push("Subjects, real file counts from his own hub:");
    D.subjects.forEach(function (s2) {
      var k = counts(s2), tot = k.l + k.sec;
      lines.push("- " + T(s2.name) + ": " + k.l + " lecture files, " + k.sec + " section files, ticked " + doneOf(s2) + "/" + tot);
    });
    if (st.whoPick) lines.push("A seating-list row is selected for this exam: Lab " + st.whoPick.lab + " | time " + st.whoPick.start + ". No names or seat numbers are shared with you.");
    lines.push("Pages on the site: Home, Exam schedule (with seating-list search), Coding lab (real compiler runs), six subject pages with PDFs and summaries.");
    return lines.join("\n").slice(0, 6000);
  }
  function chatHistory() {
    return st.chat.slice(-8).map(function (m) {
      return { role: m.r === "u" ? "user" : "model", text: typeof m.t === "string" ? m.t : T(m.t) };
    });
  }
  function chatToken() {
    try {
      if (window.MNUAUTH && typeof window.MNUAUTH.token === "function") {
        return Promise.resolve(window.MNUAUTH.token()).catch(function () { return null; });
      }
    } catch (e) {}
    return Promise.resolve(null);
  }
  function aiPost(body, tok) {
    var headers = { "Content-Type": "application/json" };
    if (tok) headers.Authorization = "Bearer " + tok;
    return fetch("https://mnu-chat.baraataher003.workers.dev/", {
      method: "POST",
      headers: headers,
      body: body
    }).then(function (r) {
      if (r.status === 401 || r.status === 403) {
        var e401 = new Error("need_signin");
        e401.code = "need_signin";
        throw e401;
      }
      if (!r.ok) {
        try { console.error("[chat] HTTP " + r.status + " " + r.statusText); } catch (e) {}
        return r.text().then(function (t) { throw new Error("HTTP " + r.status + " " + t.slice(0, 120)); });
      }
      return r.json();
    }).then(function (d) { if (!d || !d.reply) throw new Error("empty reply"); return d.reply; });
  }
  function aiAsk(q) {
    var body = JSON.stringify({ message: String(q).slice(0, 600), context: chatContext(q), history: chatHistory() });
    function log(e) {
      try {
        console.error("[chat] fetch failed name=" + (e && e.name) + " message=" + (e && e.message) + " bodyLen=" + body.length);
        window.__chatErr = "name=" + (e && e.name) + " message=" + (e && e.message);
      } catch (e3) {}
    }
    return chatToken().then(function (tok) {
      if (!tok) {
        var e0 = new Error("need_signin");
        e0.code = "need_signin";
        throw e0;
      }
      return aiPost(body, tok).catch(function (e) {
        if (e && e.code === "need_signin") throw e;
        log(e);
        return new Promise(function (res) { setTimeout(res, 1200); }).then(function () { return aiPost(body, tok); });
      });
    });
  }

  function renderChat() {
    var ar = L() === "ar";
    var root = document.getElementById("chatRoot");
    if (!root) { root = document.createElement("div"); root.id = "chatRoot"; document.body.appendChild(root); }
    chatSeed();
    var authResolved = !!(window.MNUAUTH && window.MNUAUTH.resolved && window.MNUAUTH.resolved());
    if (authResolved && !signedIn() && st.chat.length > 1) { st.chat = st.chat.slice(0, 1); st.chatTyping = false; try { save(); } catch (e) {} }
    /* A visitor without an account never sees a previous student's chat, even on a
       shared phone: they see the greeting plus what they asked in this visit. */
    var shownChat = signedIn() ? st.chat : (guestChat || st.chat.slice(0, 1));
    var msgs = shownChat.map(function (m) {
      var t = typeof m.t === "string" ? esc(m.t) : esc(T(m.t));
      var acts = (m.acts || []).map(function (a) { return '<button class="chat-act" data-go="' + a.route + '">' + esc(a.label) + "</button>"; }).join("");
      return '<div class="chat-msg ' + m.r + '">' + t.replace(/\n/g, "<br>") + (acts ? '<div class="chat-acts">' + acts + "</div>" : "") + "</div>";
    }).join("") + (st.chatTyping ? '<div class="chat-msg a typing"><i></i><i></i><i></i></div>' : "");
    root.innerHTML =
      '<div class="chat-panel' + (st.chatOpen ? " open" : "") + '" role="dialog" aria-label="' + (ar ? "مساعد الموقع" : "Site assistant") + '">' +
      '<div class="chat-head"><span class="chat-av">' + markSVG(false) + '</span><span class="chat-who"><b>' + (ar ? "مساعد الموقع" : "Site assistant") + "</b><span>" + (ar ? "من ملفات الموقع بس" : "From this site's files only") + "</span></span>" +
      '<button class="chat-x" data-chat="close" aria-label="' + (ar ? "إغلاق" : "Close") + '">' + I.x + "</button></div>" +
      '<div class="chat-list" id="chatList">' + msgs + "</div>" +
      '<form class="chat-form" id="chatForm" autocomplete="off"><input id="chatInput" type="text" placeholder="' + (ar ? "اكتب سؤالك…" : "Ask about exams, subjects, progress…") + '"><button class="chat-send" type="submit" aria-label="' + (ar ? "إرسال" : "Send") + '">' + I.send + "</button></form>" +
      "</div>";
    var list = document.getElementById("chatList");
    if (list) list.scrollTop = list.scrollHeight;
    var fab2 = root.querySelector('[data-chat="toggle"]');
    if (fab2) fab2.onclick = function () { st.chatOpen = true; st.chatSeen = true; save(); renderChat(); var i0 = document.getElementById("chatInput"); if (i0) i0.focus(); };
    var cx2 = root.querySelector('[data-chat="close"]');
    if (cx2) cx2.onclick = function () { st.chatOpen = false; save(); renderChat(); };
    var f2 = root.querySelector("#chatForm");
    if (f2) f2.onsubmit = function (e) { e.preventDefault(); sendChat(); };
    var inp = document.getElementById("chatInput");
    if (inp && st.chatOpen) { inp.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); sendChat(); } }; }
    wireChatActs();
  }
  function localFallback(q, aiFailed) {
    var a = chatAnswer(q);
    if (!aiFailed) return a;
    var ar = L() === "ar";
    var generic = typeof a.t === "object" ? null : null;
    var isDefault = a && a.t && (a.t.en || "").indexOf("I don't have that") === 0;
    if (isDefault) {
      return {
        t: {
          en: "The assistant is unavailable right now, so I can only answer from your hub: the next exam, the full schedule, a subject's lecture and section counts, or your progress.",
          ar: "المساعد مش متاح دلوقتي، فبجاوب بس من الموقع: الامتحان الجاي، الجدول كله، عدد المحاضرات والسكاشن لأي مادة، أو تقدّمك."
        },
        acts: a.acts || []
      };
    }
    return a;
  }
  function sendChat() {
    var inp = document.getElementById("chatInput");
    if (!inp) return;
    var q = (inp.value || "").trim();
    if (!q) return;
    chatSay("u", q);
    var i2 = document.getElementById("chatInput");
    if (i2) i2.value = "";
    var directSeat = seatAnswer(q);
    if (directSeat) {
      chatSay("a", directSeat.t, directSeat.acts);
      renderChat();
      return;
    }
    st.chatTyping = true;
    renderChat();
    aiAsk(q).then(function (reply) {
      st.chatTyping = false;
      chatSay("a", reply);
      renderChat();
    }).catch(function (err) {
      try { window.__chatErr = String((err && err.message) || err); } catch (e2) {}
      st.chatTyping = false;
      if (err && err.code === "need_signin") {
        var arn = L() === "ar";
        chatSay("a", {
          en: "The assistant needs you signed in. Sign in with Google from the account button, then ask again. The rest of the hub works without an account.",
          ar: "المساعد عايزك تكون مسجل دخول. سجّل دخول بجوجل من زرار الحساب فوق وارجع اسأل. باقي الموقع شغال من غير حساب."
        });
        var lf = localFallback(q, false);
        var isDefaultAns = lf && lf.t && (lf.t.en || "").indexOf("I don't have that") === 0;
        if (!isDefaultAns) chatSay("a", lf.t, lf.acts);
        renderChat();
        return;
      }
      var a = localFallback(q, true);
      chatSay("a", a.t, a.acts);
      renderChat();
    });
  }

  /* ---------- render ---------- */
  /* Where he was on each page he has already seen. Coming back from a subject
     used to drop him at the top of the list he had just scrolled through. */
  var SCROLL = {};
  var paintedRoute = null;
  /* The standing notice belongs to the home page only, and once a student closes
     it, it stays closed: a notice on every page makes a real defect look like the
     notice. */
  /* A Latin « · » between two Arabic phrases reads as a foreign mark: the Arabic
     page gets Arabic punctuation in every text node, and attributes are untouched. */
  function arabicPunct(root) {
    if (st.lang === "en" || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (t && t.indexOf(" \u00b7 ") > -1) n.nodeValue = t.split(" \u00b7 ").join("\u060c ");
    }
  }

  /* the greeting is painted before the saved profile arrives, so it repaints once
     the real name is here instead of keeping whatever the session had first */
  function paintGreet() {
    if (st.route !== "home") return;
    var h = document.querySelector("h1.h");
    if (!h) return;
    var g = T(greeting());
    var cur = String(h.textContent || "").replace(/\s+/g, " ").trim();
    if (cur === String(g).replace(/\s+/g, " ").trim()) return;
    h.innerHTML = waveOnce() + esc(g);
  }
  function scheduleGreet() {
    if (st.route !== "home") return;
    var i = 0;
    (function tick() {
      paintGreet();
      if (i++ > 12) return;
      if (window.MNUAUTH && window.MNUAUTH.resolved && window.MNUAUTH.resolved()) return;
      setTimeout(tick, 500);
    })();
  }

  function paintNote() {
    scheduleGreet();
    var n = document.getElementById("siteNote");
    if (!n) return;
    var off = false;
    try { off = localStorage.getItem("mnu-note-off") === "1"; } catch (e) { off = false; }
    var show = !off && st.route === "home";
    n.hidden = !show;
    if (!show) return;
    if (!n.querySelector(".site-note-x")) {
      var x = document.createElement("button");
      x.type = "button";
      x.className = "site-note-x";
      x.setAttribute("aria-label", "إغلاق التنبيه");
      x.textContent = "\u00d7";
      x.onclick = function () {
        try { localStorage.setItem("mnu-note-off", "1"); } catch (e) {}
        n.hidden = true;
      };
      n.appendChild(x);
    }
  }

  function render() {
    var hereY = window.scrollY || window.pageYOffset || 0;
    var samePage = paintedRoute === st.route;
    if (paintedRoute && !samePage) SCROLL[paintedRoute] = hereY;
    var base = st.route.split("/")[0];
    /* the quiz is read in one sitting; the standing notice stays on the ordinary pages */
    document.body.classList.toggle("is-quiz", base === "quiz");
    renderSidebar(); layoutChrome(); renderTopbar(); renderPhoneMenu();
    var v = document.getElementById("view");
    if (base === "home") v.innerHTML = viewHome();
    else if (base === "web") v.innerHTML = viewWeb();
    else if (base === "concepts") v.innerHTML = viewConcepts();
    else if (base === "exams") v.innerHTML = viewExams();
    else if (base === "models") v.innerHTML = viewModels();
    else if (base === "lab") v.innerHTML = viewLab();
    else if (base === "board") v.innerHTML = (window.MNU_XP_VIEW ? window.MNU_XP_VIEW() : viewHome());
    else if (base === "ideas") v.innerHTML = (window.MNU_IDEAS_VIEW ? window.MNU_IDEAS_VIEW() : viewHome());
    else if (base === "quiz") v.innerHTML = (window.MNU_QUIZ_VIEW ? window.MNU_QUIZ_VIEW() : viewHome());
    else if (base === "subject") v.innerHTML = viewSubject(st.route.split("/")[1]);
    else v.innerHTML = viewHome();
    arabicPunct(v);
    renderChat();
    wire();
    paintNote();
    wireChatActs();
    ensureSeats();
    if (window.MNU_XP_AFTER_RENDER) { try { window.MNU_XP_AFTER_RENDER(); } catch (e) {} }
    if (window.MNU_IDEAS_AFTER_RENDER) { try { window.MNU_IDEAS_AFTER_RENDER(); } catch (e) {} }
    if (window.MNU_QUIZ_AFTER_RENDER) { try { window.MNU_QUIZ_AFTER_RENDER(); } catch (e) {} }
    /* a repaint of the page he is on keeps his place; a page he is coming back
       to gets the place he left; a page he has not seen opens at the top */
    var wantY = samePage ? hereY : (SCROLL[st.route] || 0);
    paintedRoute = st.route;
    window.scrollTo(0, wantY);
    if (wantY > 0) requestAnimationFrame(function () { window.scrollTo(0, wantY); });
  }

  function go(route) { closePhoneMenu(); st.route = route; if (route.indexOf("subject/") === 0) st.lastSubject = route.split("/")[1]; save(); if (location.hash !== "#/" + route) location.hash = "#/" + route; else render(); }

  function reduceMotion() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  var undoTick = null, undoTimer = null;
  function nextDone(sid, kind, n) {
    var key = markKey(sid, kind, n);
    setMark(key, true);
    st.lastMark = { sid: sid, kind: kind, n: n, ts: Date.now() };
    undoTick = { sid: sid, kind: kind, n: n };
    save(); render();
    var c = document.getElementById("planCard");
    if (c && !reduceMotion()) { c.classList.add("nc-in"); setTimeout(function () { c.classList.remove("nc-in"); }, 280); }
    showUndo(true);
  }
  /* A tick or an untick says what it did and where the count stands now, in both
     languages, and can be taken back from the same line. */
  function showUndo(on) {
    if (!undoTick) return;
    var old = document.getElementById("ncUndo"); if (old && old.parentNode) old.parentNode.removeChild(old);
    var ar = L() === "ar", u = undoTick;
    var lbl = (u.kind === "L" ? (ar ? "محاضرة " : "Lecture ") : (ar ? "سكشن " : "Section ")) + numText(u.n, ar);
    var sub2 = D.subjects.filter(function (x) { return x.id === u.sid; })[0];
    var cnt = counts(sub2 || { lectures: [], sections: [] }), done2 = sub2 ? doneOf(sub2) : 0;
    var tot2 = (cnt.l || 0) + (cnt.sec || 0);
    var now = sub2 ? (ar ? " · خلصت " + digits(done2) + " من " + digits(tot2) : " · " + digits(done2) + " of " + digits(tot2) + " done") : "";
    var head = on === false ? (ar ? "شلت علامة " : "Unticked ") : (ar ? "علّمت " : "Ticked ");
    var el = document.createElement("div");
    el.className = "nc-undo"; el.id = "ncUndo";
    el.innerHTML = "<b>" + head + "<bdi>" + lbl + "</bdi>" + esc(now) + "</b>" +
      '<button type="button">' + (ar ? "تراجع" : "Undo") + "</button>";
    el.querySelector("button").onclick = function () {
      setMark(markKey(u.sid, u.kind, u.n), on === false);
      st.lastMark = null; undoTick = null; save();
      var y = window.scrollY; render(); window.scrollTo(0, y);
      if (el.parentNode) el.parentNode.removeChild(el);
    };
    document.body.appendChild(el);
    if (undoTimer) clearTimeout(undoTimer);
    undoTimer = setTimeout(function () {
      undoTick = null;
      var n2 = document.getElementById("ncUndo"); if (n2 && n2.parentNode) n2.parentNode.removeChild(n2);
    }, 9000);
  }
  function wire() {
    document.querySelectorAll("[data-go]").forEach(function (b) {
      b.onclick = function () { go(b.getAttribute("data-go")); };
    });
    document.querySelectorAll("[data-concept]").forEach(function (b) {
      b.onclick = function () {
        var i = Number(b.getAttribute("data-concept"));
        if (i < 0 || i >= D.concepts.length) return;
        st.concept = i; save(); render();
      };
    });
    document.querySelectorAll("[data-model]").forEach(function (b) {
      b.onclick = function () { st.model = b.getAttribute("data-model"); st.step = 0; save(); go("models"); render(); };
    });
    document.querySelectorAll("[data-step]").forEach(function (b) {
      b.onclick = function () { st.step = Number(b.getAttribute("data-step")); save(); render(); };
    });
    document.querySelectorAll("[data-tab]").forEach(function (b) {
      b.onclick = function () { st.tab = b.getAttribute("data-tab"); save(); render(); };
    });
    document.querySelectorAll("[data-wk]").forEach(function (b) {
      b.onclick = function () { st.wk = Number(b.getAttribute("data-wk")) || 0; st.wkDay = ""; save(); render(); };
    });
    /* a day with an exam opens that exam on the schedule page; a day without one
       is not a button at all, so no cell looks live and does nothing */
    document.querySelectorAll("[data-wkday]").forEach(function (b) {
      b.onclick = function () {
        st.wkDay = b.getAttribute("data-wkday");
        st.tab = b.getAttribute("data-wkex") === "final" ? "final" : "practical";
        save();
        go("exams");
        render();
      };
    });
    document.querySelectorAll("[data-retry]").forEach(function (b) {
      b.onclick = function () { wkLast = null; render(); };
    });
    var wsi = document.getElementById("whoSignIn");
    if (wsi) wsi.onclick = function () { if (window.MNUAUTH) window.MNUAUTH.open(); };
    var retry = document.getElementById("whoRetry");
    if (retry) retry.onclick = function () { mnuClearSeats(); repaintSeats(); };
    var wf = document.getElementById("whoForm");
    if (wf) wf.onsubmit = function (e) {
      e.preventDefault();
      var wi = document.getElementById("whoInput");
      st.whoQuery = (wi && wi.value || "").trim();
      render();
    };
    document.querySelectorAll("[data-pick]").forEach(function (b) {
      b.onclick = function () {
        var v = b.getAttribute("data-pick");
        if (v === "clear") { st.whoPick = null; render(); return; }
        var parts = v.split("|");
        var row = searchLists(st.whoQuery).filter(function (r) { return r.key === parts[0] && String(r.lab) === parts[1] && r.start === parts[2] && String(r.n) === parts[3]; })[0];
        st.whoPick = row ? { key: row.key, lab: row.lab, start: row.start, end: row.end, n: row.n, name: row.name } : null;
        render();
      };
    });
    var fab = document.querySelector('[data-chat="toggle"]');
    if (fab) fab.onclick = function () { st.chatOpen = true; st.chatSeen = true; save(); renderChat(); wireChatActs(); var i0 = document.getElementById("chatInput"); if (i0) i0.focus(); };
    var cxl = document.querySelector('[data-chat="close"]');
    if (cxl) cxl.onclick = function () { st.chatOpen = false; save(); renderChat(); };
    var cf = document.getElementById("chatForm");
    if (cf) cf.onsubmit = function (e) { e.preventDefault(); sendChat(); };
    document.querySelectorAll("[data-plan]").forEach(function (b) {
      b.onclick = function (e) { e.preventDefault(); st.planOpen = !(st.planOpen !== false); save(); render(); };
    });
    document.querySelectorAll("[data-done-toggle]").forEach(function (b) {
      b.onclick = function (e) { e.preventDefault(); var k = "doneOpen" + b.getAttribute("data-done-toggle"); st[k] = st[k] !== true; render(); };
    });
    document.querySelectorAll("[data-open-file]").forEach(function (b) {
      b.onclick = function (e) { e.preventDefault(); var h = b.getAttribute("data-open-file"); if (h) window.open(h, "_blank", "noopener"); };
    });
    /* "I finished it" on the plan card: the card slides away, the tick lands,
       and the undo stays within reach for a few seconds */
    document.querySelectorAll("[data-next-done]").forEach(function (b) {
      b.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        var sid = b.getAttribute("data-next-subj"), p = String(b.getAttribute("data-next-done")).split(":");
        var card = document.getElementById("planCard"), act = function () { nextDone(sid, p[0], p[1]); };
        /* the tick lands on the card, the card holds for a beat, then the next item
           slides in underneath it — a static swap reads as unfinished */
        if (card && !reduceMotion()) { card.classList.add("nc-finishing"); setTimeout(act, 560); } else act();
      };
    });
    document.querySelectorAll("[data-lec]").forEach(function (a) {
      a.addEventListener("click", function () { if (window.MNU_XP_OPEN) { try { window.MNU_XP_OPEN(a.getAttribute("data-lec")); } catch (e) {} } });
    });
    document.querySelectorAll("[data-mark]").forEach(function (b) {
      b.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        var sid = b.getAttribute("data-mark-subj") || st.route.split("/")[1], key = markKey(sid, "", 0);
        var parts = b.getAttribute("data-mark").split(":");
        key = markKey(sid, parts[0], parts[1]);
        var wasOn = st.marks[key] === true;
        if (wasOn) { setMark(key, false); } else { setMark(key, true); st.lastMark = { sid: sid, kind: parts[0], n: parts[1], ts: Date.now() }; }
        undoTick = { sid: sid, kind: parts[0], n: parts[1] };
        /* keep the reader where they were and confirm the tick they just pressed */
        var keepY = window.scrollY;
        save(); render();
        window.scrollTo(0, keepY);
        showUndo(!wasOn);
        if (!signedIn() && !st.welcomeSeen && window.MNU_SHOW_WELCOME) { try { window.MNU_SHOW_WELCOME(); } catch (e) {} }
        var nb = document.querySelector('[data-mark="' + b.getAttribute("data-mark") + '"]');
        if (nb) {
          nb.classList.add("just");
          setTimeout(function () { nb.classList.remove("just"); }, 1200);
        }
      };
    });
    document.querySelectorAll("[data-labtab]").forEach(function (b) {
      b.onclick = function () { st.labTab = b.getAttribute("data-labtab"); save(); render(); };
    });
    // code line clicks
    var cur = st.route === "concepts" ? D.concepts[st.concept].code : (D.models[st.model].steps[st.step] || {}).lines;
    document.querySelectorAll(".cline").forEach(function (row) {
      row.onclick = function () {
        var i = Number(row.getAttribute("data-line")), ln = cur && cur[i];
        if (!ln) return;
        document.querySelectorAll(".cline").forEach(function (r) { r.classList.remove("on"); });
        row.classList.add("on");
        var ex = document.getElementById("explain");
        if (ex) ex.innerHTML = '<span class="ico">' + I.info + "</span><div><h4>" + (L() === "ar" ? "السطر " : "Line ") + pad(i + 1) + "</h4><p>" + T(ln.ex) + '</p><div class="why">' + T(ln.why) + "</div></div>";
      };
    });
    var prev = document.getElementById("prevStep");
    if (prev) prev.onclick = function () { if (st.step > 0) { st.step--; save(); render(); } };
    var next = document.getElementById("nextStep");
    if (next) next.onclick = function () {
      st.done[st.model][st.step] = true;
      if (st.step < D.models[st.model].steps.length - 1) st.step++;
      save(); render(); renderSidebar();
    };
    // lab
    wireLab();
    var rl = document.getElementById("resetLab");
    if (rl) rl.onclick = function () {
      var id = defaultLabLang();
      if (id === "html") st.lab = { html: D.lab.html, css: D.lab.css };
      else delete st.labCodes[id];
      save(); render();
    };
    var rlb = document.getElementById("runLab");
    if (rlb) rlb.onclick = function () { runLab(); };
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.onclick = function () { st.labLang = b.getAttribute("data-lang"); save(); render(); };
    });
    document.querySelectorAll("[data-labfor]").forEach(function (b) {
      b.onclick = function () {
        var sid = b.getAttribute("data-labfor");
        var hit = LAB_LANGS.filter(function (l) { return l.subj === sid; })[0];
        st.labLang = hit ? hit.id : "cpp"; save(); go("lab");
      };
    });
    var cw = document.getElementById("checkWork");
    if (cw) cw.onclick = function () { renderChecks(true); };
    var rp = document.getElementById("reloadPv");
    if (rp) rp.onclick = function () { updatePreview(); };
  }

  function wireChatActs() {
    document.querySelectorAll('#chatRoot [data-go]').forEach(function (b) {
      b.onclick = function () { st.chatOpen = false; save(); go(b.getAttribute("data-go")); renderChat(); };
    });
  }

  /* ---------- accounts: progress that follows the student ---------- */
  window.MNU_RENDER_TOPBAR = renderTopbar;
  window.MNU_PROGRESS_SNAPSHOT = function () { return progressSnapshot(); };
  /* the account took these values: they are no longer this device's to push */
  window.MNU_PROGRESS_CLEAR_DIRTY = function (sent) {
    if (!sent) return;
    Object.keys(sent).forEach(function (k) {
      if (st.marksDirty[k] && st.marks[k] === sent[k]) delete st.marksDirty[k];
    });
    try { localStorage.setItem(LS, JSON.stringify({ theme: st.theme, lang: st.lang, concept: st.concept, model: st.model, step: st.step, tab: st.tab, done: st.done, lab: st.lab, marks: st.marks, marksDirty: st.marksDirty, lastMark: st.lastMark, chatOpen: st.chatOpen, chat: st.chat, labLang: st.labLang, labCodes: st.labCodes, lastSubject: st.lastSubject, chatSeen: st.chatSeen, planOpen: st.planOpen, wk: st.wk, wkDay: st.wkDay, welcomeSeen: st.welcomeSeen })); } catch (e) {}
  };
  window.MNU_APPLY_PROGRESS = function (p, replace) {
    if (!p) return;
    if (replace) {
      st.marks = {}; st.marksDirty = {};
      st.labCodes = {};
      Object.keys(st.done).forEach(function (m) { st.done[m] = [false, false, false]; });
    }
    if (p.marks && typeof p.marks === "object") { Object.keys(p.marks).forEach(function (k) { if (st.marksDirty[k]) return; st.marks[k] = !!p.marks[k]; }); }
    if (p.done && typeof p.done === "object") {
      Object.keys(p.done).forEach(function (m) {
        if (!st.done[m] || !st.done[m].length) st.done[m] = [false, false, false];
        (p.done[m] || []).forEach(function (v, i) { if (v) st.done[m][i] = true; });
      });
    }
    if (p.labCodes && typeof p.labCodes === "object") { Object.keys(p.labCodes).forEach(function (k) { if (!st.labCodes[k] && p.labCodes[k]) st.labCodes[k] = p.labCodes[k]; }); }
    if (p.labLang && !st.labLang) st.labLang = p.labLang;
    if (p.lastSubject) st.lastSubject = p.lastSubject;
    save(); render(); renderTopbar();
  };

  /* ---------- first-visit sign-in prompt ---------- */
  var welPushed = false;
  function closeWelcome(seen, keepEntry) {
    var w = document.getElementById("welcomeWrap");
    if (w) w.parentNode.removeChild(w);
    if (seen) { st.welcomeSeen = true; save(); }
    if (welPushed) { welPushed = false; if (!keepEntry) { try { history.back(); } catch (e) {} } }
  }
  /* Back closes the dialog instead of moving the page behind it. */
  window.addEventListener("popstate", function () { if (welPushed) closeWelcome(false, true); });
  function showWelcome() {
    if (st.welcomeSeen || signedIn() || document.getElementById("welcomeWrap")) return;
    if (window.MNUAUTH && window.MNUAUTH.configured && !window.MNUAUTH.configured()) return;
    var ar = L() === "ar";
    var w = document.createElement("div");
    w.id = "welcomeWrap";
    w.className = "wel-wrap";
    w.innerHTML =
      '<div class="wel-card" role="dialog" aria-modal="true" aria-labelledby="welTitle">' +
        '<button class="wel-x" id="welClose" aria-label="' + (ar ? "إغلاق" : "Close") + '">&times;</button>' +
        '<div class="wel-mark"><span lang="ar">دافور</span><span lang="en">DAFOUR</span></div>' +
        '<div class="wel-kicker">' + (ar ? "تقدّمك بيتحفظ" : "SAVE YOUR PROGRESS") + "</div>" +
        '<h2 id="welTitle">' + (ar ? "سجّل دخولك عشان تقدّمك يفضل معاك" : "Sign in so your progress stays with you") + "</h2>" +
        '<p class="wel-sub">' + (ar ? "تقدّمك بيتحفظ على حسابك، وتلاقيه على أي جهاز تفتح منه." : "Your progress saves to your account, so it is there on any device you open.") + "</p>" +
        '<p class="wel-name">' + (ar ? "واكتب اسمك الحقيقي زي ما هو مكتوب في كشف اللجان — البحث في الكشوف بالاسم." : "Use your real name, exactly as it is written in the seating list — the search goes by name.") + "</p>" +
        '<button class="wel-go" id="welSignIn">' + (ar ? "تسجيل الدخول أو حساب جديد" : "Sign in or create an account") + "</button>" +
        '<button class="wel-skip" id="welSkip">' + (ar ? "كمّل من غير حساب" : "Continue without an account") + "</button>" +
      "</div>";
    document.body.appendChild(w);
    if (!welPushed) { try { history.pushState({ mnuWel: 1 }, ""); welPushed = true; } catch (e) {} }
    var go = function () { closeWelcome(true); if (window.MNUAUTH) window.MNUAUTH.open(); };
    document.getElementById("welSignIn").onclick = go;
    document.getElementById("welSkip").onclick = function () { closeWelcome(true); };
    document.getElementById("welClose").onclick = function () { closeWelcome(true); };
    w.addEventListener("click", function (e) { if (e.target === w) closeWelcome(true); });
    document.addEventListener("keydown", function esc1(e) { if (e.key === "Escape") { closeWelcome(true); document.removeEventListener("keydown", esc1); } });
  }
  function bootWelcome() {
    var tries = 0;
    (function tick() {
      var a = window.MNUAUTH;
      var settled = !a || ((!a.ready || a.ready()) && (!a.resolved || a.resolved()));
      if (!settled && tries++ < 30) return setTimeout(tick, 200);
      /* a guest walks straight in: the sign-in ask comes after the first tick,
         when an account actually buys him something (progress that follows him) */
      if (signedIn()) { st.welcomeSeen = true; save(); }
    })();
  }
  /* Signing out, or signing in as a different student, must not leave the previous
     student's chat, code or ticks on this device. Theme and language stay. */
  window.MNU_RESET_LOCAL_KEEP_UI = function () {
    var keepTheme = st.theme, keepLang = st.lang;
    st.chat = []; st.chatOpen = false; st.chatSeen = false; st.chatTyping = false;
    st.labCodes = {}; st.lab = null; st.labLang = ""; st.runOut = null; st.labTab = "html";
    st.marks = {}; st.marksDirty = {}; st.lastMark = null; st.whoQuery = ""; st.whoPick = null;
    st.done = { m8: [false, false, false], m9: [false, false, false] };
    st.lastSubject = ""; st.step = 0; st.concept = 0; st.tab = "practical";
    st.theme = keepTheme; st.lang = keepLang;
    save();
    try { render(); } catch (e) {}
  };

  window.MNU_SHOW_WELCOME = showWelcome;
  window.MNU_REBUILD_WELCOME = function () {
    var w = document.getElementById("welcomeWrap");
    if (!w || w.className.indexOf("on") < 0) return;
    w.parentNode.removeChild(w);
    showWelcome();
  };
  setTimeout(bootWelcome, 500);

  /* ---------- boot ---------- */
  function routeFromHash() {
    var h = (location.hash || "#/home").replace(/^#\/?/, "");
    return h || "home";
  }
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}
  window.addEventListener("hashchange", function () { st.route = routeFromHash(); render(); });
  var qp = new URLSearchParams(location.search || "");
  if (qp.get("lang") === "ar" || qp.get("lang") === "en") st.lang = qp.get("lang");
  if (qp.get("theme") === "dark" || qp.get("theme") === "light") st.theme = qp.get("theme");
  if (qp.get("tab") === "final" || qp.get("tab") === "practical") st.tab = qp.get("tab");
  applyTheme(); applyLang();
  st.route = routeFromHash();
  render();
  function greetStale() {
    if (st.route !== "home") return false;
    var h1 = document.querySelector(".content .h");
    if (!h1) return false;
    return (h1.textContent || "") !== greeting()[L()];
  }
  var _rt = renderTopbar, rtBusy = false;
  renderTopbar = function () {
    _rt.apply(null, arguments);
    if (rtBusy || !greetStale()) return;
    rtBusy = true;
    try { render(); } finally { rtBusy = false; }
  };
  window.MNU_RENDER_TOPBAR = renderTopbar;
  window.MNU_RENDER = function () { render(); };  /* repaint the open page, e.g. once the session lands */
  setInterval(function () {
    if (st.route.split("/")[0] === "exams") render();
    if (greetStale()) render();
  }, 60000);
  /* the home card counts minutes, so its own line moves every half minute
     without repainting the page under his finger */
  function tickExamLeft() {
    var el = document.querySelector(".ec-left[data-left]");
    if (!el) return;
    var at = Number(el.getAttribute("data-left"));
    if (!at) return;
    var isAr = L() === "ar";
    var txt = leftFor(at, el.getAttribute("data-left-known") === "1", isAr);
    if (el.textContent !== txt) el.textContent = txt;
  }
  setInterval(tickExamLeft, 20000);
})();
