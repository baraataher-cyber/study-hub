/* ---------- revision quiz (Programming 2 · Web) ----------
   Forty multiple-choice questions taken from the hub's own revision sheet.
   Options, a score, and a retry that clears only the quiz. The three written
   sections (find the error, output, complete the program) stay in the sheet,
   which the start screen links to. */
(function () {
  var KEY = "mnu-quiz-v1";
  var ITEMS = window.MNU_QUIZ_MCQ || [];
  var LETTERS = { ar: ["أ", "ب", "ج", "د"], en: ["A", "B", "C", "D"] };

  function lang() {
    try { var s = JSON.parse(localStorage.getItem("mnu-hub-v1") || "{}"); return s.lang === "en" ? "en" : "ar"; } catch (e) { return "ar"; }
  }
  function esc(x) {
    return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load() {
    var st = { i: 0, ans: {}, done: false, started: false };
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (raw && typeof raw === "object" && raw.ans && typeof raw.ans === "object") {
        st.i = Math.min(Math.max(0, raw.i | 0), ITEMS.length);
        st.ans = raw.ans;
        st.done = !!raw.done;
        st.started = !!raw.started || st.i > 0 || Object.keys(st.ans).length > 0;
      }
    } catch (e) {}
    return st;
  }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  var st = null;
  function state() { if (!st) st = load(); return st; }

  function score(st) {
    var n = 0;
    ITEMS.forEach(function (it) { if (st.ans[it.id] === it.a) n++; });
    return n;
  }
  function answered(st) { return Object.keys(st.ans).length; }

  function bar(st) {
    var n = answered(st), pct = Math.round((n / ITEMS.length) * 100);
    return '<div class="qz-bar"><div class="qz-bar-l"><i style="width:' + pct + '%"></i></div><span dir="ltr">' + n + " / " + ITEMS.length + "</span></div>";
  }

  function startView(ar) {
    var st = state(), n = answered(st);
    var resume = n > 0 && !st.done;
    return '<div class="eyebrow">' + (ar ? "ويب · مراجعة" : "WEB · REVISION") + "</div>" +
      '<h1 class="h">' + (ar ? "امتحن نفسك" : "Test yourself") + "</h1>" +
      '<p class="sub">' + (ar ? ITEMS.length + " سؤال اختيار من متعدد من ملف المراجعة بتاع المادة." : ITEMS.length + " multiple-choice questions from the subject's own revision sheet.") + "</p>" +
      '<div class="card qz-start">' +
      '<div class="qz-start-row"><b>' + ITEMS.length + "</b><span>" + (ar ? "سؤال" : "questions") + "</span></div>" +
      '<p class="qz-note">' + (ar ? "كل سؤال بتختار إجابة واحدة، وبيظهرلك الصح والشرح على طول. في الآخر بتشوف درجتك، وتقدر تعيدها من الأول في أي وقت." : "One answer per question, with the right one and its explanation shown straight away. You get your score at the end and can retry whenever you want.") + "</p>" +
      '<button class="btn btn-primary qz-go" id="qzStart">' + (resume ? (ar ? "كمّل من سؤال " + (n + 1) : "Continue from question " + (n + 1)) : (ar ? "ابدأ المراجعة" : "Start")) + "</button>" +
      '<a class="qz-link" href="files/web/web-revision-quiz-explained.html" target="_blank" rel="noopener">' + (ar ? "الأسئلة المكتوبة (اكتشف الخطأ، الناتج، كمّل الكود) في ملف المراجعة الكامل" : "The written sections (find the error, output, complete the program) are in the full revision sheet") + "</a>" +
      "</div>";
  }

  function questionView(ar) {
    var s = state();
    if (s.done) return doneView(ar);
    if (s.i >= ITEMS.length) return doneView(ar);
    var it = ITEMS[s.i], picked = s.ans[it.id];
    var has = picked !== undefined;
    var L = LETTERS[ar ? "ar" : "en"];
    var opts = it.o.map(function (o, k) {
      var cls = "qz-opt";
      if (has) {
        if (k === it.a) cls += " ok";
        else if (k === picked) cls += " no";
        else cls += " dim";
      }
      return '<button class="' + cls + '" data-opt="' + k + '"' + (has ? " disabled" : "") + ' aria-pressed="' + (picked === k) + '">' +
        '<span class="qz-l">' + L[k] + "</span><span class=\"qz-o\" dir='auto'>" + esc(o) + "</span>" +
        (has && k === it.a ? '<span class="qz-ic">✓</span>' : "") +
        (has && k === picked && k !== it.a ? '<span class="qz-ic x">✕</span>' : "") +
        "</button>";
    }).join("");
    var expl = "";
    if (has) {
      var right = picked === it.a;
      var main = ar ? it.ar : it.en, alt = ar ? it.en : it.ar;
      expl = '<div class="qz-exp' + (right ? " ok" : " no") + '">' +
        '<div class="qz-exp-h">' + '<img class="qz-face qz-face-s" src="faces/' + (right ? "laugh" : "stuck") + '.png?v=2" alt="" width="28" height="28" loading="lazy" decoding="async">' + (right ? (ar ? "صح" : "Correct") : (ar ? "الإجابة الصح: " + L[it.a] : "The right answer is " + L[it.a])) + "</div>" +
        (main ? '<p' + (ar ? ' dir="rtl" lang="ar"' : "") + ">" + esc(main) + "</p>" : "") +
        (alt ? '<p class="qz-alt"' + (ar ? ' dir="ltr" lang="en"' : ' dir="rtl" lang="ar"') + ">" + esc(alt) + "</p>" : "") +
        "</div>";
    }
    return '<div class="qz-head"><span class="qz-count">' + (ar ? "سؤال " + (s.i + 1) + " من " + ITEMS.length : "Question " + (s.i + 1) + " of " + ITEMS.length) + "</span>" +
      '<button class="qz-quit" id="qzQuit">' + (ar ? "خروج" : "Exit") + "</button></div>" +
      bar(s) +
      '<h2 class="qz-q" dir="auto">' + esc(it.q) + "</h2>" +
      '<div class="qz-opts">' + opts + "</div>" +
      expl +
      (has ? '<div class="qz-actions"><button class="btn btn-primary" id="qzNext">' + (s.i + 1 >= ITEMS.length ? (ar ? "شوف النتيجة" : "See the score") : (ar ? "السؤال اللي بعده" : "Next question")) + "</button></div>" : "");
  }

  function doneView(ar) {
    var s = state(), n = score(s);
    if (!s.done) { s.done = true; save(s); }
    var pct = Math.round((n / ITEMS.length) * 100);
    var face = pct >= 80 ? "proud" : pct >= 50 ? "laugh" : "thinking";
    var faceLine = '<div class="qz-score-t"><img class="qz-face" src="faces/' + face + '.png?v=2" alt="" width="34" height="34">' + (ar ? (pct >= 80 ? "جاهز للامتحان." : pct >= 50 ? "تمام، بس راجع اللي غلط." : "لسه محتاج مراجعة، ابدأ باللي غلط.") : (pct >= 80 ? "You're ready." : pct >= 50 ? "Close — review what you missed." : "Worth another pass. Start with what you missed.")) + "</div>";
    var wrong = ITEMS.filter(function (it) { return s.ans[it.id] !== it.a; });
    var list = wrong.length
      ? '<div class="qz-review"><h3>' + (ar ? "راجع دول" : "Review these") + "</h3>" + wrong.map(function (it) {
          var k = ITEMS.indexOf(it) + 1;
          return '<div class="qz-row"><span class="qz-row-n">' + k + "</span><div><b dir=\"auto\">" + esc(it.q) + "</b><i dir=\"auto\">" + (ar ? "الصح: " : "Right: ") + esc(it.o[it.a]) + "</i></div></div>";
        }).join("") + "</div>"
      : '<p class="qz-perfect">' + (ar ? "كلهم صح. مفيش حاجة تراجعها هنا." : "All correct. Nothing to review here.") + "</p>";
    return '<div class="eyebrow">' + (ar ? "ويب · مراجعة" : "WEB · REVISION") + "</div>" +
      '<div class="card qz-score"><div class="qz-score-n" dir="ltr">' + n + " / " + ITEMS.length + "</div>" +
      '<div class="qz-score-p">' + pct + "%</div>" +
      faceLine + "</div>" +
      '<button class="btn btn-primary" id="qzRetry">' + (ar ? "أعد المحاولة" : "Try again") + "</button></div>" +
      list;
  }

  function wire() {
    var root = document.getElementById("view");
    if (!root) return;
    var ar = lang() === "ar";
    var b;
    if ((b = document.getElementById("qzStart"))) b.onclick = function () { var s = state(); s.done = false; s.started = true; save(s); rerender(); };
    root.querySelectorAll("[data-opt]").forEach(function (btn) {
      btn.onclick = function () {
        var s = state(), it = ITEMS[s.i];
        if (s.ans[it.id] !== undefined) return;
        s.ans[it.id] = +btn.getAttribute("data-opt");
        if (window.MNU_STREAK_HIT) { try { window.MNU_STREAK_HIT("quiz"); } catch (e) {} }
        save(s);
        rerender();
      };
    });
    if ((b = document.getElementById("qzNext"))) b.onclick = function () {
      var s = state(); s.i = Math.min(s.i + 1, ITEMS.length); if (s.i >= ITEMS.length) s.done = true; save(s); rerender();
    };
    if ((b = document.getElementById("qzQuit"))) b.onclick = function () { window.MNU_QUIZ_GO ? window.MNU_QUIZ_GO("subject/prog2") : (location.hash = "#/subject/prog2"); };
    if ((b = document.getElementById("qzRetry"))) b.onclick = function () { st = { i: 0, ans: {}, done: false, started: true }; save(st); rerender(); };
  }

  function rerender() {
    if (window.MNU_QUIZ_RERENDER) { window.MNU_QUIZ_RERENDER(); return; }
    var v = document.getElementById("view");
    if (v) { v.innerHTML = view(); wire(); window.scrollTo(0, 0); }
  }

  function view() {
    var ar = lang() === "ar";
    var s = state();
    var body;
    if (!ITEMS.length) body = '<p class="sub">' + (ar ? "أسئلة المراجعة مش محمّلة." : "The quiz questions did not load.") + "</p>";
    else if (!s.started) body = startView(ar);
    else if (s.done) body = doneView(ar);
    else body = questionView(ar);
    return '<div class="qz" dir="' + (ar ? "rtl" : "ltr") + '">' + body + "</div>";
  }

  window.MNU_QUIZ_VIEW = function () { st = load(); return view(); };
  window.MNU_QUIZ_AFTER_RENDER = function () { wire(); };
  window.MNU_QUIZ_RESET = function () { st = { i: 0, ans: {}, done: false, started: true }; save(st); };
})();
