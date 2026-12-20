/* MNU Study Hub — app shell, router, views */
(function () {
  "use strict";

  /* ---------- state ---------- */
  var LS = "mnu-hub-v1";
  var st = { theme: "light", lang: "en", route: "home", concept: 0, model: "m8", step: 0, tab: "practical", labTab: "html", done: { m8: [false, false, false], m9: [false, false, false] }, lab: null, marks: {}, lastMark: null, chatOpen: false, chat: [], student: "", whoResults: null };
  try { var saved = JSON.parse(localStorage.getItem(LS) || "{}"); Object.keys(saved).forEach(function (k) { st[k] = saved[k]; }); } catch (e) {}
  if (!st.marks || typeof st.marks !== "object") st.marks = {};
  if (!Array.isArray(st.chat)) st.chat = [];
  function save() { try { localStorage.setItem(LS, JSON.stringify({ theme: st.theme, lang: st.lang, concept: st.concept, model: st.model, step: st.step, tab: st.tab, done: st.done, lab: st.lab, marks: st.marks, lastMark: st.lastMark, chatOpen: st.chatOpen, chat: st.chat, student: st.student })); } catch (e) {} }

  var L = function () { return st.lang; };
  var T = function (p) { return p && (p[st.lang] != null ? p[st.lang] : p.en); };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };

  /* ---------- icons ---------- */
  var I = {
    home: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></svg>',
    code: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 7 4 12 9 17"/><polyline points="15 7 20 12 15 17"/></svg>',
    book: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 18.5V5.5"/></svg>',
    cal: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    layers: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3 3 8l9 5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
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
    file: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
    refresh: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/></svg>',
    ext: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v6H4V6h6"/></svg>',
    arrow: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><polyline points="12 5 19 12 12 19"/></svg>',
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
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function cd(iso) {
    var ms = new Date(iso).getTime() - Date.now();
    if (ms <= 0) return null;
    var h = Math.floor(ms / 36e5), d = Math.floor(h / 24);
    return { d: d, h: h % 24 };
  }
  function greeting() {
    var h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Cairo" }).format(new Date()));
    if (h < 12) return { en: "Good morning, student.", ar: "صباح الخير يا طالب." };
    if (h < 17) return { en: "Good afternoon, student.", ar: "مساء الخير يا طالب." };
    return { en: "Good evening, student.", ar: "مساء الخير يا طالب." };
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
  function isMarked(sid, kind, n) { return !!st.marks[markKey(sid, kind, n)]; }
  function totalOf(s) { var n = counts(s); return n.l + n.sec; }
  function doneOf(s) {
    var c = contentOf(s), d = 0;
    c.lectures.forEach(function (l) { if (isMarked(s.id, "L", l.n)) d++; });
    c.sections.forEach(function (x) { if (isMarked(s.id, "S", x.n)) d++; });
    return d;
  }
  function pctOf(s) { var t = totalOf(s); return t ? Math.round(doneOf(s) / t * 100) : 0; }
  function markBtn(sid, kind, n, ar) {
    var on = isMarked(sid, kind, n);
    return '<button class="mark' + (on ? " on" : "") + '" data-mark="' + kind + ":" + n + '" aria-pressed="' + (on ? "true" : "false") + '">' +
      '<span class="box">' + (on ? I.check : "") + "</span><span>" + (ar ? "خلصت" : "Done") + "</span></button>";
  }
  function navItem(route, icon, label, badge) {
    var on = st.route === route || (route === "web" && /^(web|models|lab|concepts)$/.test(st.route));
    return '<button class="nav-item' + (on ? " active" : "") + '" data-go="' + route + '">' + I[icon] + "<span>" + label + "</span>" + (badge != null ? '<span class="count">' + badge + "</span>" : "") + "</button>";
  }
  function renderSidebar() {
    var L2 = L();
    var subj = D.subjects.map(function (s) {
      var on = st.route === "subject/" + s.id;
      return '<button class="nav-item' + (on ? " active" : "") + '" data-go="subject/' + s.id + '"><span>' + (s.id === "prog2" ? T({ en: "Programming 2", ar: "برمجة 2" }) : T(s.name)) + '</span><span class="count">' + pctOf(s) + "%</span></button>";
    }).join("");
    var plan = D.plan.map(function (p) {
      return '<button class="plan-item" data-go="models"><span class="plan-num">' + p.n + '</span><span><span class="plan-t">' + T(p.name) + '</span><br><span class="plan-s">' + T(p.topic) + "</span></span></button>";
    }).join("");
    document.getElementById("sidebar").innerHTML =
      '<div class="brand"><div class="brand-mark">MNU</div><div><div class="brand-title">' + (L2 === "ar" ? "MNU مركز الدراسة" : "MNU STUDY HUB") + '</div><div class="brand-sub">' + T(D.brandSub) + "</div></div></div>" +
      '<div class="uni"><b>' + T(D.uni) + "</b><span>" + T(D.faculty) + "</span></div>" +
      '<nav class="nav">' +
      navItem("home", "home", L2 === "ar" ? "الرئيسية" : "Home") +
      navItem("web", "code", L2 === "ar" ? "برمجة الويب العملي" : "Web practical") +
      navItem("concepts", "book", "HTML & CSS") +
      navItem("exams", "cal", L2 === "ar" ? "جدول الامتحانات" : "Exam schedule") +
      navItem("models", "layers", L2 === "ar" ? "موديلات الامتحان" : "Exam models", modelsDone() + "/2") +
      navItem("lab", "flask", L2 === "ar" ? "معمل الكود" : "Coding lab") +
      "</nav>" +
      '<div class="side-label">' + (L2 === "ar" ? "المواد" : "Subjects") + "</div>" +
      '<nav class="nav">' + subj + "</nav>" +
      '<div class="side-label plan-label">' + (L2 === "ar" ? "خطة دراستك" : "Your study plan") + "</div>" +
      '<div class="plan">' + plan + "</div>" +
      '<div class="night-card"><span class="moon">' + I.moon + "</span><p>" + (L2 === "ar" ? "شوية تقدّم كل يوم بيوصلوا بعيد." : "A little progress goes a long way.") + '</p><span class="tiny">' + (L2 === "ar" ? "إنت قدها" : "You've got this") + "</span></div>";
  }

  var CRUMBS = {
    home: [{ t: { en: "MNU Study Hub", ar: "مركز الدراسة" } }],
    web: [{ t: { en: "MNU Study Hub", ar: "مركز الدراسة" } }, { t: { en: "Programming 2 · Web", ar: "برمجة 2 · ويب" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }],
    concepts: [{ t: { en: "MNU Study Hub", ar: "مركز الدراسة" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }, { t: { en: "HTML & CSS", ar: "HTML & CSS" } }],
    exams: [{ t: { en: "MNU Study Hub", ar: "مركز الدراسة" } }, { t: { en: "Exam schedule", ar: "جدول الامتحانات" } }],
    models: [{ t: { en: "MNU Study Hub", ar: "مركز الدراسة" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }, { t: { en: "Exam models", ar: "موديلات الامتحان" } }],
    lab: [{ t: { en: "MNU Study Hub", ar: "مركز الدراسة" } }, { t: { en: "Web practical", ar: "برمجة الويب العملي" } }, { t: { en: "Coding lab", ar: "معمل الكود" } }]
  };
  function renderTopbar() {
    var base = st.route.split("/")[0] === "subject" ? "home" : st.route;
    var items = (CRUMBS[base] || CRUMBS.home).slice();
    if (st.route.split("/")[0] === "subject") {
      var s = D.subjects.filter(function (x) { return "subject/" + x.id === st.route; })[0];
      if (s) items.push({ t: s.name });
    }
    var crumbs = items.map(function (c, i) {
      return (i ? '<span class="sep">' + I.chev + "</span>" : "") + '<span class="' + (i === items.length - 1 ? "cur" : "") + '">' + T(c.t) + "</span>";
    }).join("");
    document.getElementById("topbar").innerHTML =
      '<div class="crumbs">' + crumbs + "</div>" +
      '<div class="topbar-right">' +
      '<span class="saved"><i class="dot"></i>' + (L() === "ar" ? "التقدّم محفوظ" : "Progress saved") + "</span>" +
      '<button class="icon-btn" id="themeBtn" aria-label="theme">' + (st.theme === "dark" ? I.sun : I.moon) + "</button>" +
      '<button class="lang-btn" id="langBtn">' + I.globe + "<span>" + (L() === "ar" ? "English" : "العربية") + "</span></button>" +
      "</div>";
    document.getElementById("themeBtn").onclick = function () { st.theme = st.theme === "dark" ? "light" : "dark"; applyTheme(); save(); renderTopbar(); };
    document.getElementById("langBtn").onclick = function () { st.lang = st.lang === "ar" ? "en" : "ar"; applyLang(); render(); };
  }
  function applyTheme() { document.documentElement.setAttribute("data-theme", st.theme); }
  function applyLang() {
    document.documentElement.setAttribute("lang", st.lang);
    document.documentElement.setAttribute("dir", st.lang === "ar" ? "rtl" : "ltr");
    document.getElementById("footL").textContent = st.lang === "ar" ? "MNU مركز الدراسة" : "MNU STUDY HUB";
    document.getElementById("footR").textContent = st.lang === "ar" ? "مصنوع لليلة الامتحان" : "MADE FOR THE NIGHT BEFORE";
  }

  /* ---------- views ---------- */
  function nextExam(ar) {
    var all = D.exams.practical.concat(D.exams.final).map(function (e) {
      var cm = committeeFor(e);
      var when = examDateTime(e, cm);
      return { e: e, cm: cm, when: when.getTime() };
    }).filter(function (x) { return x.when > Date.now(); });
    all.sort(function (a, b) { return a.when - b.when; });
    if (!all.length) return null;
    var top = all[0], out = {};
    Object.keys(top.e).forEach(function (k) { out[k] = top.e[k]; });
    out.when = top.when;
    out.committee = top.cm;
    return out;
  }
  function nextExamCard(ar) {
    var e = nextExam(ar);
    if (!e) return '<div class="card hero goal" style="margin-top:22px"><div><div class="goal-label">' + (ar ? "الامتحان الجاي" : "NEXT EXAM") + '</div><h2>' + (ar ? "مفيش امتحانات جاية" : "No upcoming exams") + "</h2></div></div>";
    var ms = (e.when || new Date(e.date).getTime()) - Date.now(), days = Math.floor(ms / 864e5), hours = Math.max(1, Math.floor(ms / 36e5));
    var soon = ms < 864e5;
    var big = soon ? hours : days;
    var label = soon ? (ar ? "ساعة فاضلة" : "HOURS LEFT") : (ar ? "يوم فاضل" : "DAYS LEFT");
    var left = soon ? (ar ? "بكرة" : "Tomorrow") : "";
    var cm = e.committee;
    var line = T(e.day) + " · " + (ar ? "الوقت: " : "") + (cm ? cm.start + (cm.end ? " – " + cm.end : "") : T(e.time) + (e.listKey ? (ar ? " (عام)" : " (general)") : "")) + " · " + (ar ? "القاعة: " : "") + (cm ? (ar ? "معمل " : "Lab ") + cm.lab + " · " + (ar ? "رقم " : "No. ") + cm.n : T(e.room));
    return '<div class="card hero goal" style="margin-top:22px"><div><div class="goal-label">' + (ar ? "الامتحان الجاي" : "NEXT EXAM") + "</div>" +
      "<h2>" + T(e.name) + "</h2>" +
      '<p>' + line + "</p>" +
      '<div><button class="btn btn-primary btn-sm" data-go="exams">' + (ar ? "الجدول كله" : "Full schedule") + " " + I.arrow + "</button></div></div>" +
      '<div class="goal-num"><b>' + big + "</b><span>" + label + "</span>" + (left ? '<div class="goal-sub">' + left + "</div>" : "") + "</div></div>";
  }

  function viewHome() {
    var g = greeting(), ar = L() === "ar";
    var subjects = D.subjects.map(function (s) {
      var n = counts(s), p = pctOf(s), d = doneOf(s), tot = n.l + n.sec;
      return '<button class="card subject-card" data-go="subject/' + s.id + '">' +
        '<div class="sc-top"><span class="kicker">' + T(s.kicker) + "</span><span class=\"chev\">" + I.chev + "</span></div>" +
        "<h3>" + T(s.name) + "</h3>" +
        '<div class="sc-meta"><span>' + n.l + (ar ? " محاضرة" : " lectures") + '</span><i></i><span>' + n.sec + (ar ? " سكشن" : " sections") + "</span></div>" +
        '<div class="sc-bar"><div class="bar"><i style="width:' + p + '%"></i></div><b>' + p + "%</b><span class=\"sc-done\">" + d + "/" + tot + (ar ? " مكتمل" : " done") + "</span></div></button>";
    }).join("");
    var week = weekStrip(ar);
    return '<div class="eyebrow">' + (ar ? "مساحة الدراسة" : "STUDY SPACE") + "</div>" +
      '<h1 class="h">' + T(g) + '</h1>' +
      '<p class="sub">' + (ar ? "ست مواد. خطوة واحدة واضحة كل مرة." : "Six subjects. One clear next step at a time.") + "</p>" +
      nextExamCard(ar) +
      '<div class="section-head"><h2>' + (ar ? "موادك" : "YOUR SUBJECTS") + '</h2><span class="meta">' + (ar ? "ست مواد، في التركيز" : "Six subjects, in focus") + "</span></div>" +
      '<div class="grid-3">' + subjects + "</div>" +
      pickUpCard(ar) +
      '<div class="section-head"><h2>' + (ar ? "الأسبوع ده" : "THIS WEEK") + '</h2><span class="meta">' + (ar ? "امتحانات الأسبوع من الجدول" : "Exam days this week, from the schedule") + "</span></div>" +
      '<div class="card week">' + week + "</div>";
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
    return '<div class="eyebrow">' + (ar ? "برمجة الويب · العملي" : "WEB PROGRAMMING · PRACTICAL") + "</div>" +
      '<h1 class="h">' + (ar ? "خطوة هادية كل مرة." : "One calm step at a time.") + "</h1>" +
      '<p class="sub">' + (ar ? "مراجعة عملي برمجة الويب · جامعة المنيا الوطنية" : "Web Programming practical review · Minya National University") + "</p>" +
      '<div class="card hero" style="margin-top:22px"><div style="flex:1"><div class="hero-top"><span class="hero-eyebrow">' + (ar ? "موديلات د. أسماء" : "Dr. Asmaa's exam models") + '</span><span class="hero-idx">WEB / 01</span></div>' +
      '<h2>' + (ar ? "افهم الفكرة.<br>اكتب الكود." : "Understand the idea.<br>Write the code.") + "</h2>" +
      '<p>' + (ar ? "محلول خطوة بخطوة، ومعاك مساحة تجرب فيها بنفسك." : "Solved step by step, with room to try it yourself.") + "</p>" +
      '<div><button class="btn btn-primary" data-go="models">' + (ar ? "كمّل الدراسة" : "Continue studying") + " " + I.arrow + "</button></div>" +
      '<div class="hero-note">' + (ar ? "كمّل من حيث وقفت · موديلات الامتحان" : "Pick up where you left off · Exam models") + "</div></div>" +
      '<div class="hero-ring"><div class="ring" style="--p:' + done / 2 * 100 + '"><div>' + done + "/2</div></div><div class=\"ring-cap\">" + (ar ? "موديلات مكتملة" : "models completed") + '</div><div class=\"ring-cap2\">' + (ar ? "تقدّمك" : "Your progress") + "</div></div></div>" +
      '<div class="section-head"><h2>01 — ' + (ar ? "خطة دراستك" : "YOUR STUDY PLAN") + '</h2></div>' +
      '<div class="row" style="margin-bottom:12px"><b style="font-size:13px;font-weight:500">' + (ar ? "موديلات د. أسماء" : "Dr. Asmaa's exam models") + '</b><span class="right linkish">' + (ar ? "كل الموديلات" : "All models") + " " + I.chev + "</span></div>" +
      '<div class="grid-2">' + cards + "</div>" +
      '<div class="grid-2" style="margin-top:14px">' +
      '<button class="card wide-card" data-go="concepts"><div class="ico">' + I.book + '</div><div><h3>' + (ar ? "مرجع سريع" : "Quick reference") + '</h3><p>' + (ar ? "10 مفاهيم · 2 موديل امتحان" : "10 concepts · 2 exam models") + '</p></div><span class="chev right">' + I.chev + "</span></button>" +
      '<button class="card wide-card" data-go="lab"><div class="ico">' + I.flask + '</div><div><h3>' + (ar ? "معمل الكود" : "Coding lab") + '</h3><p>' + (ar ? "جرّب كودك واعمل فحوصات حقيقية" : "Try your code and run real checks") + '</p></div><span class="chev right">' + I.chev + "</span></button>" +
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
    return '<div class="eyebrow">' + (ar ? "مرجع سريع" : "QUICK REFERENCE") + "</div>" +
      '<h1 class="h">' + (ar ? "HTML و CSS في صفحة واحدة" : "HTML & CSS in one page") + "</h1>" +
      '<p class="sub">' + (ar ? "المفاهيم اللي محتاجها، مع أمثلة تقدر تلمسها." : "The concepts you need, with examples you can touch.") + "</p>" +
      '<div class="split" style="margin-top:24px">' +
      '<div class="concept-list">' + list + "</div>" +
      '<div><div class="card card-pad"><div class="row" style="justify-content:space-between"><div class="eyebrow" style="margin:0">' + c.tag + " / " + pad(st.concept + 1) + '</div><span class="badge-soft">' + (ar ? "مفهوم" : "Concept") + "</span></div>" +
      '<h2 style="font-size:22px;font-weight:500;margin-top:10px">' + T(c.name) + "</h2>" +
      '<p class="sub" style="margin-bottom:16px">' + T(c.desc) + "</p>" +
      '<div class="code-wrap"><div class="pane"><div class="pane-head"><span class="fname">' + I.file + " index.html</span><span class=\"right\">" + (ar ? "اضغط على سطر" : "Click a line") + '</span></div><div class="code">' + lines + '</div></div>' +
      '<div class="pane"><div class="pane-head"><span class="fname"><i class="dot"></i> ' + (ar ? "معاينة" : "Preview") + '</span><span class="right">LIVE</span></div><div class="browser" style="border:0;border-radius:0"><div class="screen">' + c.demo + "</div></div></div></div>" +
      '<div class="explain" id="explain"><span class="ico">' + I.info + '</span><div><h4>' + (ar ? "السطر " : "Line ") + pad(1) + "</h4><p>" + T(first.ex) + '</p><div class="why">' + T(first.why) + "</div></div></div>" +
      '<div class="pager"><button class="btn btn-sm" data-concept="' + (st.concept - 1) + '" ' + (st.concept === 0 ? "disabled" : "") + ">" + I.chevL + " " + (ar ? "السابق" : "Previous") + '</button><span class="mid">' + (st.concept + 1) + " / " + D.concepts.length + '</span><button class="btn btn-sm" data-concept="' + (st.concept + 1) + '" ' + (st.concept === D.concepts.length - 1 ? "disabled" : "") + ">" + (ar ? "التالي" : "Next") + " " + I.chev + "</button></div>" +
      "</div></div></div>";
  }

  function viewExams() {
    var ar = L() === "ar", list = D.exams[st.tab] || D.exams.practical;
    var nextIdx = -1;
    for (var i = 0; i < list.length; i++) { if (cd(list[i].date)) { nextIdx = i; break; } }
    var cards = list.map(function (e, idx) {
      var c = cd(e.date), past = c === null, next = idx === nextIdx;
      var badge = past ? (ar ? "خلص" : "Done") : next ? (ar ? "الجاي" : "Next up") : (ar ? "قادم" : "Upcoming");
      var label = next ? (ar ? "الوقت للامتحان" : "Time to exam") : (ar ? "لحد تاريخ الامتحان" : "Until exam date");
      var cm = committeeFor(e);
      var showTime = cm ? (cm.start + (cm.end ? " – " + cm.end : "")) : T(e.time);
      var showRoom = cm ? ((ar ? "معمل " : "Lab ") + cm.lab) : T(e.room);
      var showSeat = cm ? String(cm.n) : e.seat;
      var facts = '<div class="facts">' +
        '<div class="fact"><div class="lbl">' + I.clock + " " + (ar ? "الوقت" : "Time") + "</div><b>" + showTime + "</b></div>" +
        '<div class="fact"><div class="lbl">' + I.pin + " " + (ar ? "المعمل" : "Room / lab") + "</div><b>" + showRoom + "</b></div>" +
        (showSeat ? '<div class="fact"><div class="lbl">' + I.seat + " " + (ar ? "الجلوس" : "Seat") + "</div><b>" + showSeat + "</b></div>" : "") +
        "</div>";
      if (cm) facts += '<div class="cm-line">' + (ar ? "لجنتك من الكشف: معمل " : "Your committee from the list: Lab ") + cm.lab + " · " + (ar ? "رقم " : "No. ") + cm.n + " · " + cm.start + (cm.end ? " – " + cm.end : "") + "</div>";
      else if (e.listKey) facts += '<div class="cm-line muted">' + (ar ? "الكشف مش فيه اسمك — الميعاد المعروض عام." : "Your name is not in this list — the time shown is the general one.") + "</div>";
      return '<div class="card exam' + (past ? " done" : next ? " next" : "") + '">' +
        '<div class="top"><span class="date">' + I.cal + " " + T(e.day) + '</span><span class="badge">' + badge + "</span></div>" +
        "<h3>" + T(e.name) + "</h3>" +
        (c ? '<div class="countdown">' + I.clock + " " + label + '<span class="v"><b>' + c.d + '</b><span>' + (ar ? "يوم" : "days") + "</span><b>" + c.h + '</b><span>' + (ar ? "ساعة" : "hours") + "</span></span></div>" : "") +
        facts + "</div>";
    }).join("");
    return '<div class="eyebrow">' + (ar ? "تقويم التقييم" : "ASSESSMENT CALENDAR") + "</div>" +
      '<h1 class="h">' + (ar ? "جدول الامتحانات" : "Exam schedule") + "</h1>" +
      '<p class="sub">' + (ar ? "مواعيد العملي والنهائي، مع عدّاد مباشر بتوقيت القاهرة." : "Practical and final dates, with a live countdown in Cairo time.") + "</p>" +
      '<div class="tabs"><button class="tab' + (st.tab === "practical" ? " on" : "") + '" data-tab="practical">' + (ar ? "العملي" : "Practicals") + '<span class="pill">' + D.exams.practical.length + '</span></button><button class="tab' + (st.tab === "final" ? " on" : "") + '" data-tab="final">' + (ar ? "النهائي" : "Finals") + '<span class="pill">' + D.exams.final.length + "</span></button></div>" +
      whoCard(ar) +
      '<div class="exam-grid">' + cards + "</div>";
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
    return '<div class="eyebrow">' + (ar ? "موديلات د. أسماء · موديل " : "DR. ASMAA'S EXAM MODELS · MODEL ") + m.n + "</div>" +
      '<div class="row" style="justify-content:space-between;align-items:flex-start"><div><h1 class="h">' + T(m.name) + '</h1><p class="sub">' + (ar ? "حلّها خطوة بخطوة. افهم كل سطر." : "Solve it step by step. Understand every line.") + '</p></div><span class="tag-green">' + m.tool + "</span></div>" +
      '<div class="model-tabs">' + tabs + "</div>" +
      '<div class="split" style="grid-template-columns:1fr 300px">' +
      "<div>" +
      '<div class="card task-card"><div class="lbl">' + I.info + " " + (ar ? "المطلوب" : "The task") + '</div><blockquote>' + T(m.task) + '</blockquote><div class="by">' + T(m.by) + "</div></div>" +
      '<div class="section-head"><h2>' + (ar ? "المتطلبات" : "Requirements") + '</h2><span class="meta">' + m.reqs.length + (ar ? " بنود" : " items") + "</span></div>" +
      '<div class="reqs">' + reqs + "</div>" +
      '<div class="section-head"><h2>' + (ar ? "امشي في الحل" : "Walk through the solution") + "</h2><span class=\"meta\">" + pad(st.step + 1) + " / " + pad(m.steps.length) + "</span></div>" +
      '<div class="steps">' + steps + "</div>" +
      '<h3 style="font-size:14px;font-weight:500">' + T(step.name) + '</h3><p class="sub" style="margin-bottom:12px">' + T(step.sub) + "</p>" +
      '<div class="code-wrap" style="grid-template-columns:1fr"><div class="pane"><div class="pane-head"><span class="fname">' + I.file + " " + step.file + '</span><span class="right">' + (ar ? "اضغط على أي سطر تعرف وظيفته" : "Click any code line to learn what it does") + '</span></div><div class="code">' + lines + "</div></div></div>" +
      '<div class="explain" id="explain"><span class="ico">' + I.info + '</span><div><h4>' + (ar ? "السطر " : "Line ") + pad(1) + "</h4><p>" + T(first.ex) + '</p><div class="why">' + T(first.why) + "</div></div></div>" +
      '<div class="pager"><button class="btn btn-sm" id="prevStep" ' + (st.step === 0 ? "disabled" : "") + ">" + I.chevL + " " + (ar ? "الخطوة السابقة" : "Previous step") + '</button><button class="btn btn-primary btn-sm right" id="nextStep">' + (st.step === m.steps.length - 1 ? (ar ? "خلّصت الموديل" : "Finish model") : (ar ? "الخطوة الجاية" : "Next step")) + " " + I.chev + "</button></div>" +
      "</div>" +
      '<div class="stack">' +
      '<div class="card side-card"><div class="lbl">' + (ar ? "معاينة نهائية" : "Final preview") + '<span class="live"><i class="dot"></i>LIVE</span></div>' +
      '<div class="browser"><div class="bar-top"><div class="dots"><i></i><i></i><i></i></div><span class="url">' + (ar ? "mnu.study" : "mnu.study") + '.local</span><span class="chev">' + I.ext + '</span></div><div class="screen">' + m.preview + "</div></div></div>" +
      '<div class="focus"><span class="ico">' + I.bulb + '</span><div><h4>' + (ar ? "تركيز الامتحان" : "Exam focus") + "</h4><p>" + T(m.focus) + "</p></div></div>" +
      '<div class="card side-card"><div class="lbl">' + (ar ? "تقدّم الموديل" : "Model progress") + '</div><div class="segs">' + segs + '</div><div class="tiny muted" style="margin-top:7px">' + (st.step + 1) + (ar ? " من " : " of ") + m.steps.length + (ar ? " خطوات" : " steps") + "</div></div>" +
      "</div></div>";
  }

  function viewLab() {
    var ar = L() === "ar";
    if (!st.lab) st.lab = { html: D.lab.html, css: D.lab.css };
    var code = st.labTab === "css" ? st.lab.css : st.lab.html;
    var gutter = code.split("\n").map(function (_, i) { return i + 1; }).join("<br>");
    return '<div class="eyebrow">' + (ar ? "معمل الكود · موديل 09" : "CODING LAB · MODEL 09") + "</div>" +
      '<div class="lab-head"><div><h1 class="h">' + (ar ? "مساحة تخليها بتاعتك." : "A space to make it yours.") + '</h1><p class="sub">' + (ar ? "ابني صفحة الخدمات. غيّر الكود، شغّله، واتأكد من كل متطلب على شغلك." : "Build the Services Page. Change the code, run it, and check each requirement against your work.") + "</p></div>" +
      '<div class="actions"><button class="btn btn-sm" id="resetLab">' + I.refresh + " " + (ar ? "رجّع البداية" : "Reset lab") + '</button><button class="btn btn-primary btn-sm" id="checkWork">' + I.check + " " + (ar ? "صحّح شغلي" : "Check my work") + "</button></div></div>" +
      '<div class="lab">' +
      '<div class="editor"><div class="ed-top"><div class="dots"><i></i><i></i><i></i></div><span class="file">' + I.file + " services-page</span><span class=\"right\">HTML · CSS</span></div>" +
      '<div class="ed-tabs"><button class="ed-tab' + (st.labTab === "html" ? " on" : "") + '" data-labtab="html">index.html</button><button class="ed-tab' + (st.labTab === "css" ? " on" : "") + '" data-labtab="css">style.css</button></div>' +
      '<div class="ed-body"><div class="gutter" id="gutter">' + gutter + '</div><textarea class="code-area" id="codeArea" spellcheck="false">' + esc(code) + "</textarea></div>" +
      '<div class="ed-status"><span>Ready</span><span>' + (st.labTab === "css" ? "CSS" : "HTML") + '</span><span>UTF-8</span><span class="right" id="lnCount">Ln ' + code.split("\n").length + "</span></div></div>" +
      '<div class="preview-col"><div class="pv"><div class="pv-top"><div class="dots"><i></i><i></i><i></i></div><span class="url">localhost:3000</span><button class="icon-btn" style="width:22px;height:22px;border:0;background:none" id="reloadPv">' + I.refresh + '</button></div><iframe class="pv-frame" id="pvFrame" sandbox="allow-same-origin"></iframe><div class="pv-foot"><i class="dot"></i>' + (ar ? "معاينة" : "Preview") + '<span class="right">' + I.check + " " + (ar ? "صحّح شغلي" : "Check my work") + "</span></div></div>" +
      '<div class="checks" id="checks"></div></div></div>' +
      '<div class="note">' + I.code + " " + (ar ? "المعاينة بتستخدم HTML و CSS بتوعك. التصحيح بيتم على الكود نفسه." : "The preview uses your HTML and CSS. Checks run directly against your code.") + "</div>";
  }

  function viewSubject(id) {
    var ar = L() === "ar", s = D.subjects.filter(function (x) { return x.id === id; })[0];
    if (!s) return viewHome();
    var c = contentOf(s), L2 = c.lectures, S = c.sections;
    var lecCards = L2.map(function (l) {
      var links = "";
      if (l.pdf) links += '<a class="btn btn-sm" href="' + l.pdf + '" target="_blank" rel="noopener">PDF</a>';
      if (l.sum) links += '<a class="btn btn-sm" href="' + l.sum + '" target="_blank" rel="noopener">' + (ar ? "ملخص المحاضرة" : "Summary") + "</a>";
      return '<div class="card lec-card"><div class="sc-top"><span class="kicker">' + (ar ? "محاضرة " : "LECTURE ") + pad(l.n) + '</span><span class="chev">' + I.ext + "</span></div>" +
        "<h3>" + (l.title || (ar ? "محاضرة " : "Lecture ") + l.n) + "</h3>" +
        '<div class="lec-links">' + links + markBtn(s.id, "L", l.n, ar) + "</div></div>";
    }).join("");
    var secCards = S.map(function (x) {
      var links = "";
      if (x.pdf) links += '<a class="btn btn-sm" href="' + x.pdf + '" target="_blank" rel="noopener">PDF</a>';
      if (x.sum) links += '<a class="btn btn-sm" href="' + x.sum + '" target="_blank" rel="noopener">' + (ar ? "ملخص السكشن" : "Summary") + "</a>";
      return '<div class="card lec-card"><div class="sc-top"><span class="kicker">' + (ar ? "سكشن " : "SECTION ") + pad(x.n) + '</span><span class="chev">' + I.ext + "</span></div>" +
        "<h3>" + x.title + "</h3>" +
        '<div class="lec-links">' + links + markBtn(s.id, "S", x.n, ar) + "</div></div>";
    }).join("");
    var secBlock = S.length
      ? '<div class="grid-3">' + secCards + "</div>"
      : '<div class="card empty-note">' + I.info + "<p>" + (ar ? "مفيش ملفات سكشن للمادة دي على الهاب لحد دلوقتي." : "No section files for this subject on the hub yet.") + "</p></div>";
    var lecBlock = L2.length ? '<div class="grid-3">' + lecCards + "</div>" : '<div class="card empty-note">' + I.info + "<p>" + (ar ? "مفيش محاضرات مرفوعة للمادة دي." : "No lecture files for this subject yet.") + "</p></div>";
    return '<div class="eyebrow">' + T(s.kicker) + " · " + (ar ? "مادة" : "SUBJECT") + "</div>" +
      '<h1 class="h">' + T(s.name) + "</h1>" +
      '<p class="sub">' + L2.length + (ar ? " محاضرة" : " lectures") + " · " + S.length + (ar ? " سكشن" : " sections") + " · " + (ar ? "الملفات من هابك" : "files from your own hub") + "</p>" +
      '<div class="card prog"><div class="sc-bar"><div class="bar"><i style="width:' + pctOf(s) + '%"></i></div><b>' + pctOf(s) + '%</b><span class="sc-done">' + doneOf(s) + "/" + (L2.length + S.length) + (ar ? " مكتمل" : " done") + "</span></div>" +
      '<div class="prog-t">' + (ar ? "التقدّم ده بس اللي إنت علّمته بنفسك. علّم على أي محاضرة أو سكشن خلصته." : "This only counts what you tick yourself. Tick a lecture or a section when you finish it.") + "</div></div>" +
      '<div class="section-head"><h2>' + (ar ? "المحاضرات" : "LECTURES") + '</h2><span class="meta">' + L2.length + (ar ? " محاضرة" : " lectures") + "</span></div>" + lecBlock +
      '<div class="section-head"><h2>' + (ar ? "السكاشن" : "SECTIONS") + '</h2><span class="meta">' + S.length + (ar ? " سكشن" : " sections") + "</span></div>" + secBlock;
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
    box.innerHTML = '<div class="head">' + I.check + " " + (ar ? "المتطلبات" : "Requirements") + "<b>" + (result ? passed + " / " + D.checks.length : "— / " + D.checks.length) + "</b></div>" + rows;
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
    var key = st.labTab === "css" ? "css" : "html";
    ta.value = st.lab[key];
    ta.oninput = function () {
      st.lab[key] = ta.value;
      document.getElementById("gutter").innerHTML = ta.value.split("\n").map(function (_, i) { return i + 1; }).join("<br>");
      document.getElementById("lnCount").textContent = "Ln " + ta.value.split("\n").length;
      save(); updatePreview(); renderChecks(false);
    };
    ta.onkeydown = function (e) {
      if (e.key === "Tab") {
        e.preventDefault();
        var s = ta.selectionStart, en = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = s + 2;
        ta.oninput();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); }
    };
    ta.onscroll = function () { document.getElementById("gutter").scrollTop = ta.scrollTop; };
    updatePreview(); renderChecks(false);
  }

  /* ---------- exam seating lists: parsed rows only, no guessing ---------- */
  function normAr(s) {
    return String(s).toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640\u200e\u200f]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/[^\u0621-\u064A0-9a-z\s]/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function hasLists() { return typeof EXAM_LISTS !== "undefined" && EXAM_LISTS; }
  function searchLists(q) {
    if (!hasLists()) return [];
    var toks = normAr(q).split(" ").filter(Boolean);
    if (!toks.length) return [];
    var out = [];
    Object.keys(EXAM_LISTS).forEach(function (k) {
      var L2 = EXAM_LISTS[k];
      L2.blocks.forEach(function (b) {
        b.s.forEach(function (row) {
          var nm = normAr(row[0]);
          var ok = toks.every(function (t) { return nm.indexOf(t) > -1; });
          if (ok) out.push({ key: k, examName: L2.name, date: L2.date, lab: b.lab, start: b.start, end: b.end, n: row[1], name: row[0] });
        });
      });
    });
    return out;
  }
  function myRows(listKey) {
    if (!st.student) return [];
    return searchLists(st.student).filter(function (r) { return !listKey || r.key === listKey; });
  }
  function committeeFor(e) {
    if (!e || !e.listKey || !st.student) return null;
    var rs = myRows(e.listKey);
    return rs.length ? rs[0] : null;
  }
  function examDateTime(e, row) {
    var d = e.date.slice(0, 10);
    var t = row && row.start ? row.start : (e.date.slice(11, 16) || "09:00");
    return new Date(d + "T" + t + ":00+02:00");
  }
  function listExams() {
    return D.exams.practical.concat(D.exams.final).filter(function (e) { return e.listKey; });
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
    var rows = st.student ? myRows() : [];
    var byKey = {};
    rows.forEach(function (r) { (byKey[r.key] = byKey[r.key] || []).push(r); });
    var matched = Object.keys(byKey).map(function (k) {
      return byKey[k].map(function (r) {
        return '<div class="who-row"><span class="who-lab">' + (ar ? "معمل " : "Lab ") + r.lab + "</span>" +
          '<span class="who-num">' + (ar ? "رقم " : "No. ") + r.n + "</span>" +
          "<span class=\"who-time\">" + r.start + (r.end ? " – " + r.end : "") + "</span>" +
          '<span class="who-exam">' + T(r.examName) + " · " + r.date + "</span></div>";
      }).join("");
    }).join("");
    var noMatch = st.student && !rows.length
      ? '<div class="who-note">' + I.info + "<p>" + (ar ? "اسمك مش موجود في الكشوف المنشورة. مش هخمّن لجنة ولا ميعاد — راجع الاسم أو اسأل ممثل السكشن." : "Your name is not in the published lists. I will not guess a committee or a time — check the spelling or ask your section rep.") + "</p></div>"
      : "";
    var unpublished = listExams().filter(function (e) { return !hasLists()[e.listKey]; });
    var missing = D.exams.practical.filter(function (e) { return !e.listKey; }).map(function (e) {
      return '<div class="who-row muted"><span class="who-name">' + T(e.name) + "</span><span class=\"who-note-t\">" + (ar ? "الكشف لسه مش منشور" : "List not published yet") + "</span></div>";
    }).join("");
    return '<div class="card who">' +
      '<div class="who-head"><span class="kicker">' + (ar ? "كشوف اللجان" : "SEATING LISTS") + "</span><h3>" + (ar ? "دوّر على اسمك في الكشوف" : "Find your name in the lists") + "</h3></div>" +
      '<form class="who-form" id="whoForm"><input id="whoInput" type="text" autocomplete="off" value="' + esc(st.student || "") + '" placeholder="' + (ar ? "اكتب اسمك زي ما هو في الكشف" : "Type your name as it appears in the list") + '">' +
      '<button class="btn btn-primary btn-sm" type="submit">' + (ar ? "احفظ اسمي" : "Save my name") + "</button></form>" +
      (st.student ? '<div class="who-reg">' + (ar ? "متسجل باسم: " : "Registered as: ") + "<b>" + esc(st.student) + "</b></div>" : "") +
      (matched ? '<div class="who-out">' + matched + "</div>" : "") +
      noMatch +
      (missing ? '<div class="who-more"><div class="who-more-t">' + (ar ? "امتحانات من غير كشوف منشورة" : "Exams with no published list") + "</div>" + missing + "</div>" : "") +
      '<div class="who-src">' + (ar ? "الأسماء والأرقام والمعامل من الكشوف اللي بعتها. مش مخترعة." : "Names, numbers and labs come from the lists you sent. Nothing invented.") + "</div>" +
      "</div>";
  }

  /* ---------- real week strip + real "pick up" card ---------- */
  function cairoToday() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }
  function weekStrip(ar) {
    var today = cairoToday();
    var d = new Date(today + "T00:00:00Z");
    var off = (d.getUTCDay() + 6) % 7;
    var mon = new Date(d.getTime() - off * 864e5);
    var names = [{ en: "MON", ar: "الاتنين" }, { en: "TUE", ar: "الثلاثاء" }, { en: "WED", ar: "الأربع" }, { en: "THU", ar: "الخميس" }, { en: "FRI", ar: "الجمعة" }, { en: "SAT", ar: "السبت" }, { en: "SUN", ar: "الحد" }];
    var all = allExams();
    var out = "";
    for (var i = 0; i < 7; i++) {
      var dt = new Date(mon.getTime() + i * 864e5), iso = dt.toISOString().slice(0, 10);
      var ex = all.filter(function (x) { return x.e.date.slice(0, 10) === iso; });
      var blk = ex.length ? ex.map(function (x) { return T(x.e.name) + " · " + (x.kind === "final" ? (ar ? "نهائي" : "final") : (ar ? "عملي" : "practical")); }).join(" / ") : "—";
      out += '<div class="day' + (iso === today ? " today" : "") + '"><span class="dow">' + names[i][ar ? "ar" : "en"] + '</span><span class="num">' + dt.getUTCDate() + '</span><span class="blk">' + blk + "</span></div>";
    }
    return out;
  }
  function pickUpCard(ar) {
    var s = null;
    if (st.lastMark) s = D.subjects.filter(function (x) { return x.id === st.lastMark.sid; })[0] || null;
    if (!s) s = D.subjects.filter(function (x) { return doneOf(x) > 0; })[0] || D.subjects[0];
    var n = counts(s), done = doneOf(s), tot = n.l + n.sec;
    var started = done > 0;
    return '<div class="section-head"><h2>' + (ar ? (started ? "كمّل من حيث وقفت" : "ابدأ من هنا") : (started ? "CONTINUE WHERE YOU LEFT OFF" : "START HERE")) + "</h2></div>" +
      '<div class="card continue"><div><div class="k">' + T(s.name) + " · " + n.l + (ar ? " محاضرة" : " lectures") + " · " + n.sec + (ar ? " سكشن" : " sections") + "</div>" +
      "<h3>" + done + " / " + tot + " " + (ar ? "مكتمل" : "done") + "</h3>" +
      '<div class="s">' + (started ? (ar ? "التقدّم اللي علّمته بنفسك" : "Progress you ticked yourself") : (ar ? "لسه مفيش حاجة متعلّمة" : "Nothing ticked yet")) + "</div></div>" +
      '<div class="right"><button class="btn btn-primary" data-go="subject/' + s.id + '">' + (ar ? "افتح المادة" : "Open subject") + " " + I.arrow + "</button></div></div>";
  }

  /* ---------- chat assistant: answers from the site's own data only ---------- */
  function allExams() {
    return D.exams.practical.map(function (e) { return { e: e, kind: "practical" }; })
      .concat(D.exams.final.map(function (e) { return { e: e, kind: "final" }; }))
      .sort(function (a, b) { return new Date(a.e.date) - new Date(b.e.date); });
  }
  function daysTo(iso) { return Math.ceil((new Date(iso).getTime() - Date.now()) / 864e5); }
  function chatSeed() {
    if (!st.chat.length) st.chat.push({ r: "a", t: { en: "Hi. Ask me about your next exam, the full schedule, a subject's lectures and sections, or your own progress. I only answer from your hub files.", ar: "أهلاً. اسألني عن الامتحان الجاي، الجدول كله، محاضرات وسكاشن أي مادة، أو تقدّمك. بجاوب من ملفات هابك بس." } });
  }
  function chatSay(role, t, acts) { st.chat.push({ r: role, t: t, acts: acts || [] }); if (st.chat.length > 60) st.chat.shift(); save(); }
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
        return { t: T2({ en: "Your committee from the list: Lab " + cmm.lab + " · number " + cmm.n + " · " + cmm.start + (cmm.end ? "–" + cmm.end : "") + ".\n" + T(next.name) + ", " + T(next.day) + ".", ar: "لجنتك من الكشف: معمل " + cmm.lab + " · رقم " + cmm.n + " · " + cmm.start + (cmm.end ? "–" + cmm.end : "") + ".\n" + T(next.name) + "، " + T(next.day) + "." }), acts: [openExams] };
      }
      return { t: T2({ en: "Next exam room: " + T(next.room) + (next.seat ? " · your seat: " + next.seat : "") + ".\n" + T(next.name) + ", " + T(next.day) + ", " + T(next.time) + ".", ar: "قاعة الامتحان الجاي: " + T(next.room) + (next.seat ? " · رقمك: " + next.seat : "") + ".\n" + T(next.name) + "، " + T(next.day) + "، " + T(next.time) + "." }), acts: [openExams] };
    }
    if (has("next exam", "next", "الجاي", "القادم", "امتى", "إمتى", "متى", "when", "امتحاني", "exam")) {
      if (!next) return { t: T2({ en: "No upcoming exam on the schedule right now.", ar: "مفيش امتحان جاي في الجدول دلوقتي." }), acts: [openExams] };
      var dd = daysTo(next.date);
      return { t: T2({ en: "Next exam: " + T(next.name) + "\n" + T(next.day) + " · time: " + T(next.time) + " · room: " + T(next.room) + (next.seat ? " · seat: " + next.seat : "") + "\n" + (dd <= 0 ? "Today." : dd === 1 ? "Tomorrow." : dd + " days left."), ar: "الامتحان الجاي: " + T(next.name) + "\n" + T(next.day) + " · الوقت: " + T(next.time) + " · القاعة: " + T(next.room) + (next.seat ? " · رقمك: " + next.seat : "") + "\n" + (dd <= 0 ? "النهاردة." : dd === 1 ? "بكرة." : "فاضل " + dd + " يوم.") }), acts: [openExams] };
    }
    if (has("schedule", "جدول", "كل الامتحانات", "all exams", "exams", "امتحانات", "الامتحانات")) {
      var lines2 = all.map(function (x) {
        return (x.kind === "final" ? T2({ en: "FINAL", ar: "نهائي" }) : T2({ en: "PRACTICAL", ar: "عملي" })) + " · " + T(x.e.day) + " · " + T(x.e.name) + " · " + T(x.e.time) + " · " + T(x.e.room);
      }).join("\n");
      return { t: (ar ? "الجدول كله من بيانات هابك:\n" : "The full schedule from your hub data:\n") + lines2, acts: [openExams] };
    }
    if (subj && has("lecture", "محاضر", "section", "سكشن", "سكاشن", "ملف", "files", "كام", "how many", "count")) {
      var c = contentOf(subj), n2 = counts(subj);
      var t2 = T(subj.name) + ": " + n2.l + T2({ en: " lectures", ar: " محاضرة" }) + " · " + n2.sec + T2({ en: " sections", ar: " سكشن" });
      if (!n2.sec) t2 += "\n" + T2({ en: "No section files for this subject on the hub yet.", ar: "مفيش ملفات سكشن للمادة دي على الهاب لحد دلوقتي." });
      return { t: t2, acts: [{ label: T2({ en: "Open " + T(subj.name), ar: "افتح " + T(subj.name) }), route: "subject/" + subj.id }] };
    }
    if (has("lecture", "محاضر", "section", "سكشن", "سكاشن", "ملف", "files", "كام", "how many", "count")) {
      var lines3 = D.subjects.map(function (x) { var k = counts(x); return T(x.name) + " — " + k.l + T2({ en: " lectures, ", ar: " محاضرة، " }) + k.sec + T2({ en: " sections", ar: " سكشن" }); }).join("\n");
      return { t: (ar ? "الأرقام الحقيقية من هابك:\n" : "Real counts from your hub:\n") + lines3 };
    }
    if (subj) {
      var c3 = contentOf(subj), k3 = counts(subj);
      return { t: T(subj.name) + ": " + k3.l + T2({ en: " lectures", ar: " محاضرة" }) + " · " + k3.sec + T2({ en: " sections", ar: " سكشن" }) + "\n" + doneOf(subj) + "/" + (k3.l + k3.sec) + T2({ en: " done", ar: " مكتمل" }), acts: [{ label: T2({ en: "Open " + T(subj.name), ar: "افتح " + T(subj.name) }), route: "subject/" + subj.id }] };
    }
    return { t: T2({ en: "I don't have that. I only answer from your hub: the next exam, the full schedule, a subject's lecture and section counts, or your progress. Try \"next exam\" or \"OOP lectures\".", ar: "معنديش ده. بجاوب بس من هابك: الامتحان الجاي، الجدول كله، عدد المحاضرات والسكاشن لأي مادة، أو تقدّمك. جرّب \"الامتحان الجاي\" أو \"محاضرات OOP\"." }), acts: [openExams] };
  }
  function renderChat() {
    var ar = L() === "ar";
    var root = document.getElementById("chatRoot");
    if (!root) { root = document.createElement("div"); root.id = "chatRoot"; document.body.appendChild(root); }
    chatSeed();
    var msgs = st.chat.map(function (m) {
      var t = typeof m.t === "string" ? esc(m.t) : esc(T(m.t));
      var acts = (m.acts || []).map(function (a) { return '<button class="chat-act" data-go="' + a.route + '">' + esc(a.label) + "</button>"; }).join("");
      return '<div class="chat-msg ' + m.r + '">' + t.replace(/\n/g, "<br>") + (acts ? '<div class="chat-acts">' + acts + "</div>" : "") + "</div>";
    }).join("");
    root.innerHTML =
      '<button class="chat-fab' + (st.chatOpen ? " hide" : "") + '" data-chat="toggle" aria-label="' + (ar ? "اسأل الهاب" : "Ask the hub") + '">' + I.chat + "</button>" +
      '<div class="chat-panel' + (st.chatOpen ? " open" : "") + '" role="dialog" aria-label="' + (ar ? "مساعد الهاب" : "Hub assistant") + '">' +
      '<div class="chat-head"><span class="chat-av">MNU</span><span class="chat-who"><b>' + (ar ? "مساعد الهاب" : "Hub assistant") + "</b><span>" + (ar ? "من ملفات هابك بس" : "From your hub files only") + "</span></span>" +
      '<button class="chat-x" data-chat="close" aria-label="' + (ar ? "إغلاق" : "Close") + '">' + I.x + "</button></div>" +
      '<div class="chat-list" id="chatList">' + msgs + "</div>" +
      '<form class="chat-form" id="chatForm" autocomplete="off"><input id="chatInput" type="text" placeholder="' + (ar ? "اكتب سؤالك…" : "Ask about exams, subjects, progress…") + '"><button class="chat-send" type="submit" aria-label="' + (ar ? "إرسال" : "Send") + '">' + I.send + "</button></form>" +
      "</div>";
    var list = document.getElementById("chatList");
    if (list) list.scrollTop = list.scrollHeight;
    var fab2 = root.querySelector('[data-chat="toggle"]');
    if (fab2) fab2.onclick = function () { st.chatOpen = true; save(); renderChat(); var i0 = document.getElementById("chatInput"); if (i0) i0.focus(); };
    var cx2 = root.querySelector('[data-chat="close"]');
    if (cx2) cx2.onclick = function () { st.chatOpen = false; save(); renderChat(); };
    var f2 = root.querySelector("#chatForm");
    if (f2) f2.onsubmit = function (e) { e.preventDefault(); sendChat(); };
    var inp = document.getElementById("chatInput");
    if (inp && st.chatOpen) { inp.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); sendChat(); } }; }
    wireChatActs();
  }
  function sendChat() {
    var inp = document.getElementById("chatInput");
    if (!inp) return;
    var q = (inp.value || "").trim();
    if (!q) return;
    chatSay("u", q);
    var a = chatAnswer(q);
    chatSay("a", a.t, a.acts);
    renderChat();
    var i2 = document.getElementById("chatInput");
    if (i2) i2.focus();
  }

  /* ---------- render ---------- */
  function render() {
    var base = st.route.split("/")[0];
    renderSidebar(); renderTopbar();
    var v = document.getElementById("view");
    if (base === "home") v.innerHTML = viewHome();
    else if (base === "web") v.innerHTML = viewWeb();
    else if (base === "concepts") v.innerHTML = viewConcepts();
    else if (base === "exams") v.innerHTML = viewExams();
    else if (base === "models") v.innerHTML = viewModels();
    else if (base === "lab") v.innerHTML = viewLab();
    else if (base === "subject") v.innerHTML = viewSubject(st.route.split("/")[1]);
    else v.innerHTML = viewHome();
    renderChat();
    wire();
    wireChatActs();
    window.scrollTo(0, 0);
  }

  function go(route) { st.route = route; save(); if (location.hash !== "#/" + route) location.hash = "#/" + route; else render(); }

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
    var wf = document.getElementById("whoForm");
    if (wf) wf.onsubmit = function (e) {
      e.preventDefault();
      var wi = document.getElementById("whoInput");
      st.student = (wi && wi.value || "").trim();
      save(); render();
    };
    var fab = document.querySelector('[data-chat="toggle"]');
    if (fab) fab.onclick = function () { st.chatOpen = true; save(); renderChat(); wireChatActs(); var i0 = document.getElementById("chatInput"); if (i0) i0.focus(); };
    var cxl = document.querySelector('[data-chat="close"]');
    if (cxl) cxl.onclick = function () { st.chatOpen = false; save(); renderChat(); };
    var cf = document.getElementById("chatForm");
    if (cf) cf.onsubmit = function (e) { e.preventDefault(); sendChat(); };
    document.querySelectorAll("[data-mark]").forEach(function (b) {
      b.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        var sid = st.route.split("/")[1], key = markKey(sid, "", 0);
        var parts = b.getAttribute("data-mark").split(":");
        key = markKey(sid, parts[0], parts[1]);
        if (st.marks[key]) { delete st.marks[key]; } else { st.marks[key] = true; st.lastMark = { sid: sid, kind: parts[0], n: parts[1], ts: Date.now() }; }
        save(); render();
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
    if (rl) rl.onclick = function () { st.lab = { html: D.lab.html, css: D.lab.css }; save(); render(); };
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

  /* ---------- boot ---------- */
  function routeFromHash() {
    var h = (location.hash || "#/home").replace(/^#\/?/, "");
    return h || "home";
  }
  window.addEventListener("hashchange", function () { st.route = routeFromHash(); render(); });
  var qp = new URLSearchParams(location.search || "");
  if (qp.get("lang") === "ar" || qp.get("lang") === "en") st.lang = qp.get("lang");
  if (qp.get("theme") === "dark" || qp.get("theme") === "light") st.theme = qp.get("theme");
  if (qp.get("tab") === "final" || qp.get("tab") === "practical") st.tab = qp.get("tab");
  applyTheme(); applyLang();
  st.route = routeFromHash();
  render();
  setInterval(function () { if (st.route.split("/")[0] === "exams") render(); }, 60000);
})();
