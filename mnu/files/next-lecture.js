/* The end of a lecture summary used to be a dead end: the PDF and the way back
   to the subject. This adds the next lecture of the same subject, and stays
   silent on the last one. */
(function () {
  var ORDER = {
    db: ["lec1-summary.html", "lec2-summary.html", "lec3-4-summary.html", "lec5-6-summary.html"],
    os: ["lec1-summary.html", "lec2-summary.html", "lec3-4-summary.html", "lec5-threads-summary.html", "lec6-scheduling-summary.html"],
    oop: ["lec1-summary.html", "lec2-summary.html", "lec3-summary.html", "lec4-summary.html", "lec5-summary.html",
          "lec6-summary.html", "lec8-9-summary.html", "lec10-summary.html", "lec11-arrays-summary.html",
          "lec11-overriding-summary.html", "lec12-summary.html", "lec13-summary.html"],
    network: ["lec1-summary.html", "lec2-summary.html", "lec3-summary.html", "lec4-summary.html", "lec5-summary.html",
              "lec6-summary.html", "lec7-summary.html", "lec8-summary.html", "lec9-summary.html"],
    web: ["lec1-summary.html", "lec2-summary.html", "lec3-summary.html", "lec4-summary.html", "lec5-summary.html",
          "lec6-summary.html", "lec7-summary.html", "lec8-summary.html", "lec9-summary.html"],
    discrete: ["ch3-summary.html"]
  };
  function add() {
    var foot = document.querySelector("footer");
    if (!foot || foot.querySelector("a.next-lect")) return;
    var parts = location.pathname.split("/");
    var file = parts.pop();
    var dir = parts.pop();
    var list = ORDER[dir];
    if (!list) return;
    var i = list.indexOf(file);
    if (i < 0 || i === list.length - 1) return;
    var a = document.createElement("a");
    a.className = "next-lect";
    a.href = list[i + 1];
    a.textContent = "المحاضرة اللي بعدها ←";
    foot.appendChild(a);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add);
  else add();
})();
