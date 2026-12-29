/* دافور Study Hub — Code Lab kit: quick reference, autocomplete, pre-run checks.
   Loaded lazily, only when the Code Lab opens (see loadLabKit in app.js).
   No build step: plain script, CodeMirror 5 from ./cm5/. */
(function () {
  "use strict";

  var REF = {
    sql: {
      terms: [
        { c: "SELECT", ar: "بتختار الأعمدة اللي عايز تشوفها.", en: "Picks the columns you want back." },
        { c: "FROM", ar: "الجدول اللي بتقرأ منه.", en: "The table you read from." },
        { c: "WHERE", ar: "بيفلتر الصفوف بشرط، قبل التجميع.", en: "Filters rows by a condition, before grouping." },
        { c: "ORDER BY", ar: "بيرتب الناتج تصاعدي أو تنازلي (DESC).", en: "Sorts the result, ascending or DESC." },
        { c: "GROUP BY", ar: "بيجمع الصفوف اللي ليها نفس القيمة في مجموعات.", en: "Collects rows with the same value into groups." },
        { c: "HAVING", ar: "شرط على المجموعات، بعد GROUP BY.", en: "A condition on groups, after GROUP BY." },
        { c: "JOIN ... ON", ar: "بيربط جدولين بشرط الربط.", en: "Links two tables on a match condition." },
        { c: "INSERT INTO", ar: "بيضيف صف جديد. VALUES بعده.", en: "Adds a new row, with VALUES after it." },
        { c: "UPDATE ... SET", ar: "بيعدل صفوف موجودة. WHERE تحدد مين.", en: "Changes existing rows. WHERE says which." },
        { c: "DELETE FROM", ar: "بيمسح صفوف. WHERE تحدد مين.", en: "Deletes rows. WHERE says which." },
        { c: "COUNT(*)", ar: "بيعد الصفوف في كل مجموعة.", en: "Counts the rows in each group." },
        { c: "IS NULL", ar: "بيختبر القيمة الفاضية. = NULL مابتشتغلش.", en: "Tests for an empty value. = NULL never matches." }
      ],
      example: "SELECT s.name, c.title, e.grade\nFROM enrollments e\nJOIN students s ON s.id = e.student_id\nJOIN courses c ON c.id = e.course_id\nWHERE e.grade >= 80\nORDER BY e.grade DESC;",
      mistakes: [
        { ar: "فاصلة زيادة قبل القوس الأخير: VALUES (1,'Baraa','A',)", en: "A trailing comma before the closing bracket: VALUES (1,'Baraa','A',)" },
        { ar: "شرطة جوه اسم عمود من غير علامات تنصيص بتتقري طرح: student-id", en: "A hyphen inside an unquoted column name reads as subtraction: student-id" },
        { ar: "شرط على مجموعة مكتوب في WHERE؛ مكانه HAVING.", en: "A condition on a group written in WHERE; it belongs in HAVING." },
        { ar: "المقارنة بالفاضي بـ = NULL؛ الصح IS NULL.", en: "Comparing an empty value with = NULL; use IS NULL." }
      ],
      hints: ["SELECT", "FROM", "WHERE", "ORDER BY", "GROUP BY", "HAVING", "JOIN", "ON", "INNER JOIN", "LEFT JOIN", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "CREATE TABLE", "PRIMARY KEY", "FOREIGN KEY", "DISTINCT", "AS", "COUNT(*)", "SUM(", "AVG(", "MAX(", "MIN(", "IS NULL", "LIKE", "LIMIT", "students", "courses", "enrollments", "students.name", "students.section", "courses.title", "enrollments.grade", "enrollments.student_id", "enrollments.course_id"]
    },
    js: {
      terms: [
        { c: "console.log()", ar: "بيطبع أي حاجة في الناتج.", en: "Prints anything to the output." },
        { c: "let", ar: "متغير بتقدر تغيّر قيمته.", en: "A variable you can reassign." },
        { c: "const", ar: "ثابت: تربطه بقيمة مرة واحدة.", en: "A binding set once and kept." },
        { c: "function", ar: "دالة باسم، بترجع قيمة بـ return.", en: "A named function, returns with return." },
        { c: "=>", ar: "دالة سهمية مختصرة: (x) => x * 2", en: "A short arrow function: (x) => x * 2" },
        { c: "if / else", ar: "شرط: نفّذ لو صح، وإلا نفّذ التاني.", en: "A condition: run if true, else the other branch." },
        { c: "for", ar: "لفة بعدّاد: for (let i = 0; i < n; i++)", en: "A counted loop: for (let i = 0; i < n; i++)" },
        { c: "for...of", ar: "لفة على عناصر مصفوفة.", en: "Loops over the items of an array." },
        { c: ".map()", ar: "بيرجع مصفوفة جديدة بعد تحويل كل عنصر.", en: "Returns a new array with each item changed." },
        { c: ".filter()", ar: "بيرجع العناصر اللي الشرط عليها صح.", en: "Keeps the items the condition passes." },
        { c: ".reduce()", ar: "بيجمع المصفوفة في قيمة واحدة.", en: "Folds the array into one value." },
        { c: "${}", ar: "قيمة جوه نص: `sum = ${total}`", en: "A value inside a string: `sum = ${total}`" }
      ],
      example: "const grades = [88, 75, 64, 93];\nconst passed = grades.filter((g) => g >= 80);\nconst sum = grades.reduce((a, b) => a + b, 0);\nconsole.log(\"passed:\", passed);\nconsole.log(\"average:\", sum / grades.length);",
      mistakes: [
        { ar: "= بدل === جوه الشرط: if (x = 5) بتعيّن مش تقارن.", en: "= instead of === in a condition: if (x = 5) assigns, it does not compare." },
        { ar: "دالة سهمية بقوسين { } من غير return وبترجع undefined.", en: "An arrow function with { } and no return gives undefined." },
        { ar: "length خاصية مش دالة: arr.length مش arr.length().", en: "length is a property, not a call: arr.length, not arr.length()." }
      ],
      hints: ["console.log", "let", "const", "function", "return", "if", "else", "for", "while", "for (const x of", "array.map(", "array.filter(", "array.reduce(", "array.push(", "array.length", "Math.max(", "Math.min(", "Number(", "String(", "JSON.stringify(", "parseInt(", "typeof", "true", "false", "null", "undefined", "class", "new", "async", "await", "try", "catch"]
    },
    cpp: {
      terms: [
        { c: "#include <iostream>", ar: "بتجيب مكتبة الإدخال والإخراج.", en: "Brings in the input/output library." },
        { c: "using namespace std;", ar: "بتخليك تكتب cout بدل std::cout.", en: "Lets you write cout instead of std::cout." },
        { c: "int main()", ar: "نقطة بداية البرنامج. لازم ترجع int.", en: "Where the program starts. It returns an int." },
        { c: "cout <<", ar: "بيطبع للشاشة. السهم ناحية cout.", en: "Prints to the screen. The arrow points at cout." },
        { c: "cin >>", ar: "بيقرأ من المستخدم. السهم ناحية المتغير.", en: "Reads input. The arrow points at the variable." },
        { c: "endl", ar: "بينزل سطر جديد ويطبع اللي قبله.", en: "Ends the line and flushes the output." },
        { c: "int / double / string", ar: "أنواع: عدد صحيح، عدد عشري، نص.", en: "Types: whole number, decimal, text." },
        { c: "if / else", ar: "شرط، ونفي الشرط.", en: "A condition and its other branch." },
        { c: "for", ar: "لفة بعدّاد: for (int i = 0; i < n; i++)", en: "A counted loop: for (int i = 0; i < n; i++)" },
        { c: "while", ar: "لفة بتفضل شغالة طول ما الشرط صح.", en: "Repeats while the condition holds." },
        { c: "vector<int>", ar: "مصفوفة بتكبر لوحدها.", en: "An array that grows by itself." },
        { c: "return 0;", ar: "نهاية main: البرنامج خلص بنجاح.", en: "Ends main: the program finished fine." }
      ],
      example: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int grades[4] = {88, 75, 64, 93};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) sum += grades[i];\n    cout << \"average = \" << sum / 4.0 << endl;\n    return 0;\n}",
      mistakes: [
        { ar: "نسيان الفاصلة المنقوطة ; في آخر السطر.", en: "A missing semicolon ; at the end of a line." },
        { ar: "cout >> بدل cout <<؛ السهم بيتجه ناحية cout.", en: "cout >> instead of cout <<; the arrow points at cout." },
        { ar: "نسيان #include <iostream> قبل cout.", en: "Forgetting #include <iostream> before cout." },
        { ar: "القسمة الصحيحة: 7/2 = 3؛ عايز 3.5 اكتب 7/2.0", en: "Integer division: 7/2 is 3; write 7/2.0 for 3.5." }
      ],
      hints: ["#include <iostream>", "using namespace std;", "int main()", "cout <<", "cin >>", "endl", "int", "double", "string", "bool", "char", "if", "else", "for", "while", "return 0;", "vector<int>", "sizeof", "const", "class", "public:", "private:", "std::"]
    },
    csharp: {
      terms: [
        { c: "using System;", ar: "بتجيب Console والأنواع الأساسية.", en: "Brings in Console and the core types." },
        { c: "class Program", ar: "الكلاس اللي جواه الكود. اسم الملف عادة Program.cs.", en: "The class that holds the code. The file is usually Program.cs." },
        { c: "static void Main()", ar: "نقطة البداية. لازم تكون static.", en: "The entry point. It must be static." },
        { c: "Console.WriteLine()", ar: "بيطبع وبينزل سطر.", en: "Prints and starts a new line." },
        { c: "Console.Write()", ar: "بيطبع من غير ما ينزل سطر.", en: "Prints without a new line." },
        { c: "int / double / string", ar: "أنواع: عدد صحيح، عشري، نص.", en: "Types: whole number, decimal, text." },
        { c: "if / else", ar: "شرط، ونفي الشرط.", en: "A condition and its other branch." },
        { c: "for", ar: "لفة بعدّاد: for (int i = 0; i < n; i++)", en: "A counted loop: for (int i = 0; i < n; i++)" },
        { c: "foreach", ar: "لفة على عناصر مصفوفة أو قائمة.", en: "Loops over the items of an array or list." },
        { c: "int[]", ar: "مصفوفة أعداد صحيحة بحجم ثابت.", en: "An integer array with a fixed size." },
        { c: "$", ar: "نص فيه متغير: $\"sum = {sum}\"", en: "A string with a value inside: $\"sum = {sum}\"" },
        { c: "return", ar: "بترجع قيمة من الدالة.", en: "Returns a value from the method." }
      ],
      example: "using System;\n\nclass Program {\n    static void Main() {\n        int[] grades = { 88, 75, 64, 93 };\n        int sum = 0;\n        foreach (int g in grades) sum += g;\n        Console.WriteLine(\"average = \" + sum / 4.0);\n    }\n}",
      mistakes: [
        { ar: "Main من غير static: البرنامج مش هيلاقي نقطة بداية.", en: "Main without static: the program finds no entry point." },
        { ar: "نسيان الفاصلة المنقوطة ; في آخر السطر.", en: "A missing semicolon ; at the end of a line." },
        { ar: "Console.Write مش بتنزل سطر؛ استخدم WriteLine.", en: "Console.Write does not start a new line; use WriteLine." },
        { ar: "قسمة صحيحة: 7/2 = 3؛ اكتب 7/2.0 لو عايز 3.5", en: "Integer division: 7/2 is 3; write 7/2.0 for 3.5." }
      ],
      hints: ["using System;", "class Program", "static void Main()", "Console.WriteLine(", "Console.Write(", "Console.ReadLine(", "int", "double", "string", "bool", "var", "if", "else", "for", "foreach", "while", "return", "int[]", "List<int>", "public", "private", "static"]
    },
    html: {
      terms: [
        { c: "<!doctype html>", ar: "أول سطر: بيقول للمتصفح إنه HTML حديث.", en: "First line: tells the browser this is modern HTML." },
        { c: "<html lang=\"ar\" dir=\"rtl\">", ar: "جذر الصفحة، بلغتها واتجاهها.", en: "The page root, with its language and direction." },
        { c: "<head>", ar: "بيانات الصفحة: العنوان والملفات.", en: "Page data: title and files." },
        { c: "<link rel=\"stylesheet\">", ar: "بيربط ملف CSS.", en: "Links a CSS file." },
        { c: "<body>", ar: "كل اللي المستخدم بيشوفه.", en: "Everything the visitor sees." },
        { c: "<main>", ar: "المحتوى الأساسي، مرة واحدة في الصفحة.", en: "The main content, once per page." },
        { c: "<section>", ar: "قسم جوه الصفحة.", en: "A section inside the page." },
        { c: "<h1>", ar: "أهم عنوان. واحد بس في الصفحة.", en: "The top heading. One per page." },
        { c: "<p>", ar: "فقرة نص.", en: "A paragraph of text." },
        { c: "<a href=\"\">", ar: "رابط. href هو العنوان.", en: "A link. href is the address." },
        { c: "class=\"\"", ar: "اسم للعنصر تستخدمه في CSS.", en: "A name for the element you style in CSS." },
        { c: "display:flex", ar: "يرتب العناصر جوه الأب في صف أو عمود.", en: "Lays the children out in a row or column." },
        { c: "gap", ar: "مسافة بين العناصر جوه flex أو grid.", en: "Space between items in flex or grid." },
        { c: "@media", ar: "قواعد بتتطبق على مقاس شاشة معين.", en: "Rules that apply at a given screen size." }
      ],
      example: "<section class=\"card\">\n  <h1>جدول اليوم</h1>\n  <p>مذاكرة من 6 لـ 8.</p>\n  <a href=\"https://example.com\">افتح الجدول</a>\n</section>",
      exampleCss: ".card {\n  padding: 16px;\n  border-radius: 10px;\n  border: 1px solid #E5E7EB;\n}\n.card h1 {\n  font-size: 20px;\n  margin: 0 0 8px;\n}",
      mistakes: [
        { ar: "نسيان قفل الوسم: <p> من غير </p>.", en: "A missing closing tag: <p> with no </p>." },
        { ar: "في CSS كتبت card بدل .card؛ النقطة معناها كلاس.", en: "In CSS you wrote card instead of .card; the dot means class." },
        { ar: "نسيان ; بعد خاصية CSS.", en: "A missing ; after a CSS declaration." },
        { ar: "نفس id مستخدم في أكتر من عنصر.", en: "The same id used on more than one element." }
      ],
      hints: ["<section>", "<div>", "<h1>", "<h2>", "<p>", "<a href=\"\">", "<ul>", "<li>", "<img src=\"\" alt=\"\">", "<header>", "<main>", "<footer>", "<form>", "<input>", "<button>", "class=\"\"", "id=\"\"", "display: flex;", "display: grid;", "gap:", "padding:", "margin:", "border:", "border-radius:", "background:", "color:", "font-size:", "font-weight:", "text-align:", "max-width:", "@media"]
    }
  };

  var MODE_OF = { sql: "text/x-sql", js: "text/javascript", cpp: "text/x-c++src", csharp: "text/x-csharp", html: "htmlmixed", css: "text/css" };
  var MODE_FILES = { sql: ["sql"], js: ["javascript"], cpp: ["clike"], csharp: ["clike"], html: ["xml", "javascript", "css", "htmlmixed"], css: ["css"] };
  var BASE = "cm5/";
  var CM = null, OPTS = null, cssLoaded = null, coreLoaded = null, modesLoaded = {}, hintTimer = null;

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function loadCss(href) {
    return new Promise(function (res) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href;
      l.onload = res; l.onerror = res; document.head.appendChild(l);
    });
  }
  function loadJs(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src;
      s.onload = res; s.onerror = function () { rej(new Error("could not load " + src)); };
      document.head.appendChild(s);
    });
  }
  function ensureCore() {
    if (!cssLoaded) cssLoaded = loadCss(BASE + "codemirror.min.css").then(function () { return loadCss(BASE + "addon/hint/show-hint.min.css"); });
    if (!coreLoaded) coreLoaded = cssLoaded.then(function () { return loadJs(BASE + "codemirror.min.js"); })
      .then(function () { return loadJs(BASE + "addon/hint/show-hint.min.js"); });
    return coreLoaded;
  }
  function ensureModes(lang) {
    var key = lang === "html" && OPTS && OPTS.langTab === "css" ? "css" : lang;
    var files = MODE_FILES[key] || [];
    var p = Promise.resolve();
    files.forEach(function (f) {
      p = p.then(function () {
        if (modesLoaded[f]) return;
        return loadJs(BASE + "mode/" + f + ".min.js").then(function () { modesLoaded[f] = true; });
      });
    });
    return p;
  }

  function modeFor() {
    if (OPTS.lang === "html" && OPTS.langTab === "css") return MODE_OF.css;
    return MODE_OF[OPTS.lang] || "text/plain";
  }
  function exampleFor() {
    var r = REF[OPTS.lang] || REF.sql;
    if (OPTS.lang === "html" && OPTS.langTab === "css") return r.exampleCss || "";
    return r.example || "";
  }
  function notesFor(word) {
    var r = REF[OPTS.lang] || REF.sql, w = String(word || "").replace(/\(.*$/, "").replace(/<.*$/, "").trim().toLowerCase();
    var hit = (r.terms || []).filter(function (t) {
      var c = String(t.c).replace(/\(.*$/, "").replace(/<.*$/, "").trim().toLowerCase();
      return c === w || String(t.c).toLowerCase() === String(word).toLowerCase();
    })[0];
    return hit ? (OPTS.isAr ? hit.ar : hit.en) : "";
  }

  function panelHtml() {
    var r = REF[OPTS.lang] || REF.sql, ar = OPTS.isAr;
    var terms = (r.terms || []).map(function (t) {
      return '<button type="button" class="lr-term" data-ins="' + esc(t.c) + '" title="' + esc(ar ? t.ar : t.en) + '">' + esc(t.c) + "</button>";
    }).join("");
    var mis = (r.mistakes || []).map(function (m) {
      return '<li><span>&bull;</span><span>' + esc(ar ? m.ar : m.en) + "</span></li>";
    }).join("");
    return '<div class="lr-head"><span>' + (ar ? "المرجع السريع" : "QUICK REFERENCE") + "</span><b>" + esc(OPTS.label || "") + '</b><button type="button" class="lr-close" id="lrClose" aria-label="' + (ar ? "قفل" : "Close") + '">&times;</button></div>' +
      '<div class="lr-note" id="lrNote"></div>' +
      '<div class="lr-body">' +
      '<div class="lr-sec"><h4>' + (ar ? "الأساسيات — اضغط تحطها عند المؤشر" : "BASICS — TAP TO INSERT AT THE CURSOR") + '</h4><div class="lr-terms">' + terms + "</div></div>" +
      '<div class="lr-sec"><h4>' + (ar ? "مثال شغّال" : "A WORKING EXAMPLE") + '</h4><pre class="lr-ex">' + esc(exampleFor()) + '</pre>' +
      '<button type="button" class="btn btn-sm lr-ins" id="lrIns">' + (ar ? "حط المثال" : "Insert example") + '</button>' +
      '<button type="button" class="btn btn-sm lr-ins" id="lrCopy" style="margin-top:6px">' + (ar ? "انسخ المثال" : "Copy example") + "</button></div>" +
      '<div class="lr-sec"><h4>' + (ar ? "أخطاء شائعة" : "COMMON MISTAKES") + '</h4><ul class="lr-mis">' + mis + "</ul></div>" +
      "</div>";
  }

  function showNote(term, text) {
    var box = document.getElementById("lrNote");
    if (!box) return;
    var msg = text || notesFor(term);
    if (!msg) { box.classList.remove("on"); return; }
    box.innerHTML = "<code>" + esc(term) + "</code> &mdash; " + esc(msg);
    box.classList.add("on");
  }

  function insertAtCursor(txt) {
    /* The sheet promises "inserts at the cursor". CodeMirror keeps a selection even
       when the editor lost focus, and an untouched editor sits at 0,0, so a plain
       replaceSelection would paste the snippet in front of the file. Only trust the
       selection while the editor really has focus; otherwise append at the end. */
    if (CM) {
      var focused = !!(CM.hasFocus && CM.hasFocus());
      if (focused) { CM.replaceSelection(txt); CM.focus(); return; }
      var doc = CM.getValue();
      if (!doc.trim()) { CM.setValue(txt); CM.setCursor(CM.posFromIndex(txt.length)); CM.focus(); return; }
      CM.setCursor(CM.posFromIndex(doc.length));
      CM.replaceSelection((/\n$/.test(doc) ? "" : "\n") + txt);
      CM.focus();
      return;
    }
    var ta = OPTS.textarea;
    if (!ta) return;
    if (document.activeElement === ta) {
      var s = ta.selectionStart, e = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + txt + ta.value.slice(e);
      ta.selectionStart = ta.selectionEnd = s + txt.length;
    } else {
      var v = ta.value || "";
      var pad = !v.trim() ? "" : (/\n$/.test(v) ? "" : "\n");
      ta.value = v + pad + txt;
      ta.selectionStart = ta.selectionEnd = ta.value.length;
    }
    if (ta.oninput) ta.oninput();
    ta.focus();
  }

  function wirePanel() {
    var panel = OPTS.panel;
    if (!panel) return;
    panel.innerHTML = panelHtml();
    panel.querySelectorAll("[data-ins]").forEach(function (b) {
      b.onclick = function () { insertAtCursor(b.getAttribute("data-ins")); showNote(b.getAttribute("data-ins")); closeSheet(); };
    });
    var ins = document.getElementById("lrIns");
    if (ins) ins.onclick = function () {
      var ex = exampleFor(), cur = CM ? CM.getValue() : (OPTS.textarea ? OPTS.textarea.value : "");
      if (!cur.trim() || cur === OPTS.starter) {
        if (CM) CM.setValue(ex);
        else if (OPTS.textarea) { OPTS.textarea.value = ex; if (OPTS.textarea.oninput) OPTS.textarea.oninput(); }
      } else insertAtCursor(ex);
      /* say it landed before the sheet goes away, or the insert looks like nothing */
      var back = OPTS.isAr ? "\u062d\u0637 \u0627\u0644\u0645\u062b\u0627\u0644" : "Insert example";
      ins.textContent = OPTS.isAr ? "\u0627\u062a\u062d\u0637 \u0641\u064a \u0627\u0644\u0645\u062d\u0631\u0631" : "Inserted";
      setTimeout(function () {
        ins.textContent = back;
        closeSheet();
        if (CM) CM.focus();
      }, 700);
    };
    var cp = document.getElementById("lrCopy");
    if (cp) cp.onclick = function () {
      var ex = exampleFor(), label = OPTS.isAr ? "انسخ المثال" : "Copy example";
      var done = function () { cp.textContent = OPTS.isAr ? "اتنسخ" : "Copied"; setTimeout(function () { cp.textContent = label; }, 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ex).then(done, done);
      else insertAtCursor(ex);
    };
    var cl = document.getElementById("lrClose");
    if (cl) cl.onclick = closeSheet;
  }

  function openSheet() {
    if (!OPTS || !OPTS.panel) return;
    var sc = document.getElementById("lrScrim");
    if (!sc) { sc = document.createElement("div"); sc.className = "lr-scrim"; sc.id = "lrScrim"; sc.onclick = closeSheet; document.body.appendChild(sc); }
    OPTS.panel.classList.add("open"); sc.classList.add("open");
  }
  function closeSheet() {
    var sc = document.getElementById("lrScrim");
    if (OPTS && OPTS.panel) OPTS.panel.classList.remove("open");
    if (sc) sc.classList.remove("open");
  }

  function hintFn(cm) {
    var cur = cm.getCursor(), line = cm.getLine(cur.line), end = cur.ch, start = end;
    while (start > 0 && /[\w$.#<>-]/.test(line.charAt(start - 1))) start--;
    var word = line.slice(start, end);
    if (!word) return null;
    var r = REF[OPTS.lang] || REF.sql, seen = {}, items = [];
    (r.hints || []).forEach(function (h) {
      if (String(h).toLowerCase().indexOf(word.toLowerCase()) !== 0) return;
      if (seen[h]) return;
      seen[h] = 1;
      items.push({ text: h, displayText: h, hint: function () { showNote(h); } });
    });
    if (!items.length) return null;
    return { list: items, from: window.CodeMirror.Pos(cur.line, start), to: window.CodeMirror.Pos(cur.line, end) };
  }

  var refreshTimer = 0;
  function createEditor() {
    var body = OPTS.editorBody;
    if (!body || !window.CodeMirror) return;
    if (CM) return;
    var host = document.createElement("div");
    host.className = "cm-host";
    body.appendChild(host);
    body.classList.add("cm-on");
    CM = window.CodeMirror(host, {
      value: OPTS.code || "",
      mode: modeFor(),
      lineNumbers: true,
      lineWrapping: false,
      indentUnit: 2,
      tabSize: 2,
      viewportMargin: 12,
      extraKeys: {
        "Ctrl-Space": function (cm) { cm.showHint({ hint: hintFn, completeSingle: false }); },
        "Ctrl-S": function () { if (OPTS.save) OPTS.save(); },
        "Cmd-S": function () { if (OPTS.save) OPTS.save(); }
      }
    });
    /* a pane that changes width (rotation, the drawer, the keyboard) leaves the
       editor measuring the old box, so it is told to measure again */
    window.addEventListener("resize", function () {
      if (!CM) return;
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(function () { try { CM.refresh(); } catch (e) {} }, 80);
    });
    setTimeout(function () { try { CM.refresh(); } catch (e) {} }, 60);
    CM.on("change", function (cm, change) {
      if (OPTS.sync) OPTS.sync(cm.getValue());
      if (change.origin !== "+input") return;
      var last = change.text && change.text[0] ? change.text[0].slice(-1) : "";
      if (!/[A-Za-z_]/.test(last)) return;
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () {
        if (!CM || cm.state.completionActive) return;
        cm.showHint({ hint: hintFn, completeSingle: false, closeOnUnfocus: true });
      }, 170);
    });
    CM.focus();
  }

  /* ---------- pre-run checks: advice only, Run always goes ahead ---------- */
  function bareLine(line) {
    return line.replace(/'(?:[^']|'')*'/g, "''").replace(/"[^"]*"/g, '""').replace(/--.*$/, "");
  }
  function preRun(code, lang, isAr) {
    var el = document.getElementById("labWarn") || (OPTS && OPTS.warn);
    if (!el) return [];
    var out = [], lines = String(code || "").split("\n"), seenComma = false, seenHyphen = false;
    for (var i = 0; i < lines.length; i++) {
      var bare = bareLine(lines[i]);
      if (!seenComma) {
        var c = /,[ \t]*[\)\]]/.exec(bare);
        if (c) {
          seenComma = true;
          out.push({ line: i + 1, snip: lines[i].trim().slice(0, 60), msg: isAr
            ? "سطر " + (i + 1) + ": فيه فاصلة قبل القوس مباشرة. شيلها."
            : "Line " + (i + 1) + ": a comma sits right before a closing bracket. Remove it." });
        }
      }
      if (lang === "sql" && !seenHyphen) {
        var h = /[A-Za-z_][A-Za-z0-9_]*-[A-Za-z0-9_]+/.exec(bare);
        if (h) {
          seenHyphen = true;
          out.push({ line: i + 1, snip: h[0], msg: isAr
            ? "سطر " + (i + 1) + ": اسم فيه شرطة من غير تنصيص — SQL بيقراها طرح. استخدم \"student_id\" أو غيّر الاسم."
            : "Line " + (i + 1) + ": a name with a hyphen and no quotes — SQL reads it as subtraction. Use \"student_id\" or rename it." });
        }
      }
    }
    el.innerHTML = out.map(function (w) {
      return '<div class="w"><span>&#9888;</span><div>' + esc(w.msg) + ' <code>' + esc(w.snip) + "</code></div></div>";
    }).join("");
    if (out.length) el.classList.add("on"); else el.classList.remove("on");
    return out;
  }

  var token = 0;
  function mount(opts) {
    OPTS = opts;
    CM = null;
    token++;
    var mine = token;
    wirePanel();
    var btn = document.getElementById("labRefBtn");
    if (btn) btn.onclick = function () { if (opts.panel && opts.panel.classList.contains("open")) closeSheet(); else openSheet(); };
    ensureCore().then(function () { return ensureModes(opts.lang); }).then(function () {
      if (mine !== token) return;
      if (!document.getElementById("codeArea") || !opts.editorBody || !document.body.contains(opts.editorBody)) return;
      createEditor();
    }).catch(function (e) {
      if (window.console && console.warn) console.warn("lab kit:", (e && e.message) || e);
    });
  }

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

  window.MNU_LABKIT = { mount: mount, preRun: preRun, close: closeSheet };
})();
