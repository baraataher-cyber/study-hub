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

  /* The hub and the app keep progress in two places. The app's marks (one key per
     file: "subject|L|lecture") are the record; everything else is derived from them,
     so no two surfaces can show different numbers. */
  var LS_MNU = 'mnu-hub-v1';
  function readMarksLocal() {
    try { var s = JSON.parse(localStorage.getItem(LS_MNU) || '{}'); return (s && s.marks) || {}; } catch (e) { return {}; }
  }
  function writeMarkLocal(key, on) {
    try {
      var s = JSON.parse(localStorage.getItem(LS_MNU) || '{}');
      s.marks = s.marks || {}; s.marks[key] = !!on;
      s.marksDirty = s.marksDirty || {}; s.marksDirty[key] = true;
      localStorage.setItem(LS_MNU, JSON.stringify(s));
    } catch (e) {}
  }
  function marksToProg(marks) {
    var out = {};
    Object.keys(marks || {}).forEach(function (k) {
      var m = /^([^|]+)\|L\|(\d+)$/.exec(k);
      /* a mark written under an older subject name still counts for the same lecture */
      var s = (window.SHL && SHL.sid) ? SHL.sid(m ? m[1] : '') : (m ? m[1] : '');
      if (m && marks[k] === true) out['prog.' + s + '.lecture' + m[2]] = true;
    });
    return out;
  }
  async function readMarks() {
    var local = readMarksLocal();
    if (cfg && state.user) {
      try {
        var snap = await state.mod.db.getDoc(state.mod.db.doc(state.db, 'mnuProgress', state.user.uid));
        if (snap.exists()) return Object.assign(local, snap.data().marks || {});
      } catch (e) {}
    }
    return local;
  }

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(LS_PROGRESS) || '{}'); } catch (e) { return {}; }
  }
  function writeLocal(obj) {
    try { localStorage.setItem(LS_PROGRESS, JSON.stringify(obj)); } catch (e) {}
  }

  function dialog(titleEn, titleAr, bodyEn, bodyAr) {
    var el = document.getElementById('sh-dialog');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sh-dialog';
      el.className = 'sh-dlg';
      el.innerHTML = '<div class="sh-dlg-card" role="dialog" aria-modal="true">' +
        '<h3 id="sh-d-title"></h3><p id="sh-d-body"></p>' +
        '<button id="sh-d-close" type="button"></button></div>';
      document.body.appendChild(el);
      el.addEventListener('click', function (e) { if (e.target === el || e.target.id === 'sh-d-close') el.remove(); });
    }
    var tEl = document.getElementById('sh-d-title'), bEl = document.getElementById('sh-d-body'), cEl = document.getElementById('sh-d-close');
    if (window.SHL) { SHL.set(tEl, titleEn, titleAr); SHL.set(bEl, bodyEn, bodyAr); SHL.set(cEl, 'OK', 'تمام'); }
    else { tEl.textContent = titleEn; bEl.textContent = bodyEn; cEl.textContent = 'OK'; }
    try { cEl.focus(); } catch (e) {}
  }

  // A link to the owner page, only for the owner's own account.
  function paintOwnerLink() {
    var tools = document.querySelector('.tools');
    if (!tools) return;
    var a = document.getElementById('owner-link');
    var owner = !!(state.user && OWNERS.indexOf(state.user.uid) >= 0);
    if (owner && !a) {
      a = document.createElement('a');
      a.id = 'owner-link';
      a.href = 'owner.html';
      a.className = 'login';
      tools.insertBefore(a, tools.firstChild);
    }
    if (!a) return;
    a.style.display = owner ? '' : 'none';
    if (owner) {
      if (window.SHL) SHL.set(a, 'Owner', 'المالك'); else a.textContent = 'Owner';
      a.setAttribute('aria-label', window.SHL ? SHL.t('Owner page', 'صفحة المالك') : 'Owner page');
    }
  }

  function paint() {
    paintOwnerLink();
    var btns = document.querySelectorAll('[data-login]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (state.user) {
        var name = (state.user.displayName || '').split(' ')[0];
        if (window.SHL) {
          b.innerHTML = '<span class="nt"></span>';
          b.firstChild.textContent = name || SHL.t('Your account', 'حسابك');
          b.setAttribute('aria-label', SHL.t('Your account', 'حسابك'));
        } else { b.textContent = name || 'Account'; }
      } else if (window.SHL) {
        SHL.set(b, b.getAttribute('data-label-en') || 'Sign in', b.getAttribute('data-label-ar') || 'تسجيل الدخول');
      } else {
        b.textContent = b.getAttribute('data-label') || 'Sign in';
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
      dialog('Account not connected yet', 'الحساب مش متوصّل لسه',
        'Signing in needs a Firebase project (free, no card). Until it is set up, your progress stays on this device only.',
        'تسجيل الدخول محتاج مشروع فايربيز (مجاني، من غير بطاقة). لحد ما يتعمل، تقدّمك بيتحفظ على الجهاز ده بس.');
      return null;
    }
    var provider = new state.mod.auth.GoogleAuthProvider();
    var res = await state.mod.auth.signInWithPopup(state.auth, provider);
    var u = res.user;
    try {
      var ref = state.mod.db.doc(state.db, 'users', u.uid);
      var snap = await state.mod.db.getDoc(ref);
      var patch = { displayName: u.displayName || '', lastSeen: state.mod.db.serverTimestamp() };
      if (!snap.exists() || !snap.data().firstSeen) patch.firstSeen = state.mod.db.serverTimestamp();
      await state.mod.db.setDoc(ref, patch, { merge: true });
    } catch (e) { /* rules may block; sign-in still succeeded */ }
    return u;
  }

  async function signOut() {
    if (state.auth) await state.mod.auth.signOut(state.auth);
    state.user = null; paint();
  }

  async function setProgress(key, value) {
    /* a lecture tick is written to the one record, then mirrored into the old key
       so a page that still asks for it keeps working */
    var mk = /^prog\.([^.]+)\.lecture(\d+)$/.exec(key);
    if (mk) {
      var mkey = ((window.SHL && SHL.sid) ? SHL.sid(mk[1]) : mk[1]) + '|L|' + mk[2];
      writeMarkLocal(mkey, !!value);
      if (cfg && state.user) {
        try {
          var marks = {}; marks[mkey] = !!value;
          await state.mod.db.setDoc(state.mod.db.doc(state.db, 'mnuProgress', state.user.uid), { marks: marks }, { merge: true });
        } catch (e) {}
      }
    }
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
        if (snap.exists()) local = Object.assign(local, snap.data());
      } catch (e) {}
    }
    /* the marks win: they are what the app counts and what every page now shows */
    return Object.assign({}, local, marksToProg(await readMarks()));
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

  // A study day is a day with at least one lecture marked. Kept on this device only.
  function dayKey(d){
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function markDay(){
    try {
      var k = 'studyhub.days.v1';
      var arr = JSON.parse(localStorage.getItem(k) || '[]');
      var t = dayKey(new Date());
      if (arr.indexOf(t) < 0) { arr.push(t); arr = arr.slice(-120); localStorage.setItem(k, JSON.stringify(arr)); }
    } catch (e) {}
  }
  function studyRun(n){
    n = n || 7;
    var arr = [];
    try { arr = JSON.parse(localStorage.getItem('studyhub.days.v1') || '[]'); } catch (e) {}
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var k = dayKey(d);
      out.push({ key: k, on: arr.indexOf(k) >= 0, today: i === 0 });
    }
    return out;
  }

  window.SH = {
    init: init,
    markDay: markDay, studyRun: studyRun,
    firebase: function(){ return { app: state.app, auth: state.auth }; },
    appCheck: function(){ return state.appCheck || null; }, signIn: signIn, signOut: signOut,
    setProgress: setProgress, getProgress: getProgress,
    marks: readMarks, marksToProg: marksToProg,
    listSignups: listSignups, isOwner: isOwner,
    user: function () { return state.user; },
    configured: function () { return !!cfg; },
    dialog: dialog
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
