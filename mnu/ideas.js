/* دافور Study Hub — suggestions.
   One small box at the bottom of the sidebar. What a student writes goes to
   Firestore and only the owner account can read it back. Signed-in only,
   capped, trimmed, and rate limited on the device. */
(function () {
  "use strict";
  var MAX = 600;
  var COOLDOWN = 30000;

  function ar() { return document.documentElement.getAttribute("dir") === "rtl"; }
  function t(en, a) { return ar() ? a : en; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function num(n) { return ar() ? Number(n).toLocaleString("ar-EG") : String(n); }
  function signed() { try { return !!(window.MNUAUTH && window.MNUAUTH.user && window.MNUAUTH.user()); } catch (e) { return false; } }

  window.MNU_IDEAS_VIEW = function () {
    var head = '<div class="eyebrow">' + esc(t("SUGGESTIONS", "\u0627\u0642\u062a\u0631\u0627\u062d\u0627\u062a")) + "</div>" +
      '<h1 class="h">' + esc(t("What would make the hub better?", "\u0625\u064a\u0647 \u0627\u0644\u0644\u064a \u064a\u062e\u0644\u064a \u0627\u0644\u0645\u0631\u0643\u0632 \u0623\u062d\u0633\u0646\u061f")) + "</h1>" +
      '<p class="sub">' + esc(t("A file that is missing, something broken, something you wish was there. It comes straight to me.",
        "\u0645\u0644\u0641 \u0646\u0627\u0642\u0635\u060c \u062d\u0627\u062c\u0629 \u0628\u0627\u064a\u0638\u0629\u060c \u062d\u0627\u062c\u0629 \u0646\u0641\u0633\u0643 \u062a\u0644\u0627\u0642\u064a\u0647\u0627. \u0628\u064a\u0648\u0635\u0644\u0646\u064a \u0639\u0644\u0649 \u0637\u0648\u0644.")) + "</p>";

    if (!signed()) {
      return head + '<div class="card idea-empty">' +
        '<p class="idea-note">' + esc(t("Sign in first, so the suggestion carries your name and I can answer you.",
          "\u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644\u0643 \u0627\u0644\u0623\u0648\u0644\u060c \u0639\u0634\u0627\u0646 \u0627\u0644\u0627\u0642\u062a\u0631\u0627\u062d \u064a\u0648\u0635\u0644 \u0628\u0627\u0633\u0645\u0643 \u0648\u0623\u0642\u062f\u0631 \u0623\u0631\u062f \u0639\u0644\u064a\u0643.")) + "</p>" +
        '<button type="button" class="btn btn-primary btn-sm idea-signin" onclick="if(window.MNUAUTH)window.MNUAUTH.open()">' +
          esc(t("Sign in", "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644")) + "</button>" +
        "</div>";
    }

    return head +
      '<form class="idea-form" data-idea-form autocomplete="off">' +
        '<label class="idea-lbl" for="ideaText">' + esc(t("Your suggestion", "\u0627\u0642\u062a\u0631\u0627\u062d\u0643")) + "</label>" +
        '<textarea id="ideaText" class="idea-box" rows="4" maxlength="' + MAX + '" dir="auto" data-idea-text placeholder="' +
          esc(t("Write it here\u2026", "\u0627\u0643\u062a\u0628\u0647 \u0647\u0646\u0627\u2026")) + '"></textarea>' +
        '<div class="idea-foot"><span class="idea-count" dir="ltr" data-idea-count>' + num(0) + " / " + num(MAX) + "</span>" +
          '<button type="submit" class="idea-send" data-idea-send>' + esc(t("Send", "\u0627\u0628\u0639\u062a")) + "</button></div>" +
        '<p class="idea-msg" data-idea-msg role="status" hidden></p>' +
      "</form>" +
      '<div class="idea-done" data-idea-done hidden>' +
        '<span class="idea-done-t">' + esc(t("Sent. Thank you.", "\u062a\u0645 \u0627\u0644\u0625\u0631\u0633\u0627\u0644\u060c \u0634\u0643\u0631\u0627\u064b.")) + "</span>" +
        '<button type="button" class="idea-again" data-idea-again>' + esc(t("Send another", "\u0627\u0628\u0639\u062a \u0627\u0642\u062a\u0631\u0627\u062d \u062a\u0627\u0646\u064a")) + "</button>" +
      "</div>";
  };

  window.MNU_IDEAS_AFTER_RENDER = function () {
    var form = document.querySelector("[data-idea-form]");
    if (!form || form.getAttribute("data-bound") === "1") return;
    form.setAttribute("data-bound", "1");
    var box = form.querySelector("[data-idea-text]");
    var btn = form.querySelector("[data-idea-send]");
    var cnt = form.querySelector("[data-idea-count]");
    var msg = form.querySelector("[data-idea-msg]");
    var done = document.querySelector("[data-idea-done]");
    var again = document.querySelector("[data-idea-again]");
    var busy = false;

    function count() { cnt.textContent = num(box.value.length) + " / " + num(MAX); }
    function say(text, bad) {
      msg.hidden = !text;
      msg.textContent = text || "";
      msg.classList.toggle("is-bad", !!bad);
    }
    box.addEventListener("input", count);
    count();

    if (again) {
      again.addEventListener("click", function () {
        form.hidden = false;
        done.hidden = true;
        box.value = "";
        count();
        box.focus();
      });
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (busy) return;
      var text = String(box.value || "").replace(/\s+/g, " ").trim();
      if (text.length < 3) {
        say(t("Write a little more than that.", "\u0627\u0643\u062a\u0628 \u0634\u0648\u064a\u0629 \u0643\u0644\u0627\u0645 \u0623\u0643\u062a\u0631 \u0645\u0646 \u0643\u062f\u0647."), true);
        box.focus();
        return;
      }
      if (!window.MNU_SEND_IDEA) { say(t("Sending is not available right now.", "\u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0645\u0634 \u0645\u062a\u0627\u062d \u062f\u0644\u0648\u0642\u062a\u064a."), true); return; }
      busy = true;
      btn.disabled = true;
      say(t("Sending\u2026", "\u0628\u064a\u0628\u0639\u062a\u2026"), false);
      var page = String(location.hash || "").replace(/^#\/?/, "") || "home";
      Promise.resolve()
        .then(function () { return window.MNU_SEND_IDEA(text, page); })
        .then(function () {
          busy = false;
          btn.disabled = false;
          say("", false);
          box.value = "";
          count();
          if (done) { form.hidden = true; done.hidden = false; }
        })
        .catch(function (err) {
          busy = false;
          btn.disabled = false;
          var m = String((err && err.message) || err || "");
          if (m.indexOf("slow") >= 0 || m.indexOf("rate") >= 0) {
            say(t("Give it half a minute before the next one.", "\u0627\u0633\u062a\u0646\u0649 \u0646\u0635 \u062f\u0642\u064a\u0642\u0629 \u0642\u0628\u0644 \u0627\u0644\u062a\u0627\u0646\u064a."), true);
          } else if (m.indexOf("signed") >= 0) {
            say(t("Your session ended. Sign in again.", "\u0627\u0644\u062c\u0644\u0633\u0629 \u062e\u0644\u0635\u062a\u060c \u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644\u0643 \u062a\u0627\u0646\u064a."), true);
          } else {
            say(t("That did not send. Try again.", "\u0645\u0627 \u0627\u062a\u0628\u0639\u062a\u0634\u060c \u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a."), true);
          }
        });
    });
  };
})();
