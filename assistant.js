// Study Hub assistant: answers from the real catalog only, links only to entries that exist.
// Question text only is sent. Rate limited per browser per day.
(function () {
  var box = document.getElementById('ask');
  if (!box) return;
  var input = document.getElementById('askq');
  var btn = document.getElementById('askgo');
  var out = document.getElementById('askout');
  var CAP = 20, KEY = 'studyhub.asks.v1';

  function usedToday() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '{}');
      var d = new Date().toISOString().slice(0, 10);
      return v.day === d ? (v.n || 0) : 0;
    } catch (e) { return 0; }
  }
  function bump() {
    try {
      var d = new Date().toISOString().slice(0, 10);
      localStorage.setItem(KEY, JSON.stringify({ day: d, n: usedToday() + 1 }));
    } catch (e) {}
  }

  function catalogLines() {
    var c = window.CATALOG || [];
    return c.map(function (x) {
      return '- [' + x.sEn + ' · ' + x.lEn + ' · ' + (x.tEn || '') + '] ' + x.u;
    }).join('\n');
  }

  function esc(s) {
    return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; });
  }

  function clean(t) {
    return String(t)
      .replace(/^\s*([-*_])\1{2,}\s*$/gm, '')      // markdown rules like *** or ---
      .replace(/https?:\/\/[^\s)]+/g, '')          // raw links, shown as cards instead
      .replace(/[ \t]+$/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function render(text) {
    var urls = (text.match(/https?:\/\/[^\s)]+/g) || []);
    var known = {};
    (window.CATALOG || []).forEach(function (x) { known[x.u] = x; });
    var links = urls.filter(function (u, i) { return urls.indexOf(u) === i && known[u]; });
    var html = '<div style="white-space:pre-wrap">' + esc(clean(text)) + '</div>';
    if (links.length) {
      html += '<div style="margin-top:12px;display:grid;gap:8px">';
      links.forEach(function (u) {
        var x = known[u];
        html += '<a href="' + u + '" target="_blank" rel="noopener" style="display:block;padding:8px;border:1px solid var(--line);border-radius:8px;text-decoration:none">' +
          '<b>' + esc(x.sEn) + ' · ' + esc(x.lEn) + '</b><div style="color:var(--ink-2)">' + esc(x.tEn || '') + '</div></a>';
      });
      html += '</div>';
    }
    out.innerHTML = html;
  }

  async function ask() {
    var q = (input.value || '').trim();
    if (q.length < 3) { out.textContent = 'Type a question first · اكتب سؤالك الأول'; return; }
    if (usedToday() >= CAP) {
      out.textContent = 'That is 20 questions today. The limit resets tomorrow · وصلت حد ٢٠ سؤال في اليوم، بيتجدد بكره';
      return;
    }
    btn.disabled = true; out.textContent = 'Thinking… · بيفكر';
    try {
      var f = window.SH && window.SH.firebase && window.SH.firebase();
      if (!f || !f.app) throw new Error('firebase not ready');
      var aiMod = await import('https://www.gstatic.com/firebasejs/11.8.0/firebase-ai.js');
      var ai = aiMod.getAI(f.app, { backend: new aiMod.GoogleAIBackend() });
      var model = aiMod.getGenerativeModel(ai, {
        model: 'gemini-3.8-flash',
        systemInstruction: 'You are the study assistant inside a class study hub. Answer in English first, then the same answer in Arabic on the next lines, clearly separated. Use ONLY the resources in the list below; never invent a file, lecture or link. When you mention a resource, put its exact URL on its own line so the page can link it. If the list has nothing that fits, say so plainly and suggest the closest entry. Keep it under 120 words per language.\n\nRESOURCES:\n' + catalogLines()
      });
      var res = await model.generateContent(q);
      render(res.response.text());
      bump();
    } catch (e) {
      try { console.warn('[assistant]', e); } catch (x) {}
      out.textContent = 'The assistant is not available right now. Everything else on the page still works · المساعد مش متاح دلوقتي، وباقي الموقع شغال عادي';
    }
    btn.disabled = false;
  }

  btn.addEventListener('click', ask);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') ask(); });
})();
