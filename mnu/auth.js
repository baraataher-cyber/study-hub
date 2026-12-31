/* دافور Study Hub — student accounts (email + password) with progress saved to the account.
   Two modes:
     1. No window.FIREBASE_CONFIG -> the hub behaves exactly as before: progress on this device.
     2. Config present           -> create an account / sign in; progress loads and saves through
                                    Firestore, so it follows the student to any device.
   A visitor who is not signed in is never blocked and never prompted: the site works as it does now. */
(function () {
  "use strict";

  var cfg = window.FIREBASE_CONFIG || null;
  var OWNERS = window.MNU_OWNER_UIDS || [];
  var APPCHECK = window.MNU_APPCHECK_KEY || "";
  var SDK = "https://www.gstatic.com/firebasejs/11.8.0/";
  var LS_UID = "mnu-last-uid";

  var S = { user: null, auth: null, db: null, m: null, ready: false, error: null, timer: null, pending: null, appliedFor: null, mode: "in", busy: false, resolved: false, loaded: false, dirty: false, uid: null, approved: null, saveFailed: false, profile: { nameAr: "", nameEn: "" } };

  /* Two name fields, one rule: show the one that matches the interface language,
     otherwise show whichever exists. Never transliterate. */
  function nameFor(lang) {
    var p = S.profile || {}, u = S.user || {};
    var ar = String(p.nameAr || "").trim(), en = String(p.nameEn || "").trim();
    var dn = String(u.displayName || "").trim();
    if (lang === "ar") return ar || en || dn || String(u.email || "");
    return en || ar || dn || String(u.email || "");
  }
  function saveNames(patch) {
    var u = S.user;
    if (!u) return Promise.resolve(false);
    S.profile = { nameAr: patch.nameAr != null ? patch.nameAr : S.profile.nameAr, nameEn: patch.nameEn != null ? patch.nameEn : S.profile.nameEn };
    paintChip();
    if (!S.db) return Promise.resolve(true);
    var db = S.m.db;
    return db.setDoc(db.doc(S.db, "mnuUsers", u.uid), patch, { merge: true }).then(function () { return true; }).catch(function () { return false; });
  }

  /* A saved name must look like a real name: letters only, no links, no digits,
     and none of the crude words people type as a joke. Kept deliberately narrow so
     a real Egyptian name never trips it. */
  var BAD_WORDS = ["عنتيل", "شرموط", "شرموطه", "عرص", "خول", "قحبه", "متناك", "نيك", "زب", "طيز", "كس", "لبوه", "خرا", "زباله",
    "fuck", "fucking", "shit", "bitch", "dick", "pussy", "slut", "whore", "nigger", "faggot", "sex"];
  function flatName(s) {
    var t = String(s == null ? "" : s);
    if (t.normalize) { try { t = t.normalize("NFKC"); } catch (e) {} }
    return t.toLowerCase()
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
      .replace(/[\u0649\u064A]/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/\s+/g, " ").trim();
  }
  function nameOk(v) {
    var t = String(v == null ? "" : v).trim();
    if (!t) return false;
    if (t.length < 3 || t.length > 60) return false;
    if (!/[\u0621-\u064A]|[a-zA-Z]/.test(t)) return false;
    if (/[0-9]/.test(t)) return false;
    if (/https?:|www\.|@|\.com/i.test(t)) return false;
    var toks = flatName(t).split(" ").map(function (w) { return w.replace(/^ال/, ""); });
    for (var i = 0; i < toks.length; i++) {
      for (var j = 0; j < BAD_WORDS.length; j++) {
        if (toks[i] === BAD_WORDS[j]) return false;
      }
    }
    return true;
  }

  function isAr() { return document.documentElement.getAttribute("dir") === "rtl"; }
  function tr(en, ar) { return isAr() ? ar : en; }
  function $(id) { return document.getElementById(id); }

  /* ---------------- styles (injected; app.css stays untouched) ---------------- */
  var STYLE = [
    ".mnu-acct-btn{height:32px;padding:0 10px;border-radius:7px;border:1px solid var(--line);background:var(--card);display:flex;align-items:center;gap:6px;font-size:12px;color:var(--ink2);max-width:180px}",
    ".mnu-acct-btn:hover{color:var(--ink);background:var(--card3)}",
    ".mnu-acct-btn .av{width:20px;height:20px;border-radius:50%;background:var(--gsoft);color:var(--green);display:grid;place-items:center;font-size:12px;font-weight:600;flex:0 0 20px;text-transform:uppercase}",
    ".mnu-acct-btn .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".mnu-wrap{position:fixed;inset:0;background:rgba(16,18,22,.44);display:none;align-items:center;justify-content:center;padding:18px;z-index:120}",
    ".mnu-wrap.on{display:flex}",
    ".mnu-card{width:100%;max-width:396px;max-height:92vh;overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 14px 44px rgba(10,12,16,.26);padding:20px 20px 16px;position:relative;text-align:start}",
    ".mnu-card h3{font-size:15px;font-weight:600;margin:0 0 4px}",
    ".mnu-sub{font-size:11.5px;color:var(--muted);margin:0 0 14px;line-height:1.5}",
    ".mnu-x{position:absolute;top:8px;inset-inline-end:8px;width:44px;height:44px;border-radius:10px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font-size:20px;line-height:1;display:grid;place-items:center}",
    ".mnu-x:hover{background:var(--card3);color:var(--ink)}",
    ".mnu-tabs{display:flex;gap:6px;margin:0 0 14px;background:var(--card2);border:1px solid var(--line);border-radius:9px;padding:3px}",
    ".mnu-tabs button{flex:1;height:28px;border-radius:7px;font-size:11.5px;color:var(--muted)}",
    ".mnu-tabs button.on{background:var(--card);color:var(--ink);border:1px solid var(--line);font-weight:500}",
    ".mnu-f{display:flex;flex-direction:column;gap:10px}",
    ".mnu-f label{display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--muted)}",
    ".mnu-f input{height:34px;padding:0 10px;border-radius:8px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;font-size:12.5px}",
    ".mnu-f input:focus{outline:none;border-color:var(--gline);box-shadow:0 0 0 3px var(--gsoft)}",
    ".mnu-hide{display:none!important}",
    ".mnu-err{font-size:11.5px;color:#B4433B;min-height:15px;line-height:1.45}",
    "html[data-theme=dark] .mnu-err{color:#E39A93}",
    ".mnu-err.ok{color:var(--green)}",
    ".mnu-pw{position:relative;display:block}",
    ".mnu-pw input{padding-inline-end:64px}",
    ".mnu-eye{position:absolute;inset-inline-end:6px;top:50%;transform:translateY(-50%);font-size:10.5px;padding:4px 8px;border-radius:6px;border:1px solid var(--line);background:var(--card);color:var(--muted);cursor:pointer}",
    ".mnu-hint{font-size:10px;color:var(--faint);min-height:0}",
    ".mnu-fmsg{display:none;font-size:10.5px;color:#B4433B;line-height:1.35}",
    ".mnu-fmsg.on{display:block}",
    "html[data-theme=dark] .mnu-fmsg{color:#E39A93}",
    ".mnu-f input.mnu-bad{border-color:#B4433B;box-shadow:0 0 0 2px rgba(180,67,59,.12)}",
    ".mnu-go{height:36px;border-radius:9px;background:var(--green);color:#fff;font-size:12.5px;font-weight:500}",
    "html[data-theme=dark] .mnu-go{color:#10201A}",
    ".mnu-go[disabled]{opacity:.6}",
    ".mnu-note{font-size:10.5px;color:var(--faint);margin:12px 0 0;line-height:1.55}",
    ".mnu-who{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--line2);margin:14px 0 0;padding-top:12px;font-size:11px;color:var(--muted)}",
    ".mnu-out{border:1px solid var(--line);border-radius:7px;height:27px;padding:0 10px;font-size:11px;color:var(--ink2)}",
    ".mnu-out:hover{background:var(--card3);color:var(--ink)}",
    ".mnu-names{display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--line2);margin:14px 0 0;padding-top:12px}",
    ".mnu-names label{display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--muted)}",
    ".mnu-names input{height:32px;padding:0 10px;border-radius:8px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;font-size:12.5px}",
    ".mnu-names .mnu-out{align-self:flex-start;height:30px}",
    ".mnu-or{display:flex;align-items:center;gap:8px;margin:12px 0 10px;color:var(--faint);font-size:10.5px}",
    ".mnu-or::before,.mnu-or::after{content:\"\";flex:1;height:1px;background:var(--line2)}",
    ".mnu-g{width:100%;height:36px;border-radius:9px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font-size:12.5px;display:flex;align-items:center;justify-content:center;gap:8px}",
    ".mnu-g:hover{background:var(--card3)}",
    ".mnu-g[disabled]{opacity:.6}",
    ".mnu-g svg{width:15px;height:15px;flex:0 0 15px}",
    ".mnu-link{align-self:flex-start;font-size:11px;color:var(--muted);text-decoration:underline;background:none;border:0;padding:0;margin-top:2px}",
    ".mnu-link:hover{color:var(--ink)}",
    ".mnu-verify{display:flex;flex-direction:column;gap:8px;align-items:flex-start;border:1px solid var(--line);background:var(--card2);border-radius:9px;padding:10px;margin:12px 0 0;font-size:11px;color:var(--ink2);line-height:1.5}",
    ".mnu-save{position:fixed;left:12px;right:12px;bottom:12px;z-index:9000;margin:0 auto;max-width:520px;padding:11px 14px;border-radius:10px;background:#7a2f22;color:#fff;font-size:12px;line-height:1.6;box-shadow:0 8px 24px rgba(0,0,0,.28)}",
    "@media(min-width:768px){.mnu-save{left:auto;right:20px;bottom:20px;max-width:420px}}"
  ].join("");
  function injectCss() {
    if ($("mnuAcctCss")) return;
    var s = document.createElement("style");
    s.id = "mnuAcctCss";
    s.textContent = STYLE;
    document.head.appendChild(s);
  }

  /* ---------------- dialog ---------------- */
  function buildDialog() {
    if ($("mnuAcctWrap")) return;
    var w = document.createElement("div");
    w.id = "mnuAcctWrap";
    w.className = "mnu-wrap";
    w.innerHTML =
      '<div class="mnu-card" role="dialog" aria-modal="true" aria-labelledby="mnuTitle">' +
        '<button class="mnu-x" id="mnuClose" aria-label="إغلاق">&times;</button>' +
        '<h3 id="mnuTitle"></h3>' +
        '<p class="mnu-sub" id="mnuSub"></p>' +
        '<div class="mnu-tabs"><button type="button" id="mnuTabIn"></button><button type="button" id="mnuTabUp"></button></div>' +
        '<form class="mnu-f" id="mnuForm" novalidate>' +
          '<label id="mnuNameL">' + tr("Your name", "اسمك") + '<input id="mnuName" type="text" autocomplete="name"><span class="mnu-fmsg" id="mnuNameMsg" aria-live="polite"></span></label>' +
          '<label>' + tr("Email", "الإيميل") + '<input id="mnuEmail" type="email" autocomplete="email" inputmode="email"><span class="mnu-fmsg" id="mnuEmailMsg" aria-live="polite"></span></label>' +
          '<label id="mnuPassL">' + tr("Password", "كلمة السر") + '<span class="mnu-pw"><input id="mnuPass" type="password" autocomplete="current-password">' +
            '<button type="button" class="mnu-eye" id="mnuEye" aria-label="' + tr("Show password", "إظهار كلمة السر") + '">' + tr("Show", "إظهار") + '</button></span>' +
            '<span class="mnu-hint" id="mnuPassHint"></span><span class="mnu-fmsg" id="mnuPassMsg" aria-live="polite"></span></label>' +
          '<label class="mnu-hide" id="mnuPass2L">' + tr("Repeat the password", "كرّر كلمة السر") + '<input id="mnuPass2" type="password" autocomplete="new-password"><span class="mnu-fmsg" id="mnuPass2Msg" aria-live="polite"></span></label>' +
          '<div class="mnu-err" id="mnuErr" role="alert"></div>' +
          '<button type="submit" class="mnu-go" id="mnuGo"></button>' +
          '<button type="button" class="mnu-link" id="mnuForgot"></button>' +
          '<button type="button" class="mnu-link mnu-hide" id="mnuBack">' + tr("Back to sign in", "رجوع لتسجيل الدخول") + '</button>' +
        '</form>' +

        '<div class="mnu-or" id="mnuOr"></div>' +
        '<button type="button" class="mnu-g" id="mnuGoogle">' +
          '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-2.8-.4-4.1H24v8.5h12.5c-.3 2.1-1.6 5.2-4.6 7.3l7.5 5.8c4.5-4.1 6.7-10.1 6.7-17.5z"/><path fill="#FBBC05" d="M10.4 28.7A14.6 14.6 0 0 1 9.6 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.8-5.9l-7.5-5.8c-2 1.4-4.8 2.4-8.3 2.4-6.3 0-11.7-3.7-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/></svg>' +
          '<span id="mnuGoogleTxt"></span>' +
        '</button>' +
        '<div class="mnu-names mnu-hide" id="mnuNames">' +
          '<label>' + tr("Name in Arabic", "الاسم بالعربي") + '<input id="mnuNameAr" type="text" autocomplete="off" dir="rtl"></label>' +
          '<label>' + tr("Name in English", "الاسم بالإنجليزي") + '<input id="mnuNameEn" type="text" autocomplete="off" dir="ltr"></label>' +
          '<button type="button" class="mnu-out" id="mnuSaveNames">' + tr("Save names", "حفظ الأسماء") + '</button>' +
        '</div>' +
        '<p class="mnu-note" id="mnuNote"></p>' +
        '<div class="mnu-who mnu-hide" id="mnuWho"><span id="mnuWhoTxt"></span><button type="button" class="mnu-out" id="mnuSignOut"></button></div>' +
      '</div>';
    document.body.appendChild(w);
    w.addEventListener("click", function (e) { if (e.target === w) close(); });
    $("mnuClose").onclick = close;
    $("mnuTabIn").onclick = function () { setMode("in"); };
    $("mnuTabUp").onclick = function () { setMode("up"); };
    $("mnuForm").onsubmit = submit;
    wireInline();
    $("mnuSignOut").onclick = function () { signOut(); };
    $("mnuGoogle").onclick = doGoogle;
    $("mnuForgot").onclick = function () { setMode("reset"); if ($("mnuEmail")) $("mnuEmail").focus(); };
    $("mnuBack").onclick = function () { setMode("in"); };
    $("mnuEye").onclick = function () {
      var el = $("mnuPass"), on = el.type === "password";
      el.type = on ? "text" : "password";
      $("mnuEye").textContent = on ? tr("Hide", "إخفاء") : tr("Show", "إظهار");
      $("mnuEye").setAttribute("aria-label", on ? tr("Hide password", "إخفاء كلمة السر") : tr("Show password", "إظهار كلمة السر"));
      el.focus();
    };
    buildNameStep();
    $("mnuSaveNames").onclick = function () {
      var ar = ($("mnuNameAr").value || "").trim(), en = ($("mnuNameEn").value || "").trim();
      if ((ar && !nameOk(ar)) || (en && !nameOk(en))) {
        var n0 = $("mnuNote");
        if (n0) n0.textContent = tr("Write your real name — that one is not accepted.", "اكتب اسمك الحقيقي، الاسم ده مش مقبول.");
        return;
      }
      saveNames({ nameAr: ar, nameEn: en }).then(function (ok) {
        paint();
        var n = $("mnuNote");
        if (n) n.textContent = ok ? tr("Names saved.", "الأسماء اتحفظت.") : tr("Could not save the names.", "مش عارف أحفظ الأسماء دلوقتي.");
      });
    };
  }

  function setMode(m) {
    S.mode = m;
    var up = m === "up", rs = m === "reset";
    $("mnuTabIn").className = up ? "" : "on";
    $("mnuTabUp").className = up ? "on" : "";
    $("mnuNameL").className = up ? "" : "mnu-hide";
    if ($("mnuPass2L")) $("mnuPass2L").className = up ? "" : "mnu-hide";
    if ($("mnuPassL")) $("mnuPassL").className = rs ? "mnu-hide" : "";
    if ($("mnuPassHint")) $("mnuPassHint").textContent = up ? tr("At least 6 characters.", "6 حروف على الأقل.") : "";
    if ($("mnuForgot")) $("mnuForgot").className = up ? "mnu-link mnu-hide" : "mnu-link";
    if ($("mnuBack")) $("mnuBack").className = rs ? "mnu-link" : "mnu-link mnu-hide";
    if ($("mnuOr")) $("mnuOr").className = rs ? "mnu-or mnu-hide" : "mnu-or";
    if ($("mnuGoogle")) $("mnuGoogle").className = rs ? "mnu-g mnu-hide" : "mnu-g";
    $("mnuGo").textContent = rs ? tr("Send the reset link", "ابعت رابط التغيير") : up ? tr("Create account", "اعمل حساب") : tr("Sign in", "تسجيل الدخول");
    $("mnuPass").setAttribute("autocomplete", up ? "new-password" : "current-password");
    $("mnuTitle").textContent = rs ? tr("Reset your password", "تغيير كلمة السر") : tr("Your account", "حسابك");
    $("mnuSub").textContent = rs
      ? tr("Type the email on the account and we send you a link to set a new password.", "اكتب الإيميل اللي على الحساب وهنبعتلك رابط تعمل بيه كلمة سر جديدة.")
      : tr("Sign in so your ticks and progress load on any device.", "سجّل دخول عشان تقدّمك يتحمّل على أي جهاز تفتح منه.");
    $("mnuErr").textContent = "";
    markBad(null);
    ["mnuNameMsg", "mnuEmailMsg", "mnuPassMsg", "mnuPass2Msg"].forEach(function (k) { fmsg(k, ""); });
  }
  /* inline, per-field messages: a student sees what is wrong under the field
     he just left, not one line at the bottom of the form */
  function fmsg(id, text) {
    var el = $(id);
    if (!el) return;
    el.textContent = text || "";
    el.className = "mnu-fmsg" + (text ? " on" : "");
  }
  function checkField(which) {
    var up = S.mode === "up";
    if (which === "email") {
      var v = ($("mnuEmail") ? $("mnuEmail").value || "" : "").trim();
      if (!v) { fmsg("mnuEmailMsg", tr("Type your email.", "اكتب الإيميل.")); return false; }
      if (!emailOk(v)) { fmsg("mnuEmailMsg", tr("That is not a full address - it needs an @ and a dot after it.", "ده مش إيميل كامل، لازم فيه @ ونقطة بعده.")); return false; }
      fmsg("mnuEmailMsg", ""); return true;
    }
    if (which === "name") {
      if (!up) return true;
      var n = ($("mnuName") ? $("mnuName").value || "" : "").trim();
      if (!n) { fmsg("mnuNameMsg", tr("Write your name.", "اكتب اسمك.")); return false; }
      if (!nameOk(n)) { fmsg("mnuNameMsg", tr("Write your real name - that one is not accepted.", "اكتب اسمك الحقيقي، الاسم ده مش مقبول.")); return false; }
      fmsg("mnuNameMsg", ""); return true;
    }
    if (which === "pass") {
      if (!up) return true;
      var p = $("mnuPass") ? $("mnuPass").value || "" : "";
      if (!p) { fmsg("mnuPassMsg", tr("Type a password.", "اكتب كلمة سر.")); return false; }
      if (p.length < 6) { fmsg("mnuPassMsg", tr("At least 6 characters.", "6 حروف على الأقل.")); return false; }
      fmsg("mnuPassMsg", ""); return true;
    }
    if (which === "pass2") {
      if (!up) return true;
      var a = $("mnuPass") ? $("mnuPass").value || "" : "";
      var b = $("mnuPass2") ? $("mnuPass2").value || "" : "";
      if (b && a !== b) { fmsg("mnuPass2Msg", tr("The two passwords do not match.", "كلمتين السر مش زي بعض.")); return false; }
      fmsg("mnuPass2Msg", ""); return true;
    }
    return true;
  }
  function wireInline() {
    [["mnuEmail", "email", "mnuEmailMsg"], ["mnuName", "name", "mnuNameMsg"], ["mnuPass", "pass", "mnuPassMsg"], ["mnuPass2", "pass2", "mnuPass2Msg"]].forEach(function (p) {
      var el = $(p[0]);
      if (!el || el.getAttribute("data-inline") === "1") return;
      el.setAttribute("data-inline", "1");
      el.addEventListener("blur", function () { checkField(p[1]); });
      el.addEventListener("input", function () { fmsg(p[2], ""); if (p[1] === "pass") fmsg("mnuPass2Msg", ""); });
    });
  }
  function markBad(id) {
    ["mnuName", "mnuEmail", "mnuPass", "mnuPass2"].forEach(function (k) {
      var el = $(k);
      if (el) el.className = el.className.replace(/ ?mnu-bad/g, "");
    });
    if (id && $(id)) $(id).className += " mnu-bad";
  }

  function fillTexts() {
    if (!$("mnuAcctWrap")) return;
    $("mnuTitle").textContent = tr("Your account", "حسابك");
    $("mnuSub").textContent = tr("Sign in so your ticks and progress load on any device.", "سجّل دخول عشان تقدّمك يتحمّل على أي جهاز تفتح منه.");
    $("mnuTabIn").textContent = tr("Sign in", "دخول");
    $("mnuTabUp").textContent = tr("Create account", "حساب جديد");
    $("mnuNote").textContent = tr("You can keep studying without an account — progress then stays on this device only.", "تقدر تذاكر من غير حساب عادي — بس التقدّم وقتها بيتحفظ على الجهاز ده بس.");
    $("mnuSignOut").textContent = tr("Sign out", "خروج");
    $("mnuOr").textContent = tr("or", "أو");
    $("mnuGoogleTxt").textContent = tr("Continue with Google", "المتابعة بجوجل");
    $("mnuForgot").textContent = tr("Forgot your password?", "نسيت كلمة السر؟");
    setMode(S.mode);
  }

  function open() {
    injectCss();
    buildDialog();
    if (!dlgPushed) { try { history.pushState({ mnuDlg: 1 }, ""); dlgPushed = true; } catch (e) {} }
    fillTexts();
    var u = S.user;
    $("mnuForm").className = u ? "mnu-f mnu-hide" : "mnu-f";
    document.querySelector(".mnu-tabs").className = u ? "mnu-tabs mnu-hide" : "mnu-tabs";
    $("mnuOr").className = u ? "mnu-or mnu-hide" : "mnu-or";
    $("mnuGoogle").className = u ? "mnu-g mnu-hide" : "mnu-g";
    $("mnuSub").className = u ? "mnu-sub mnu-hide" : "mnu-sub";
    $("mnuWho").className = u ? "mnu-who" : "mnu-who mnu-hide";
    var nw = $("mnuNames");
    if (nw) {
      nw.className = u ? "mnu-names" : "mnu-names mnu-hide";
      if (u) { $("mnuNameAr").value = (S.profile.nameAr || ""); $("mnuNameEn").value = (S.profile.nameEn || ""); }
    }
    if (u) {
      $("mnuWhoTxt").textContent = tr("Signed in as ", "مسجّل دخول باسم ") + (nameFor(isAr() ? "ar" : "en") || u.email || "");
      if (isOwner()) {
        $("mnuNote").innerHTML = tr("You are the hub owner: ", "أنت مالك الهب: ") +
          '<a href="owner.html" style="color:var(--green);text-decoration:underline">' +
          tr("the owner page lists every account and its progress", "صفحة المالك بتعرض كل الحسابات وتقدّمها") + "</a>.";
      } else {
        $("mnuNote").textContent = tr("Your progress is saved to this account.", "تقدّمك محفوظ على الحساب ده.");
      }
    }
    $("mnuErr").textContent = "";
    $("mnuForgot").className = u ? "mnu-link mnu-hide" : "mnu-link";
    $("mnuAcctWrap").className = "mnu-wrap on";
    if (!u) setTimeout(function () { var f = $("mnuEmail"); if (f) f.focus(); }, 40);
  }
  var dlgPushed = false;
  function close(keepEntry) {
    if ($("mnuAcctWrap")) $("mnuAcctWrap").className = "mnu-wrap";
    if (dlgPushed) { dlgPushed = false; if (!keepEntry) { try { history.back(); } catch (e) {} } }
  }
  window.addEventListener("popstate", function () { if (dlgPushed) close(true); });

  function msg(e) {
    var c = (e && e.code) || "";
    var map = {
      "auth/invalid-email": ["That email address does not look right.", "الإيميل ده مش شكله صح."],
      "auth/missing-email": ["Type your email first.", "اكتب الإيميل الأول."],
      "auth/user-not-found": ["No account with that email and password.", "مفيش حساب بالإيميل وكلمة السر دول."],
      "auth/wrong-password": ["No account with that email and password.", "مفيش حساب بالإيميل وكلمة السر دول."],
      "auth/invalid-credential": ["No account with that email and password.", "مفيش حساب بالإيميل وكلمة السر دول."],
      "auth/invalid-login-credentials": ["No account with that email and password.", "مفيش حساب بالإيميل وكلمة السر دول."],
      "auth/email-already-in-use": ["There is already an account with this email. Sign in instead.", "فيه حساب بالإيميل ده بالفعل. سجّل دخول بدل كده."],
      "auth/weak-password": ["Use at least 6 characters for the password.", "كلمة السر لازم 6 حروف على الأقل."],
      "auth/missing-password": ["Type your password.", "اكتب كلمة السر."],
      "auth/too-many-requests": ["Too many tries. Wait a minute, then try again.", "محاولات كتير. استنى دقيقة وجرب تاني."],
      "auth/network-request-failed": ["Network problem. Check the connection and try again.", "مشكلة في الشبكة. اتأكد من الاتصال وجرب تاني."],
      "auth/operation-not-allowed": ["This sign-in method is not switched on for this project yet.", "طريقة الدخول دي لسه مش مفعّلة في المشروع."],
      "auth/unauthorized-domain": ["This address is not allowed for sign-in yet.", "العنوان ده لسه مش مسموح بيه لتسجيل الدخول."],
      "auth/popup-blocked": ["The browser blocked the Google window. Allow pop-ups and try again.", "المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة وجرب تاني."],
      "auth/popup-closed-by-user": ["The Google window was closed before finishing.", "نافذة جوجل اتقفلت قبل ما تخلص."],
      "auth/cancelled-popup-request": ["Another Google window is already open.", "فيه نافذة جوجل مفتوحة بالفعل."],
      "auth/account-exists-with-different-credential": ["There is already an account with this email. Sign in with your email and password instead.", "فيه حساب بالإيميل ده بالفعل. سجّل دخول بالإيميل وكلمة السر."],
      "auth/credential-already-in-use": ["This Google account is already used for another sign-in.", "حساب جوجل ده مستخدم بالفعل."]
    };
    var pair = map[c];
    if (pair) return tr(pair[0], pair[1]);
    return (e && e.message) ? e.message : tr("Something went wrong. Try again.", "حصلت مشكلة. جرب تاني.");
  }

  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "")); }
  async function submit(ev) {
    ev.preventDefault();
    if (S.busy) return;
    var email = ($("mnuEmail").value || "").trim();
    var pass = $("mnuPass").value || "";
    var pass2 = $("mnuPass2") ? $("mnuPass2").value || "" : "";
    var name = ($("mnuName").value || "").trim();
    var up = S.mode === "up", rs = S.mode === "reset";
    ["mnuNameMsg", "mnuEmailMsg", "mnuPassMsg", "mnuPass2Msg"].forEach(function (k) { fmsg(k, ""); });
    $("mnuErr").textContent = ""; $("mnuErr").className = "mnu-err";
    if (!email) { markBad("mnuEmail"); fmsg("mnuEmailMsg", tr("Type your email.", "اكتب الإيميل.")); $("mnuEmail").focus(); return; }
    if (!emailOk(email)) { markBad("mnuEmail"); fmsg("mnuEmailMsg", tr("That email is not a valid address — it needs an @ and a dot.", "الإيميل ده مش صحيح — لازم فيه @ ونقطة بعده.")); $("mnuEmail").focus(); return; }
    if (rs) {
      S.busy = true; $("mnuGo").disabled = true; $("mnuErr").textContent = "";
      try {
        await sendReset(email);
        $("mnuErr").textContent = tr("Reset link sent to " + email + ". Check your inbox.", "بعتنا رابط تغيير كلمة السر على " + email + ". بص في الإنبوكس.");
        $("mnuErr").className = "mnu-err ok";
      } catch (e) { $("mnuErr").className = "mnu-err"; $("mnuErr").textContent = msg(e); }
      S.busy = false; $("mnuGo").disabled = false;
      return;
    }
    if (up && !name) { markBad("mnuName"); fmsg("mnuNameMsg", tr("Write your name — the account is saved with it.", "اكتب اسمك — الحساب بيتحفظ بيه.")); $("mnuName").focus(); return; }
    if (up && name && !nameOk(name)) { markBad("mnuName"); fmsg("mnuNameMsg", tr("Write your real name — that one is not accepted.", "اكتب اسمك الحقيقي، الاسم ده مش مقبول.")); $("mnuName").focus(); return; }
    if (!pass) { markBad("mnuPass"); fmsg("mnuPassMsg", tr("Type your password.", "اكتب كلمة السر.")); $("mnuPass").focus(); return; }
    if (up && pass.length < 6) { markBad("mnuPass"); fmsg("mnuPassMsg", tr("The password needs at least 6 characters.", "كلمة السر لازم 6 حروف على الأقل.")); $("mnuPass").focus(); return; }
    if (up && pass !== pass2) { markBad("mnuPass2"); fmsg("mnuPass2Msg", tr("The two passwords do not match.", "كلمتين السر مش زي بعض.")); $("mnuPass2").focus(); return; }
    markBad(null);
    S.busy = true;
    $("mnuGo").disabled = true;
    $("mnuErr").textContent = "";
    try {
      var a = S.m.auth;
      if (S.mode === "up") {
        var cred = await a.createUserWithEmailAndPassword(S.auth, email, pass);
        /* A real mailbox behind the address, so a throwaway signup costs something.
           Not enforced on the page: a student whose mail is slow still gets in, the
           owner gate is what actually decides who is in. */
        try { if (cred && cred.user && a.sendEmailVerification) await a.sendEmailVerification(cred.user); } catch (e2) {}
        if (name && cred && cred.user) {
          try { await a.updateProfile(cred.user, { displayName: name }); } catch (e1) {}
          S.user = cred.user;
          await saveNames(isAr() ? { nameAr: name } : { nameEn: name });
          paint();
        }
      } else {
        await a.signInWithEmailAndPassword(S.auth, email, pass);
      }
      $("mnuPass").value = "";
      setTimeout(close, 350);
    } catch (e) {
      $("mnuErr").textContent = msg(e);
    }
    S.busy = false;
    $("mnuGo").disabled = false;
  }

  /* ---------------- Google sign-in ---------------- */
  async function doGoogle() {
    if (S.busy) return;
    if (!S.m || !S.auth) {
      if ($("mnuErr")) $("mnuErr").textContent = tr("Sign-in is not available right now.", "تسجيل الدخول مش متاح دلوقتي.");
      return;
    }
    S.busy = true;
    var g = $("mnuGoogle");
    if (g) g.disabled = true;
    if ($("mnuErr")) $("mnuErr").textContent = "";
    try {
      await signInGoogle();
      close();
    } catch (e) {
      if ($("mnuErr")) $("mnuErr").textContent = msg(e);
    }
    S.busy = false;
    if (g) g.disabled = false;
  }

  /* ---------------- name step: shown once the student is signed in and has no name yet ---------------- */
  function buildNameStep() {
    if ($("mnuNameWrap")) return;
    var w = document.createElement("div");
    w.id = "mnuNameWrap";
    w.className = "mnu-wrap";
    w.innerHTML =
      '<div class="mnu-card" role="dialog" aria-modal="true" aria-labelledby="mnuStepTitle">' +
        '<button class="mnu-x" id="mnuStepClose" aria-label="إغلاق">&times;</button>' +
        '<h3 id="mnuStepTitle"></h3>' +
        '<p class="mnu-sub" id="mnuStepSub"></p>' +
        '<div class="mnu-f">' +
          '<label id="mnuStepArL"></label>' +
          '<label id="mnuStepEnL"></label>' +
          '<div class="mnu-err" id="mnuStepErr" role="alert"></div>' +
          '<button type="button" class="mnu-go" id="mnuStepSave"></button>' +
        '</div>' +
        '<p class="mnu-note" id="mnuStepNote"></p>' +
      '</div>';
    document.body.appendChild(w);
    w.addEventListener("click", function (e) { if (e.target === w) closeNameStep(); });
    $("mnuStepClose").onclick = closeNameStep;
    $("mnuStepSave").onclick = saveStep;
  }

  function hasName() {
    var p = S.profile || {};
    return !!(String(p.nameAr || "").trim() || String(p.nameEn || "").trim());
  }

  function openNameStep() {
    if (!S.user || hasName()) return;
    injectCss();
    buildNameStep();
    $("mnuStepTitle").textContent = tr("Your name", "اسمك");
    $("mnuStepSub").textContent = tr(
      "Write your real name in Arabic and English, so the site knows what to call you.",
      "اكتب اسمك الحقيقي بالعربي والإنجليزي، عشان الموقع يعرف يناديك بيه.");
    $("mnuStepArL").innerHTML = tr("Your real name in Arabic", "اسمك الحقيقي بالعربي") + '<input id="mnuStepAr" type="text" dir="rtl" autocomplete="off">';
    $("mnuStepEnL").innerHTML = tr("Your real name in English", "اسمك الحقيقي بالإنجليزي") + '<input id="mnuStepEn" type="text" dir="ltr" autocomplete="off">';
    $("mnuStepSave").textContent = tr("Save my name", "احفظ اسمي");
    $("mnuStepNote").textContent = tr("You can change it later from the account button.", "تقدر تعدّله بعدين من زرار الحساب.");
    $("mnuStepErr").textContent = "";
    $("mnuStepAr").value = (S.profile.nameAr || "");
    $("mnuStepEn").value = (S.profile.nameEn || "");
    if (!S.profile.nameEn && S.user.displayName) $("mnuStepEn").value = String(S.user.displayName).trim();
    $("mnuNameWrap").className = "mnu-wrap on";
    setTimeout(function () { var f = $("mnuStepAr"); if (f) f.focus(); }, 60);
  }

  function closeNameStep() {
    if ($("mnuNameWrap")) $("mnuNameWrap").className = "mnu-wrap";
  }

  function maybeNameStep() {
    if (!S.user || hasName()) return;
    openNameStep();
  }

  function saveStep() {
    var ar = ($("mnuStepAr").value || "").trim(), en = ($("mnuStepEn").value || "").trim();
    if (!ar && !en) { $("mnuStepErr").textContent = tr("Write your name first.", "اكتب اسمك الأول."); return; }
    if ((ar && !nameOk(ar)) || (en && !nameOk(en))) { $("mnuStepErr").textContent = tr("Write your real name — that one is not accepted.", "اكتب اسمك الحقيقي، الاسم ده مش مقبول."); return; }
    $("mnuStepSave").disabled = true;
    saveNames({ nameAr: ar, nameEn: en }).then(function (ok) {
      $("mnuStepSave").disabled = false;
      if (!ok) { $("mnuStepErr").textContent = tr("Could not save the name. Try again.", "مش عارف أحفظ الاسم. جرب تاني."); return; }
      closeNameStep();
      try { window.dispatchEvent(new Event("hashchange")); } catch (e) {}
    });
  }

  /* ---------------- chip in the top bar ---------------- */
  function paintChip() {
    var b = $("acctBtn");
    if (!b) return;
    injectCss();
    var u = S.user;
    if (u) {
      var nm = nameFor(isAr() ? "ar" : "en") || u.email || "?";
      b.innerHTML = '<span class="av"></span><span class="nm" dir="auto"></span>';
      b.firstChild.textContent = (nm || "?").trim().charAt(0);
      /* the name keeps its own direction inside the Arabic row, so a Latin name
         cannot swap sides with the avatar letter */
      var nmEl = document.createElement("bdi");
      nmEl.setAttribute("dir", "auto");
      nmEl.textContent = nm.split(" ")[0];
      b.lastChild.appendChild(nmEl);
      b.setAttribute("aria-label", tr("Your account", "حسابك") + ": " + nm);
    } else {
      b.innerHTML = '<span class="nm"></span>';
      b.firstChild.textContent = tr("Sign in", "دخول");
      b.setAttribute("aria-label", tr("Sign in", "تسجيل الدخول"));
    }
  }
  function paint() {
    if (typeof window.MNU_RENDER_TOPBAR === "function") { try { window.MNU_RENDER_TOPBAR(); } catch (e) {} }
    if (typeof window.MNU_PROGRESS_RERENDER === "function") { try { window.MNU_PROGRESS_RERENDER(); } catch (e) {} }
    paintChip();
    if (typeof window.MNU_OWNER_PAINT === "function") { try { window.MNU_OWNER_PAINT(); } catch (e) {} }
    if ($("mnuAcctWrap") && $("mnuAcctWrap").className.indexOf("on") >= 0) open();
  }

  /* ---------------- firebase ---------------- */
  async function boot() {
    injectCss();
    paint();
    if (!cfg) { S.ready = true; S.resolved = true; return; }
    try {
      var appMod = await import(SDK + "firebase-app.js");
      var authMod = await import(SDK + "firebase-auth.js");
      var dbMod = await import(SDK + "firebase-firestore.js");
      var app = appMod.initializeApp(cfg);
      if (APPCHECK) {
        try {
          var acMod = await import(SDK + "firebase-app-check.js");
          acMod.initializeAppCheck(app, { provider: new acMod.ReCaptchaEnterpriseProvider(APPCHECK), isTokenAutoRefreshEnabled: true });
        } catch (e0) {}
      }
      S.m = { auth: authMod, db: dbMod };
      S.auth = authMod.getAuth(app);
      S.db = dbMod.getFirestore(app);
      authMod.onAuthStateChanged(S.auth, onUser);
      S.ready = true;
    } catch (e) {
      S.error = e;
      S.ready = true;
      S.resolved = true;
    }
  }

  function notifySeats() {
    if (typeof window.MNU_SEATS_AUTH_CHANGED === "function") {
      window.MNU_SEATS_AUTH_CHANGED(S.user ? S.user.uid : null);
    }
  }

  function onUser(u) {
    S.resolved = true;
    var was = S.user;
    S.user = u || null;
    paint();
    if (!was || !u || was.uid !== u.uid) { S.loaded = false; S.uid = null; S.approved = null; }
    if (!u) { S.appliedFor = null; notifySeats(); return; }
    if (was && was.uid !== u.uid) S.appliedFor = null;
    if (!was) {
      var prevUid = null;
      try { prevUid = localStorage.getItem(LS_UID); } catch (e) {}
      if (prevUid && prevUid !== u.uid) {
        try { if (typeof window.MNU_RESET_LOCAL_KEEP_UI === "function") window.MNU_RESET_LOCAL_KEEP_UI(); } catch (e) {}
      }
    }
    notifySeats();
    ensureProfile(u);
    var lastUid = null;
    try { lastUid = localStorage.getItem(LS_UID); } catch (e) {}
    // Ticks on this device belong to the account that was last used here. If a
    // different student signs in, this device's ticks are not his: replace them.
    var foreign = !!(lastUid && lastUid !== u.uid);
    /* Nothing is written until the account has actually been read: no save may run
       against a state this device has not seen. A failed read is not an empty
       account, so it is retried rather than treated as "nothing there". */
    var tries = 0;
    (function read() {
      loadProgress(u.uid).then(function (res) {
        /* a read started for another account is discarded, whatever it found */
        if (!res || res.uid !== u.uid) return;
        if (!S.user || S.user.uid !== u.uid) return;
        if (S.appliedFor === u.uid) return;
        if (!res.ok) {
          if (tries++ < 3) { setTimeout(read, 1200 * tries); return; }
          return;
        }
        S.appliedFor = u.uid;
        S.uid = u.uid;
        S.loaded = true;
        var d = res.data || {};
        S.base = {
          done: d.done || {},
          labCodes: d.labCodes || {},
          labLang: d.labLang || "",
          lastSubject: d.lastSubject || "",
          marks: d.marks || {}
        };
        try { localStorage.setItem(LS_UID, u.uid); } catch (e) {}
        if (foreign) { applyCloud(res.data || {}, true); pushAll(); return; }
        if (!res.data) { pushAll(); return; }
        applyCloud(res.data, false);
        flushNow();
      });
    })();
  }

  function applyCloud(p, replace) {
    var run = function () {
      if (typeof window.MNU_APPLY_PROGRESS === "function") window.MNU_APPLY_PROGRESS(p, !!replace);
      else setTimeout(run, 500);
    };
    run();
  }
  function pushAll() {
    if (!S.loaded || !S.user) return;
    var snap = (typeof window.MNU_PROGRESS_SNAPSHOT === "function") ? window.MNU_PROGRESS_SNAPSHOT() : null;
    if (snap) write(snap, S.user.uid, true);
  }

  function ensureProfile(u) {
    if (!S.db) return;
    var db = S.m.db;
    var ref = db.doc(S.db, "mnuUsers", u.uid);
    db.getDoc(ref).then(function (snap) {
      var cur = snap.exists() ? (snap.data() || {}) : {};
      S.profile = { nameAr: String(cur.nameAr || "").trim(), nameEn: String(cur.nameEn || "").trim() };
      /* The owner lets a new account in by setting ok on this document; the rules
         refuse the board and the XP record to anyone without it. Read here, from
         the document this call already fetches, so no extra read is spent. */
      S.approved = snap.exists() && cur.ok === true;
      try { document.dispatchEvent(new CustomEvent("mnu:approval", { detail: { approved: S.approved } })); } catch (e) {}
      paint();
      if (!hasName()) setTimeout(maybeNameStep, 250);
      var rawName = String(u.displayName || cur.name || "").trim().slice(0, 60);
      var patch = {
        name: nameOk(rawName) ? rawName : "",
        lastSeen: db.serverTimestamp()
      };
      /* email is written once, at account creation; after that it is Firebase's field,
         so a student cannot rewrite it later (and the rules can forbid it). */
      if (!snap.exists()) patch.email = u.email || "";
      if (!snap.exists()) patch.createdAt = db.serverTimestamp();
      return db.setDoc(ref, patch, { merge: true });
    }).catch(function () {
      /* a read that fails is not an empty account. The page is told, so it can say
         it in words instead of showing a panel with nothing in it. */
      S.profileErr = true;
      window.MNU_PROFILE_ERR = { uid: u.uid, at: Date.now() };
      try { document.dispatchEvent(new CustomEvent("mnu:profile-error", { detail: { uid: u.uid } })); } catch (e) {}
    });
  }

  function loadProgress(uid) {
    if (!S.db || !S.user || !uid) return Promise.resolve({ ok: false });
    var db = S.m.db;
    return db.getDoc(db.doc(S.db, "mnuProgress", uid)).then(function (snap) {
      return { ok: true, uid: uid, data: snap.exists() ? snap.data() : null };
    }).catch(function () { return { ok: false, uid: uid }; });
  }

  /* One write per save. Only the marks this device changed go up, each one carrying its
     value (true done, false not done), so a merge can set a key and can never remove one
     or empty the map. Nothing is written before the account has been read, and a write
     belongs to the account it was taken for. */
  function same(a, b) { try { return JSON.stringify(a || null) === JSON.stringify(b || null); } catch (e) { return false; } }

  function write(snap, uid, all) {
    if (!S.db || !S.user || !snap) return;
    if (!S.loaded || S.uid !== uid || S.user.uid !== uid) return;
    var db = S.m.db;
    var live = snap.marks || {};
    var dirty = all ? live : (snap.marksDirty || {});
    var sent = null;
    var keys = Object.keys(dirty || {});
    if (keys.length) {
      sent = {};
      keys.forEach(function (k) { sent[k] = live[k] === true; });
    }
    /* Only the parts that differ from what this device last saw on the account go up,
       so a device with an old copy cannot put newer state from another device back. */
    var body = { updatedAt: db.serverTimestamp() };
    var base = S.base || {};
    var fields = [];
    /* The streak days are NOT written here. On the live site a signed-in session showed
       the save-failure bar once this field went up, which says the account's rules refuse
       it and, with it, the rest of the progress write. Until the rules allow the field the
       streak stays on the device, and the line on the card says so. */
    if (!same(snap.done, base.done)) { body.done = snap.done || {}; fields.push("done"); }
    if (!same(snap.labCodes, base.labCodes)) { body.labCodes = snap.labCodes || {}; fields.push("labCodes"); }
    if ((snap.labLang || "") !== (base.labLang || "")) { body.labLang = snap.labLang || ""; fields.push("labLang"); }
    if ((snap.lastSubject || "") !== (base.lastSubject || "")) { body.lastSubject = snap.lastSubject || ""; fields.push("lastSubject"); }
    if (sent) body.marks = sent;
    if (!sent && !fields.length) return;   /* nothing changed: no write at all */
    db.setDoc(db.doc(S.db, "mnuProgress", uid), body, { merge: true }).then(function () {
      if (!S.user || S.user.uid !== uid) return;
      saveOk();
      S.dirty = false;
      S.base = S.base || {};
      fields.forEach(function (f) { S.base[f] = snap[f]; });
      if (sent) S.base.marks = Object.assign({}, S.base.marks || {}, sent);
      if (sent && typeof window.MNU_PROGRESS_CLEAR_DIRTY === "function") {
        try { window.MNU_PROGRESS_CLEAR_DIRTY(sent); } catch (e) {}
      }
    }).catch(function () {
      if (S.user && S.user.uid === uid) S.dirty = true;
      /* A failed write used to be invisible: the ticks looked saved and were not.
         Now the student is told, once, and it goes away by itself when a later
         write lands. */
      saveFailed();
    });
  }

  /* ---------- the save-failure bar ----------
     One line at the bottom, only while writes are actually failing. It says what
     is true: the ticks are kept on this device and will go up when the write
     works again. */
  var saveBar = null;
  function saveFailed() {
    if (S.saveFailed) return;
    S.saveFailed = true;
    try { document.dispatchEvent(new CustomEvent("mnu:save-error", { detail: { uid: S.uid } })); } catch (e) {}
    if (saveBar) return;
    if (!document.body) return;
    var d = document.createElement("div");
    d.className = "mnu-save";
    d.setAttribute("role", "status");
    d.lang = "ar"; d.dir = "rtl";
    d.textContent = tr("We cannot save your progress right now. Everything you ticked is kept on this device and goes up when saving works again.",
      "مش قادرين نحفظ تقدّمك دلوقتي. كل اللي علّمته محفوظ على الجهاز، وهيترفع أول ما الحفظ يرجع يشتغل.");
    document.body.appendChild(d);
    saveBar = d;
  }
  function saveOk() {
    S.saveFailed = false;
    if (!saveBar) return;
    try { saveBar.parentNode.removeChild(saveBar); } catch (e) {}
    saveBar = null;
  }

  function flushNow(all) {
    if (!S.loaded || !S.user || S.uid !== S.user.uid) return;
    var snap = (typeof window.MNU_PROGRESS_SNAPSHOT === "function") ? window.MNU_PROGRESS_SNAPSHOT() : null;
    if (!snap) return;
    write(snap, S.user.uid, !!all);
  }

  function queueSave() {
    if (!S.db || !S.user) return;
    S.dirty = true;
    if (!S.loaded || S.uid !== S.user.uid) return;   /* held until the account is read */
    if (S.timer) return;
    var uid = S.user.uid;
    S.timer = setTimeout(function () {
      S.timer = null;
      if (!S.loaded || !S.user || S.user.uid !== uid) return;  /* account changed: drop it */
      flushNow();
    }, 900);
  }

  async function signOut() {
    try { if (S.m && S.auth) await S.m.auth.signOut(S.auth); } catch (e) {}
    S.user = null;
    S.appliedFor = null;
    S.approved = null;
    saveOk();
    S.profile = { nameAr: "", nameEn: "" };
    notifySeats();
    try { if (typeof window.MNU_RESET_LOCAL_KEEP_UI === "function") window.MNU_RESET_LOCAL_KEEP_UI(); } catch (e) {}
    paint();
    /* The next person at this device starts from an empty form: the previous account's
       email, password and the two name fields used to stay in the boxes after a
       sign-out, and the form reopened on whichever tab it was left on. */
    try {
      ["mnuEmail", "mnuPass", "mnuPass2", "mnuName", "mnuNameAr", "mnuNameEn"].forEach(function (k) { var el2 = $(k); if (el2) el2.value = ""; });
      if ($("mnuNames")) $("mnuNames").className = "mnu-names mnu-hide";
      setMode("in");
    } catch (e) {}
    close();
  }

  async function sendReset(email) {
    if (!S.m || !S.auth) return false;
    try { await S.m.auth.sendPasswordResetEmail(S.auth, email); return true; } catch (e) { throw e; }
  }
  async function signInGoogle() {
    if (!S.m || !S.auth) return null;
    var provider = new S.m.auth.GoogleAuthProvider();
    var res = await S.m.auth.signInWithPopup(S.auth, provider);
    return res.user;
  }

  function isOwner() { return !!(S.user && OWNERS.indexOf(S.user.uid) >= 0); }

  async function listStudents() {
    if (!S.user || !S.db) return { ok: false, reason: "signed-out", rows: [] };
    if (!isOwner()) return { ok: false, reason: "not-owner", rows: [] };
    var db = S.m.db;
    try {
      var snap = await db.getDocs(db.query(db.collection(S.db, "mnuUsers"), db.orderBy("createdAt", "desc"), db.limit(300)));
      var rows = [];
      snap.forEach(function (d) {
        var v = d.data() || {};
        rows.push({
          uid: d.id,
          name: String(v.name || "").slice(0, 60),
          nameAr: String(v.nameAr || "").slice(0, 60),
          nameEn: String(v.nameEn || "").slice(0, 60),
          email: String(v.email || "").slice(0, 120),
          createdAt: v.createdAt && v.createdAt.toDate ? v.createdAt.toDate().toISOString() : "",
          lastSeen: v.lastSeen && v.lastSeen.toDate ? v.lastSeen.toDate().toISOString() : ""
        });
      });
      return { ok: true, rows: rows };
    } catch (e) {
      return { ok: false, reason: String((e && e.message) || e), rows: [] };
    }
  }

  /* Owner-only: remove a student's hub record. The rules allow delete only for the
     owner. The student's sign-in account is not touched (the page cannot delete it). */
  async function deleteStudent(uid) {
    if (!S.user || !S.db) return { ok: false, reason: "signed-out" };
    if (!isOwner()) return { ok: false, reason: "not-owner" };
    if (!uid) return { ok: false, reason: "no-uid" };
    var db = S.m.db;
    try {
      await db.deleteDoc(db.doc(S.db, "mnuUsers", uid));
      try { await db.deleteDoc(db.doc(S.db, "mnuProgress", uid)); } catch (e2) {}
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: String((e && e.message) || e) };
    }
  }

  async function token() {
    try {
      var u = (S.auth && S.auth.currentUser) || S.user;
      if (!u) return null;
      return await u.getIdToken();
    } catch (e) {
      return null;
    }
  }

  /* ---------- suggestions: a student writes, only the owner reads ---------- */
  var IDEA_LAST = "mnu.idea.last.v1";
  var IDEA_MAX = 600;
  var IDEA_GAP = 30000;

  function ideaName() {
    var n = "";
    try { n = String((nameFor("ar") || nameFor("en") || "")).replace(/\s+/g, " ").trim(); } catch (e) { n = ""; }
    return n.slice(0, 60);
  }

  window.MNU_SEND_IDEA = function (text, page) {
    if (!S.db || !S.user) return Promise.reject(new Error("signed out"));
    var db = S.m.db;
    var body = String(text == null ? "" : text).replace(/\s+/g, " ").trim().slice(0, IDEA_MAX);
    if (body.length < 3) return Promise.reject(new Error("too short"));
    var last = 0;
    try { last = +localStorage.getItem(IDEA_LAST) || 0; } catch (e) { last = 0; }
    if (last && Date.now() - last < IDEA_GAP) return Promise.reject(new Error("slow down"));
    return db.addDoc(db.collection(S.db, "mnuIdeas"), {
      uid: S.user.uid,
      name: ideaName(),
      text: body,
      page: String(page == null ? "" : page).slice(0, 200),
      at: db.serverTimestamp(),
      read: false
    }).then(function (ref) {
      try { localStorage.setItem(IDEA_LAST, String(Date.now())); } catch (e) {}
      return ref.id;
    });
  };

  window.MNU_LIST_IDEAS = function (limit) {
    if (!S.db || !isOwner()) return Promise.reject(new Error("owner only"));
    var db = S.m.db;
    var n = Math.min(200, Math.max(1, +limit || 100));
    var q = db.query(db.collection(S.db, "mnuIdeas"), db.orderBy("at", "desc"), db.limit(n));
    return db.getDocs(q).then(function (snap) {
      var out = [];
      snap.forEach(function (d) {
        var v = d.data() || {};
        out.push({
          id: d.id,
          uid: String(v.uid || ""),
          name: String(v.name || ""),
          text: String(v.text || ""),
          page: String(v.page || ""),
          read: !!v.read,
          at: v.at && typeof v.at.toMillis === "function" ? v.at.toMillis() : null
        });
      });
      return out;
    });
  };

  window.MNU_IDEA_MARK = function (id, read) {
    if (!S.db || !isOwner() || !id) return Promise.reject(new Error("owner only"));
    var db = S.m.db;
    return db.updateDoc(db.doc(S.db, "mnuIdeas", String(id)), { read: !!read });
  };

  window.MNU_IDEA_DELETE = function (id) {
    if (!S.db || !isOwner() || !id) return Promise.reject(new Error("owner only"));
    var db = S.m.db;
    return db.deleteDoc(db.doc(S.db, "mnuIdeas", String(id)));
  };

  window.MNUAUTH = {
    open: open,
    close: close,
    signOut: signOut,
    signInGoogle: signInGoogle,
    token: token,
    sendReset: sendReset,
    nameOk: nameOk,
    nameStep: openNameStep,
    paintChip: paintChip,
    queueSave: queueSave,
    user: function () { return S.user; },
    name: nameFor,
    profile: function () { return S.profile; },
    /* No approval step (2026-12-29): any signed-in account is in, so the XP board
       never holds a new account back. xp.js still asks, so the shape stays. */
    approved: function () { return !!(S.user && S.user.uid); },
    approvedKnown: function () { return S.approved; },
    saveNames: saveNames,
    isOwner: isOwner,
    listStudents: listStudents,
    deleteStudent: deleteStudent,
    configured: function () { return !!cfg; },
    ready: function () { return S.ready; },
    resolved: function () { return S.resolved; }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
