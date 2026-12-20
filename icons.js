/* one icon set: 24px box, 2px stroke, currentColor */
(function(){
  var S={
    moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
    search:'<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5 20 20"/>',
    pen:'<path d="M4 20h4L18 10l-4-4L4 16v4Z"/><path d="M14 6l4 4"/>',
    file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    check:'<path d="M5 12.5 10 17.5 19 7"/>',
    clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 2"/>',
    play:'<path d="M8 5.5v13l11-6.5-11-6.5Z"/>',
    close:'<path d="M6 6l12 12M18 6 6 18"/>'
  };
  function svg(n){
    if(!S[n]) return '';
    return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+S[n]+'</svg>';
  }
  function paint(){
    var els=document.querySelectorAll('[data-ic]');
    for(var i=0;i<els.length;i++){
      var n=els[i].getAttribute('data-ic');
      if(S[n]&&!els[i].querySelector('svg')) els[i].innerHTML=svg(n);
    }
  }
  window.SHI={svg:svg,paint:paint};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',paint); else paint();
})();
