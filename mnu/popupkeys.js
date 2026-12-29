/* دافور — the three things every popup owes the person using it.
   Escape closes it. The page behind stops scrolling while it is open and starts again
   on every way out. Focus goes into it, and comes back to the control that opened it.

   One file, one delegated listener, so a popup added later gets the same behaviour
   without its own wiring. Nothing here changes how a popup looks or where it sits. */
(function () {
  "use strict";

  /* the popups that exist today, in the order they paint */
  var OPEN = [
    '[role="dialog"]',          /* the sign-in card, the welcome card, the chat panel */
    'dialog[open]',             /* the owner page's dialogs, the mock exam's answer sheet */
    '.chat-panel.open',
    '.wel-wrap',
    '#pmScrim.open',
    '#phoneMenu.open',
    '#mnuinv',
    '.lu-wrap'
  ];
  var CLOSE = [
    '[aria-label="close" i]', '[aria-label="إغلاق"]', '.mnu-x', '.wel-x', '#pmClose',
    '[data-close]', '[data-lu-close]', '.chat-x', 'dialog [value="cancel"]'
  ];

  var lockEl = document.documentElement;
  var lockedBy = null, prevOverflow = "";          /* the element we locked for */
  var opener = null;            /* what had focus before the popup took it */

  function visible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    /* a scrim is the backdrop, not the thing that takes focus or owns the Escape */
    if (/scrim/i.test(String(el.className || "") + " " + String(el.id || ""))) return false;
    var cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.02) return false;
    var r = el.getBoundingClientRect();
    /* a drawer that is only slid off-screen is not open */
    return r.width > 1 && r.height > 1 &&
      r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
  }
  function openPopups() {
    var out = [];
    for (var i = 0; i < OPEN.length; i++) {
      var list = document.querySelectorAll(OPEN[i]);
      for (var j = 0; j < list.length; j++) if (visible(list[j]) && out.indexOf(list[j]) < 0) out.push(list[j]);
    }
    return out;
  }
  function top() {
    var list = openPopups();
    return list.length ? list[list.length - 1] : null;
  }
  function lock(on, el) {
    if (on) {
      if (lockedBy) return;
      lockedBy = el || true;
      lockEl.setAttribute("data-mnu-lock", "1");
      prevOverflow = lockEl.style.overflow;
      lockEl.style.overflow = "hidden";
    } else if (lockedBy) {
      lockedBy = null;
      lockEl.removeAttribute("data-mnu-lock");
      lockEl.style.overflow = prevOverflow || "";
    }
  }
  /* the lock follows the page, not the click: one observer and one call after any
     click keeps it honest across a route change, a refresh and a close from anywhere */
  var unlockTimer = null, retryTimer = null;
  function sync() {
    var t = top();
    if (t) {
      /* a popup redraws itself while it is open: any look that finds it cancels a
         pending release, so a moment of emptiness inside it never unlocks the page */
      if (unlockTimer) { clearTimeout(unlockTimer); unlockTimer = null; }
      if (!lockedBy) {
        opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : opener;
        lock(true, t);
      }
      if (lockedBy && !t.contains(document.activeElement)) {
        var f = t.querySelector('input:not([type="hidden"]),button,[href],select,textarea,[tabindex]:not([tabindex="-1"])');
        if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
      }
    } else if (!lockedBy && !retryTimer) {
      retryTimer = setTimeout(function () { retryTimer = null; sync(); }, 260);
    } else if (lockedBy && !unlockTimer) {
      unlockTimer = setTimeout(function () {
        unlockTimer = null;
        if (top()) { sync(); return; }
        lock(false);
        if (opener && document.contains(opener)) { try { opener.focus({ preventScroll: true }); } catch (e) {} }
        opener = null;
      }, 260);
    }
  }
  function closeTop() {
    var t = top();
    if (!t) return false;
    if (t.tagName === "DIALOG" && t.close) { try { t.close(); sync(); return true; } catch (e) {} }
    for (var i = 0; i < CLOSE.length; i++) {
      var b = t.querySelector(CLOSE[i]);
      if (b && visible(b)) { b.click(); sync(); return true; }
    }
    /* no close control of its own: the backdrop is the way out */
    if (t.parentNode) {
      var sib = t.parentNode.querySelector('[data-close],.mnu-scrim,.pm-scrim,.lu-scrim');
      if (sib) { sib.click(); sync(); return true; }
    }
    return false;
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" && e.key !== "Esc") return;
    if (closeTop()) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  document.addEventListener("click", function () { setTimeout(sync, 0); }, true);
  window.addEventListener("hashchange", function () { setTimeout(sync, 0); });
  window.addEventListener("popstate", function () { setTimeout(sync, 0); });
  window.addEventListener("pagehide", function () { lock(false); });
  window.addEventListener("pageshow", function () { setTimeout(sync, 0); });

  var mo = new MutationObserver(function () { sync(); });
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "open", "hidden"] });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sync);
  else sync();

  window.MNU_POPUP_SYNC = sync;
})();
