// Shared account layer for the classmate site.
// Works in two modes:
//   1. No Firebase config  -> device-only progress, sign-in says "not connected yet".
//   2. Config present      -> Google sign-in, profile + progress in Firestore.
// Nothing here runs until a page includes it, and nothing sends student data anywhere
// unless a Firebase project has been configured.
(function () {
  'use strict';

  var LS_PROGRESS = 'studyhub.progress.v1';
  var LS_NAME = 'studyhub.displayName.v1';
  var cfg = window.FIREBASE_CONFIG || null;
  // reCAPTCHA Enterprise site key (public) for App Check on the study-hub-web app
  var APPCHECK_SITE_KEY = '6LeZ1UsuAAAAAJMBDhZv4U7JbjEPwK1-gMtnj_2J';
  var OWNERS = window.STUDYHUB_OWNER_UIDS || [];

  var state = { user: null, auth: null, db: null, ready: false, error: null };

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(LS_PROGRESS) || '{}'); } catch (e) { return {}; }
  }
  function writeLocal(obj) {
    try { localStorage.setItem(LS_PROGRESS, JSON.stringify(obj)); } catch (e) {}
  }

  function dialog(title, body) {
    var el = document.getElementById('sh-dialog');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sh-dialog';
      el.style.cssText = 'position:fixed;inset:0;background:rgba(20,22,20,.45);display:grid;place-items:center;padding:20px;z-index:99';
      el.innerHTML = '<div style="background:#FFFEFA;color:#242923;border:1px solid #E1DACB;border-radius:14px;max-width:420px;padding:18px;font-family:inherit">' +
        '<h3 id="sh-d-title" style="margin:0 0 8px;font-size:15px"></h3>' +
        '<p id="sh-d-body" style="margin:0 0 14px;font-size:13px;line-height:21px;color:#6B6D66"></p>' +
        '<button id="sh-d-close" type="button" style="height:38px;padding:0 14px;border-radius:9px;border:1px solid #CFC7B6;background:#FFFEFA;font:inherit;font-size:13px;font-weight:600;cursor:pointer">تمام</button></div>';
      document.body.appendChild(el);
      el.addEventListener('click', function (e) { if (e.target === el || e.target.id === 'sh-d-close') el.remove(); });
    }
    document.getElementById('sh-d-title').textContent = title;
    document.getElementById('sh-d-body').textContent = body;
  }

  function paint() {
    var btns = document.querySelectorAll('[data-login]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (state.user) {
        var name = (state.user.displayName || '').split(' ')[0] || 'حسابك';
        b.textContent = name;
        b.setAttribute('aria-label', 'حسابك');
      } else {
        b.textContent = b.getAttribute('data-label') || 'دخول';
      }
    }
  }

  async function loadFirebase() {
    var appMod = await import('https://www.gstatic.com/firebasejs/11.8.0/firebase-app.js');
    var authMod = await import('https://www.gstatic.com/firebasejs/11.8.0/firebase-auth.js');
    var dbMod = await import('https://www.gstatic.com/firebasejs/11.8.0/firebase-firestore.js');
    var app = appMod.initializeApp(cfg);
    state.app = app;
    // App Check must be initialized before any Firestore or AI call
    try {
      var acMod = await import('https://www.gstatic.com/firebasejs/11.8.0/firebase-app-check.js');
      state.appCheck = acMod.initializeAppCheck(app, {
        provider: new acMod.ReCaptchaEnterpriseProvider(APPCHECK_SITE_KEY),
        isTokenAutoRefreshEnabled: true
      });
    } catch (e) { state.appCheckError = e; }
    state.auth = authMod.getAuth(app);
    state.db = dbMod.getFirestore(app);
    state.mod = { auth: authMod, db: dbMod };
    return new Promise(function (resolve) {
      authMod.onAuthStateChanged(state.auth, function (u) {
        state.user = u;
        state.ready = true;
        paint();
        resolve(u);
      });
    });
  }

  async function init() {
    paint();
    if (!cfg) { state.ready = true; return null; }
    try { return await loadFirebase(); }
    catch (e) { state.error = e; state.ready = true; return null; }
  }

  async function signIn() {
    if (!cfg) {
      dialog('الحساب مش متوصّل لسه',
        'تسجيل الدخول محتاج مشروع فايربيز (مجاني، من غير بطاقة). لحد ما يتعمل، تقدّمك بيتحفظ على الجهاز ده بس.');
      return null;
    }
    var provider = new state.mod.auth.GoogleAuthProvider();
    var res = await state.mod.auth.signInWithPopup(state.auth, provider);
    var u = res.user;
    try {
      await state.mod.db.setDoc(
        state.mod.db.doc(state.db, 'users', u.uid),
        { displayName: u.displayName || '', lastSeen: state.mod.db.serverTimestamp(), firstSeen: state.mod.db.serverTimestamp() },
        { merge: true }
      );
    } catch (e) { /* rules may block; sign-in still succeeded */ }
    return u;
  }

  async function signOut() {
    if (state.auth) await state.mod.auth.signOut(state.auth);
    state.user = null; paint();
  }

  async function setProgress(key, value) {
    var all = readLocal();
    all[key] = value;
    writeLocal(all);
    if (cfg && state.user) {
      try {
        await state.mod.db.setDoc(
          state.mod.db.doc(state.db, 'progress', state.user.uid),
          { [key]: value, updatedAt: state.mod.db.serverTimestamp() },
          { merge: true }
        );
      } catch (e) {}
    }
  }

  async function getProgress() {
    var local = readLocal();
    if (cfg && state.user) {
      try {
        var snap = await state.mod.db.getDoc(state.mod.db.doc(state.db, 'progress', state.user.uid));
        if (snap.exists()) return Object.assign(local, snap.data());
      } catch (e) {}
    }
    return local;
  }

  function isOwner() {
    return !!(state.user && OWNERS.indexOf(state.user.uid) >= 0);
  }

  async function listSignups(limit) {
    if (!cfg) return { connected: false, rows: [] };
    if (!isOwner()) return { connected: true, allowed: false, rows: [] };
    try {
      var q = state.mod.db.query(
        state.mod.db.collection(state.db, 'users'),
        state.mod.db.orderBy('firstSeen', 'desc'),
        state.mod.db.limit(limit || 25)
      );
      var snap = await state.mod.db.getDocs(q);
      var rows = [];
      snap.forEach(function (d) {
        var v = d.data();
        rows.push({ name: v.displayName || '(بدون اسم)', firstSeen: v.firstSeen && v.firstSeen.toDate ? v.firstSeen.toDate().toISOString() : '' });
      });
      return { connected: true, allowed: true, rows: rows };
    } catch (e) {
      return { connected: true, allowed: true, rows: [], error: String(e && e.message || e) };
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-login]');
    if (!b) return;
    e.preventDefault();
    if (state.user) { signOut(); } else { location.href = 'signin.html'; }
  });

  window.SH = {
    init: init,
    firebase: function(){ return { app: state.app, auth: state.auth }; },
    appCheck: function(){ return state.appCheck || null; }, signIn: signIn, signOut: signOut,
    setProgress: setProgress, getProgress: getProgress,
    listSignups: listSignups, isOwner: isOwner,
    user: function () { return state.user; },
    configured: function () { return !!cfg; },
    dialog: dialog
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
