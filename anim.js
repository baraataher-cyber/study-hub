/* Clean motion for the hub: entrance, FLIP and count-up, all switched off when the
   reader asked for reduced motion. No library, no layout shift, nothing on scroll. */
(function(){
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){}

  /* one entrance per element, ever: a Set remembers what has already settled */
  var done = (window.WeakSet ? new WeakSet() : null);

  function mark(el){ if (done) { if (done.has(el)) return false; done.add(el); } return true; }

  function stagger(container, step){
    if (!container || reduce) return;
    var kids = Array.prototype.slice.call(container.children || []);
    kids.forEach(function(el, i){
      if (el.nodeType !== 1 || !mark(el)) return;
      el.style.setProperty('--d', (i * (step || 55)) + 'ms');
      el.classList.add('anim-in');
    });
  }

  function autoStagger(){
    var groups = document.querySelectorAll('[data-stagger]');
    for (var i = 0; i < groups.length; i++) stagger(groups[i], 55);
  }

  /* rows that arrive after the page is up (search hits, a lecture's files) settle in
     the same way; the watcher stops itself so nothing animates on a later scroll */
  function watch(){
    if (!window.MutationObserver || reduce) return;
    var mo = new MutationObserver(function(muts){
      muts.forEach(function(m){
        Array.prototype.forEach.call(m.addedNodes || [], function(n){
          if (!n || n.nodeType !== 1) return;
          var list = n.matches && n.matches('.frow,.r') ? [n] : (n.querySelectorAll ? Array.prototype.slice.call(n.querySelectorAll('.frow,.r')) : []);
          list.forEach(function(el, i){
            if (!mark(el)) return;
            el.style.setProperty('--d', Math.min(i * 45, 180) + 'ms');
            el.classList.add('anim-in');
          });
        });
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function(){ mo.disconnect(); }, 5000);
  }

  /* FLIP: the rows that stay move to their new place instead of the list blinking */
  function flip(container, render){
    if (!container || reduce || !container.children.length) { render(); return; }
    var before = [];
    Array.prototype.forEach.call(container.children, function(el){
      before.push({ el: el, key: (el.getAttribute('data-k') || el.textContent || '').slice(0, 80), top: el.getBoundingClientRect().top });
    });
    render();
    var map = {};
    before.forEach(function(b){ if (b.key) map[b.key] = b.top; });
    Array.prototype.forEach.call(container.children, function(el){
      var key = (el.getAttribute('data-k') || el.textContent || '').slice(0, 80);
      if (map[key] == null) return;
      var dy = map[key] - el.getBoundingClientRect().top;
      if (Math.abs(dy) < 2) return;
      el.style.transition = 'none';
      el.style.transform = 'translateY(' + dy + 'px)';
      requestAnimationFrame(function(){
        el.style.transition = 'transform .32s cubic-bezier(.2,.7,.3,1)';
        el.style.transform = '';
      });
    });
  }

  /* a number that counts to its value once, so the reader sees it change */
  function countUp(el, to, fmt){
    if (!el) return;
    fmt = fmt || String;
    if (reduce) { el.textContent = fmt(to); return; }
    var start = null, dur = 620;
    function tick(t){
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      var v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.textContent = fmt(v);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  window.HUB_ANIM = { stagger: stagger, flip: flip, countUp: countUp, reduced: function(){ return reduce; } };
  function boot(){ autoStagger(); watch(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
