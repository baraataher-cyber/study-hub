/* One language at a time. Arabic is the default; the choice is remembered. */
(function () {
  'use strict';
  var KEY = 'studyhub.lang.v1';
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function lang() { return document.documentElement.getAttribute('data-lang') || 'ar'; }
  /* one numeral system on the whole site: Western digits, like the app. */
  function num(n) { return String(n); }
  function t(en, ar) { return lang() === 'ar' ? ar : en; }
  /* one language in the DOM, not two hidden by CSS: a copied line, a screen reader
     or a text extraction should never see "Runشغّل" */
  function paint(el, l) {
    var v = el.getAttribute(l === 'ar' ? 'data-ar' : 'data-en');
    el.textContent = v == null ? '' : v;
    if (l === 'ar') el.setAttribute('lang', 'ar'); else el.removeAttribute('lang');
  }
  function set(el, en, ar) {
    if (!el) return;
    el.setAttribute('data-en', en == null ? '' : en);
    el.setAttribute('data-ar', ar == null ? '' : ar);
    paint(el, lang());
  }
  /* Arabic counts the way Arabic counts: 1, 2, 3-10 and 11+ each take a different form. */
  var PLURAL = {
    lec:  { one: '\u0645\u062d\u0627\u0636\u0631\u0629 \u0648\u0627\u062d\u062f\u0629', two: '\u0645\u062d\u0627\u0636\u0631\u062a\u064a\u0646', few: '\u0645\u062d\u0627\u0636\u0631\u0627\u062a', many: '\u0645\u062d\u0627\u0636\u0631\u0629', bare: '\u0645\u062d\u0627\u0636\u0631\u0629' },
    sec:  { one: '\u0633\u0643\u0634\u0646 \u0648\u0627\u062d\u062f', two: '\u0633\u0643\u0634\u0646\u064a\u0646', few: '\u0633\u0643\u0627\u0634\u0646', many: '\u0633\u0643\u0634\u0646', bare: '\u0633\u0643\u0634\u0646' },
    file: { one: '\u0645\u0644\u0641 \u0648\u0627\u062d\u062f', two: '\u0645\u0644\u0641\u064a\u0646', few: '\u0645\u0644\u0641\u0627\u062a', many: '\u0645\u0644\u0641', bare: '\u0645\u0644\u0641' },
    page: { one: '\u0635\u0641\u062d\u0629 \u0648\u0627\u062d\u062f\u0629', two: '\u0635\u0641\u062d\u062a\u064a\u0646', few: '\u0635\u0641\u062d\u0627\u062a', many: '\u0635\u0641\u062d\u0629', bare: '\u0635\u0641\u062d\u0629' },
    day:  { one: '\u064a\u0648\u0645 \u0648\u0627\u062d\u062f', two: '\u064a\u0648\u0645\u064a\u0646', few: '\u0623\u064a\u0627\u0645', many: '\u064a\u0648\u0645', bare: '\u064a\u0648\u0645' },
    hr:   { one: '\u0633\u0627\u0639\u0629 \u0648\u0627\u062d\u062f\u0629', two: '\u0633\u0627\u0639\u062a\u064a\u0646', few: '\u0633\u0627\u0639\u0627\u062a', many: '\u0633\u0627\u0639\u0629', bare: '\u0633\u0627\u0639\u0629' },
    item: { one: '\u0639\u0646\u0635\u0631 \u0648\u0627\u062d\u062f', two: '\u0639\u0646\u0635\u0631\u064a\u0646', few: '\u0639\u0646\u0627\u0635\u0631', many: '\u0639\u0646\u0635\u0631', bare: '\u0639\u0646\u0635\u0631' }
  };
  function count(n, key, bare) {
    var p = PLURAL[key] || PLURAL.item;
    n = Number(n) || 0;
    if (n === 1) return bare ? p.bare : p.one;
    if (n === 2) return p.two;
    return num(n) + ' ' + ((n >= 3 && n <= 10) ? p.few : p.many);
  }
  /* One subject id for progress, whatever a page calls the subject. The app counts with
     its own ids (prog2, net), the catalog uses web/net, the older pages use programming2
     and network; a tick written under one of those must land on the same lecture. */
  var SID_ALIAS = { oop:'oop', prog2:'prog2', web:'prog2', programming2:'prog2',
                    db:'db', database:'db', net:'net', network:'net',
                    os:'os', discrete:'discrete', disc:'discrete' };
  function sid(x) { var k = String(x == null ? '' : x).trim().toLowerCase(); return SID_ALIAS[k] || k; }
  function each(sel, attr, prefix, l) {
    var els = document.querySelectorAll(sel);
    for (var i = 0; i < els.length; i++) {
      var v = els[i].getAttribute(prefix + l);
      if (v) els[i].setAttribute(attr, v);
    }
  }
  function apply(l) {
    var h = document.documentElement;
    h.setAttribute('data-lang', l);
    h.setAttribute('lang', l);
    h.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    if (document.body) {
      document.body.setAttribute('lang', l);
      document.body.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    }
    var ti = document.querySelector('title');
    if (ti) {
      var v = ti.getAttribute(l === 'ar' ? 'data-ar' : 'data-en');
      if (v) ti.textContent = v;
    }
    var bi = document.querySelectorAll('[data-en][data-ar]');
    for (var b = 0; b < bi.length; b++) paint(bi[b], l);
    each('[data-ph-en]', 'placeholder', 'data-ph-', l);
    each('[data-al-en]', 'aria-label', 'data-al-', l);
    each('[data-ti-en]', 'title', 'data-ti-', l);
    var btns = document.querySelectorAll('.langbtn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].textContent = l === 'ar' ? 'English' : 'العربية';
      btns[i].setAttribute('lang', l === 'ar' ? 'en' : 'ar');
      btns[i].setAttribute('aria-label', l === 'ar' ? 'Switch to English' : 'التبديل للعربية');
    }
    try { document.dispatchEvent(new CustomEvent('sh:lang', { detail: { lang: l } })); } catch (e) {}
  }
  window.SHL = { lang: lang, num: num, count: count, t: t, set: set, apply: apply, sid: sid };
  apply(read() || 'ar');
  document.addEventListener('DOMContentLoaded', function () {
    apply(read() || 'ar');
    var btns = document.querySelectorAll('.langbtn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var next = lang() === 'ar' ? 'en' : 'ar';
        try { localStorage.setItem(KEY, next); } catch (e) {}
        apply(next);
      });
    }
  });
})();
