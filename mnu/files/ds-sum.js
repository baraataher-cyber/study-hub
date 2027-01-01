/* دافور · ملخصات الديسكريت — لغة، ثيم، فتح الحلول، وتصحيح الأسئلة */
(function () {
  var LS = "mnu-hub-v1";
  function read() { try { return JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  var st = read();
  var lang = st.lang === "en" ? "en" : "ar";
  var theme = (st.theme === "dark" || st.theme === "light") ? st.theme
    : "light";

  function apply() {
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    var lb = document.getElementById("langBtn");
    if (lb) lb.textContent = lang === "ar" ? "English" : "عربي";
    /* the icon pair is in the markup: the stylesheet shows the one that matches
       the theme, so nothing here writes a character into the button */
    var tb = document.getElementById("themeBtn");
    if (tb) tb.setAttribute("aria-label", theme === "dark" ? "الوضع النهاري" : "الوضع الليلي");
  }
  apply();

  var lb = document.getElementById("langBtn");
  if (lb) lb.onclick = function () {
    lang = lang === "ar" ? "en" : "ar";
    var s = read(); s.lang = lang; save(s); apply();
  };
  var tb = document.getElementById("themeBtn");
  if (tb) tb.onclick = function () {
    theme = theme === "dark" ? "light" : "dark";
    var s = read(); s.theme = theme; save(s); apply();
  };

  /* --- reveal a worked solution --- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-rev]") : null;
    if (!b) return;
    var ex = b.closest(".ex");
    if (!ex) return;
    var open = ex.classList.toggle("open");
    b.setAttribute("aria-expanded", open ? "true" : "false");
    var ar = b.querySelector(".ar"), en = b.querySelector(".en");
    if (ar) ar.textContent = open ? "اقفل الحل" : "اعرض الحل";
    if (en) en.textContent = open ? "Hide solution" : "Show solution";
  });

  /* --- quiz --- */
  /* Baraa's rule, 1 Jan: English first, the Arabic translation directly under it,
     and never the two on one line. A page opts in until the roll-out reaches it. */
  var BI = !!window.DS_BILINGUAL;
  var Q = window.DS_QUIZ || [];
  var KEY = "ds-quiz-" + (window.DS_CH || "x");
  var box = document.getElementById("quizlist");
  if (!box || !Q.length) return;

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function put(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var ans = load();
  var LET = { ar: ["أ", "ب", "ج", "د"], en: ["A", "B", "C", "D"] };

  function esc(x) {
    return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Arabic with formulas inside it: escape, then isolate every non-Arabic span so a
     run like (xy = 1) keeps its own order inside a right-to-left line */
  function bi(x) {
    return esc(x).replace(/[^\u0600-\u06FF]+/g, function (r) {
      if (!/[0-9A-Za-z\u0370-\u03FF\u2200-\u22FF]/.test(r)) return r;
      var m = r.match(/^(\s*)([\s\S]*?)(\s*)$/);
      return m[1] + '<bdi dir="ltr">' + m[2] + "</bdi>" + m[3];
    });
  }
  function build() {
    box.innerHTML = "";
    Q.forEach(function (item, i) {
      var el = document.createElement("div");
      el.className = "qi";
      el.setAttribute("data-i", i);
      var opts = item.o.map(function (t, k) {
        return '<button class="opt" data-k="' + k + '" type="button"><span class="lt">' + LET.en[k] + "</span><span>" + esc(t) + "</span></button>";
      }).join("");
      el.innerHTML =
        '<div class="qh"><span class="qn">' + (i + 1) + '</span><span class="qt">' + esc(item.q) + '</span><span class="verdict"></span></div>' +
        (item.qar ? '<div class="qar">' + bi(item.qar) + '</div>' : '') +
        opts +
        (BI
          ? '<div class="why"><b>Why: </b>' + esc(item.whyEn || item.whyAr) + '</div>' +
            '<div class="why why-ar"><b>ليه؟ </b>' + bi(item.whyAr) + "</div>"
          : '<div class="why"><b>' + (lang === "ar" ? "ليه؟ " : "Why: ") + "</b>" + esc(lang === "ar" ? item.whyAr : item.whyEn || item.whyAr) + "</div>");
      box.appendChild(el);
      if (typeof ans[item.id] === "number") lock(el, item, ans[item.id], false);
    });
    updateScore();
  }

  function lock(el, item, k, record) {
    el.classList.add("locked", "done");
    var opts = el.querySelectorAll(".opt");
    opts.forEach(function (o, j) {
      o.disabled = true;
      if (j === item.a) o.classList.add("ok");
      else if (j === k) o.classList.add("bad");
    });
    var v = el.querySelector(".verdict");
    if (v) {
      v.textContent = k === item.a ? (lang === "ar" ? "صح ✓" : "Correct ✓") : (lang === "ar" ? "غلط ✕" : "Wrong ✕");
      v.style.color = k === item.a ? "var(--ok)" : "var(--bad)";
    }
    if (record) { ans[item.id] = k; put(ans); updateScore(); }
  }

  function updateScore() {
    var done = 0, right = 0;
    Q.forEach(function (item) { if (typeof ans[item.id] === "number") { done++; if (ans[item.id] === item.a) right++; } });
    var s = document.getElementById("score");
    if (s) s.innerHTML = (lang === "ar" ? "جاوبت <b>" + done + "</b> من " + Q.length + " · صح <b>" + right + "</b>" :
      "Answered <b>" + done + "</b> of " + Q.length + " · <b>" + right + "</b> right");
  }

  box.addEventListener("click", function (e) {
    var o = e.target.closest ? e.target.closest(".opt") : null;
    if (!o) return;
    var el = o.closest(".qi");
    if (!el || el.classList.contains("locked")) return;
    var i = +el.getAttribute("data-i"), k = +o.getAttribute("data-k");
    lock(el, Q[i], k, true);
  });

  var rb = document.getElementById("resetQuiz");
  if (rb) rb.onclick = function () {
    ans = {}; put(ans);
    build();
    var q = document.getElementById("quiz");
    if (q) q.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  build();
  var lb2 = document.getElementById("langBtn");
  if (lb2) lb2.addEventListener("click", function () { setTimeout(build, 0); });
})();
