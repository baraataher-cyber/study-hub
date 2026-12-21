/* دافور Study Hub — who is on the hub right now.
   One tiny write per session per 30 seconds: the signed-in student stamps
   lastSeen on his own record, the same field sign-in already writes. The owner
   page treats a stamp younger than 75 seconds as live, so a row can never
   linger once someone closes the tab. Nothing is shown to a student, and
   nothing runs for a visitor without an account. */
(function () {
  "use strict";
  var SDK = "https://www.gstatic.com/firebasejs/11.8.0/";
  var BEAT_MS = 30000;
  var db = null, fs = null, timer = null, starting = false;

  function uid() {
    try { var u = window.MNUAUTH && window.MNUAUTH.user ? window.MNUAUTH.user() : null; return u ? u.uid : null; } catch (e) { return null; }
  }
  function connect() {
    if (db) return Promise.resolve(true);
    return Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-firestore.js")]).then(function (m) {
      var apps = m[0].getApps();
      if (!apps.length) return false;
      fs = m[1]; db = m[1].getFirestore(apps[0]);
      return true;
    }).catch(function () { return false; });
  }
  function beat() {
    var id = uid();
    if (!id) { stop(); return; }
    if (document.visibilityState !== "visible") return;
    connect().then(function (ok) {
      if (!ok || !uid()) return;
      try { fs.setDoc(fs.doc(db, "mnuUsers", id), { lastSeen: fs.serverTimestamp() }, { merge: true }).catch(function () {}); } catch (e) {}
    });
  }
  function start() {
    if (timer || starting) return;
    starting = true;
    connect().then(function (ok) {
      starting = false;
      if (!ok || !uid() || timer) return;
      timer = setInterval(beat, BEAT_MS);
    });
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }

  /* the first beat waits 30s: sign-in already stamped lastSeen a moment ago */
  function boot() {
    var tries = 0;
    (function wait() {
      if (uid()) { start(); return; }
      if (tries++ > 20) return;              /* not signed in: stay quiet */
      setTimeout(wait, 1500);
    })();
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && uid()) start();
  });
  if (document.readyState === "complete") setTimeout(boot, 1200);
  else window.addEventListener("load", function () { setTimeout(boot, 1200); });
})();
