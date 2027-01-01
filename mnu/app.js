/* دافور Study Hub — app shell, router, views */
(function () {
  "use strict";

  /* ---------- state ---------- */
  var LS = "mnu-hub-v1";
  var st = { theme: "light", lang: "ar", labPick: "", route: "home", concept: 0, model: "m8", step: 0, tab: "practical", wk: 0, wkDay: "", labTab: "html", done: { m8: [false, false, false], m9: [false, false, false] }, lab: null, marks: {}, marksDirty: {}, lastMark: null, chatOpen: false, chat: [], whoQuery: "", labLang: "", labCodes: {}, lastSubject: "", runOut: null, chatTyping: false, chatSeen: false };
  try { var saved = JSON.parse(localStorage.getItem(LS) || "{}"); Object.keys(saved).forEach(function (k) { st[k] = saved[k]; }); } catch (e) {}
  /* the exams page used to open on العملي always, which on 30 December was five
     finished practicals while the next final was three days away. Until the
     student picks a tab themselves, the tab holding the next exam that has not
     happened yet opens first; if both tabs are in the past, Finals opens. */
  function tabFromCalendar() {
    try {
      var now = Date.now(), nx = null;
      (D.exams.practical || []).concat(D.exams.final || []).forEach(function (e) {
        var cm = committeeFor(e), t = examDateTime(e, cm).getTime();
        if (examEndMs(e, cm) <= now) return;
        if (!nx || t < nx.t) nx = { t: t, kind: (D.exams.practical || []).indexOf(e) > -1 ? "practical" : "final" };
      });
      return nx ? nx.kind : "final";
    } catch (e) { return "practical"; }
  }
  if (!st.tabChosen) { try { st.tab = tabFromCalendar(); } catch (e) {} }
  /* the document was themed before paint (stored choice, else the device setting);
     whatever it carries is the truth, so a first visit on a dark phone stays dark */
  try { var _dt = document.documentElement.getAttribute("data-theme"); if (_dt === "dark" || _dt === "light") st.theme = _dt; } catch (e) {}
  /* the ask panel never opens itself: it was restored open on every visit once it
     had been opened once, and on a phone it then covered the card underneath */
  st.chatOpen = false;
  if (!st.marks || typeof st.marks !== "object") st.marks = {};
  /* keys whose value changed here since the account last took them: only these go up */
  if (!st.marksDirty || typeof st.marksDirty !== "object") st.marksDirty = {};
  if (!Array.isArray(st.chat)) st.chat = [];
  function save() { try { localStorage.setItem(LS, JSON.stringify({ theme: st.theme, lang: st.lang, concept: st.concept, model: st.model, step: st.step, tab: st.tab, tabChosen: st.tabChosen, done: st.done, lab: st.lab, marks: st.marks, marksDirty: st.marksDirty, lastMark: st.lastMark, chatOpen: st.chatOpen, chat: st.chat, labLang: st.labLang, labPick: st.labPick, labCodes: st.labCodes, lastSubject: st.lastSubject, chatSeen: st.chatSeen, planOpen: st.planOpen, route: st.route, wk: st.wk, wkDay: st.wkDay, welcomeSeen: st.welcomeSeen })); } catch (e) {}  if (window.MNUAUTH && window.MNUAUTH.queueSave) { try { window.MNUAUTH.queueSave(progressSnapshot()); } catch (e2) {} }  if (window.MNU_XP_TOUCH) { try { window.MNU_XP_TOUCH(); } catch (e3) {} } }
  function progressSnapshot() { return { streak: (window.MNU_STREAK_DAYS ? (window.MNU_STREAK_DAYS() || null) : null), marks: st.marks || {}, marksDirty: st.marksDirty || {}, done: st.done || {}, labCodes: st.labCodes || {}, labLang: st.labLang || "", lastSubject: st.lastSubject || "" }; }

  var L = function () { return st.lang; };
  var T = function (p) { return p && (p[st.lang] != null ? p[st.lang] : p.en); };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); };

  /* ---------- icons ---------- */
  var I = {
    menu: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    user: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4S18.3 16.4 19.5 20"/></svg>',
    close: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    install: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v10"/><polyline points="8 9 12 13 16 9"/><path d="M5 16v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg>',
    home: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></svg>',
    code: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 7 4 12 9 17"/><polyline points="15 7 20 12 15 17"/></svg>',
    book: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 18.5V5.5"/></svg>',
    cal: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    layers: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3 3 8l9 5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
    board: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="7" r="2.1"/><circle cx="6" cy="17" r="2.1"/><path d="M11 7h9M11 17h9"/></svg>',
    flask: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5 8.5A2 2 0 0 0 6.7 21h10.6a2 2 0 0 0 1.7-3.5L14 9V3"/><path d="M7.5 15h9"/></svg>',
    /* the language switch says the letter of the language it goes to: a globe at
       19px reads as a ball, a letter reads at a glance */
    langMark: function (to) {
      return '<span class="lang-mark" aria-hidden="true">' + (to === "en" ? "EN" : "\u0639") + "</span>";
    },
    moon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z"/></svg>',
    sun: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7"/></svg>',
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
  /* the Dafoor mark itself lives in mark.js, one source for every page */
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
     switch to Arabic-Indic (0123) while everything else stayed Western, so the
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
    min: { one: "دقيقة واحدة", bare: "دقيقة", two: "دقيقتين", few: "دقائق", many: "دقيقة", en: ["minute", "minutes"] },
    /* a handout can cover two lectures: the counter counts handouts, the label says how many lectures they hold */
    lecbook: { one: "مِلزمة واحدة", bare: "مِلزمة", two: "مِلزمتين", few: "ملازم", many: "مِلزمة", en: ["handout", "handouts"] }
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
      return days === 1 ? (ar ? "بكرة" : "tomorrow") : (ar ? "فاضل " + count(days, "day", true) : digits(days) + (days === 1 ? " day left" : " days left"));
    }
    if (days >= 1) return days === 1 ? (ar ? "بكرة" : "tomorrow") : (ar ? "فاضل " + count(days, "day", true) : digits(days) + (days === 1 ? " day left" : " days left"));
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
    return '<img class="h-face" src="faces/wave.png?v=2" alt="" width="34" height="34">';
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
  /* The files a subject page really lists. The tick list counts curriculum rows, but the
     page also lists the subject's asset files, and for Discrete the section questions
     live only there - counting rows alone answered "0 section files" while the page
     showed three. The tick denominator stays the curriculum; this is the file count. */
  function fileCount(s) {
    var k = counts(s);
    var A = (typeof SUBJ_ASSETS !== "undefined" && SUBJ_ASSETS[s.id]) || {};
    return { l: k.l, sec: Math.max(k.sec, (A.sections || []).length), tick: k.l + k.sec };
  }
  /* progress = only what he ticked himself, over the real number of files */
  function markKey(sid, kind, n) { return sid + "|" + kind + "|" + n; }
  /* one subject id for progress: the app counts with its own ids, and older pages wrote
     the same lecture under web / programming2 / network */
  var SID_ALIAS = { oop:'oop', prog2:'prog2', web:'prog2', programming2:'prog2', db:'db', database:'db', net:'net', network:'net', os:'os', discrete:'discrete', disc:'discrete' };

  /* One lecture is one key: <subject>|L|<n>. Older pages wrote a range, `os|L|3-4`,
     which used to fall through the parser and read as two missing lectures. A range
     now names the lectures it covers. The range key itself is never removed. */
  function expandMark(k) {
    var out = [];
    var m = /^([^|]+)\|([LS])\|(\d+)(?:\s*-\s*(\d+))?$/.exec(String(k || ""));
    if (!m) return out;
    var sid = SID_ALIAS[String(m[1]).toLowerCase()] || m[1];
    var a = +m[3], b = m[4] ? +m[4] : a;
    if (b < a) { var t = a; a = b; b = t; }
    if (b - a > 60) b = a + 60;
    for (var n = a; n <= b; n++) out.push(sid + "|" + m[2] + "|" + n);
    return out;
  }
  /* a range already sitting in this device's store is read the same way */
  (function expandLocalMarks() {
    var add = {};
    Object.keys(st.marks || {}).forEach(function (k) {
      if (st.marks[k] !== true) return;
      expandMark(k).forEach(function (kk) { if (kk !== k && st.marks[kk] !== true) add[kk] = true; });
    });
    Object.keys(add).forEach(function (k) { st.marks[k] = true; });
  })();

  /* A row can be named by a range («3-4») or carry a letter («11b»). The tick lives on
     single numbers, so the row has to read every number it covers: a range row counts
     as done when every lecture in it is done, and a lettered row reads its base number.
     Writing a row writes all of them, so the two directions always agree. */
  function markKeysFor(sid, kind, n) {
    var str = String(n), keys = [markKey(sid, kind, n)], range = false;
    var m = /^(\d+)\s*-\s*(\d+)$/.exec(str);
    if (m) {
      range = true;
      var a = +m[1], b = +m[2];
      if (b < a) { var t = a; a = b; b = t; }
      if (b - a > 60) b = a + 60;
      for (var i = a; i <= b; i++) keys.push(markKey(sid, kind, i));
    } else {
      var q = /^(\d+)\s*[^\d\s]/i.exec(str);
      if (q) keys.push(markKey(sid, kind, q[1]));
    }
    return { keys: keys, range: range };
  }
  function isMarked(sid, kind, n) {
    var m = markKeysFor(sid, kind, n);
    if (!m.range) {
      for (var i = 0; i < m.keys.length; i++) if (st.marks[m.keys[i]] === true) return true;
      return false;
    }
    /* a range row: the row's own key, or every number inside it, reads as done */
    if (st.marks[m.keys[0]] === true) return true;
    var nums = m.keys.slice(1);
    if (!nums.length) return false;
    for (var j = 0; j < nums.length; j++) if (st.marks[nums[j]] !== true) return false;
    return true;
  }
  function setMarkRow(sid, kind, n, on) {
    markKeysFor(sid, kind, n).keys.forEach(function (key) { setMark(key, !!on); });
  }
  /* a removed mark is stored as false, never as a missing key, so a merge write can
     only ever set one key and can never empty the map */
  function setMark(key, on) { st.marks[key] = !!on; st.marksDirty[key] = true; if (on && window.MNU_STREAK_HIT) { try { window.MNU_STREAK_HIT("tick"); } catch (e) {} } }
  function totalOf(s) { var n = counts(s); return n.l + n.sec; }
  function doneOf(s) {
    var c = contentOf(s), d = 0;
    c.lectures.forEach(function (l) { if (isMarked(s.id, "L", l.n)) d++; });
    c.sections.forEach(function (x) { if (isMarked(s.id, "S", x.n)) d++; });
    return d;
  }
  function pctOf(s) { var t = totalOf(s); return t ? Math.round(doneOf(s) / t * 100) : 0; }
  /* A percentage is a claim about his progress, so it waits for the account the
     same way the XP card does: nothing is painted from a half-loaded store, and
     the slot keeps its width so the row cannot jump when the number lands. */
  function pctReady() {
    try {
      if (!window.MNUAUTH || typeof window.MNUAUTH.resolved !== "function") return true;
      return window.MNUAUTH.resolved() === true;
    } catch (e) { return true; }
  }
  function pctHTML(s) {
    return pctReady()
      ? '<bdi dir="ltr">' + digits(pctOf(s)) + "%</bdi>"
      : '<span class="pct-wait" aria-hidden="true">\u00b7\u00b7\u00b7</span>';
  }
  /* when the account lands, whatever the rows are showing right now is replaced
     in one repaint: no poll left running, no number painted from a guess */
  /* one deferred repaint when the account lands; deferred because render() itself
     re-renders the topbar, which calls back here. Runs once: after it, no placeholders remain. */
  var pctRepaintQueued = false;
  window.MNU_PROGRESS_RERENDER = function () {
    if (pctRepaintQueued) return;
    pctRepaintQueued = true;
    setTimeout(function () {
      pctRepaintQueued = false;
      try { if (document.querySelector(".pct-wait") && pctReady()) render(); } catch (e) {}
    }, 0);
  };
  var pctTimer = null;
  function watchPct() {
    if (pctReady() || pctTimer) return;
    var n = 0;
    pctTimer = setInterval(function () {
      n++;
      if (pctReady()) { clearInterval(pctTimer); pctTimer = null; render(); return; }
      if (n > 60) { clearInterval(pctTimer); pctTimer = null; }
    }, 400);
  }

  function markBtn(sid, kind, n, ar, quiet) {
    var on = isMarked(sid, kind, n);
    return '<button class="mark' + (quiet ? " quiet" : "") + (on ? " on" : "") + '" data-mark="' + kind + ":" + n + '" aria-pressed="' + (on ? "true" : "false") + '">' +
      '<span class="box">' + (on ? I.check : "") + "</span><span>" + (on ? (ar ? "خلصت" : "Done") : (ar ? "علّم خلصت" : "Mark done")) + "</span></button>";
  }
  /* One tick changes one row and two numbers. Redrawing the whole subject page for it
     was the single most expensive interaction on the site, so it is done here instead:
     the button is swapped for its own new markup, the counter and the bar are written,
     and anything unexpected hands back to the full render. */
  var onMark = null;
  function tickInPlace(sid, kind, n, btn) {
    try {
      if (!btn || !btn.parentNode) return false;
      var ar = L() === "ar";
      var fresh = markBtn(sid, kind, n, ar, btn.classList.contains("quiet"));
      /* the swap builds a new node, and a new node has no handler: without this
         the second press did nothing, so a tick could never be taken back */
      var tmp = document.createElement("div");
      tmp.innerHTML = fresh;
      var nb2 = tmp.firstElementChild;
      if (nb2) {
        btn.parentNode.replaceChild(nb2, btn);
        nb2.onclick = onMark;
      }
      var s = subjById(sid);
      if (!s) return true;
      var c = contentOf(s);
      var line = document.querySelector(".prog .prog-line b");
      var bar = document.querySelector(".prog .bar i");
      if (line) {
        var doneL = c.lectures.filter(function (l) { return isMarked(sid, "L", l.n); }).length;
        line.innerHTML = ar
          ? "خلصت " + digits(doneL) + " من " + digits(c.lectures.length) + " " + (c.lectures.length === 1 ? "محاضرة" : "محاضرات")
          : digits(doneL) + " of " + digits(c.lectures.length) + (c.lectures.length === 1 ? " lecture" : " lectures");
      }
      if (bar) {
        var tot = c.lectures.length + c.sections.length;
        var done = doneOf(s);
        bar.style.width = (tot ? Math.round(done / tot * 100) : 0) + "%";
      }
      return true;
    } catch (e) { return false; }
  }
  function navItem(route, icon, label, badge) {
    var on = st.route === route || (route === "web" && /^(web|models|lab|concepts|quiz)$/.test(st.route));
    return '<button class="nav-item' + (on ? " active" : "") + '" data-go="' + route + '">' + I[icon] + "<span>" + label + "</span>" + (badge != null ? '<span class="count">' + badge + "</span>" : "") + "</button>";
  }
  /* the phone gets every section the sidebar has, along the bottom, so a third of
     the hub is no longer desktop-only. Each target is a full 44px block. */
  function renderTabbar() {
    var el = document.getElementById("tabbar");
    if (!el) return;
    var ar = L() === "ar";
    var on = function (r) { return st.route === r || (r === "lab" && /^(lab|web|models|concepts|quiz)$/.test(st.route)); };
    var items = [
      { r: "home", i: "home", t: ar ? "الرئيسية" : "Home" },
      { r: "shelf", i: "book", t: ar ? "المواد" : "Subjects" },
      { r: "exams", i: "cal", t: ar ? "الامتحانات" : "Exams" },
      { r: "lab", i: "flask", t: ar ? "جرّب كود" : "Try code" },
      { r: "board", i: "board", t: ar ? "التقدّم" : "Progress" }
    ];
    el.innerHTML = items.map(function (x) {
      /* a subject page belongs to the subjects tab: without this no bottom tab is
         marked while he is reading a subject */
      var active = x.r === "shelf" ? (st.route === "subjects" || st.route.indexOf("subject/") === 0) : on(x.r);
      return '<button class="tb' + (active ? " on" : "") + '" type="button" data-tb="' + x.r + '"' + (active ? ' aria-current="page"' : "") + ">" +
        '<span class="tb-i">' + (I[x.i] || I.home) + '</span><span class="tb-t">' + x.t + "</span></button>";
    }).join("");
    var bs = el.querySelectorAll("[data-tb]");
    for (var i = 0; i < bs.length; i++) {
      bs[i].onclick = function () {
        var r = this.getAttribute("data-tb");
        if (r === "shelf") { go("subjects"); return; }
        go(r);
      };
    }
  }
  function renderSidebar() {
    var L2 = L();
    var subj = D.subjects.map(function (s) {
      var on = st.route === "subject/" + s.id;
      var fin = contentDone(s);
      return '<button class="nav-item' + (on ? " active" : "") + '" data-go="subject/' + s.id + '"><span class="sn"><span>' + (s.id === "prog2" ? T({ en: "Programming 2", ar: "\u0628\u0631\u0645\u062c\u0629 2" }) : T(s.name)) + "</span>" + exTag(s, L2 === "ar") + '</span>'
        '<span class="count' + (fin ? " done-c" : "") + '">' + (fin ? (L2 === "ar" ? "\u0645\u0643\u062a\u0645\u0644" : "done") : pctHTML(s)) + "</span></button>";
    }).join("");
    var plan = D.plan.map(function (p) {
      return '<button class="plan-item" data-go="models"><span class="plan-num">' + p.n + '</span><span><span class="plan-t">' + T(p.name) + '</span><br><span class="plan-s">' + T(p.topic) + "</span></span></button>";
    }).join("");
    document.getElementById("sidebar").innerHTML =
      '<div class="brand">' + (isPhone() ? '<button class="icon-btn brand-menu" id="mnuMenuBtn" aria-label="' + (L2 === "ar" ? "القائمة" : "Menu") + '">' + I.menu + "</button>" : "") + '<div class="brand-logo"><svg class="brand-wm" xmlns="http://www.w3.org/2000/svg" viewBox="-29.81 -534.37 1550.35 700" role="img" aria-label="دافور"> <g fill="currentColor"> <path d="M0.0 45.92Q29.680000000000003 44.24 45.64000000000001 38.64Q61.60000000000001 33.040000000000006 67.76 23.520000000000003Q73.92 14.000000000000002 73.92 0.56V-300.72H182.00000000000003V0.56Q182.00000000000003 48.160000000000004 162.12 84.00000000000001Q142.24 119.84000000000002 106.12 140.84Q70.0 161.84 20.160000000000004 165.20000000000002Z M507.9200000000001 0.0V-126.00000000000001H594.1600000000001V0.0ZM594.1600000000001 0.0V-126.00000000000001Q598.6400000000001 -126.00000000000001 602.0 -108.92000000000002Q605.36 -91.84 605.36 -63.84Q605.36 -34.720000000000006 602.0 -17.360000000000003Q598.6400000000001 0.0 594.1600000000001 0.0ZM258.16 166.32000000000002V40.32000000000001H350.56000000000006Q392.00000000000006 40.32000000000001 406.84000000000003 29.680000000000007Q421.68000000000006 19.040000000000003 421.68000000000006 1.12V-280.56H529.7600000000001V1.12Q529.7600000000001 51.52 507.6400000000001 88.76Q485.5200000000001 126.00000000000001 445.20000000000005 146.16000000000003Q404.88000000000005 166.32000000000002 350.56000000000006 166.32000000000002ZM403.20000000000005 0.0Q351.12 0.0 312.76 -21.000000000000004Q274.40000000000003 -42.00000000000001 253.40000000000003 -77.28000000000002Q232.40000000000003 -112.56000000000002 232.40000000000003 -154.56Q232.40000000000003 -188.72000000000003 245.56000000000003 -217.28000000000003Q258.72 -245.84000000000003 282.24 -267.12Q305.76000000000005 -288.40000000000003 336.84000000000003 -300.16Q367.9200000000001 -311.92 403.20000000000005 -311.92Q437.9200000000001 -311.92 470.96000000000004 -301.84000000000003Q504.0 -291.76000000000005 529.7600000000001 -280.56L486.6400000000001 -169.12Q439.0400000000001 -198.8 403.20000000000005 -198.8Q383.6 -198.8 369.6 -191.8Q355.6 -184.8 348.04 -174.44Q340.48 -164.08 340.48 -154.00000000000003Q340.48 -145.04000000000002 347.20000000000005 -135.52Q353.9200000000001 -126.00000000000001 367.9200000000001 -119.56Q381.9200000000001 -113.12 403.20000000000005 -113.12H498.4000000000001V0.0Z M594.1600000000001 0.0V-126.00000000000001H837.2V-280.56H945.2800000000002V0.0ZM724.0800000000002 -6.720000000000001Q703.3600000000001 -15.680000000000001 686.0000000000001 -36.68000000000001Q668.6400000000001 -57.68000000000001 658.2800000000001 -86.80000000000001Q647.9200000000001 -115.92000000000002 647.9200000000001 -148.96Q647.9200000000001 -198.8 670.8800000000001 -235.20000000000002Q693.8400000000001 -271.6 732.7600000000001 -291.76Q771.6800000000001 -311.92 818.1600000000001 -311.92Q853.44 -311.92 886.48 -301.84000000000003Q919.5200000000001 -291.76000000000005 945.2800000000002 -280.56L902.1600000000001 -171.92000000000002Q875.2800000000001 -183.12 852.3200000000002 -188.72000000000003Q829.3600000000001 -194.32000000000002 809.2 -194.32000000000002Q786.8000000000001 -194.32000000000002 771.6800000000001 -188.16000000000003Q756.5600000000001 -182.00000000000003 748.72 -171.64000000000004Q740.8800000000001 -161.28000000000003 740.8800000000001 -148.4Q740.8800000000001 -136.08 747.8800000000001 -120.96000000000001Q754.8800000000001 -105.84 763.8400000000001 -100.24000000000001ZM594.1600000000001 0.0Q589.6800000000001 0.0 586.32 -17.360000000000003Q582.96 -34.720000000000006 582.96 -63.84Q582.96 -91.84 586.32 -108.92000000000002Q589.6800000000001 -126.00000000000001 594.1600000000001 -126.00000000000001ZM818.7200000000001 -369.6Q792.9600000000002 -369.6 776.7200000000001 -385.56Q760.4800000000001 -401.52 760.4800000000001 -427.28000000000003Q760.4800000000001 -453.04 776.7200000000001 -469.28Q792.9600000000002 -485.52 818.7200000000001 -485.52Q844.4800000000001 -485.52 860.7200000000001 -469.28Q876.9600000000002 -453.04 876.9600000000002 -427.28000000000003Q876.9600000000002 -401.52 860.7200000000001 -385.56Q844.4800000000001 -369.6 818.7200000000001 -369.6Z M1012.4800000000002 0.0V-504.56000000000006H1120.5600000000002V0.0Z M1382.6400000000003 0.0Q1382.0800000000002 -59.36000000000001 1362.7600000000002 -105.00000000000001Q1343.4400000000003 -150.64000000000001 1305.9200000000003 -181.44Q1268.4000000000003 -212.24 1214.0800000000002 -225.68000000000004L1237.0400000000002 -342.16Q1314.88 -324.24 1371.44 -276.64Q1428.0000000000002 -229.04000000000002 1459.0800000000004 -158.48000000000002Q1490.1600000000003 -87.92 1490.7200000000003 0.0ZM1176.5600000000002 0.0V-126.00000000000001H1448.7200000000003V0.0Z"/> <path d="M534.7066796875001 298.67058593750005V342.88835937500005H543.9996484375001Q555.7682031250001 342.88835937500005 561.2335351562501 337.55632812500005Q566.6988671875001 332.22429687500005 566.6988671875001 320.72234375000005Q566.6988671875001 309.29656250000005 561.2335351562501 303.98357421875005Q555.7682031250001 298.67058593750005 543.9996484375001 298.67058593750005ZM527.0133203125001 292.34832031250005H542.8189843750001Q559.3482812500001 292.34832031250005 567.0797265625001 299.22283203125005Q574.8111718750001 306.09734375000005 574.8111718750001 320.72234375000005Q574.8111718750001 335.42351562500005 567.0416406250001 342.31707031250005Q559.2721093750001 349.21062500000005 542.8189843750001 349.21062500000005H527.0133203125001Z M628.1086328125001 299.92742187500005 617.6730859375001 328.22527343750005H638.5822656250001ZM623.7668359375001 292.34832031250005H632.4885156250001L654.1594140625001 349.21062500000005H646.1613671875001L640.9816796875001 334.62371093750005H615.3498437500001L610.1701562500001 349.21062500000005H602.0578515625001Z M685.8621484375001 292.34832031250005H718.5398828125001V298.82292968750005H693.5555078125001V315.58074218750005H716.1023828125001V322.05535156250005H693.5555078125001V349.21062500000005H685.8621484375001Z M777.2074609375002 297.56609375000005Q768.8285546875002 297.56609375000005 763.8964257812502 303.81218750000005Q758.9642968750002 310.05828125000005 758.9642968750002 320.83660156250005Q758.9642968750002 331.57683593750005 763.8964257812502 337.82292968750005Q768.8285546875002 344.06902343750005 777.2074609375002 344.06902343750005Q785.5863671875002 344.06902343750005 790.4804101562502 337.82292968750005Q795.3744531250002 331.57683593750005 795.3744531250002 320.83660156250005Q795.3744531250002 310.05828125000005 790.4804101562502 303.81218750000005Q785.5863671875002 297.56609375000005 777.2074609375002 297.56609375000005ZM777.2074609375002 291.32000000000005Q789.1664453125002 291.32000000000005 796.3266015625002 299.33708984375005Q803.4867578125002 307.35417968750005 803.4867578125002 320.83660156250005Q803.4867578125002 334.28093750000005 796.3266015625002 342.29802734375005Q789.1664453125002 350.31511718750005 777.2074609375002 350.31511718750005Q765.2103906250002 350.31511718750005 758.0311914062502 342.31707031250005Q750.8519921875002 334.31902343750005 750.8519921875002 320.83660156250005Q750.8519921875002 307.35417968750005 758.0311914062502 299.33708984375005Q765.2103906250002 291.32000000000005 777.2074609375002 291.32000000000005Z M838.0459375000002 292.34832031250005H845.7773828125002V326.89226562500005Q845.7773828125002 336.03289062500005 849.0908593750002 340.05095703125005Q852.4043359375002 344.06902343750005 859.8310937500002 344.06902343750005Q867.2197656250002 344.06902343750005 870.5332421875002 340.05095703125005Q873.8467187500002 336.03289062500005 873.8467187500002 326.89226562500005V292.34832031250005H881.5781640625002V327.84441406250005Q881.5781640625002 338.96550781250005 876.0747460937502 344.64031250000005Q870.5713281250002 350.31511718750005 859.8310937500002 350.31511718750005Q849.0527734375002 350.31511718750005 843.5493554687502 344.64031250000005Q838.0459375000002 338.96550781250005 838.0459375000002 327.84441406250005Z M946.3775781250001 322.55046875000005Q948.8531640625001 323.38835937500005 951.1954492187501 326.13054687500005Q953.5377343750001 328.87273437500005 955.8990625000001 333.67156250000005L963.7066796875001 349.21062500000005H955.4420312500001L948.1676171875001 334.62371093750005Q945.3492578125001 328.91082031250005 942.7022851562501 327.04460937500005Q940.0553125000001 325.17839843750005 935.4850000000001 325.17839843750005H927.1060937500001V349.21062500000005H919.4127343750001V292.34832031250005H936.7799218750001Q946.5299218750001 292.34832031250005 951.3287500000001 296.42351562500005Q956.1275781250001 300.49871093750005 956.1275781250001 308.72527343750005Q956.1275781250001 314.09539062500005 953.6329492187501 317.63738281250005Q951.1383203125001 321.17937500000005 946.3775781250001 322.55046875000005ZM927.1060937500001 298.67058593750005V318.85613281250005H936.7799218750001Q942.3404687500001 318.85613281250005 945.1778710937501 316.28533203125005Q948.0152734375001 313.71453125000005 948.0152734375001 308.72527343750005Q948.0152734375001 303.73601562500005 945.1778710937501 301.20330078125005Q942.3404687500001 298.67058593750005 936.7799218750001 298.67058593750005Z"/> </g> </svg></div></div>' +
      '<div class="uni"><b>' + T(D.uni) + "</b><span>" + T(D.faculty) + "</span></div>" +
      '<nav class="nav nav-main">' +
      navItem("home", "home", L2 === "ar" ? "الرئيسية" : "Home") +
      navItem("exams", "cal", L2 === "ar" ? "الامتحانات" : "Exams") +
      navItem("lab", "flask", L2 === "ar" ? "جرّب كود" : "Try code") +
      navItem("board", "board", L2 === "ar" ? "التقدّم" : "Progress") +
      "</nav>" +
      '<div class="side-label">' + (L2 === "ar" ? "المواد" : "Subjects") + "</div>" +
      '<nav class="nav nav-subj">' + subj + "</nav>" +
      '<div class="home-xp side-xp">' + ((window.MNU_XP_READY && window.MNU_XP_HOME) ? window.MNU_XP_HOME() : (window.MNU_XP_WAITROW ? window.MNU_XP_WAITROW() : "")) + "</div>" +
      '<div class="side-label plan-label">' + (L2 === "ar" ? "خطة دراستك" : "Your study plan") + "</div>" +
      '<div class="plan"><button class="plan-item" data-go="home"><span class="plan-num">' + I.check + '</span><span><span class="plan-t">' + (L2 === "ar" ? "خطة المذاكرة" : "Study plan") + '</span><br><span class="plan-s">' + (L2 === "ar" ? "اللي فاضل قبل الامتحان الجاي" : "What is left before your next exam") + "</span></span></button></div>" +
      '<button class="side-idea' + (st.route === "ideas" ? " active" : "") + '" data-go="ideas">' + I.idea + "<span>" + (L2 === "ar" ? "اقتراحات" : "Suggestions") + "</span></button>" +
      (installMode() ? '<button class="side-idea side-install" type="button" data-install="1">' + I.install + "<span>" + (L2 === "ar" ? "ثبّت التطبيق" : "Install app") + "</span></button>" : "") +
      '<div class="night-card"><span class="moon">' + I.moon + "</span><p>" + (L2 === "ar" ? "شوية تقدّم كل يوم بيوصلوا بعيد." : "A little progress goes a long way.") + '</p><span class="tiny">' + (L2 === "ar" ? "إنت قدها" : "You've got this") + "</span></div>" +
      '<div class="side-fig">' + brandLock() + '</div>';
  }

  var CRUMBS = {
    home: [{ t: { en: "DAFOOR", ar: "دافور" } }],
    web: [{ t: { en: "DAFOOR", ar: "دافور" } }, { t: { en: "Programming 2 · Web", ar: "برمجة 2 · ويب" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }],
    concepts: [{ t: { en: "DAFOOR", ar: "دافور" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }, { t: { en: "HTML & CSS", ar: "HTML & CSS" } }],
    subjects: [{ t: { en: "DAFOOR", ar: "دافور" } }, { t: { en: "Subjects", ar: "المواد" } }],
    exams: [{ t: { en: "DAFOOR", ar: "دافور" } }, { t: { en: "Exam schedule", ar: "جدول الامتحانات" } }],
    models: [{ t: { en: "DAFOOR", ar: "دافور" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }, { t: { en: "Exam models", ar: "موديلات الامتحان" } }],
    lab: [{ t: { en: "DAFOOR", ar: "دافور" } }, { t: { en: "Try code", ar: "جرّب كود" } }],
    board: [{ t: { en: "DAFOOR", ar: "دافور" } }, { t: { en: "Progress", ar: "التقدّم" } }]
    ,ideas: [{ t: { en: "DAFOOR", ar: "دافور" } }, { t: { en: "Suggestions", ar: "اقتراحات" } }]
    ,quiz: [{ t: { en: "DAFOOR", ar: "دافور" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }, { t: { en: "Revision quiz", ar: "مراجعة" } }]
  };
  /* the word «دافور» as the same SVG the splash uses, inlined here so the drawer
     footer never depends on another script having loaded */
  var BRAND_WORD = '<svg viewBox="-29.81 -534.37 1550.35 700" role="img" aria-label="دافور" fill="currentColor" focusable="false"><g><path d="M0.0 45.92Q29.680000000000003 44.24 45.64000000000001 38.64Q61.60000000000001 33.040000000000006 67.76 23.520000000000003Q73.92 14.000000000000002 73.92 0.56V-300.72H182.00000000000003V0.56Q182.00000000000003 48.160000000000004 162.12 84.00000000000001Q142.24 119.84000000000002 106.12 140.84Q70.0 161.84 20.160000000000004 165.20000000000002Z M507.9200000000001 0.0V-126.00000000000001H594.1600000000001V0.0ZM594.1600000000001 0.0V-126.00000000000001Q598.6400000000001 -126.00000000000001 602.0 -108.92000000000002Q605.36 -91.84 605.36 -63.84Q605.36 -34.720000000000006 602.0 -17.360000000000003Q598.6400000000001 0.0 594.1600000000001 0.0ZM258.16 166.32000000000002V40.32000000000001H350.56000000000006Q392.00000000000006 40.32000000000001 406.84000000000003 29.680000000000007Q421.68000000000006 19.040000000000003 421.68000000000006 1.12V-280.56H529.7600000000001V1.12Q529.7600000000001 51.52 507.6400000000001 88.76Q485.5200000000001 126.00000000000001 445.20000000000005 146.16000000000003Q404.88000000000005 166.32000000000002 350.56000000000006 166.32000000000002ZM403.20000000000005 0.0Q351.12 0.0 312.76 -21.000000000000004Q274.40000000000003 -42.00000000000001 253.40000000000003 -77.28000000000002Q232.40000000000003 -112.56000000000002 232.40000000000003 -154.56Q232.40000000000003 -188.72000000000003 245.56000000000003 -217.28000000000003Q258.72 -245.84000000000003 282.24 -267.12Q305.76000000000005 -288.40000000000003 336.84000000000003 -300.16Q367.9200000000001 -311.92 403.20000000000005 -311.92Q437.9200000000001 -311.92 470.96000000000004 -301.84000000000003Q504.0 -291.76000000000005 529.7600000000001 -280.56L486.6400000000001 -169.12Q439.0400000000001 -198.8 403.20000000000005 -198.8Q383.6 -198.8 369.6 -191.8Q355.6 -184.8 348.04 -174.44Q340.48 -164.08 340.48 -154.00000000000003Q340.48 -145.04000000000002 347.20000000000005 -135.52Q353.9200000000001 -126.00000000000001 367.9200000000001 -119.56Q381.9200000000001 -113.12 403.20000000000005 -113.12H498.4000000000001V0.0Z M594.1600000000001 0.0V-126.00000000000001H837.2V-280.56H945.2800000000002V0.0ZM724.0800000000002 -6.720000000000001Q703.3600000000001 -15.680000000000001 686.0000000000001 -36.68000000000001Q668.6400000000001 -57.68000000000001 658.2800000000001 -86.80000000000001Q647.9200000000001 -115.92000000000002 647.9200000000001 -148.96Q647.9200000000001 -198.8 670.8800000000001 -235.20000000000002Q693.8400000000001 -271.6 732.7600000000001 -291.76Q771.6800000000001 -311.92 818.1600000000001 -311.92Q853.44 -311.92 886.48 -301.84000000000003Q919.5200000000001 -291.76000000000005 945.2800000000002 -280.56L902.1600000000001 -171.92000000000002Q875.2800000000001 -183.12 852.3200000000002 -188.72000000000003Q829.3600000000001 -194.32000000000002 809.2 -194.32000000000002Q786.8000000000001 -194.32000000000002 771.6800000000001 -188.16000000000003Q756.5600000000001 -182.00000000000003 748.72 -171.64000000000004Q740.8800000000001 -161.28000000000003 740.8800000000001 -148.4Q740.8800000000001 -136.08 747.8800000000001 -120.96000000000001Q754.8800000000001 -105.84 763.8400000000001 -100.24000000000001ZM594.1600000000001 0.0Q589.6800000000001 0.0 586.32 -17.360000000000003Q582.96 -34.720000000000006 582.96 -63.84Q582.96 -91.84 586.32 -108.92000000000002Q589.6800000000001 -126.00000000000001 594.1600000000001 -126.00000000000001ZM818.7200000000001 -369.6Q792.9600000000002 -369.6 776.7200000000001 -385.56Q760.4800000000001 -401.52 760.4800000000001 -427.28000000000003Q760.4800000000001 -453.04 776.7200000000001 -469.28Q792.9600000000002 -485.52 818.7200000000001 -485.52Q844.4800000000001 -485.52 860.7200000000001 -469.28Q876.9600000000002 -453.04 876.9600000000002 -427.28000000000003Q876.9600000000002 -401.52 860.7200000000001 -385.56Q844.4800000000001 -369.6 818.7200000000001 -369.6Z M1012.4800000000002 0.0V-504.56000000000006H1120.5600000000002V0.0Z M1382.6400000000003 0.0Q1382.0800000000002 -59.36000000000001 1362.7600000000002 -105.00000000000001Q1343.4400000000003 -150.64000000000001 1305.9200000000003 -181.44Q1268.4000000000003 -212.24 1214.0800000000002 -225.68000000000004L1237.0400000000002 -342.16Q1314.88 -324.24 1371.44 -276.64Q1428.0000000000002 -229.04000000000002 1459.0800000000004 -158.48000000000002Q1490.1600000000003 -87.92 1490.7200000000003 0.0ZM1176.5600000000002 0.0V-126.00000000000001H1448.7200000000003V0.0Z"/><path d="M534.7066796875001 298.67058593750005V342.88835937500005H543.9996484375001Q555.7682031250001 342.88835937500005 561.2335351562501 337.55632812500005Q566.6988671875001 332.22429687500005 566.6988671875001 320.72234375000005Q566.6988671875001 309.29656250000005 561.2335351562501 303.98357421875005Q555.7682031250001 298.67058593750005 543.9996484375001 298.67058593750005ZM527.0133203125001 292.34832031250005H542.8189843750001Q559.3482812500001 292.34832031250005 567.0797265625001 299.22283203125005Q574.8111718750001 306.09734375000005 574.8111718750001 320.72234375000005Q574.8111718750001 335.42351562500005 567.0416406250001 342.31707031250005Q559.2721093750001 349.21062500000005 542.8189843750001 349.21062500000005H527.0133203125001Z M628.1086328125001 299.92742187500005 617.6730859375001 328.22527343750005H638.5822656250001ZM623.7668359375001 292.34832031250005H632.4885156250001L654.1594140625001 349.21062500000005H646.1613671875001L640.9816796875001 334.62371093750005H615.3498437500001L610.1701562500001 349.21062500000005H602.0578515625001Z M685.8621484375001 292.34832031250005H718.5398828125001V298.82292968750005H693.5555078125001V315.58074218750005H716.1023828125001V322.05535156250005H693.5555078125001V349.21062500000005H685.8621484375001Z M777.2074609375002 297.56609375000005Q768.8285546875002 297.56609375000005 763.8964257812502 303.81218750000005Q758.9642968750002 310.05828125000005 758.9642968750002 320.83660156250005Q758.9642968750002 331.57683593750005 763.8964257812502 337.82292968750005Q768.8285546875002 344.06902343750005 777.2074609375002 344.06902343750005Q785.5863671875002 344.06902343750005 790.4804101562502 337.82292968750005Q795.3744531250002 331.57683593750005 795.3744531250002 320.83660156250005Q795.3744531250002 310.05828125000005 790.4804101562502 303.81218750000005Q785.5863671875002 297.56609375000005 777.2074609375002 297.56609375000005ZM777.2074609375002 291.32000000000005Q789.1664453125002 291.32000000000005 796.3266015625002 299.33708984375005Q803.4867578125002 307.35417968750005 803.4867578125002 320.83660156250005Q803.4867578125002 334.28093750000005 796.3266015625002 342.29802734375005Q789.1664453125002 350.31511718750005 777.2074609375002 350.31511718750005Q765.2103906250002 350.31511718750005 758.0311914062502 342.31707031250005Q750.8519921875002 334.31902343750005 750.8519921875002 320.83660156250005Q750.8519921875002 307.35417968750005 758.0311914062502 299.33708984375005Q765.2103906250002 291.32000000000005 777.2074609375002 291.32000000000005Z M838.0459375000002 292.34832031250005H845.7773828125002V326.89226562500005Q845.7773828125002 336.03289062500005 849.0908593750002 340.05095703125005Q852.4043359375002 344.06902343750005 859.8310937500002 344.06902343750005Q867.2197656250002 344.06902343750005 870.5332421875002 340.05095703125005Q873.8467187500002 336.03289062500005 873.8467187500002 326.89226562500005V292.34832031250005H881.5781640625002V327.84441406250005Q881.5781640625002 338.96550781250005 876.0747460937502 344.64031250000005Q870.5713281250002 350.31511718750005 859.8310937500002 350.31511718750005Q849.0527734375002 350.31511718750005 843.5493554687502 344.64031250000005Q838.0459375000002 338.96550781250005 838.0459375000002 327.84441406250005Z M946.3775781250001 322.55046875000005Q948.8531640625001 323.38835937500005 951.1954492187501 326.13054687500005Q953.5377343750001 328.87273437500005 955.8990625000001 333.67156250000005L963.7066796875001 349.21062500000005H955.4420312500001L948.1676171875001 334.62371093750005Q945.3492578125001 328.91082031250005 942.7022851562501 327.04460937500005Q940.0553125000001 325.17839843750005 935.4850000000001 325.17839843750005H927.1060937500001V349.21062500000005H919.4127343750001V292.34832031250005H936.7799218750001Q946.5299218750001 292.34832031250005 951.3287500000001 296.42351562500005Q956.1275781250001 300.49871093750005 956.1275781250001 308.72527343750005Q956.1275781250001 314.09539062500005 953.6329492187501 317.63738281250005Q951.1383203125001 321.17937500000005 946.3775781250001 322.55046875000005ZM927.1060937500001 298.67058593750005V318.85613281250005H936.7799218750001Q942.3404687500001 318.85613281250005 945.1778710937501 316.28533203125005Q948.0152734375001 313.71453125000005 948.0152734375001 308.72527343750005Q948.0152734375001 303.73601562500005 945.1778710937501 301.20330078125005Q942.3404687500001 298.67058593750005 936.7799218750001 298.67058593750005Z"/></g></svg>';
  function brandLock() {
    return '<span class="brand-lock"><img src="faces/dafor-standing.png" alt="" width="120" height="284" loading="lazy" decoding="async"><span class="brand-word">' + BRAND_WORD + '</span></span>';
  }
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
    /* the same control opens and closes: a button that only ever opens leaves the
       student hunting for the way out */
    st.chatOpen = !st.chatOpen; st.chatSeen = true; save(); renderChat();
    var i0 = st.chatOpen ? document.getElementById("chatInput") : null;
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
  /* ---------- install: the hub as an app ----------
     Chrome on Android and on a desktop fires beforeinstallprompt only when the page
     really can be installed, so that event — and nothing else — decides whether the
     row exists. iOS has no prompt at all: the same row opens the three steps Safari
     needs, and the sheet says plainly that they are Safari's, not ours. Inside an
     installed app there is nothing to install, so the row is not drawn. */
  var deferredInstall = null;
  function isStandalone() {
    try { if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) return true; } catch (e) {}
    try { if (window.matchMedia && window.matchMedia("(display-mode: fullscreen)").matches) return true; } catch (e) {}
    return !!(window.navigator && window.navigator.standalone === true);
  }
  function isIOS() {
    var ua = navigator.userAgent || "";
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return /Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1;
  }
  function installMode() {
    if (isStandalone()) return "";
    if (deferredInstall) return "prompt";
    if (isIOS()) return "ios";
    return "";
  }
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredInstall = e;
    /* a full render, not three pieces: the sidebar owns the phone's bar, so
       rebuilding the sidebar alone would leave renderTopbar with no element */
    try { render(); } catch (err) {}
  });
  window.addEventListener("appinstalled", function () {
    deferredInstall = null;
    closeInstallPop();
    try { render(); } catch (err) {}
  });
  function installShareIcon() {
    return '<svg class="inst-share" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M8 8H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-2"/>' +
      '<path d="M12 15V3"/><polyline points="8 7 12 3 16 7"/></svg>';
  }
  /* the popover: a glass card that hangs under the control that opened it. The
     install action lives inside it, with one line about what it does; on iOS the
     same card carries Safari's three steps, because there is nothing to call. */
  function installPopHTML(ar) {
    var prompt = !!deferredInstall, ios = isIOS();
    var steps = ios
      ? '<ol class="inst-steps">' +
          '<li><span class="inst-n">1</span><span>' + (ar ? "دوس على زرار المشاركة" : "Tap the Share button") + installShareIcon() + "</span></li>" +
          '<li><span class="inst-n">2</span><span>' + (ar ? "اختار «إضافة إلى الشاشة الرئيسية»." : "Choose “Add to Home Screen”.") + "</span></li>" +
          '<li><span class="inst-n">3</span><span>' + (ar ? "دوس «إضافة»." : "Tap “Add”.") + "</span></li>" +
        "</ol>"
      : "";
    return '<div class="inst-pop" id="instPop" role="dialog" aria-labelledby="instTitle">' +
      '<div class="inst-top">' +
        '<span class="inst-badge" aria-hidden="true">' + I.install + "</span>" +
        "<div>" +
          '<b id="instTitle">' + (ar ? "ثبّت دافور" : "Install Dafoor") + "</b>" +
          '<span class="inst-line">' + (ar ? "هيفتح زي أي تطبيق، من غير شريط المتصفح." : "Opens like an app, without the browser bar.") + "</span>" +
        "</div>" +
      "</div>" +
      (prompt ? '<button class="inst-main" type="button" data-install-go="1">' + I.install + "<span>" + (ar ? "ثبّت التطبيق" : "Install app") + "</span></button>" : "") +
      steps +
      (prompt ? '<p class="inst-note">' + (ar ? "هتلاقي أيقونة دافور على شاشتك زي أي تطبيق." : "The Dafoor icon lands on your screen like any app.") + "</p>" : "") +
      "</div>";
  }
  function placeInstallPop() {
    var pop = document.getElementById("instPop"), trg = installTrigger;
    if (!pop || !trg) return;
    var r = trg.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    var w = pop.offsetWidth, h = pop.offsetHeight, gap = 8, edge = 8;
    /* a phone has no room to hang the card off one control: it sits centred under
       the bar, which is where the eye already is */
    var left = vw <= 700 ? Math.round((vw - w) / 2) : r.left;
    if (left < edge) left = edge;
    if (left + w > vw - edge) left = vw - w - edge;
    var top = r.bottom + gap;
    if (top + h > vh - edge) top = Math.max(edge, r.top - h - gap);
    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(top) + "px";
  }
  var installTrigger = null;
  function closeInstallPop() {
    var pop = document.getElementById("instPop");
    if (pop && pop.parentNode) pop.parentNode.removeChild(pop);
    if (installTrigger) { installTrigger.setAttribute("aria-expanded", "false"); installTrigger = null; }
  }
  function toggleInstallPop(trg) {
    if (installTrigger === trg && document.getElementById("instPop")) { closeInstallPop(); return; }
    closeInstallPop();
    installTrigger = trg;
    if (trg && trg.setAttribute) trg.setAttribute("aria-expanded", "true");
    var ar = L() === "ar";
    var wrap = document.createElement("div");
    wrap.innerHTML = installPopHTML(ar);
    document.body.appendChild(wrap.firstChild);
    placeInstallPop();
    var go = document.querySelector("#instPop [data-install-go]");
    if (go) go.onclick = function () { startInstall(); };
  }
  function startInstall() {
    if (!deferredInstall) return;
    var ev = deferredInstall;
    deferredInstall = null;
    try { ev.prompt(); } catch (e) {}
    if (ev.userChoice && ev.userChoice.then) {
      ev.userChoice.then(function () { closeInstallPop(); try { render(); } catch (e) {} });
    }
  }
  window.addEventListener("resize", function () { if (document.getElementById("instPop")) placeInstallPop(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeInstallPop(); });
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-install]") : null;
    if (t) { e.preventDefault(); toggleInstallPop(t); return; }
    /* a click anywhere else closes it, except inside the card itself */
    if (document.getElementById("instPop") && !(e.target.closest && e.target.closest("#instPop"))) closeInstallPop();
  });
  /* the smallest service worker that makes the hub installable and does nothing
     else: no cache, so a file that changes is never served from an old copy */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      try { navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {}); } catch (e) {}
    });
  }

  function renderPhoneMenu() {
    var el = phoneMenuEl(), ar = L() === "ar";
    var subj = D.subjects.map(function (s) {
      var fin = contentDone(s);
      return '<button class="pm-subj' + (st.route === "subject/" + s.id ? " on" : "") + '" data-go="subject/' + s.id + '"><span class="pm-name"><span>' +
        (s.id === "prog2" ? T({ en: "Programming 2", ar: "\u0628\u0631\u0645\u062c\u0629 2" }) : T(s.name)) + "</span>" + exTag(s, ar) + "</span><b>" +
        (fin ? (ar ? "\u0645\u0643\u062a\u0645\u0644" : "done") : pctHTML(s)) + "</b></button>";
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
      '<div class="pm-head"><span>' + (ar ? "\u0627\u0644\u0642\u0627\u0626\u0645\u0629" : "MENU") + '</span><button class="pm-x" id="pmClose" aria-label="' + (ar ? "\u0625\u063a\u0644\u0627\u0642" : "Close") + '">' + I.close + "</button></div>" +
      '<div class="pm-body">' +
      '<div><div class="pm-lbl">' + (ar ? "\u0631\u0648\u062d \u0644\u064a\u0646" : "GO TO") + '</div><div class="pm-grid">' + nav +
        '<button class="pm-btn" data-go="subjects">' + I.book + "<span>" + (ar ? "\u0627\u0644\u0645\u0648\u0627\u062f" : "Subjects") + "</span></button>" +
        "</div></div>" +
      '<div><div class="pm-lbl">' + (ar ? "\u0627\u0644\u0645\u0648\u0627\u062f" : "SUBJECTS") + '</div><div class="pm-subjlist">' + subj + "</div></div>" +
      '<div><div class="pm-lbl">' + (ar ? "\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a" : "SETTINGS") + '</div><div class="pm-grid">' +
      '<button class="pm-btn" id="pmTheme">' + (st.theme === "dark" ? I.sun : I.moon) + "<span>" + (ar ? "\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0644\u064a\u0644\u064a" : "Dark mode") + "</span></button>" +
      '<button class="pm-btn" id="pmLang">' + I.globe + "<span>" + (ar ? "English" : "\u0627\u0644\u0639\u0631\u0628\u064a\u0629") + "</span></button>" +
      (installMode() ? '<button class="pm-btn" type="button" data-install="1">' + I.install + "<span>" + (ar ? "ثبّت التطبيق" : "Install app") + "</span></button>" : "") +
      '<button class="pm-btn" id="pmAcct">' + I.user + "<span>" + (signedIn() ? (ar ? "\u062d\u0633\u0627\u0628\u064a" : "My account") : (ar ? "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644" : "Sign in")) + "</span></button>" +
      (isOwnerNow() ? '<a class="pm-btn" href="owner.html">' + (ar ? "\u0635\u0641\u062d\u0629 \u0627\u0644\u0645\u0627\u0644\u0643" : "Owner area") + "</a>" : "") +
      "</div></div>" +
      '<div class="pm-foot"><div class="pm-fig">' + brandLock() + '</div><b>' + T(D.uni) + "</b><br>" + T(D.faculty) + "<br>" +
      (signedIn() ? (ar ? "\u0627\u0644\u062a\u0642\u062f\u0651\u0645 \u0645\u062d\u0641\u0648\u0638 \u0639\u0644\u0649 \u062d\u0633\u0627\u0628\u0643." : "Progress saved to your account.") : (ar ? "\u0627\u0644\u062a\u0642\u062f\u0651\u0645 \u0645\u062d\u0641\u0648\u0638 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u062f\u0647 \u0628\u0633." : "Progress saved on this device only.")) + "</div>" +
      "</div>";
    var cl = document.getElementById("pmClose");
    if (cl) cl.onclick = closePhoneMenu;
    var th = document.getElementById("pmTheme");
    if (th) th.onclick = function () { switchTheme(th, renderPhoneMenu); };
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
    /* the bar's own state, so the stylesheet can decide which controls fit: a
       signed-out visitor keeps the sign-in control, and the install entry waits
       in the menu until there is room for both */
    var tbEl = document.getElementById("topbar");
    if (tbEl) { if (signedIn()) tbEl.classList.remove("is-out"); else tbEl.classList.add("is-out"); }
    var items = (CRUMBS[base] || CRUMBS.home).slice();
    /* the sidebar carries the wordmark right beside this bar, so the trail
       starts at the page itself and never repeats the site name */
    items.shift();
    /* the lab belongs to the subject he opened it from, so the trail says which */
    if (base === "lab" && st.lastSubject) {
      var lsub = D.subjects.filter(function (x) { return x.id === st.lastSubject; })[0];
      if (lsub) items.splice(0, 0, { t: lsub.name });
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
      /* the phone bar carries the wordmark on one side and the chat button on the other.
         The trail's last step is only worth the width when it says something the
         wordmark does not: on the home page it is the site name again, so it goes. */
      document.getElementById("topbar").innerHTML = (items.length ? '<div class="crumbs"><span class="cur">' + T(last.t) + '</span></div>' : "") +
        '<div class="topbar-right">' +
        /* a signed-out visitor always has a way in, right in the bar, so nobody has
           to scroll to the level card or open the drawer to find the account */
        /* the sign-in control keeps a place in the bar at every width: below 360
           the label goes and the person icon stays, so the only way to sign in is
           never a card a thousand pixels down the page */
        (!signedIn() ? '<button class="signin-m" id="acctBtnM" type="button" aria-label="' + (L() === "ar" ? "تسجيل الدخول" : "Sign in") + '"><span class="si-ico">' + I.user + '</span><span class="si-t">' + (L() === "ar" ? "دخول" : "Sign in") + "</span></button>" : "") +
        /* the mode switch sits beside the chat bubble so he never has to open the
           drawer for it; the drawer keeps its own control, both flip the same way */
        /* the moon and the sun say which mode you are in, and the language button
           wears the letter of the language it switches to */
        (installMode() ? '<button class="icon-btn inst-btn" id="instBtnM" type="button" data-install="1" aria-expanded="false" aria-label="' + (L() === "ar" ? "ثبّت التطبيق" : "Install app") + '">' + I.install + "</button>" : "") +
        '<button class="icon-btn theme-m" id="themeBtnM" type="button" aria-label="' + (st.theme === "dark" ? (L() === "ar" ? "الوضع الليلي" : "Dark mode") : (L() === "ar" ? "الوضع النهاري" : "Light mode")) + '">' + (st.theme === "dark" ? I.moon : I.sun) + "</button>" +
        '<button class="icon-btn lang-m" id="langBtnM" type="button" aria-label="' + (L() === "ar" ? "English" : "العربية") + '" title="' + (L() === "ar" ? "English" : "العربية") + '">' + I.langMark(L() === "ar" ? "en" : "ar") + "</button>" +
        '<button class="ask-btn" id="askBtn" type="button" aria-label="' + (L() === "ar" ? "اسألني" : "Ask me") + '">' + I.chat + "</button></div>";
      /* the level is not in this bar: the card under it carries it, whole */
      var lvSlot = document.getElementById("lvSlot");
      if (lvSlot) lvSlot.innerHTML = "";
      var mb = document.getElementById("mnuMenuBtn");
      if (mb) mb.onclick = openPhoneMenu;
      var tm = document.getElementById("themeBtnM");
      if (tm) tm.onclick = function () { switchTheme(tm); };
      var lm = document.getElementById("langBtnM");
      if (lm) lm.onclick = function () { st.lang = st.lang === "ar" ? "en" : "ar"; save(); applyLang(); render(); };
      var am = document.getElementById("acctBtnM");
      if (am) am.onclick = function () { if (window.MNUAUTH) window.MNUAUTH.open(); };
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
      /* the shelf and the owner area already sit in the sidebar: the bar keeps the
         identity, the language, the mode and the account, and nothing else */

      (installMode() ? '<button class="icon-btn inst-btn" id="instBtn" type="button" data-install="1" aria-expanded="false" aria-label="' + (L() === "ar" ? "ثبّت التطبيق" : "Install app") + '">' + I.install + "</button>" : "") +
      '<button class="icon-btn" id="themeBtn" aria-label="' + (st.theme === "dark" ? (L() === "ar" ? "الوضع الليلي" : "Dark mode") : (L() === "ar" ? "الوضع النهاري" : "Light mode")) + '">' + (st.theme === "dark" ? I.moon : I.sun) + "</button>" +
      /* on the wide bar the language is already spelled out, so it keeps the word
         and no letter mark: the mark is for the square where there is no room */
      '<button class="lang-btn" id="langBtn" aria-label="' + (L() === "ar" ? "English" : "العربية") + '"><span>' + (L() === "ar" ? "English" : "العربية") + "</span></button>" +
      (window.MNU_XP_HEADER ? window.MNU_XP_HEADER() : "") +
      '<button class="mnu-acct-btn" id="acctBtn" type="button"></button>' +
      "</div>";
    document.getElementById("themeBtn").onclick = function () { switchTheme(this); };
    document.getElementById("langBtn").onclick = function () { st.lang = st.lang === "ar" ? "en" : "ar"; save(); applyLang(); render(); if (window.MNU_REBUILD_WELCOME) { try { window.MNU_REBUILD_WELCOME(); } catch (e) {} } };
    var askD = document.getElementById("askBtn");
    if (askD) askD.onclick = openAsk;
    var ab = document.getElementById("acctBtn");
    if (ab) ab.onclick = function () { if (window.MNUAUTH) window.MNUAUTH.open(); };
    if (window.MNUAUTH && window.MNUAUTH.paintChip) window.MNUAUTH.paintChip();
  }
  function applyTheme() { document.documentElement.setAttribute("data-theme", st.theme); }
  /* the theme flips as a circle that grows out of the control that was tapped,
     revealing the new colours over the old ones. The circle is animated on the
     snapshot layer itself so the page never re-lays-out mid-wipe and the wipe
     runs at the display's own refresh rate. Anything that cannot snapshot the
     page, or a reader who asked for less motion, gets an instant flip. */
  /* the theme circle lives in theme.js so the owner page runs the same code */
  function flipTheme(el, commit) {
    if (window.MNU_THEME) { window.MNU_THEME.flip(el, commit); return; }
    commit();
  }
  function switchTheme(el, after) {
    var next = st.theme === "dark" ? "light" : "dark";
    flipTheme(el, function () { st.theme = next; applyTheme(); save(); renderTopbar(); if (after) after(); });
  }
  function applyLang() {
    document.documentElement.setAttribute("lang", st.lang);
    document.documentElement.setAttribute("dir", st.lang === "ar" ? "rtl" : "ltr");
    document.getElementById("footL").textContent = st.lang === "ar" ? "صنعه براء طاهر \u2665" : "Made by Baraa Taher \u2665";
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
      os: { ar: "المذاكرة على آخر 3 محاضرات", en: "revision is on the last three lectures" },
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
  /* A first-time visitor lands on a page with sixteen files and no order. This is
     the order: read, practise, then try the paper. Three lines, no new concepts. */
  function startHere(s, ar, L2, S, A) {
    A = A || (typeof SUBJ_ASSETS !== "undefined" && SUBJ_ASSETS[s.id]) || {};
    L2 = L2 || [];
    S = S || [];
    function firstFile(list) {
      for (var i = 0; i < list.length; i++) { if (list[i] && list[i].pdf) return list[i].pdf; }
      return "";
    }
    /* a page opens in its own tab, so it carries the screen that sent it and its
       back link returns there; a PDF has no back link of its own */
    function pageHref(u) {
      if (!u) return "";
      if (!/\.html?$/i.test(String(u))) return u;
      return u + (String(u).indexOf("?") > -1 ? "&" : "?") + "from=" + encodeURIComponent(st.route);
    }
    /* the paper the doctor actually gives for this subject; the bank comes first
       for the two subjects that have one, because it is what the questions come from.
       when the subject has no paper at all, the step stays plain rather than
       sending the reader to a file that is not an exam. */
    function examHref() {
      var list = A.exams || [], prefs = s.id === "discrete" ? [/emtehanat-sabeqa/i, /100q-bank/i] : [];
      for (var p = 0; p < prefs.length; p++) {
        for (var i = 0; i < list.length; i++) { if (prefs[p].test(list[i].n || list[i].u)) return list[i].u; }
      }
      if (list.length) return list[0].u;
      var bank = /(bank|quiz|question|practice|exam|امتحان|أسئلة|اسئلة|سؤال)/i;
      var notExam = /(واجب|assignment|homework|lab|checklist)/i;
      var pool = [].concat(A.sections || [], A.other || [], A.extra || []);
      for (var j = 0; j < pool.length; j++) {
        var nm = pool[j].n || pool[j].u || "";
        if (bank.test(nm) && !notExam.test(nm)) return pool[j].u;
      }
      return "";
    }
    var exUrl = examHref();
    /* a paper that already has its own card is not repeated as a second entry
       for the same file: the step keeps its words and drops the link, so the
       reader reaches the bank once, from the list where it belongs */
    var exDup = [].concat(A.exams || [], A.sections || [], A.other || [], A.extra || []).filter(function (it) {
      return it && it.u === exUrl;
    }).length > 0;
    var exHref = exDup ? "" : pageHref(exUrl);
    var steps = [
      { n: "1", t: ar ? "المحاضرة" : "The lecture", d: ar ? "اقرأ محاضرة المادة الأول، وحدة واحدة كفاية." : "Read the subject's lecture first — one is enough.", h: pageHref(firstFile(L2)) },
      { n: "2", t: ar ? "تدريبات السكاشن" : "Section practice", d: ar ? "بعدها حل تدريبات السكاشن عشان تتأكد إنك فهمت." : "Then do the section practice to check you followed.", h: pageHref(firstFile(S) || ((A.sections || [])[0] || {}).u) },
      { n: "3", t: ar ? "امتحانات وأسئلة" : "Exams and questions", d: ar ? "وفي الآخر جرّب ورقة امتحان أو بنك الأسئلة." : "Finally try a real paper or the question bank.", h: exHref }
    ];
    return '<div class="start-here card">' +
      '<div class="sh-head"><span class="sh-k">' + (ar ? "ابدأ من هنا" : "START HERE") + '</span>' +
      '<span class="sh-s">' + (ar ? "الترتيب اللي تمشي بيه أول مرة" : "The order for a first pass") + "</span></div>" +
      '<ol class="sh-list">' + steps.map(function (x) {
        var inner = '<span class="sh-n">' + x.n + '</span><span class="sh-t"><b>' + x.t + ' <span class="sh-go">↗</span></b><i>' + x.d + "</i></span>";
        return x.h
          ? '<li><a class="sh-a" href="' + x.h + '" target="_blank" rel="noopener">' + inner + "</a></li>"
          : "<li>" + inner + "</li>";
      }).join("") + "</ol></div>";
  }

  function signInRow(ar) {
    if (signedIn()) return "";
    return '<div class="card signin-row">' +
      '<span class="signin-t">' + (ar ? "سجّل دخولك عشان تقدّمك يتحفظ ويبان على أي جهاز." : "Sign in so your progress is saved and follows you to any device.") + "</span>" +
      '<button type="button" class="btn btn-primary btn-sm xp-signin" onclick="if(window.MNUAUTH)window.MNUAUTH.open()">' + (ar ? "تسجيل الدخول" : "Sign in") + "</button>" +
      "</div>";
  }

  /* When the nearest exam's subject has nothing unticked, the card still names
     that subject and offers what is really left there: the pages and papers the
     subject's own manifest holds, never an invented entry. */
  function leftLinks(s) {
    var A = (typeof SUBJ_ASSETS !== "undefined" && SUBJ_ASSETS[s.id]) || {};
    var pool = [].concat(A.exams || [], A.sections || [], A.other || [], A.solutions || []);
    var prefs = s.id === "discrete"
      ? [/emtehanat-sabeqa/i, /100q-bank/i, /ch1-questions-sheet/i]
      : [/final-mock|question-bank|quiz-explained|practice-92|checklist/i];
    var chosen = [];
    prefs.forEach(function (re) {
      var hit = pool.filter(function (p) { return re.test(String(p.n)) && chosen.indexOf(p) < 0; })[0];
      if (hit) chosen.push(hit);
    });
    if (!chosen.length) {
      chosen = pool.filter(function (p) { return /\.html$/i.test(String(p.u)) && !/lec\d+-summary|chapter\d/i.test(String(p.n)); }).slice(0, 3);
    }
    var lang = L();
    return chosen.slice(0, 3).map(function (p) {
      var label = (p.t && (p.t[lang] || p.t.ar || p.t.en)) || String(p.n).replace(/\.(html|pdf)$/i, "");
      return '<a class="nc-left" href="' + p.u + '" target="_blank" rel="noopener">' + esc(label) + "</a>";
    }).join("");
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
    /* the card stays on the nearest exam's subject even when every lecture and
       section there is ticked: the exam that comes first is what he is preparing
       for, and a card that quietly names another subject tells him the wrong exam.
       What is left in that subject is shown instead of jumping away. */
    var pick = firstAny || first;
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
        : '<div class="nc-file"><span class="nc-name nc-note">' + (ar ? "كل محاضرات وسكاشن المادة دي متعلمة — دي اللي فاضل فيها" : "Every lecture and section here is ticked — this is what is left") + "</span></div>" +
          '<div class="nc-lefts">' + leftLinks(s1) + "</div>" +
          '<button class="nc-go" data-go="subject/' + s1.id + '">' + (ar ? "افتح المادة" : "Open the subject") + " " + I.arrow + "</button>") +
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
    if (!e) {
      return '<section class="card hero-exam" id="nextExamCard">' +
        '<div class="xe-head"><span class="xe-k">' + (ar ? "امتحانك الجاي" : "YOUR NEXT EXAM") + "</span></div>" +
        '<p class="xe-empty">' + (ar ? "مفيش امتحان جاي على الجدول دلوقتي." : "No upcoming exam on the schedule right now.") + "</p>" +
        '<button class="xe-link" data-go="exams">' + (ar ? "الجدول كله" : "Full schedule") + "</button>" +
        "</section>";
    }
    var cm = e.committee;
    var leftAt = (e.when || new Date(e.date).getTime());
    var leftKnown = !!(cm || timeKnown(e));
    var roomKnown = !!(cm || !/متعلنش|not announced/i.test(String((e.room && e.room.en) || "")));
    var d = daysAway(leftAt);
    /* the same wording the ticker below rewrites, so the first paint and every
       later tick agree. When the only thing the chip can say is "tomorrow", the
       date beside it has already said it, and the chip stays out of the way. */
    var rel = leftFor(leftAt, leftKnown, ar);
    var relDup = /^(بكرة|tomorrow)$/i.test(rel);
    var isPrac = e.kind ? e.kind === "practical" : D.exams.practical.indexOf(e) > -1;
    var kindChip = '<span class="xe-kind">' + (isPrac ? (ar ? "عملي" : "Practical") : (ar ? "نهائي" : "Final")) + "</span>";
    var startsAt = cm ? rangeText(cm.start, cm.end) : T(e.time);
    var startsKnown = !!(cm || timeKnown(e));
    var when = T(e.day) + " · <bdi class=\"xe-time\">" + (startsKnown ? startsAt : (roomKnown ? (ar ? "الوقت لسه متعلنش" : "time not announced") : (ar ? "الوقت والقاعة لسه متعلنش" : "time and room not announced"))) + "</bdi>";
    var where = cm ? (ar ? "معمل " : "Lab ") + cm.lab + " · " + (ar ? "رقم " : "No. ") + cm.n
      : (roomKnown ? T(e.room) : (startsKnown ? (ar ? "القاعة لسه متعلنش" : "room not announced") : ""));
    var sid = subjForExam(e), sObj = sid ? D.subjects.filter(function (x) { return x.id === sid; })[0] : null;
    return '<section class="card hero-exam" id="nextExamCard">' +
      '<div class="xe-head">' +
        '<div class="xe-top"><span class="xe-k">' + (ar ? "امتحانك الجاي" : "YOUR NEXT EXAM") + '</span>' +
          '<span class="xe-day ec-left" data-left="' + leftAt + '" data-left-known="' + (leftKnown ? "1" : "0") + '"' + (relDup ? " hidden" : "") + '>' + rel + "</span></div>" +
        '<h2 class="xe-name">' + nameHTML(T(e.name)) + kindChip + "</h2>" +
        '<div class="xe-meta"><span>' + when + '</span>' + (where ? '<span class="xe-sep">·</span>&nbsp;<span class="xe-where" style="white-space:nowrap">' + where + "</span>" : "") + "</div>" +
        '<div class="xe-foot">' +
          (sid ? '<button class="xe-cta" data-go="subject/' + sid + '">' + (ar ? "ذاكر دلوقتي" : "Study now") + "</button>" : "") +
          '<button class="xe-link" data-go="exams">' + (ar ? "الجدول كله" : "Full schedule") + "</button></div>" +
      "</div>" +
      "</section>";
  }

  /* the level strip: the existing values, drawn as a line on the page */
  function xpStrip() {
    var f = window.MNU_XP_HOME;
    if (typeof f !== "function") return "";
    var ar = (st.lang || "ar") === "ar";
    return '<div class="home-xp">' + f() + "</div>";
  }

  function homeSections(ar, only) {
    function block(title, meta, cards, face) {
      return '<div class="section-head"><h2>' + (face ? '<img class="sh-i" src="faces/' + face + '.png?v=2" alt="">' : "") + title + '</h2><span class="meta">' + meta + '</span></div><div class="list-surface home-sec">' + cards + "</div>";
    }
    /* 1 = the subject whose exam is nearest; the rest are 2. The shelf colours the
       tag by that rank, so the closest exam reads first without opening anything. */
    var soonIds = {}, soonRank = 0;
    upcomingExams().filter(function (x) { return x.when - Date.now() < 7 * 864e5; })
      .sort(function (a, b) { return a.when - b.when; })
      .forEach(function (x) { if (!soonIds[x.sid]) soonIds[x.sid] = ++soonRank; });
    /* two subjects open with the same letter («البرمجة الكائنية» and «برمجة 2»):
       the first keeps it, the next takes the letter of its own last word, so a
       badge still points at one subject only */
    /* one rule for every subject: the first letter of its name in the language on
       screen, never a digit and never a letter borrowed from another word */
    var MARKS = (function (list) {
      var out = {};
      list.forEach(function (s) {
        var w = String(T(s.name)).trim().replace(/^(ال|al-)/i, "").split(/\s+/).filter(Boolean);
        /* two subjects open with the same letter in both languages (البرمجة
           الكائنية / برمجة 2، and OOP / Operating System), and the alef of
           «إدارة» reads as an exclamation mark at 15px. One letter per subject,
           always taken from its own name, so a badge points at one subject. */
        var FIX = { oop: { ar: "ب", en: "O" }, prog2: { ar: "و", en: "W" }, discrete: { ar: "ر", en: "D" },
                    os: { ar: "ن", en: "S" }, db: { ar: "ق", en: "M" }, net: { ar: "ش", en: "N" } };
        var f = FIX[s.id];
        out[s.id] = (f ? f[L() === "ar" ? "ar" : "en"] : (w[0] || "?").charAt(0));
      });
      return out;
    })(D.subjects);
    var subs = D.subjects.map(function (s) {
      var n = counts(s), d = doneOf(s), tot = n.l + n.sec, fin = contentDone(s), pct = pctOf(s);
      return '<button class="card subj-row" data-go="subject/' + s.id + '">' +
        '<span class="sr-mk" aria-hidden="true">' + (MARKS[s.id] || "?") + "</span>" +
        '<span class="sr-main"><b>' + T(s.name) + "</b><i>" + '<span class="nw">' + count(n.l, "lec", ar) + (n.sec ? " · " : "") + "</span>" + (n.sec ? '<span class="nw">' + count(n.sec, "sec", ar) + " · </span>" : "") +
          (d > 0 || fin ? '<span class="nw">' + (fin ? (ar ? "خلصت كلها" : "all done") : (ar ? "خلصت " + digits(d) + " من " + digits(tot) : digits(d) + " of " + digits(tot) + " done")) + "</span>" : "") +
          (fin ? ' <span class="sr-tag sr-tag-rev" title="' + (ar ? "خلصت كل المحاضرات والسكاشن — المطلوب مراجعة" : "every lecture and section is done - what is left is revision") + '">' + (ar ? "مراجعة" : "review") + "</span>" : (soonIds[s.id] ? ' <span class="sr-tag sr-tag-near">' + (ar ? "امتحان قريب" : "exam soon") + "</span>" : "")) + "</i></span>" +
        (d > 0 || fin ? '<span class="sr-pct' + (fin ? " done" : "") + '">' + (fin ? '<bdi dir="ltr">' + digits(pct) + "%</bdi>" : pctHTML(s)) + "</span>" : "") +
        '<span class="chev">' + I.chev + "</span></button>";
    }).join("");
    var exams = '<button class="card subj-row exam-row" data-go="exams"><span class="sr-ico">' + I.cal + '</span><span class="sr-main"><b>' + (ar ? "جدول الامتحانات" : "Exam schedule") + "</b><i>" + (ar ? "العملي والنهائي" : "Practicals and finals") + '</i></span><span class="chev">' + I.chev + "</span></button>";
    /* the subjects and the schedule are one list, not two boxes: a row is a row,
       and the page keeps its borders for the few things that are really separate */
    var subsBlock = block(ar ? "المواد" : "SUBJECTS", ar ? "كل مادة وملفاتها" : "Every subject and its files", subs + exams, "calm");
    /* on its own page the title already says the word, so the block header would
       only repeat it: the rows go straight under the page title */
    if (only === "subjects") return '<div class="list-surface home-sec">' + subs + exams + "</div>";
    return subsBlock;
  }

  /* The bottom bar's «المواد» used to point at the old landing page, which only
     forwards back to the hub: the tap landed on the home page again and read as
     a dead button. This is the page it was meant to open. */
  function viewSubjects() {
    var ar = L() === "ar";
    return '<h1 class="h">' + (ar ? "المواد" : "Subjects") + "</h1>" +
      '<p class="home-lede">' + (ar ? "كل مادة وملفاتها، والتقدّم في كل واحدة." : "Every subject, its files, and how far you got.") + "</p>" +
      homeSections(ar, "subjects");
  }


  /* ---------- the character speaks, twice, on the hub ----------
     Both lines are text only: the greeting already carries the face, and one face
     per screen is the rule. Each moment fires once, then the state moves on. */
  /* one slot for both moments: under the greeting and its lede, above the exam card,
     in the order the student reads them. If both are true on the same visit the level
     line wins: a level just reached is newer news than the fact they were away. */
  var hubLine = { text: "", kind: "" };
  function hubSlot() {
    var view = document.querySelector("#view");
    if (!view) return null;
    var el = view.querySelector(".mnu-say-hub");
    if (el) return el;
    var lede = view.querySelector(".home-lede");
    el = document.createElement("p");
    el.className = "mnu-say mnu-say-hub";
    if (lede && lede.parentNode) lede.parentNode.insertBefore(el, lede.nextSibling);
    else view.insertBefore(el, view.firstChild);
    return el;
  }
  function paintHubLine() {
    var el = hubSlot();
    if (!el) return;
    el.textContent = hubLine.text;
    el.hidden = !hubLine.text;
  }
  function setHubLine(text, kind) {
    if (!text) return;
    if (kind === "days" && hubLine.kind === "level") return;
    hubLine.text = text;
    hubLine.kind = kind;
    paintHubLine();
    var tries = 0;
    var keep = setInterval(function () {
      tries++;
      paintHubLine();
      if (tries > 6) clearInterval(keep);
    }, 400);
  }
  /* the hub header line. levelup.js draws the card, and it loads before this file, so its own
     window.MNU_LEVELUP is replaced by this one. The card is called by name here, so a level-up
     shows the card and still leaves the line in the header. */
  window.MNU_LEVELUP = function (lvl, opts) {
    if (window.MNU_LEVELUP_CARD) { try { window.MNU_LEVELUP_CARD(lvl, opts); } catch (e) {} }
    setHubLine(L() === "ar"
      ? "\u0648\u0635\u0644\u062a \u0644\u0644\u0645\u0633\u062a\u0648\u0649 " + lvl + ". \u0627\u0644\u0645\u0633\u062a\u0648\u0649 \u0627\u0644\u062c\u0627\u064a \u0645\u062d\u062a\u0627\u062c \u0646\u0642\u0627\u0637 \u0623\u0643\u062a\u0631."
      : "You reached level " + lvl + ". The next one takes more points.", "level");
  };
  var VISIT_KEY = "mnu-visit-v1", visitChecked = false, visitText = "";
  function visitMoment() {
    /* the home view is painted more than once (profile, XP, auth): the moment is
       worked out once and then reused, so a repaint cannot swallow the line */
    if (visitChecked) return visitText;
    visitChecked = true;
    var now = Date.now(), prev = 0;
    try { prev = +((JSON.parse(localStorage.getItem(VISIT_KEY) || "{}") || {}).last) || 0; } catch (e) {}
    try { localStorage.setItem(VISIT_KEY, JSON.stringify({ last: now })); } catch (e) {}
    if (!prev) return "";
    var days = Math.floor((now - prev) / 86400000);
    if (days < 3) return "";
    visitText = L() === "ar"
      ? "\u0628\u0642\u0627\u0644\u0643 " + days + " \u0623\u064a\u0627\u0645. \u0622\u062e\u0631 \u0633\u0624\u0627\u0644 \u0648\u0642\u0641\u062a \u0639\u0646\u062f\u0647 \u0644\u0633\u0647 \u0645\u0648\u062c\u0648\u062f\u060c \u0627\u0628\u062f\u0623 \u0645\u0646\u0647."
      : "It's been " + days + " days. Your last question is still here. Start there.";
    return visitText;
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
      /* the way back into the work is the first thing on the page, not the fourth */
      safe(function () { return pickUpCard(ar); },
        '<div class="card continue"><div class="cont-main"><h3>' + (ar ? "كمّل من هنا" : "Pick up here") + '</h3><div class="s">' + (ar ? "افتح أي مادة وكمّل عادي." : "Open any subject and carry on.") + "</div></div></div>") +
      (function () {
        var m = visitMoment();
        if (m) setHubLine(m, "days");
        return hubLine.text ? '<p class="mnu-say mnu-say-hub">' + esc(hubLine.text) + "</p>" : "";
      })() +
      '<div class="home-duo">' +
      safe(function () { return window.MNU_STREAK_HOME ? window.MNU_STREAK_HOME() : ""; }, "") +
      '<div class="home-top"><div class="ht-main">' +
        safe(function () { return nextExamCard(ar); },
          '<div class="card hero-exam"><div class="wk-msg">' + (ar ? "تعذر تحميل الامتحان الجاي" : "Could not load the next exam") + "</div>" + retryBtn + "</div>") +
      '</div></div></div>' +
      safe(function () { return homeSections(ar); }, "") +
      safe(function () { return signInRow(ar); }, "") +
      safe(function () { return planCard(ar); }, "") +
      safe(function () { return mockMini(ar); }, "") +
      '<div class="section-head"><h2>' + (ar ? "الأسبوع" : "THE WEEK") + '</h2><span class="meta">' + (ar ? "امتحانات الأسبوع من الجدول" : "This week’s exam days, from the schedule") + "</span></div>" +
      weekBlock(ar);
  }

  function viewWeb() {
    var ar = L() === "ar", done = modelsDone();
    var cards = ["m8", "m9"].map(function (k, i) {
      var m = D.models[k];
      var fin = st.done[k] && st.done[k].every(Boolean);
      return '<div class="card model-card' + (fin ? " is-done" : "") + '">' +
        '<button type="button" class="mc-open" data-go="models" data-model="' + k + '">' +
        '<div class="mc-top"><span class="n">' + pad(i + 1) + '</span><span class="chip">' + m.tool + "</span></div>" +
        "<h3>" + T(m.name) + "</h3>" +
        '<p class="m">' + T(m.desc) + "</p>" +
        '<div class="mc-foot"><span class="tag-n">' + (ar ? "موديل " : "MODEL ") + m.n + '</span><span class="go">' + (ar ? "افتح الموديل" : "Open model") + " " + I.chev + "</span></div></button>" +
        /* the hub marks a lecture and a file done; a model had no such control, so a
           student could finish one and leave the page saying he had not */
        '<button type="button" class="mc-done' + (fin ? " on" : "") + '" data-done-model="' + k + '">' +
          (fin ? (ar ? "خلصت ✓" : "Done ✓") : (ar ? "علّم خلصت" : "Mark done")) + "</button></div>";
    }).join("");
    return '<h1 class="h">' + (ar ? "خطوة هادية كل مرة." : "One calm step at a time.") + "</h1>" +
      '<p class="sub">' + (ar ? "مراجعة عملي برمجة الويب · جامعة المنيا الوطنية" : "Web Programming practical review · Minya National University") + "</p>" +
      '<div class="card hero" style="margin-top:var(--s5)"><div style="flex:1"><div class="hero-top"><span class="hero-eyebrow">' + (ar ? "موديلات د. أسماء" : "Dr. Asmaa's exam models") + '</span><span class="hero-idx">' + (ar ? "ويب · 01" : "WEB / 01") + '</span></div>' +
      '<h2>' + (ar ? "افهم الفكرة.<br>اكتب الكود." : "Understand the idea.<br>Write the code.") + "</h2>" +
      '<p>' + (ar ? "محلول خطوة بخطوة، ومعاك مساحة تجرب فيها بنفسك." : "Solved step by step, with room to try it yourself.") + "</p>" +
      '<div><button class="btn btn-primary" data-go="models">' + (ar ? "كمّل الدراسة" : "Continue studying") + " " + I.arrow + "</button></div>" +
      '<div class="hero-note">' + (ar ? "كمّل من حيث وقفت · موديلات الامتحان" : "Pick up where you left off · Exam models") + "</div></div>" +
      /* the rest of the hub shows progress as a line with a number, not a ring: the
         same shape here means the same thing everywhere */
      '<div class="hero-prog"><div class="hp-row"><b>' + done + "/2</b><span>" + (ar ? "موديلات مكتملة" : "models completed") + '</span></div>' +
      '<span class="hp-bar"><i style="width:' + (done / 2 * 100) + '%"></i></span>' +
      '<span class="hp-cap">' + (ar ? "تقدّمك" : "Your progress") + "</span></div></div>" +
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
      '<div class="pager"><button class="btn btn-sm" data-concept="' + (st.concept - 1) + '" ' + (st.concept === 0 ? "disabled" : "") + ">" + I.chevL + " " + (ar ? "السابق" : "Previous") + '</button><span class="mid" dir="ltr">' + (st.concept + 1) + " / " + D.concepts.length + '</span><button class="btn btn-sm" data-concept="' + (st.concept + 1) + '" ' + (st.concept === D.concepts.length - 1 ? "disabled" : "") + ">" + (ar ? "التالي" : "Next") + " " + I.chev + "</button></div>" +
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
      var listed = false;
      var timeKnown2 = !!committeeFor(e) || timeKnown(e);
      var roomKnown2 = !!committeeFor(e) || !/متعلنش|not announced/i.test(String((e.room && e.room.en) || ""));
      var state = (timeKnown2 && roomKnown2) ? (ar ? "الميعاد والقاعة معلومين" : "Time and room known") : (ar ? "لسه متعلنش" : "Not announced yet");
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

  /* What the days left ask for, in one quiet line under the card. The shelf used
     to print this next to its countdown; the countdown lives here now, so the
     pacing lives here with it. */
  function pacingLine(e, ar) {
    var sid = subjForExam(e);
    if (!sid) return "";
    var s = subjById(sid);
    if (!s) return "";
    var lecs = contentOf(s).lectures, total = lecs.length;
    if (!total) return "";
    var done = 0;
    lecs.forEach(function (l) { if (isMarked(s.id, "L", l.n)) done++; });
    var left = Math.max(0, total - done), txt;
    var dayMs = Date.parse(String(e.date).slice(0, 10) + "T00:00:00+02:00");
    var days = Math.ceil((dayMs - Date.now()) / 864e5); /* 0 on the day itself */
    if (days <= 0) {
      /* exam day: there is no "days left" to print, and the hour may not be out yet.
         This line carries the announce note on the day itself, so the card says it
         once instead of twice. */
      txt = ar ? "امتحانك النهاردة · أول ما الوقت والقاعة ينزلوا هيظهروا هنا على الكارت."
               : "Your exam is today · the time and room show up here once they are announced.";
    } else if (!left) {
      txt = ar ? "كل " + count(total, "lec", true) + " خلصت · راجع بدل ما تبدأ جديد"
               : "All " + total + " lectures done · revise instead of starting new ones";
    } else {
      /* Two numbers, both true as the date moves: the days left and the lectures
         left. A lectures-a-day figure was wrong on the night before an exam. */
      txt = ar
        ? "فاضل " + count(days, "day", true) + " و" + count(left, "lec", true)
        : (days === 1 ? "1 day" : days + " days") + " and " + left + (left === 1 ? " lecture" : " lectures") + " left";
    }
    return '<div class="cm-line muted">' + txt + "</div>";
  }

  /* The department's own schedule, as the file they sent: the dates on this page
     are read from it, so the page carries the paper he can check them against. */
  var SCHEDULE_PDF = "/study-hub/mnu/files/exams/\u062c\u062f\u0648\u0644_\u0627\u0645\u062a\u062d\u0627\u0646\u0627\u062a_\u0627\u0644\u0641\u0635\u0644_\u0627\u0644\u062f\u0631\u0627\u0633\u064a_\u0627\u0644\u0623\u0648\u0644_12-5.pdf";
  function schedulePdfCard(ar) {
    return '<a class="card bank-link" href="' + SCHEDULE_PDF + '" target="_blank" rel="noopener">' +
      '<span class="bl-k">' + (ar ? "\u0627\u0644\u062c\u062f\u0648\u0644 \u0627\u0644\u0631\u0633\u0645\u064a" : "THE OFFICIAL SCHEDULE") + "</span>" +
      "<b>" + (ar ? "\u062c\u062f\u0648\u0644 \u0627\u0645\u062a\u062d\u0627\u0646\u0627\u062a \u0627\u0644\u0641\u0635\u0644 \u0627\u0644\u062f\u0631\u0627\u0633\u064a \u2014 2026/2027" : "The semester exam schedule \u2014 2026/2027") + "</b>" +
      '<span class="bl-topics">' + (ar ? "\u0645\u0646 \u0627\u0644\u0643\u0644\u064a\u0629 \u00b7 \u0635\u0641\u062d\u062a\u064a\u0646" : "from the faculty \u00b7 two pages") + "</span>" +
      '<span class="bl-go">' + (ar ? "\u0627\u0641\u062a\u062d \u0627\u0644\u062c\u062f\u0648\u0644 \u2197" : "Open the PDF \u2197") + "</span></a>";
  }

  /* The practical formats left the shelf: they are read here, under the exam
     cards they describe. The same words, in the page's own language. */
  function formatsCard(ar) {
    /* OOP first: it is the one he has not sat yet. The rest keep their order. */
    var rows = [
      ["OOP", ar ? "سؤال ناتج أو اختياري، لسه مش مؤكد" : "an output question or MCQ, not confirmed yet"],
      [ar ? "قواعد البيانات" : "Database", ar ? "خمسة صح وغلط" : "five true/false questions"],
      ["OS", ar ? "آخر 3 محاضرات، غالباً مسألة أو رسمة أو اختياري" : "last three lectures, likely a problem, a diagram or MCQ"],
      ["Web", ar ? "اختياري، عدد الأسئلة غير محدد" : "MCQ, number of questions not fixed"],
      ["Networks", ar ? "الدكتور ما حددش، ممكن سؤال عملي بـ20 أو شفوي" : "the doctor would not specify; possibly a 20-mark practical question or oral"],
      [ar ? "الإجمالي" : "Total", ar ? "100 درجة للعملي كله" : "100 marks across the practicals"]
    ];
    return '<div class="card fmts" style="margin-top:14px">' +
      '<div class="pl-head" style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:8px">' +
        '<h3 style="margin:0">' + (ar ? "شكل العملي" : "Practical formats") + "</h3>" +
        '<span class="muted" style="font-size:12px">' + (ar ? "من الدكاترة" : "from the doctors") + "</span></div>" +
      '<ul style="list-style:none;margin:0;padding:0;display:grid;gap:8px;font-size:13.5px;line-height:24px">' +
      rows.map(function (r) {
        /* the subject name sits on its own line above the description: in one line a
           Latin name next to a long Arabic sentence is thrown to the far end of the
           row and the list reads backwards */
        return '<li class="fmt"><b>' + nameHTML(r[0]) + "</b><span>" + nameHTML(r[1]) + "</span></li>";
      }).join("") + "</ul></div>";
  }

  /* The schedule is built once per language. It used to be built once for good, so a
     page painted in Arabic stayed Arabic after the toggle - it now keeps one node per
     language and hands back the one the current language asks for. */
  var examsNode = null, examsNodeLang = "", examsNodeTab = "";
  function examsFor() {
    /* the cache key is language AND tab: keyed by language alone, switching to
       «النهائي» re-used the prebuilt practical list and the finals never showed. */
    if (!examsNode || examsNodeLang !== st.lang || examsNodeTab !== st.tab) {
      examsNode = document.createElement("div");
      examsNode.className = "exams-page";
      examsNode.innerHTML = viewExams();
      examsNodeLang = st.lang;
      examsNodeTab = st.tab;
    }
    return examsNode;
  }
  /* the schedule is the heaviest list on the site, and building it is what made the
     first entry into it stutter. It is built once, in an idle slice after the home
     page has painted, so the first visit to it finds the node already there. */
  function prebuildExams() {
    if (examsNode) return;
    var run = function () {
      if (examsNode && examsNodeLang === st.lang && examsNodeTab === st.tab) return;
      try { examsNode = document.createElement("div"); examsNode.className = "exams-page"; examsNode.innerHTML = viewExams(); examsNodeLang = st.lang; examsNodeTab = st.tab; } catch (e) { examsNode = null; }
    };
    if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 2500 });
    else setTimeout(run, 1200);
  }
  function viewExams() {
    if (!st.tabChosen) { try { st.tab = tabFromCalendar(); } catch (e) {} }
    var ar = L() === "ar", list = D.exams[st.tab] || D.exams.practical;
    var nowMs = Date.now();
    function endOf(x) { return examEndMs(x, committeeFor(x)); }
    list = list.slice().sort(function (x, y) {
      var ex = endOf(x), ey = endOf(y), px = ex <= nowMs, py = ey <= nowMs;
      if (px !== py) return px ? 1 : -1;
      return px ? (ey - ex) : (ex - ey);
    });
    /* one exam is "the next one" across the whole site, not once per tab: the
       home card names it, and only that card here wears the same badge */
    var gNext = nextExam(ar), gWhen = gNext ? gNext.date : null;
    /* the next exam leaves the grid: it is the page's first card, above the tabs and
       the promo, and the rest of the list carries on underneath it */
    var nextCard = "";
    var cards = list.map(function (e, idx) {
      var cm = committeeFor(e);
      var c = cdExam(e, cm), past = endOf(e) <= nowMs, next = !!gWhen && e.date === gWhen;
      var badge = past ? (ar ? "مكتمل" : "Done") : next ? (ar ? "الجاي" : "Next up") : (ar ? "قادم" : "Upcoming");
      var showTime = cm ? ("<bdi class=\"xe-time\">" + rangeText(cm.start, cm.end) + "</bdi>") : "<bdi class=\"xe-time\">" + T(e.time) + "</bdi>";
      var showRoom = cm ? ((ar ? "معمل " : "Lab ") + cm.lab) : T(e.room);
      var showSeat = cm ? String(cm.n) : (signedIn() ? e.seat : null);
      /* an exam whose time and room are not out yet: the card says the day once and
         says plainly that the rest is still unannounced, instead of a day countdown
         sitting next to "not announced" */
      var timeUnknown = !cm && !timeKnown(e);
      var roomUnknown = !cm && /متعلنش|not announced/i.test(String((e.room && e.room.en) || ""));

      /* which kind of exam this card is: the venue word and the oral line both need it */
      var isPrac = e.kind ? e.kind === "practical" : D.exams.practical.indexOf(e) > -1;
      var isToday = daysAway(examDateTime(e, cm).getTime()) === 0;
      var facts;
      if (past && timeUnknown) {
        /* the exam is over and its time was never published: saying "not announced yet"
           promises something that will never come */
        facts = '<div class="facts"><div class="fact" style="grid-column:1/-1"><div class="lbl">' + I.clock + " " + (ar ? "الوقت والقاعة" : "Time and room") + '</div><b>' + (ar ? "مفيش تفاصيل متسجلة للامتحان ده" : "No details recorded for this exam") + "</b></div>" +
          (showSeat ? '<div class="fact"><div class="lbl">' + I.seat + " " + (ar ? "المقعد" : "Seat") + "</div><b>" + showSeat + "</b></div>" : "") + "</div>";
      } else if (timeUnknown && roomUnknown) {
        /* "not announced" with no next step sends a student to a group chat and they may
           not come back: say where it will appear and when to look */
        facts = '<div class="facts"><div class="fact" style="grid-column:1/-1"><div class="lbl">' + I.clock + " " + (ar ? "الوقت والقاعة" : "Time and room") + '</div><b>' + (ar ? "لسه متعلنش" : "Not announced yet") + "</b></div>" +
          (showSeat ? '<div class="fact"><div class="lbl">' + I.seat + " " + (ar ? "المقعد" : "Seat") + "</div><b>" + showSeat + "</b></div>" : "") + "</div>";
      } else {
        /* what is not out yet says «لسه» beside its own label: one word where the
           reader looks, instead of a sentence under the whole card */
        var soonWord = ar ? "لسه مش معلن" : "not announced yet";
        var roomWord = isPrac ? (ar ? "المعمل" : "Room / lab") : (ar ? "المكان" : "Venue");
        facts = '<div class="facts">' +
          '<div class="fact"><div class="lbl">' + I.clock + " " + (ar ? "الوقت" : "Time") + "</div><b>" + (timeUnknown ? soonWord : showTime) + "</b></div>" +
          '<div class="fact"><div class="lbl">' + I.pin + " " + roomWord + "</div><b>" + (roomUnknown ? soonWord : showRoom) + "</b></div>" +
          (showSeat ? '<div class="fact"><div class="lbl">' + I.seat + " " + (ar ? "المقعد" : "Seat") + "</div><b>" + showSeat + "</b></div>" : "") +
          "</div>";
      }
      /* the oral line belongs to the practical, not to every OS exam: on the January
         final it read as if the final were today and had an oral part */
      if (e.subjId === "os" && isPrac && !past) facts += '<div class="cm-line oral-line">' + oralLine(ar) + "</div>";

      /* the pacing line says the days and the work left in one go, so a card
         carries one countdown, not two: the panel only shows when there is no
         pacing line to say it */
      var pace = past ? "" : pacingLine(e, ar);
      var html = '<div class="card exam' + (past ? " done" : next ? " next" : "") + '">' +
        '<div class="top"><span class="date">' + I.cal + " " + T(e.day) + '</span><span class="badge">' + badge + "</span></div>" +
        "<h3>" + nameHTML(T(e.name)) + "</h3>" +
        (timeUnknown && !past && !pace ? '<div class="countdown">' + I.clock + (ar ? "فاضل " : "") + '<span class="v">' + leftFor(examDateTime(e, cm).getTime(), false, ar) + "</span>" + (next ? (ar ? " على امتحانك" : " to your exam") : (ar ? " على الامتحان" : " to the exam")) + "</div>" : "") +
        (!timeUnknown && c && !pace ? (function () {
          var showH = !!(cm || timeKnown(e));
          var bits = [];
          function unit(n, kind) {
            var w = countWord(n, kind, ar);
            /* one day and two days are words in Arabic, not numbers in front of a word:
               «2 يومين» is not how a count is said */
            if (ar && (n === 1 || n === 2)) return "<span>" + w + "</span>";
            /* the next exam's first number counts up once, so the reader sees it change */
            var id = (next && !bits.length && !nxCounted) ? ' id="nxCount"' : "";
            return "<b" + id + ">" + digits(n) + "</b><span>" + w + "</span>";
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
          /* one sentence, not a label on one side and a number on the other */
          return '<div class="countdown">' + I.clock + (ar ? "فاضل " : "") + '<span class="v">' + bits.join(ar ? '<em class="cnt-and">و</em>' : "") + "</span>" + (next ? (ar ? " على امتحانك" : " to your exam") : (ar ? " على الامتحان" : " to the exam")) + "</div>";
        })() : "") +
        facts + pace + "</div>";
      if (next) { nextCard = html; return ""; }
      return html;
    }).join("");
    return '<h1 class="h">' + (ar ? "جدول الامتحانات" : "Exam schedule") + "</h1>" +
      '<p class="sub">' + (ar ? "مواعيد العملي والنهائي، مع عدّاد مباشر بتوقيت القاهرة." : "Practical and final dates, with a live countdown in Cairo time.") + "</p>" +
      (nextCard ? '<div class="exam-hero">' + nextCard + "</div>" : "") +
      mockExamRow(ar) + '<div class="tabs"><button class="tab' + (st.tab === "practical" ? " on" : "") + '" data-tab="practical">' + (ar ? "العملي" : "Practicals") + '<span class="pill">' + D.exams.practical.length + '</span></button><button class="tab' + (st.tab === "final" ? " on" : "") + '" data-tab="final">' + (ar ? "النهائي" : "Finals") + '<span class="pill">' + D.exams.final.length + "</span></button></div>" +
      '<div class="list-surface exam-grid">' + cards + "</div>" + schedulePdfCard(ar) + formatsCard(ar);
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
  function pracDone(s) {
    var e = s ? (practicalExam(s) || examOf(s, "practical")) : null;
    return !!(e && examEndMs(e, committeeFor(e)) <= Date.now());
  }
  function osPracDone() { return pracDone(subjById("os")); }
  function osFinalExam() {
    var s = subjById("os");
    return s ? examOf(s, "final") : null;
  }
  /* after the paper a subject page says it is behind him and points at that
     subject's own final. Only the links the subject really has: the OS seating
     list and question bank exist for OS alone, the programs page for OOP. */
  function pracDoneLinks(s, ar) {
    if (s.id === "os") return '<div class="od-links">' +
      '<a href="/study-hub/mnu/files/os/os-practical-doctor-list.html?v=6">' + (ar ? "قايمة العملي ↗" : "The practical list ↗") + "</a>" +
      '<a href="/study-hub/mnu/files/os/os-question-bank-6-8.html">' + (ar ? "بنك الأسئلة — 84 سؤال ↗" : "The question bank — 84 questions ↗") + "</a>" +
      "</div>";
    if (s.id === "oop") return '<div class="od-links">' +
      '<a href="/study-hub/mnu/files/oop/oop-practical-programs.html">' + (ar ? "برامج العملي ↗" : "The practical programs ↗") + "</a>" +
      "</div>";
    return "";
  }
  function pracDoneCard(s, ar) {
    var fin = examOf(s, "final"), when = fin ? T(fin.day) : "";
    return '<div class="card os-done">' +
      '<span class="od-k">' + (ar ? "العملي خلص" : "THE PRACTICAL IS DONE") + "</span>" +
      "<b>" + (ar ? "اللي جاي: النظري" + (when ? " — " + when : "") : "Next up: the final" + (when ? " — " + when : "")) + "</b>" +
      pracDoneLinks(s, ar) + "</div>";
  }
  /* the seating list is for a sitting he has not sat yet: it goes away once every
     OS practical on the schedule is behind him, and comes back if another is added */
  /* before the paper: the day-word card and the brief. After it: one quiet card
     that says it is done and points at the final. */
  function osFocusCards(ar) {
    if (osPracDone()) return pracDoneCard(subjById("os"), ar);
    return '<a class="card focus-list" href="/study-hub/mnu/files/os/os-practical-doctor-list.html?v=6">' +
      '<span class="fl-k">' + (ar ? "امتحان " + examDayWord(true) + " · من كلام الدكتور" : examDayWord(false).toUpperCase() + " EXAM · WHAT THE DOCTOR SAID") + "</span>" +
      "<b>" + (ar ? "العملي — اللي الدكتور قال عليه" : "The practical — what the doctor named") + "</b>" +
      '<span class="fl-topics">Process · Kill · File write/read · Thread · Semaphore · Paging</span>' +
      '<span class="fl-go">' + (ar ? "افتح الصفحة ↗" : "Open the page ↗") + "</span></a>" +
      '<div class="card oral-note"><span class="on-k">' + (ar ? "امتحان " + examDayWord(true) : examDayWord(false).toUpperCase() + " EXAM") + "</span><p>" + oralLine(ar) + "</p></div>";
  }

  /* the mock exam card: one place on the subject page, above the lecture files.
     Only its tone changes as the final gets close; no countdown, no invented date. */
  function mockCard(s, ar) {
    var e = examOf(s, "final") || examOf(s, "practical");
    var when = e ? examWhen(e) : 0;
    var now = Date.now();
    var near = !!when && when > now && (when - now) < 7 * 864e5;
    var facts = ar
      ? ["40 \u0627\u062e\u062a\u064a\u0627\u0631 \u0645\u0646 \u0645\u062a\u0639\u062f\u062f", "\u0633\u0624\u0627\u0644\u064a\u0646 \u0645\u0642\u0627\u0644\u064a\u064a\u0646", "\u0628\u0645\u0624\u0642\u062a"]
      : ["40 multiple choice", "two written answers", "timed"];
    return '<section class="mock-card' + (near ? " near" : "") + '">' +
      '<h2 class="mc-h">' + (ar ? "\u0627\u062e\u062a\u0628\u0631 \u0627\u0633\u062a\u0639\u062f\u0627\u062f\u0643" : "Test your readiness") + "</h2>" +
      '<p class="mc-sub">' + (ar ? "\u0645\u062d\u0627\u0643\u0627\u0629 \u0646\u0647\u0627\u0626\u064a\u060c \u0627\u0645\u062a\u062d\u0627\u0646 \u0634\u0627\u0645\u0644 \u0644\u0644\u0645\u0627\u062f\u0629" : "A final simulation, a full exam on the subject") + "</p>" +
      '<p class="mc-line">' + (ar ? "\u0627\u062e\u062a\u0628\u0631 \u0641\u0647\u0645\u0643 \u0644\u0644\u0645\u0627\u062f\u0629 \u0641\u064a \u0627\u0645\u062a\u062d\u0627\u0646 \u062a\u062c\u0631\u064a\u0628\u064a \u0628\u0648\u0642\u062a \u0645\u062d\u062f\u062f" : "Check your understanding in a timed mock exam") + "</p>" +
      '<ul class="mc-facts">' + facts.map(function (f) { return "<li><bdi>" + esc(f) + "</bdi></li>"; }).join("") + "</ul>" +
      '<a class="btn btn-primary mc-go" href="/study-hub/discrete-final-mock.html">' + (ar ? "\u0627\u0628\u062f\u0623 \u0627\u0644\u0627\u0645\u062a\u062d\u0627\u0646" : "Start the exam") + "</a>" +
      '<p class="mc-note">' + (ar ? "\u0645\u062d\u0627\u0643\u0627\u0629 \u0643\u0627\u0645\u0644\u0629 \u0644\u0644\u0627\u0645\u062a\u062d\u0627\u0646 \u0627\u0644\u0646\u0647\u0627\u0626\u064a" : "A full simulation of the final exam") + "</p>" +
      "</section>";
  }


  /* the same mock, reached from two other places: a compact line on the home page
     and a full entry on the exam schedule. The subject page stays its home. */
  function mockMini(ar) {
    return '<a class="card mock-mini" href="/study-hub/discrete-final-mock.html">' +
      '<span class="mm-k">' + (ar ? "\u0627\u0645\u062a\u062d\u0627\u0646 \u062a\u062c\u0631\u064a\u0628\u064a \u00b7 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u0627\u0644\u0645\u062a\u0642\u0637\u0639\u0629" : "MOCK EXAM \u00b7 DISCRETE") + "</span>" +
      "<b>" + (ar ? "\u0627\u062e\u062a\u0628\u0631 \u0627\u0633\u062a\u0639\u062f\u0627\u062f\u0643 \u0642\u0628\u0644 \u0627\u0644\u0646\u0647\u0627\u0626\u064a" : "Test your readiness before the final") + "</b>" +
      '<span class="mm-go">' + (ar ? "40 \u0627\u062e\u062a\u064a\u0627\u0631 + \u0633\u0624\u0627\u0644\u064a\u0646 \u00b7 \u0628\u0645\u0624\u0642\u062a" : "40 multiple choice + two written \u00b7 timed") + "</span></a>";
  }
  function mockExamRow(ar) {
    return '<a class="card mock-exam" href="/study-hub/discrete-final-mock.html">' +
      '<span class="me-k">' + (ar ? "\u0627\u0645\u062a\u062d\u0627\u0646 \u062a\u062c\u0631\u064a\u0628\u064a \u2014 \u0645\u062d\u0627\u0643\u0627\u0629 \u0646\u0647\u0627\u0626\u064a" : "MOCK EXAM \u2014 FINAL SIMULATION") + "</span>" +
      "<b>" + (ar ? "\u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u0627\u0644\u0645\u062a\u0642\u0637\u0639\u0629 \u2014 \u0627\u062e\u062a\u0628\u0631 \u0627\u0633\u062a\u0639\u062f\u0627\u062f\u0643" : "Discrete \u2014 test your readiness") + "</b>" +
      '<span class="me-s">' + (ar ? "40 \u0627\u062e\u062a\u064a\u0627\u0631 \u0645\u0646 \u0645\u062a\u0639\u062f\u062f + \u0633\u0624\u0627\u0644\u064a\u0646 \u0645\u0642\u0627\u0644\u064a\u064a\u0646 \u00b7 \u0628\u0645\u0624\u0642\u062a \u00b7 \u0645\u062d\u0627\u0643\u0627\u0629 \u0643\u0627\u0645\u0644\u0629" : "40 multiple choice + two written \u00b7 timed \u00b7 a full simulation") + "</span>" +
      '<span class="me-go">' + (ar ? "\u0627\u0628\u062f\u0623 \u0627\u0644\u0627\u0645\u062a\u062d\u0627\u0646 \u2197" : "Start the exam \u2197") + "</span></a>";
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
    function doneBox(rows, kind, ar, total, nounKind) {
      if (!rows.length) return "";
      /* the list starts open: a student should not have to open a row to find the
         lectures, and the row counts what is ticked instead of calling it done */
      var openD = st["doneOpen" + kind] !== false;
      var tot = total || rows.length, all = rows.length >= tot;
      /* the noun has to be the one the header above uses: on a subject whose rows
         are handouts covering two lectures each, the header counts ملازم, so this
         line counts ملازم too instead of calling four rows four lectures */
      var nk = nounKind || (kind === "L" ? "lec" : "sec");
      var noun = countWord(tot, nk, true);
      var ticked = ar ? ("خلصت " + digits(rows.length) + " من " + digits(tot) + " " + noun)
        : (digits(rows.length) + " of " + digits(tot) +
           (nk === "lecbook" ? (tot === 1 ? " handout" : " handouts")
             : kind === "L" ? (tot === 1 ? " lecture" : " lectures")
               : (tot === 1 ? " section" : " sections")) + " done");
      /* the tick only rides along when every one of them is ticked: the row counts
         what is done, it never claims the whole thing is finished when it is not */
      return '<div class="lec-done-box">' +
        '<button type="button" class="lec-done-head" data-done-toggle="' + kind + '" aria-expanded="' + (openD ? "true" : "false") + '">' +
          (all ? '<span class="ldh-i">' + I.check + "</span>" : "") +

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
    ["exams", "sections", "solutions", "other", "extra"].forEach(function (k) { filesTotal += (A[k] || []).length; });
    /* rows are handouts; a row numbered "3-4" carries two lectures, so the
       header says how many handouts there are and how many lectures they hold */
    var lectRows = L2.length, lectReal = 0;
    L2.forEach(function (l) {
      var mm = String(l.n == null ? "" : l.n).match(/^(\d+)\s*-\s*(\d+)$/);
      lectReal += mm ? (Number(mm[2]) - Number(mm[1]) + 1) : 1;
    });
    var lectLabel = lectReal > lectRows
      ? count(lectRows, "lecbook", ar) + '<span class="ll-2"> · ' + count(lectReal, "lec", ar) + "</span>"
      : count(lectRows, "lec", ar) + " · " + count(filesTotal, "file", ar);
    function assetGroup(key, title) {
      var list = A[key] || [];
      if (!list.length) return "";
      return '<div class="section-head"><h2>' + title + '</h2><span class="meta">' + (ar ? count(list.length, "file", true) : digits(list.length) + (list.length === 1 ? " item" : " items")) + "</span></div>" +
        '<div class="grid-3">' + list.map(function (x) {
          var isPdf = /\.pdf$/i.test(x.n), k = kindOf(x.n), isTxt = /\.txt$/i.test(x.n);
          var href = isTxt ? "text.html?f=" + encodeURIComponent(String(x.u).replace("/study-hub/mnu/", "")) : x.u;
          /* the page opens in its own tab, so it needs to know which screen sent it:
             its back link goes there instead of to the hub's front page */
          if (!isTxt && /\.html$/i.test(String(x.u))) href = x.u + "?from=" + encodeURIComponent(st.route);
          var bits = [ar ? k[0] : k[1]];
          if (x.s) bits.push(bytes(x.s, ar));
          if (x.p) bits.push(count(x.p, "page", ar));
          /* the action is not a fact about the file: it leaves the meta line and sits
             in its own place at the end of the card, so every card's meta reads the
             same way — kind, size, pages — whatever kind of file it is */
          /* a file can carry its own name: the timed mock is a page whose filename
             says nothing, so it reads as what it is and keeps the filename on hover */
          var label = x.t ? (ar ? x.t.ar : x.t.en) : x.n;
          return '<a class="card extra-card" href="' + href + '" target="_blank" rel="noopener"' + (k[2] && !isTxt ? " download" : "") + ' title="' + esc(x.n) + '">' +
            "<span><b><bdi>" + esc(label) + "</bdi></b><i>" + bits.map(function (t) { return "<bdi>" + esc(t) + "</bdi>"; }).join(" · ") + "</i>" +
            (k[2] ? '<em class="ex-dl">' + (ar ? "ينزّل" : "download") + "</em>" : "") + "</span></a>";
        }).join("") + "</div>";
    }
    /* the Database page is read the night before the practical: the one file that
       gathers everything goes first, above the lectures, not at the bottom */
    /* Four named sections, in the order a student studies in: what he reads,
       then what he practises, then what he is examined on, then everything else.
       One name per kind of thing, so a page never mixes two of them. */
    var extrasBlock = assetGroup("other", ar ? "الملخصات والمراجعة" : "SUMMARIES & REVIEW") +
      assetGroup("sections", ar ? "تدريبات السكاشن" : "SECTION PRACTICE") +
      assetGroup("exams", ar ? "امتحانات وأسئلة" : "EXAMS & QUESTIONS") +
      assetGroup("extra", ar ? "ملفات إضافية" : "EXTRA FILES");
    /* section questions can live as loose files with no section rows behind them;
       the empty-state line is only true when neither exists */
    var secFiles = (A.sections || []).length;
    var secBlock = (S.length || secFiles)
      ? (secOpen.length ? '<div class="list-surface">' + secOpen.join("") + "</div>" : "") + (S.length ? doneBox(secDone, "S", ar, S.length) : "")
      : '<div class="card empty-note">' + I.info + "<p>" + (ar ? "مفيش ملفات سكشن للمادة دي على الموقع لحد دلوقتي." : "No section files for this subject on the hub yet.") + "</p></div>";
    var lecBlock = L2.length
      ? (lecOpen.length ? '<div class="list-surface">' + lecOpen.join("") + "</div>" : "") + doneBox(lecDone, "L", ar, L2.length, lectReal > lectRows ? "lecbook" : "lec")
      : '<div class="card empty-note">' + I.info + "<p>" + (ar ? "مفيش محاضرات مرفوعة للمادة دي." : "No lecture files for this subject yet.") + "</p></div>";
    return '<h1 class="h">' + T(s.name) + "</h1>" +
      '<p class="sub">' + lectLabel + (S.length ? " · " + count(S.length, "sec", ar) : "") + (examStatus(s) ? " · " + exTag(s, ar) : "") + "</p>" +
      examTodayLine(s, ar) +
      '<div class="subj-actions"><button class="btn btn-sm" data-labfor="' + s.id + '">' + I.code + " " + (ar ? "جرّب كود في المعمل" : "Practice in the coding lab") + "</button>" +
        (s.id === "prog2" ? '<button class="btn btn-sm" data-go="quiz">' + (ar ? "امتحن نفسك · " + ((window.MNU_QUIZ_MCQ || []).length) + " سؤال" : "Test yourself · " + ((window.MNU_QUIZ_MCQ || []).length) + " questions") + "</button>" +
          '<button class="btn btn-sm" data-go="models">' + I.layers + " " + (ar ? "موديلات الامتحان" : "Exam models") + "</button>" +
          '<button class="btn btn-sm" data-go="web">' + I.code + " " + (ar ? "برمجة الويب العملي" : "Web practical") + "</button>" +
          '<button class="btn btn-sm" data-go="concepts">' + I.book + " HTML &amp; CSS</button>" : "") + "</div>" +
      (s.id === "os" ? osFocusCards(ar) : (pracDone(s) ? pracDoneCard(s, ar) : "")) +
      (s.id === "oop" && !pracDone(s) ? '<a class="card focus-list" href="/study-hub/mnu/files/oop/oop-practical-programs.html">' +
        '<span class="fl-k">' + (ar ? "العملي · من كل المحاضرات" : "THE PRACTICAL · FROM ALL THE LECTURES") + "</span>" +
        "<b>" + (ar ? "برامج العملي — 66 برنامج" : "The practical programs — 66 programs") + "</b>" +
        '<span class="fl-topics">Structures · Classes · Constructors · Inheritance · Polymorphism</span>' +
        '<span class="fl-go">' + (ar ? "افتح الصفحة ↗" : "Open the page ↗") + "</span></a>" : "") +
      (s.id === "os" ? '<a class="card doc-site" href="https://ali-aahmed.github.io/OperatingSystemsLab/" target="_blank" rel="noopener">' +
        '<span class="ds-k">' + (ar ? "موقع الدكتور" : "THE DOCTOR'S SITE") + "</span>" +
        "<b>" + (ar ? "مراجعة نظم التشغيل — شرح تفاعلي وبنك أسئلة لكل محاضرة" : "Operating Systems review — interactive explainers and a question bank per lecture") + "</b>" +
        '<span class="ds-go">' + (ar ? "افتح الموقع ↗" : "Open the site ↗") + "</span></a>" : "") +
      '<div class="card prog"><div class="prog-line"><b>' + (ar
        ? "خلصت " + digits(L2.filter(function (l) { return isMarked(s.id, "L", l.n); }).length) + " من " + digits(L2.length) + " " + countWord(L2.length, lectReal > lectRows ? "lecbook" : "lec", true)
        : digits(L2.filter(function (l) { return isMarked(s.id, "L", l.n); }).length) + " of " + digits(L2.length) +
          (lectReal > lectRows ? (L2.length === 1 ? " handout" : " handouts") : (L2.length === 1 ? " lecture" : " lectures"))) + '</b></div><div class="bar"><i style="width:' + pctOf(s) + '%"></i></div></div>' +
      (s.id === "discrete" ? mockCard(s, ar) : "") +
      subjTip(s, ar) +
      startHere(s, ar, L2, S, A) +
      '<div class="section-head"><h2>' + (ar ? "المحاضرات" : "LECTURES") + "</h2></div>" + lecBlock +
      (s.id === "os" ? '<a class="card bank-link" href="/study-hub/mnu/files/os/os-question-bank-6-8.html">' +
        '<span class="bl-k">' + (ar ? "بنك أسئلة الدكتور" : "THE DOCTOR'S QUESTION BANK") + "</span>" +
        "<b>" + (ar ? "الشفوي — 84 سؤال بالتوضيح" : "The oral — 84 questions with explanations") + "</b>" +
        '<span class="bl-topics">Threads · CPU Scheduling · Process Synchronization</span>' +
        '<span class="bl-go">' + (ar ? "ذاكر الأسئلة ↗" : "Practise the questions ↗") + "</span></a>" : "") +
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
    box.innerHTML = '<div class="head">' + I.check + " " + (ar ? "المتطلبات" : "Requirements") + "<b dir=\"ltr\">" + (result ? passed + " / " + D.checks.length : (ar ? "لسه مااتفحصتش" : "not checked yet")) + "</b></div>" + rows;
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
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "labkit.css?v=9"; document.head.appendChild(l);
      var s2 = document.createElement("script"); s2.src = "labkit.js?v=4"; s2.onload = res; s2.onerror = res; document.head.appendChild(s2);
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
  /* The seating lists are not on the site any more. An exam shows the time and
     room the schedule itself carries, never a row picked out of a list. */
  function committeeFor(e) { return null; }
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
    if (d <= 10) return { k: "prac-in", ar: "\u0627\u0644\u0639\u0645\u0644\u064a \u0628\u0639\u062f " + count(d, "day", true), en: "Practical in " + d + " days" };
    return null;
  }
  /* On the day itself the subject page says so, and says when the hour will show.
     Without this the tag under the title went silent the moment the clock passed a
     guessed hour, and the page said nothing about an exam he was about to sit. */
  function examTodayLine(s, ar) {
    var e = practicalExam(s) || examOf(s, "practical");
    if (!e) return "";
    if (daysAway(examWhen(e)) !== 0) return "";
    var note = (timeKnown(e) || committeeFor(e))
      ? (ar ? "الوقت والقاعة معروضين في جدول الامتحانات." : "The time and room are on the exam schedule.")
      : (ar ? "الوقت والقاعة لسه متعلنش، وأول ما ينزلوا هيظهروا هنا." : "The time and room are not announced yet; they show up here as soon as they are.");
    return '<div class="card exam-today" style="padding:12px 14px">' +
      '<div class="cm-line" style="font-weight:700">' + (ar ? "العملي النهاردة" : "The practical is today") + "</div>" +
      '<div class="cm-line muted">' + note + "</div></div>";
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
    if (d <= 10) return ar ? ("بعد " + count(d, "day", true)) : ("In " + d + " days'");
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
    return '<div class="card subj-tip"><img class="subj-face" src="faces/' + tp.face + '.png?v=2" alt="" width="30" height="30"><p>' + tp.ar + "</p></div>";
  }

  /* ---------- coding lab: real execution ---------- */
  var LAB_LANGS = [    { id: "cpp", label: "C++", wb: "C++", file: "main.cpp", subj: "oop",
      sample: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello from C++" << endl;\n    for (int i = 1; i <= 3; i++) cout << i * i << " ";\n    cout << endl;\n    return 0;\n}\n' },
    { id: "sql", label: "SQL (SQLite)", wb: null, file: "query.sql", subj: "db",
      sample: 'SELECT s.name, c.title, e.grade\nFROM enrollments e\nJOIN students s ON s.id = e.student_id\nJOIN courses c ON c.id = e.course_id\nORDER BY s.name;\n' },
    { id: "js", label: "JavaScript", wb: "JavaScript", file: "main.js", subj: "discrete",
      sample: 'console.log("Hello from JavaScript");\nconst xs = [1, 2, 3, 4];\nconsole.log("sum", xs.reduce((a, b) => a + b, 0));\n' },
    { id: "csharp", label: "C#", wb: "C#", file: "Program.cs", subj: "os",
      sample: 'using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello from C#");\n        int sum = 0;\n        for (int i = 1; i <= 5; i++) sum += i;\n        Console.WriteLine("sum 1..5 = " + sum);\n    }\n}\n' },
    { id: "html", label: "HTML & CSS", wb: null, file: "index.html", subj: "prog2", sample: null }
  ];
  function langSpec(id) { return LAB_LANGS.filter(function (l) { return l.id === id; })[0] || LAB_LANGS[0]; }
  function defaultLabLang() {
    /* the chip is the choice; the subject only supplies the starting default when
       he has not picked a language himself */
    if (st.labPick) return langSpec(st.labPick).id;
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
    /* everything here comes back from the compile service, so it is escaped like
       any other outside string: a rogue or compromised response must not be able
       to put markup on the page. */
    var head = '<div class="out-head"><span class="out-badge ' + (ok ? "ok" : "bad") + '">' + (ar ? "خروج " : "exit ") + esc(r.code == null ? "?" : String(r.code)) + "</span>" +
      '<span class="out-meta">' + esc(String(ms)) + " ms · " + esc(r.compiler || (ar ? "SQLite في المتصفح" : "SQLite in the browser")) + "</span></div>";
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
  /* the week strip is the narrowest place a subject name appears: these are the
     shortest forms that still name the subject, not abbreviations of convenience */
  function weekStrip(ar) {
    var today = cairoToday();
    var d0 = new Date(today + "T00:00:00Z");
    var off = (d0.getUTCDay() + 6) % 7;
    var monday = new Date(d0.getTime() - off * 864e5);
    var which = st.wk === 1 ? 1 : 0;
    var start = new Date(monday.getTime() + which * 7 * 864e5);
    var names = [{ en: "Mon", ar: "الاتنين" }, { en: "Tue", ar: "الثلاثاء" }, { en: "Wed", ar: "الأربعاء" }, { en: "Thu", ar: "الخميس" }, { en: "Fri", ar: "الجمعة" }, { en: "Sat", ar: "السبت" }, { en: "Sun", ar: "الأحد" }];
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
        /* the cell is a few dozen pixels wide, but "امتحان" four times tells a
           student nothing: it carries the subject in its shortest form, and the
           full name rides along in the title for anyone who taps and holds */
        /* the cell says the word, not a code: "DS" names nothing in an Arabic
           page, and the subject is one tap away in the row it opens */
        lbl = ar ? "امتحان" : "Exam";
        if (dd.ex.length > 1) lbl += " +" + (dd.ex.length - 1);
      }
      var cls = "wk-day" + (dd.iso === today ? " today" : "") + (has ? " has" : "") + (st.wkDay === dd.iso && has ? " on" : "");
      var inner = '<span class="wd-dow">' + names[dd.i][ar ? "ar" : "en"] + '</span><span class="wd-num">' + dd.dt.getUTCDate() + "</span>" +
        (has ? '<span class="wd-lbl">' + esc(lbl) + "</span>" : '<span class="wd-dash">—</span>');
      return has
        ? '<button type="button" class="' + cls + '" data-wkday="' + dd.iso + '" data-wkex="' + (dd.ex[0].kind === "final" ? "final" : "practical") + '" title="' + esc(dd.ex.map(function (x) { var sb = subs[x.e.subjId]; return (sb ? (ar ? sb.name.ar : sb.name.en) : "") + " · " + (x.kind === "final" ? (ar ? "نهائي" : "final") : (ar ? "عملي" : "practical")); }).join(" | ")) + '">' + inner + "</button>"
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
    return '<img class="face-i" src="faces/' + n + '.png?v=2" alt="" width="28" height="28" loading="lazy" decoding="async">';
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
      /* a title that carries a Latin half inside an Arabic sentence is isolated, so
         the words keep their own direction and the punctuation stays put */
      if (ar && String(title).indexOf("<") < 0) {
        title = String(title).replace(/([A-Za-z][A-Za-z0-9 &+\-.,'\u2019]*[A-Za-z0-9]|[A-Za-z])/g, '<bdi dir="ltr">$1</bdi>');
      }
      /* the line above the title already names the subject and its count, so a
         subject with nothing ticked says nothing twice: the sub line stays empty */
      sub = (note ? note + " · " : "") + (done > 0 ? done + " / " + tot + " " + (ar ? "مكتمل في " + T(s.short) : "done in " + T(s.short)) : "");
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
      (sub ? '<div class="s">' + sub + "</div>" : "") + "</div>" +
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
      ["network", "net"], ["شبك", "net"], ["الشبكات", "net"]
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
    /* an exam question that names a subject we do not hold gets a plain "I do not
       know" instead of the next exam on the schedule, which belongs to another subject */
    if (!subj && has("امتحان", "امتحانات", "exam") && !has("الجاي", "القادم", "النهائي", "العملي", "الامتحانات", "جدول", "schedule", "امتحانات", "next")) {
      return { t: T2({ en: "I don't know which subject you mean, and I won't guess: the hub only holds OOP, Programming 2, Discrete, Operating Systems, Database and Networks.", ar: "مش عارف تقصد أنهي مادة، ومش هخمّن: الموقع فيه برمجة كائنية وبرمجة 2 ومتقطعة ونظم تشغيل وقواعد بيانات وشبكات بس." }) };
    }
    /* a subject named in the question wins over "the next exam": asked about the
       networks exam, the chat used to answer with the discrete date because it
       matched on "exam" alone and returned whatever exam came next. */
    if (subj && has("exam", "امتحان", "امتحانات", "امتى", "إمتى", "متى", "when", "موعد", "date")) {
      var mine = allExams().filter(function (x) { return subjForExam(x.e) === subj.id; });
      if (!mine.length) return { t: T2({ en: "I don't have an exam date for " + T(subj.name) + " on the hub schedule. I only answer from what the hub holds.", ar: "مفيش امتحان مسجّل لمادة " + T(subj.name) + " في جدول الموقع. أنا بجاوب من اللي على الموقع بس." }), acts: [openExams] };
      var mineLines = mine.map(function (x) {
        return (x.kind === "final" ? T2({ en: "FINAL", ar: "نهائي" }) : T2({ en: "PRACTICAL", ar: "عملي" })) + " · " + T(x.e.day) + " · " + T(x.e.time) + (x.e.room ? " · " + T(x.e.room) : "");
      }).join("\n");
      return { t: T(subj.name) + ":\n" + mineLines, acts: [openExams] };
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
      return { t: T2({ en: "Next exam: " + T(next.name) + "\n" + T(next.day) + " · time: " + T(next.time) + " · room: " + T(next.room) + (next.seat ? " · seat: " + next.seat : "") + "\n" + (dd <= 0 ? "Today." : dd === 1 ? "Tomorrow." : dd + " days left."), ar: "الامتحان الجاي: " + T(next.name) + "\n" + T(next.day) + " · الوقت: " + T(next.time) + " · القاعة: " + T(next.room) + (next.seat && signedIn() ? " · رقمك: " + next.seat : "") + "\n" + (dd <= 0 ? "النهاردة." : dd === 1 ? "بكرة." : "فاضل " + count(dd, "day", true) + ".") }), acts: [openExams] };
    }
    if (has("schedule", "جدول", "كل الامتحانات", "all exams", "exams", "امتحانات", "الامتحانات")) {
      var lines2 = all.map(function (x) {
        return (x.kind === "final" ? T2({ en: "FINAL", ar: "نهائي" }) : T2({ en: "PRACTICAL", ar: "عملي" })) + " · " + T(x.e.day) + " · " + T(x.e.name) + " · " + T(x.e.time) + " · " + T(x.e.room);
      }).join("\n");
      return { t: (ar ? "الجدول كله من بيانات الموقع:\n" : "The full schedule from your hub data:\n") + lines2, acts: [openExams] };
    }
    if (subj && has("lecture", "محاضر", "section", "سكشن", "سكاشن", "ملف", "files", "كام", "how many", "count")) {
      var c = contentOf(subj), n2 = fileCount(subj);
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
    lines.push("Site: دافور Study Hub (DAFOOR). Faculty of Computer Science and Artificial Intelligence, Minya National University.");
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
      var k = fileCount(s2), tot = k.tick;
      lines.push("- " + T(s2.name) + ": " + k.l + " lecture files, " + k.sec + " section files, ticked " + doneOf(s2) + "/" + tot);
    });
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
    /* the answer follows the interface language, unless the student wrote in the
       other one. The reply is written by the worker, so the rule travels with the
       request instead of being decided after the fact. */
    var uiLang = L() === "ar" ? "Arabic" : "English";
    var langRule = "\n\nReply language: " + uiLang + ", the language of the interface. " +
      "Use the other language only if the student's own message is written in it.";
    var body = JSON.stringify({ message: String(q).slice(0, 600), context: chatContext(q) + langRule, history: chatHistory(), lang: L() });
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
    if (fab2) fab2.onclick = function () { st.chatOpen = !st.chatOpen; st.chatSeen = true; save(); renderChat(); var i0 = st.chatOpen ? document.getElementById("chatInput") : null; if (i0) i0.focus(); };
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
          en: "The assistant needs you signed in. Open the account button and sign in with your email and password, or with Google; on a phone the account button is inside the menu. Then ask again. The rest of the hub works without an account.",
          ar: "المساعد عايزك تكون مسجل دخول. افتح زرار الحساب وسجّل دخول بإيميلك وكلمة السر، أو بجوجل، وعلى الموبايل زرار الحساب جوه القائمة. وارجع اسأل. باقي الموقع شغال من غير حساب."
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

  /* ---------- the sign-in nudge ----------
     a student who has actually ticked something on this device gets one quiet
     reminder that his progress only lives here. It waits for real use, it is
     small, it can be dismissed, and after a dismissal it stays away for a week.
     A signed-in student never sees it. */
  var NUDGE_KEY = "mnu-nudge-off", NUDGE_DAYS = 7, nudgeTimer = null, nudgeShown = false;
  function nudgeAllowed() {
    if (nudgeShown || signedIn()) return false;
    var off = 0;
    try { off = +localStorage.getItem(NUDGE_KEY) || 0; } catch (e) { off = 0; }
    if (off && Date.now() - off < NUDGE_DAYS * 864e5) return false;
    var m = st.marks || {}, n = 0, k;
    for (k in m) if (m[k]) n++;
    return n >= 1;
  }
  function dismissNudge(remember) {
    var el = document.getElementById("signNudge");
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (remember) { try { localStorage.setItem(NUDGE_KEY, String(Date.now())); } catch (e) {} }
  }
  function showNudge() {
    if (!nudgeAllowed() || document.getElementById("signNudge")) return;
    nudgeShown = true;
    var ar = L() === "ar";
    var el = document.createElement("div");
    el.id = "signNudge";
    el.className = "nudge";
    el.innerHTML = '<div class="ndg-t"><b>' + (ar ? "تقدّمك محفوظ على الجهاز ده بس" : "Your progress lives on this device only") + "</b>" +
      "<span>" + (ar ? "سجّل دخولك ويفضل معاك على أي جهاز، وتظهر في لوحة التقدم." : "Sign in and it follows you to any device, and shows on the progress board.") + "</span></div>" +
      '<button class="btn btn-primary btn-sm ndg-go" type="button">' + (ar ? "تسجيل الدخول" : "Sign in") + "</button>" +
      '<button class="ndg-x" type="button" aria-label="' + (ar ? "إغلاق" : "Close") + '"><span aria-hidden="true">×</span></button>';
    document.body.appendChild(el);
    el.querySelector(".ndg-go").onclick = function () { dismissNudge(true); if (window.MNUAUTH) window.MNUAUTH.open(); };
    el.querySelector(".ndg-x").onclick = function () { dismissNudge(true); };
  }
  /* exposed so a preview can show the nudge without waiting for it */
  window.MNU_SIGN_NUDGE = function () { showNudge(); };
  /* the bar keeps the wordmark and one action once the page starts moving, so it
     stops eating the top of a phone screen */
  var slimBound = false;
  function bindSlimBar() {
    if (slimBound) return;
    slimBound = true;
    var last = false;
    window.addEventListener("scroll", function () {
      var on = (window.scrollY || 0) > 40;
      if (on === last) return;
      last = on;
      var tb = document.getElementById("topbar");
      if (tb) tb.classList.toggle("slim", on);
    }, { passive: true });
  }
  function nudgeTick() {
    if (nudgeTimer) return;
    nudgeTimer = setTimeout(function () { try { showNudge(); } catch (e) {} }, 20000);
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
    /* the home page opens on the work itself: the level strip waits for the
       progress page, where a level is something to look at on purpose */
    document.body.classList.toggle("is-home", base === "home");
    renderSidebar(); layoutChrome(); renderTopbar(); renderPhoneMenu(); renderTabbar(); bindSlimBar();
    var v = document.getElementById("view");
    /* a page he just opened arrives with one short move, and only a real page
       change gets it: ticking a lecture or opening the chat repaints the page he
       is already on and must stay perfectly still. The class goes on before the
       markup so the first frame is already the starting frame - nothing flashes. */
    var entering = !!paintedRoute && !samePage && !reduceMotion();
    if (entering) v.classList.add("page-in"); else v.classList.remove("page-in");
    if (base === "home") v.innerHTML = viewHome();
    else if (base === "web") v.innerHTML = viewWeb();
    else if (base === "concepts") v.innerHTML = viewConcepts();
    else if (base === "subjects") v.innerHTML = viewSubjects();
    else if (base === "exams") {
      /* the schedule is the same list every time: build it once, then hand the same
         node back instead of parsing a few hundred rows on every entry */
      v.replaceChildren(examsFor());
    }
    else if (base === "models") v.innerHTML = viewModels();
    else if (base === "lab") v.innerHTML = viewLab();
    else if (base === "board") v.innerHTML = (window.MNU_XP_VIEW ? window.MNU_XP_VIEW() : viewHome());
    else if (base === "ideas") v.innerHTML = (window.MNU_IDEAS_VIEW ? window.MNU_IDEAS_VIEW() : viewHome());
    else if (base === "quiz") v.innerHTML = (window.MNU_QUIZ_VIEW ? window.MNU_QUIZ_VIEW() : viewHome());
    else if (base === "subject") v.innerHTML = viewSubject(st.route.split("/")[1]);
    else v.innerHTML = viewHome();
    arabicPunct(v);
    if (entering) {
      var pk = v.children, pkn = Math.min(pk.length, 10);
      for (var pi = 0; pi < pkn; pi++) { pk[pi].style.animationDelay = (Math.min(pi, 6) * 22) + "ms"; }
    }
    renderChat();
    wire();
    paintNote();
    wireChatActs();
    watchPct();
    if (base === "exams") countUpNext();
    if (window.MNU_XP_AFTER_RENDER) { try { window.MNU_XP_AFTER_RENDER(); } catch (e) {} }
    if (window.MNU_IDEAS_AFTER_RENDER) { try { window.MNU_IDEAS_AFTER_RENDER(); } catch (e) {} }
    if (window.MNU_QUIZ_AFTER_RENDER) { try { window.MNU_QUIZ_AFTER_RENDER(); } catch (e) {} }
    /* a repaint of the page he is on keeps his place; a page he is coming back
       to gets the place he left; a page he has not seen opens at the top */
    var wantY = samePage ? hereY : (SCROLL[st.route] || 0);
    paintedRoute = st.route;
    nudgeTick();
    window.scrollTo(0, wantY);
    if (wantY > 0) requestAnimationFrame(function () { window.scrollTo(0, wantY); });
  }

  function go(route) { closePhoneMenu(); if (st.chatOpen) st.chatOpen = false; st.route = route; if (route.indexOf("subject/") === 0) st.lastSubject = route.split("/")[1]; save(); if (location.hash !== "#/" + route) location.hash = "#/" + route; else render(); }

  /* ---- the way back out of a file ----
     Every card that opens a study page in a new tab tells that page which screen
     opened it, so the page's back control lands on that exact screen instead of the
     hub's front page. One handler covers every card on every screen, including the
     ones added later, and it leaves PDFs, external links and the hub's own pages
     alone. */
  var FROM_SKIP = /(?:^|\/)(index|owner|signin|404|text)\.html$/i;
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var raw = a.getAttribute("href") || "";
    if (!/\.html(?:[?#]|$)/i.test(raw)) return;
    if (/^[a-z]+:/i.test(raw) || raw.slice(0, 2) === "//") {
      try { if (new URL(raw, location.href).origin !== location.origin) return; } catch (x) { return; }
    }
    if (FROM_SKIP.test(raw.split(/[?#]/)[0])) return;
    if (/[?&]from=/.test(raw)) return;
    a.setAttribute("href", raw + (raw.indexOf("?") >= 0 ? "&" : "?") + "from=" + encodeURIComponent(st.route));
  }, true);

  function reduceMotion() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  var undoTick = null, undoTimer = null, nxCounted = false;
  /* the exam card's number counts to its value once per visit, off under reduced motion */
  function countUpNext() {
    var el = document.getElementById("nxCount");
    if (!el || nxCounted) return;
    nxCounted = true;
    var to = parseInt(String(el.textContent).replace(/[^0-9]/g, ""), 10);
    if (!isFinite(to) || to < 2 || reduceMotion()) return;
    var start = null, dur = 620;
    el.textContent = "0";
    function step(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      el.textContent = digits(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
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
      setMarkRow(u.sid, u.kind, u.n, on === false);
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
      b.onclick = function () { st.tab = b.getAttribute("data-tab"); st.tabChosen = true; save(); render(); };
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
    });    var fab = document.querySelector('[data-chat="toggle"]');
    if (fab) fab.onclick = function () { st.chatOpen = !st.chatOpen; st.chatSeen = true; save(); renderChat(); wireChatActs(); var i0 = st.chatOpen ? document.getElementById("chatInput") : null; if (i0) i0.focus(); };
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
      /* an anchor click, not window.open: the features string made some browsers
         open an empty tab instead of the file */
      b.onclick = function (e) {
        e.preventDefault();
        var h = b.getAttribute("data-open-file");
        if (!h) return;
        if (/\.html$/i.test(h) && h.indexOf("from=") < 0) h = h + "?from=" + encodeURIComponent(st.route);
        var a = document.createElement("a");
        a.href = h; a.target = "_blank"; a.rel = "noopener noreferrer";
        document.body.appendChild(a); a.click();
        setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 0);
      };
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
      b.onclick = onMark;
    });
    onMark = function (e) {
        var b = this;
        e.preventDefault(); e.stopPropagation();
        var sid = b.getAttribute("data-mark-subj") || st.route.split("/")[1], key = markKey(sid, "", 0);
        var parts = b.getAttribute("data-mark").split(":");
        key = markKey(sid, parts[0], parts[1]);
        var wasOn = isMarked(sid, parts[0], parts[1]);
        if (wasOn) { setMarkRow(sid, parts[0], parts[1], false); }
        else { setMarkRow(sid, parts[0], parts[1], true); st.lastMark = { sid: sid, kind: parts[0], n: parts[1], ts: Date.now() }; }
        undoTick = { sid: sid, kind: parts[0], n: parts[1] };
        /* keep the reader where they were and confirm the tick they just pressed */
        var keepY = window.scrollY;
        /* the row, the counter and the bar are the only things a tick changes, so they
           are the only things redrawn. The full render stays as the fallback for any
           screen where one of those three cannot be found. */
        save();
        if (!tickInPlace(sid, parts[0], parts[1], b)) render();
        window.scrollTo(0, keepY);
        showUndo(!wasOn);
        if (!signedIn() && !st.welcomeSeen && window.MNU_SHOW_WELCOME) { try { window.MNU_SHOW_WELCOME(); } catch (e) {} }
        var nb = document.querySelector('[data-mark="' + b.getAttribute("data-mark") + '"]');
        if (nb) {
          nb.classList.add("just");
          setTimeout(function () { nb.classList.remove("just"); }, 1200);
        }
    };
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
      if (window.MNU_STREAK_HIT) { try { window.MNU_STREAK_HIT("step"); } catch (e) {} }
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
      b.onclick = function () { st.labPick = b.getAttribute("data-lang"); st.labLang = st.labPick; save(); render(); };
    });
    document.querySelectorAll("[data-labfor]").forEach(function (b) {
      b.onclick = function () {
        var sid = b.getAttribute("data-labfor");
        var hit = LAB_LANGS.filter(function (l) { return l.subj === sid; })[0];
        st.labPick = hit ? hit.id : "cpp"; st.labLang = st.labPick; save(); go("lab");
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
  /* one click marks a whole model done, and a second click takes it back */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-done-model]") : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var k = b.getAttribute("data-done-model");
    if (!st.done[k]) return;
    var fin = st.done[k].every(Boolean);
    st.done[k] = fin ? [false, false, false] : [true, true, true];
    save(); render();
    if (!fin && window.MNU_STREAK_HIT) { try { window.MNU_STREAK_HIT("model"); } catch (e2) {} }
  }, true);
  window.MNU_RENDER_TOPBAR = renderTopbar;
  window.MNU_PROGRESS_SNAPSHOT = function () { return progressSnapshot(); };
  /* the account took these values: they are no longer this device's to push */
  window.MNU_PROGRESS_CLEAR_DIRTY = function (sent) {
    if (!sent) return;
    Object.keys(sent).forEach(function (k) {
      if (st.marksDirty[k] && st.marks[k] === sent[k]) delete st.marksDirty[k];
    });
    try { localStorage.setItem(LS, JSON.stringify({ theme: st.theme, lang: st.lang, concept: st.concept, model: st.model, step: st.step, tab: st.tab, tabChosen: st.tabChosen, done: st.done, lab: st.lab, marks: st.marks, marksDirty: st.marksDirty, lastMark: st.lastMark, chatOpen: st.chatOpen, chat: st.chat, labLang: st.labLang, labPick: st.labPick, labCodes: st.labCodes, lastSubject: st.lastSubject, chatSeen: st.chatSeen, planOpen: st.planOpen, wk: st.wk, wkDay: st.wkDay, welcomeSeen: st.welcomeSeen })); } catch (e) {}
  };
  window.MNU_APPLY_PROGRESS = function (p, replace) {
    if (!p) return;
    /* the streak days the account holds: added to this device's, never taken away */
    if (window.MNU_STREAK_APPLY) { try { window.MNU_STREAK_APPLY(p.streak); } catch (e) {} }
    if (replace) {
      st.marks = {}; st.marksDirty = {};
      st.labCodes = {};
      Object.keys(st.done).forEach(function (m) { st.done[m] = [false, false, false]; });
    }
    if (p.marks && typeof p.marks === "object") { Object.keys(p.marks).forEach(function (k) {
      /* a lecture ticked on an older page was saved under another subject name, or as a
         range; both name the same lectures here. The merge is a union: a tick is never
         taken away, and a local un-tick still wins because it is the dirty one. */
      var keys = expandMark(k);
      if (!keys.length) keys = [k];
      keys.forEach(function (kk) {
        /* a tick the account holds always wins: an un-tick made while signed out
           cannot take a classmate's lecture away. Otherwise a local un-tick wins,
           and beyond that the merge only ever adds. */
        if (p.marks[k] === true) { st.marks[kk] = true; delete st.marksDirty[kk]; return; }
        if (st.marksDirty[kk]) return;
        st.marks[kk] = !!st.marks[kk];
      });
    }); }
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
        '<div class="wel-mark"><span lang="ar">دافور</span><span lang="en">DAFOOR</span></div>' +
        '<div class="wel-kicker">' + (ar ? "تقدّمك بيتحفظ" : "SAVE YOUR PROGRESS") + "</div>" +
        '<h2 id="welTitle">' + (ar ? "سجّل دخولك عشان تقدّمك يفضل معاك" : "Sign in so your progress stays with you") + "</h2>" +
        '<p class="wel-sub">' + (ar ? "تقدّمك بيتحفظ على حسابك، وتلاقيه على أي جهاز تفتح منه." : "Your progress saves to your account, so it is there on any device you open.") + "</p>" +
        '<p class="wel-name">' + (ar ? "واكتب اسمك الحقيقي." : "Use your real name.") + "</p>" +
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
    st.labCodes = {}; st.lab = null; st.labLang = ""; st.labPick = ""; st.runOut = null; st.labTab = "html";
    st.marks = {}; st.marksDirty = {}; st.lastMark = null; st.whoQuery = "";
    st.done = { m8: [false, false, false], m9: [false, false, false] };
    st.lastSubject = ""; st.step = 0; st.concept = 0; st.tab = "practical"; st.tabChosen = false;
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
  /* Old names for the same screens. The bottom bar writes lab/board, but links
     and bookmarks in the wild still say code/progress (and the shelf page used
     to be its own screen), and a hash nobody knows must never quietly fall back
     to the home page: it lands on the screen it was always meant to open. */
  var ROUTE_ALIAS = { code: "lab", try: "lab", playground: "lab", progress: "board", xp: "board", shelf: "subjects", materials: "subjects" };
  /* A subject's old address still gets a student where they were going. «web» is the
     manifest id of Programming 2, not a subject of its own, so links and bookmarks that
     used it landed on the front page instead of the subject. */
  var SUBJECT_ALIAS = { web: "prog2" };
  function routeFromHash() {
    /* a tab opened with no hash (the icon, a bookmark, the back arrow out of a file)
       lands on the screen the student was last on, not on the front page */
    if (!location.hash && st && st.route && st.route !== "home") return st.route;
    var h = (location.hash || "#/home").replace(/^#\/?/, "") || "home";
    var base = h.split("/")[0];
    if (ROUTE_ALIAS[base]) h = ROUTE_ALIAS[base] + h.slice(base.length);
    var sm = /^subject\/(.+)$/.exec(h);
    if (sm) {
      var known = (D && D.subjects) ? D.subjects.some(function (x) { return x.id === sm[1]; }) : true;
      if (!known && SUBJECT_ALIAS[sm[1]]) {
        h = "subject/" + SUBJECT_ALIAS[sm[1]];
        /* the address bar says where the student actually is, and the back button
           does not bounce them through the dead one again */
        try { history.replaceState(null, "", "#/" + h); } catch (e) {}
      }
    }
    return h;
  }
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}
  window.addEventListener("hashchange", function () { st.route = routeFromHash(); render(); });
  var qp = new URLSearchParams(location.search || "");
  if (qp.get("lang") === "ar" || qp.get("lang") === "en") st.lang = qp.get("lang");
  if (qp.get("theme") === "dark" || qp.get("theme") === "light") st.theme = qp.get("theme");
  if (qp.get("tab") === "final" || qp.get("tab") === "practical") st.tab = qp.get("tab");
  applyTheme(); applyLang();
  st.route = routeFromHash();
  /* the first screen needs its own history entry, or the back arrow out of the
     screen he walked into lands nowhere and the hub looks like it reloaded */
  try { if (!location.hash) history.replaceState(history.state, "", "#/" + st.route); } catch (e) {}
  render();
  /* the schedule is built while the student is reading the home page, not when he
     taps into it */
  setTimeout(function () { try { prebuildExams(); } catch (e) {} }, 900);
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
    var dup = /^(بكرة|tomorrow)$/i.test(txt);
    if (el.hidden !== dup) el.hidden = dup;
    if (!dup && el.textContent !== txt) el.textContent = txt;
  }
  setInterval(tickExamLeft, 20000);
})();
