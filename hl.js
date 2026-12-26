/* Small token highlighter shared by every exercise box: no framework, no autocomplete. */
/* Small token highlighter: no framework, no autocomplete, plain textarea underneath. */
(function(){
  var ta=document.getElementById('code'), hl=document.getElementById('hl'), gut=document.getElementById('gut');
  if(!ta||!hl||!gut) return;
  var KEY={
    'c++':['int','float','double','char','bool','void','string','class','struct','public','private','protected','return','if','else','for','while','do','switch','case','break','continue','new','delete','const','static','using','namespace','include','cout','cin','endl','true','false','nullptr','this','operator','virtual','template','typename','auto','sizeof'],
    'c#':['using','namespace','class','struct','public','private','protected','static','void','int','float','double','char','bool','string','var','new','return','if','else','for','foreach','while','do','switch','case','break','continue','const','true','false','null','Console','WriteLine','Average','OrderBy','Sum','Max','ToString'],
    'sql':['SELECT','FROM','WHERE','ORDER','BY','GROUP','HAVING','INSERT','INTO','VALUES','UPDATE','SET','DELETE','CREATE','TABLE','DROP','ALTER','JOIN','LEFT','RIGHT','INNER','ON','AS','AND','OR','NOT','NULL','IS','LIKE','DISTINCT','COUNT','SUM','AVG','MIN','MAX','LIMIT','ASC','DESC','PRIMARY','KEY','FOREIGN','REFERENCES','INTEGER','TEXT','REAL','BETWEEN','IN'],
    'javascript':['function','const','let','var','return','if','else','for','while','do','switch','case','break','continue','new','class','this','true','false','null','undefined','console','log','async','await','try','catch','typeof','=>'],
    'html':['html','head','body','title','meta','link','style','script','div','span','section','header','footer','main','nav','article','aside','h1','h2','h3','h4','p','a','img','ul','ol','li','table','thead','tbody','tr','th','td','form','label','input','button','select','option','textarea','br','hr','strong','em','b','i','class','id','href','src','alt','type','name','value','placeholder','color','background','background-color','font-size','font-family','font-weight','padding','margin','border','width','height','display','flex','grid','position','top','right','bottom','left','float','text-align','line-height','box-sizing','border-radius']
  };
  var lang='c++';
  function esc(t){ return t.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]}); }
  function words(list){ return list.map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|'); }
  function paint(){
    var src=ta.value, out='', i=0, n=src.length;
    var kw=new RegExp('^(' + words(KEY[lang]||KEY['c++']) + ')$');
    while(i<n){
      var ch=src[i], two=src.substr(i,2);
      if(two==='//' || (lang==='sql' && two==='--')){
        var e=src.indexOf('\n',i); if(e<0) e=n;
        out+='<span class="c">'+esc(src.slice(i,e))+'</span>'; i=e; continue;
      }
      if(two==='/*'){
        var e2=src.indexOf('*/',i+2); e2 = e2<0? n : e2+2;
        out+='<span class="c">'+esc(src.slice(i,e2))+'</span>'; i=e2; continue;
      }
      if(ch==='"'||ch==="'"||ch==='`'){
        var j=i+1;
        while(j<n && src[j]!==ch){ if(src[j]==='\\') j++; j++; }
        out+='<span class="s">'+esc(src.slice(i,Math.min(j+1,n)))+'</span>'; i=j+1; continue;
      }
      if(/[0-9]/.test(ch) && !/[A-Za-z_]/.test(src[i-1]||'')){
        var k=i; while(k<n && /[0-9.]/.test(src[k])) k++;
        out+='<span class="n">'+esc(src.slice(i,k))+'</span>'; i=k; continue;
      }
      if(/[A-Za-z_#]/.test(ch)){
        var w=i; while(w<n && /[A-Za-z0-9_#]/.test(src[w])) w++;
        var word=src.slice(i,w);
        if(word[0]==='#'){ out+='<span class="p">'+esc(word)+'</span>'; }
        else if(kw.test(word)){ out+='<span class="k">'+esc(word)+'</span>'; }
        else out+=esc(word);
        i=w; continue;
      }
      out+=esc(ch); i++;
    }
    hl.innerHTML = out + (src.slice(-1)==='\n' ? ' ' : '');
    var lines=src.split('\n').length, g='';
    for(var x=1;x<=lines;x++) g+=x+'\n';
    gut.textContent=g;
    sync();
  }
  function sync(){
    hl.scrollTop=ta.scrollTop; hl.scrollLeft=ta.scrollLeft;
    gut.scrollTop=ta.scrollTop;
  }
  /* typing stays instant: colour after a short pause, and only for long programs */
  var timer=null, body=ta.parentNode;
  function onInput(){
    if(ta.value.length < 2000){ body.classList.remove('typing'); paint(); return; }
    body.classList.add('typing');
    if(timer) clearTimeout(timer);
    timer=setTimeout(function(){ body.classList.remove('typing'); paint(); }, 180);
  }
  ta.addEventListener('input', onInput);
  ta.addEventListener('scroll', sync);
  window.addEventListener('resize', sync);
  document.addEventListener('studyhub:lang', function(){ lang = (window.SQEXLANG||lang); paint(); });
  window.SQEX_SETLANG=function(l){ if(KEY[l]){ lang=l; paint(); } };
  paint();
  window.SQEX_PAINT=paint;
})();
