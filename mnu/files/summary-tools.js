/* The end of a lecture summary: mark that lecture done, go back to its subject,
   and make the "before the exam" boxes tickable instead of just looking it.
   The marks are the hub's own, kept in the same storage key the hub reads, so a
   tick here shows up on the subject page and goes up to the account. */
(function () {
  var LEC = {
    "oop": {
        "lec1-summary.html": "1",
        "lec2-summary.html": "2",
        "lec3-summary.html": "3",
        "lec4-summary.html": "4",
        "lec5-summary.html": "5",
        "lec6-summary.html": "6",
        "lec8-9-summary.html": "8-9",
        "lec10-summary.html": "10",
        "lec11-arrays-summary.html": "11",
        "lec11-overriding-summary.html": "11b",
        "lec12-summary.html": "12",
        "lec13-summary.html": "13"
    },
    "web": {
        "lec1-summary.html": "1",
        "lec2-summary.html": "2",
        "lec3-summary.html": "3",
        "lec4-summary.html": "4",
        "lec5-summary.html": "5",
        "lec6-summary.html": "6",
        "lec7-summary.html": "7",
        "lec8-summary.html": "8",
        "lec9-summary.html": "9"
    },
    "discrete": {
        "chapter1.html": "1",
        "chapter2.html": "2",
        "ch3-summary.html": "3"
    },
    "os": {
        "lec1-summary.html": "1",
        "lec2-summary.html": "2",
        "lec3-4-summary.html": "3-4",
        "lec5-threads-summary.html": "5",
        "lec6-scheduling-summary.html": "6"
    },
    "db": {
        "lec1-summary.html": "1",
        "lec2-summary.html": "2",
        "lec3-4-summary.html": "3-4",
        "lec5-6-summary.html": "5-6"
    },
    "network": {
        "lec1-summary.html": "1",
        "lec2-summary.html": "2",
        "lec3-summary.html": "3",
        "lec4-summary.html": "4",
        "lec5-summary.html": "5",
        "lec6-summary.html": "6",
        "lec7-summary.html": "7",
        "lec8-summary.html": "8",
        "lec9-summary.html": "9"
    }
};
  var SUBJ = { db: "db", os: "os", oop: "oop", network: "net", web: "prog2", discrete: "discrete" };
  var LS = "mnu-hub-v1";

  function where() {
    var parts = location.pathname.split("/");
    var file = parts.pop(), dir = parts.pop();
    var map = LEC[dir] || {};
    return { file: file, dir: dir, sid: SUBJ[dir] || null, n: map[file] || null };
  }
  function state() { try { return JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { return {}; } }
  function put(st) { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} }

  function lectureDone(w) { var st = state(); return !!(st.marks && st.marks[w.sid + "|L|" + w.n]); }
  function setLecture(w, on) {
    var st = state();
    st.marks = st.marks || {};
    if (on) { st.marks[w.sid + "|L|" + w.n] = true; st.lastMark = { sid: w.sid, kind: "L", n: String(w.n), ts: Date.now() }; }
    else { delete st.marks[w.sid + "|L|" + w.n]; }
    put(st);
  }

  function build() {
    var w = where();
    var foot = document.querySelector("footer");
    if (!foot) return;
    if (w.sid && w.n && !foot.querySelector(".sum-mark")) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "sum-mark";
      var paint = function () {
        var on = lectureDone(w);
        b.textContent = on ? "خلصت ✓" : "علّم خلصت";
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.classList.toggle("on", on);
      };
      b.addEventListener("click", function () { setLecture(w, !lectureDone(w)); paint(); });
      paint();
      foot.appendChild(b);
    }
    if (w.sid && !foot.querySelector(".sum-subj")) {
      var a = document.createElement("a");
      a.className = "sum-subj";
      a.href = "../../index.html#/subject/" + w.sid;
      a.textContent = "كل المحاضرات ←";
      foot.appendChild(a);
    }
    /* the checklist boxes */
    var key = "dafoor.chk." + w.dir + "/" + w.file;
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (e) {}
    var items = document.querySelectorAll("ul.chk li");
    Array.prototype.forEach.call(items, function (li, i) {
      li.classList.add("chk-live");
      li.setAttribute("role", "checkbox");
      li.setAttribute("tabindex", "0");
      if (saved[i]) { li.classList.add("on"); li.setAttribute("aria-checked", "true"); }
      else li.setAttribute("aria-checked", "false");
      function toggle() {
        var on = !li.classList.contains("on");
        li.classList.toggle("on", on);
        li.setAttribute("aria-checked", on ? "true" : "false");
        saved[i] = on;
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {}
      }
      li.addEventListener("click", toggle);
      li.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); } });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
