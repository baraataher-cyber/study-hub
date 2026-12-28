/* دافور — visit counter.
   One record per browser per 30 minutes, plus one record per browser the first
   time it is seen, so the owner page can show visits and unique visitors.
   No personal data: a random id, the page path and the referring host only.
   Writes go straight to Firestore over REST, so this stays a few KB and works on
   every page without loading the Firebase SDK. Every failure is silent: the site
   never depends on the counter working. */
(function () {
  "use strict";
  var KEY = "studyhub.visit.v1", VID = "studyhub.vid.v1", GAP = 30 * 60 * 1000;
  var OWNER = "4r9bIYNgf5b35FXXPMgkfAgJXMI2";
  var P = "study-hub-batch", API = "AIzaSyBy6JVRSMCg57Ir1Ldl6Q4cK6WFDfTjXYs";
  var BASE = "https://firestore.googleapis.com/v1/projects/" + P + "/databases/(default)/documents/";

  function rnd(bytes) {
    var a = new Uint8Array(bytes), s = "", i;
    try { crypto.getRandomValues(a); } catch (e) { for (i = 0; i < bytes; i++) a[i] = (Math.random() * 256) | 0; }
    for (i = 0; i < bytes; i++) s += (a[i] + 256).toString(16).slice(1);
    return s;
  }
  function commit(name, fields, transformField) {
    var write = {
      update: { name: "projects/" + P + "/databases/(default)/documents/" + name, fields: fields },
      updateTransforms: [{ fieldPath: transformField, setToServerValue: "REQUEST_TIME" }],
      currentDocument: { exists: false }
    };
    try {
      fetch(BASE + ":commit?key=" + API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ writes: [write] }),
        keepalive: true,
        credentials: "omit"
      }).catch(function () {});
    } catch (e) {}
  }

  try {
    if (navigator.webdriver) return;
    try { if (localStorage.getItem("mnu-last-uid") === OWNER) return; } catch (e) {}
    var now = Date.now(), last = 0;
    try { last = +localStorage.getItem(KEY) || 0; } catch (e) {}
    if (now - last < GAP) return;
    try { localStorage.setItem(KEY, String(now)); } catch (e) {}

    var vid = "", fresh = false;
    try { vid = localStorage.getItem(VID) || ""; } catch (e) {}
    if (!vid) { vid = rnd(10); fresh = true; try { localStorage.setItem(VID, vid); } catch (e) {} }

    var path = String(location.pathname || "/").slice(0, 120), ref = "";
    try { ref = document.referrer ? String(new URL(document.referrer).host).slice(0, 120) : ""; } catch (e) {}

    commit("mnuVisits/" + rnd(10), {
      ts: { timestampValue: new Date(now).toISOString() },
      vid: { stringValue: vid },
      path: { stringValue: path },
      ref: { stringValue: ref }
    }, "ts");

    if (fresh) commit("mnuVisitors/" + vid, { first: { timestampValue: new Date(now).toISOString() } }, "first");
  } catch (e) {}
})();
