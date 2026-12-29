/* دافور — visit counter.
   One record per browser per 30 minutes, plus one record per browser the first
   time it is seen, so the owner page can show visits and unique visitors.
   No personal data: a random id, the page path and the referring host only.
   Writes go straight to Firestore over REST, so this stays a few KB and works on
   every page without loading the Firebase SDK. Every failure is silent: the site
   never depends on the counter working.

   Signed-in only. The write carries the student's Firebase ID token and the rules
   require one, so the counter can no longer be driven by an anonymous loop that
   would burn the free write quota — the quota that progress saving also needs.
   A visitor who is not signed in is simply not counted. */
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
  function commit(name, fields, transformField, token) {
    var write = {
      update: { name: "projects/" + P + "/databases/(default)/documents/" + name, fields: fields },
      updateTransforms: [{ fieldPath: transformField, setToServerValue: "REQUEST_TIME" }],
      currentDocument: { exists: false }
    };
    try {
      fetch(BASE + ":commit?key=" + API, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify({ writes: [write] }),
        keepalive: true,
        credentials: "omit"
      }).catch(function () {});
    } catch (e) {}
  }
  /* The token comes from the account layer that every hub page already loads.
     No account layer, no token, no write: nothing is guessed and nothing is
     written unauthenticated. */
  function authToken() {
    try {
      if (window.MNUAUTH && typeof window.MNUAUTH.token === "function") {
        return Promise.resolve(window.MNUAUTH.token()).catch(function () { return null; });
      }
    } catch (e) {}
    return Promise.resolve(null);
  }

  /* The session is restored a moment after the page loads, so a token can be
     missing on the first try. Wait for it briefly instead of losing the visit. */
  function tokenSoon(tries) {
    return authToken().then(function (token) {
      if (token) return token;
      if (tries <= 0) return null;
      return new Promise(function (res) { setTimeout(res, 600); }).then(function () { return tokenSoon(tries - 1); });
    });
  }

  try {
    if (navigator.webdriver) return;
    try { if (localStorage.getItem("mnu-last-uid") === OWNER) return; } catch (e) {}
    var now = Date.now(), last = 0;
    try { last = +localStorage.getItem(KEY) || 0; } catch (e) {}
    if (now - last < GAP) return;

    tokenSoon(10).then(function (token) {
      if (!token) return;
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
      }, "ts", token);

      if (fresh) commit("mnuVisitors/" + vid, { first: { timestampValue: new Date(now).toISOString() } }, "first", token);
    }).catch(function () {});
  } catch (e) {}
})();
