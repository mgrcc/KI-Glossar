
(function(){
  var DATA = window.GLOSSAR || [];
  var CATS = window.KB_CATS || [];
  var byId = {}; DATA.forEach(function(t){ byId[t.id]=t; });

  function esc(s){return (s==null?'':String(s)).replace(/[&<>"]/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];});}

  // --- Zoom: nutzergesteuert und dauerhaft (localStorage), auf jeder Seite angewandt ---
  var ZKEY='kb-zoom';
  function zGet(){ try{ var v=parseFloat(localStorage.getItem(ZKEY)); return (v&&v>=0.7&&v<=2.0)?v:1; }catch(e){ return 1; } }
  function zApply(z){ try{ document.documentElement.style.zoom=z; }catch(e){} }
  function zSave(z){ try{ localStorage.setItem(ZKEY,String(z)); }catch(e){} }
  var _zoom=zGet(); zApply(_zoom);
  function zUpd(){ var el=document.getElementById('zoomVal'); if(el) el.textContent=Math.round(_zoom*100)+'%'; }
  function zSet(z){ _zoom=Math.min(2.0,Math.max(0.7, Math.round(z*100)/100)); zApply(_zoom); zSave(_zoom); zUpd(); }
  function wireZoom(){
    var i=document.getElementById('zoomIn'), o=document.getElementById('zoomOut'), v=document.getElementById('zoomVal');
    if(i) i.addEventListener('click',function(){ zSet(_zoom+0.1); });
    if(o) o.addEventListener('click',function(){ zSet(_zoom-0.1); });
    if(v){ v.addEventListener('click',function(){ zSet(1); }); v.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); zSet(1);} }); }
    zUpd();
  }

  var INDEX = DATA.map(function(t){
    var l1=t.level1||{}, l2=t.level2||{};
    var txt=[t.term,t.langform,t.kurz,t.kategorie,l1.was,l1.warum,l1.beispiele,
      l2.kurzdef,l2.einfach,l2.fachlich,l2.abgrenzung,l2.anwendung,l2.vorteile,
      l2.nachteile,l2.praxis,l2.tools,l2.missverstaendnisse].filter(Boolean).join(' ').toLowerCase();
    return {id:t.id, term:t.term, kategorie:t.kategorie, kurz:t.kurz, txt:txt};
  });

  function search(q){
    q=(q||'').trim().toLowerCase();
    if(!q) return [];
    var res=[];
    INDEX.forEach(function(it){
      var tl=it.term.toLowerCase(), rank;
      if(tl.indexOf(q)===0) rank=0;
      else if(tl.indexOf(q)>-1) rank=1;
      else if(it.txt.indexOf(q)>-1) rank=2;
      else return;
      res.push({it:it,rank:rank});
    });
    res.sort(function(a,b){return a.rank-b.rank || a.it.term.localeCompare(b.it.term);});
    return res.map(function(r){return r.it;});
  }

  function buildSidebar(currentId){
    var aside=document.getElementById('sidebar'); if(!aside) return;
    var html='<div class="side-head">Navigation</div>';
    html+='<div class="side-group"><a class="side-home'+(currentId==='__home__'?' active':'')+'" href="index.html">Startseite / Übersicht</a></div>';
    CATS.forEach(function(cat){
      var items=DATA.filter(function(t){return t.kategorie===cat;}).sort(function(a,b){return a.term.localeCompare(b.term);});
      if(!items.length) return;
      html+='<div class="side-group"><button class="side-cat" type="button" aria-expanded="true">'+esc(cat)+'</button><ul>';
      items.forEach(function(t){
        html+='<li><a href="'+t.id+'.html"'+(t.id===currentId?' class="active"':'')+'>'+esc(t.term)+'</a></li>';
      });
      html+='</ul></div>';
    });
    aside.innerHTML=html;
    aside.querySelectorAll('.side-cat').forEach(function(btn){
      btn.addEventListener('click',function(){
        var g=btn.parentNode; g.classList.toggle('collapsed');
        btn.setAttribute('aria-expanded', g.classList.contains('collapsed')?'false':'true');
      });
    });
    // aktiven Eintrag sichtbar machen: Gruppe aufklappen + in Sicht scrollen
    var act=aside.querySelector('a.active');
    if(act){
      var grp=act.closest ? act.closest('.side-group') : null;
      if(grp) grp.classList.remove('collapsed');
      try{ act.scrollIntoView({block:'center'}); }catch(e){ act.scrollIntoView(); }
    }
  }

  function wireSearch(){
    var inp=document.getElementById('kb-search');
    var box=document.getElementById('kb-results');
    if(!inp||!box) return;
    var active=-1;
    function upd(items){items.forEach(function(el,i){el.classList.toggle('kbsel',i===active);});}
    function render(list){
      active=-1;
      if(!list.length){box.innerHTML='<div class="sr-empty">Keine Treffer</div>';box.hidden=false;return;}
      box.innerHTML=list.slice(0,8).map(function(it){
        return '<a class="sr-item" href="'+it.id+'.html"><span class="sr-cat">'+esc(it.kategorie)+'</span><span class="sr-term">'+esc(it.term)+'</span><span class="sr-kurz">'+esc(it.kurz)+'</span></a>';
      }).join('');
      box.hidden=false;
    }
    inp.addEventListener('input',function(){
      var q=inp.value;
      if(!q.trim()){box.hidden=true;box.innerHTML='';return;}
      render(search(q));
    });
    inp.addEventListener('keydown',function(e){
      var items=box.querySelectorAll('.sr-item');
      if(e.key==='ArrowDown'){e.preventDefault();active=Math.min(active+1,items.length-1);upd(items);}
      else if(e.key==='ArrowUp'){e.preventDefault();active=Math.max(active-1,-1);upd(items);}
      else if(e.key==='Enter'){
        if(active>-1&&items[active]){location.href=items[active].getAttribute('href');}
        else if(inp.value.trim()){location.href='suche.html?q='+encodeURIComponent(inp.value.trim());}
      }
      else if(e.key==='Escape'){box.hidden=true;}
    });
    document.addEventListener('click',function(e){
      if(!box.contains(e.target)&&e.target!==inp){box.hidden=true;}
    });
  }

  var EXPORT_CSS='<style>body{font-family:Calibri,Arial,sans-serif;color:#1f1f1f;max-width:860px;margin:24px auto;padding:0 18px;line-height:1.5}h1{color:#11385f}h2{color:#11385f;border-bottom:1px solid #c9d6e3;padding-bottom:3px;margin-top:22px;font-size:18px}.meta{color:#555}.kat{background:#e7f0f9;border:1px solid #b8c4d0;border-radius:4px;padding:1px 6px;font-size:12px}a{color:#1a5fb4}ul{margin:4px 0}</style>';

  function articleClone(){
    var el=document.getElementById('content'); if(!el) return null;
    var c=el.cloneNode(true);
    c.querySelectorAll('.no-print').forEach(function(n){n.parentNode.removeChild(n);});
    return c;
  }
  function dl(blob,name){
    var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name;
    document.body.appendChild(a); a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);
  }
  function exportHTML(id,title){
    var c=articleClone(); if(!c)return;
    var html='<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>'+esc(title)+'</title>'+EXPORT_CSS+'</head><body>'+c.innerHTML+'</body></html>';
    dl(new Blob([html],{type:'text/html;charset=utf-8'}), id+'.html');
  }
  function exportWord(id,title){
    var c=articleClone(); if(!c)return;
    var pre='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8">'+EXPORT_CSS+'</head><body>';
    var html=pre+c.innerHTML+'</body></html>';
    dl(new Blob(['﻿'+html],{type:'application/msword'}), id+'.doc');
  }
  function exportPDF(){
    // Browser-Druckdialog oeffnen -> dort 'Als PDF speichern' waehlbar.
    // Print-CSS blendet Kopf/Menue aus, sodass nur der Seiteninhalt gedruckt wird.
    window.print();
  }
  function wireExport(id,title){
    document.querySelectorAll('[data-export]').forEach(function(btn){
      btn.addEventListener('click',function(){
        var k=btn.getAttribute('data-export');
        if(k==='html') exportHTML(id,title);
        else if(k==='word') exportWord(id,title);
        else exportPDF();
      });
    });
  }

  function renderSearchPage(){
    var main=document.getElementById('content'); if(!main) return;
    var q=''; var m=location.search.match(/[?&]q=([^&]*)/); if(m) q=decodeURIComponent(m[1].replace(/\+/g,' '));
    var inp=document.getElementById('kb-search'); if(inp) inp.value=q;
    var res=search(q);
    var h='<h1>Suchergebnisse</h1><p class="meta">'+res.length+' Treffer fuer „'+esc(q)+'“</p>';
    if(!res.length){ h+='<p>Keine Begriffe gefunden. Bitte einen anderen Suchbegriff versuchen.</p>'; }
    else{ h+='<ul class="reslist">'+res.map(function(it){
      return '<li><a href="'+it.id+'.html"><b>'+esc(it.term)+'</b></a> <span class="kat">'+esc(it.kategorie)+'</span><br><span class="meta">'+esc(it.kurz)+'</span></li>';
    }).join('')+'</ul>'; }
    main.innerHTML=h;
  }

  function wireMenu(){
    var btn=document.getElementById('menuToggle');
    if(btn) btn.addEventListener('click',function(){document.body.classList.toggle('nav-collapsed');});
    if(window.matchMedia && window.matchMedia('(max-width:820px)').matches){document.body.classList.add('nav-collapsed');}
  }

  function wireSortableTables(){
    document.querySelectorAll('table.sortable').forEach(function(tbl){
      var ths=tbl.querySelectorAll('th[data-sort]');
      var state={col:0,dir:1};
      function applyInd(){
        ths.forEach(function(th){
          var ind=th.querySelector('.sort-ind'); if(!ind) return;
          var c=parseInt(th.getAttribute('data-sort'),10);
          ind.textContent=(c===state.col)?(state.dir>0?' ▲':' ▼'):'';
        });
      }
      function sortBy(col){
        var tb=tbl.querySelector('tbody');
        var rows=Array.prototype.slice.call(tb.querySelectorAll('tr'));
        rows.sort(function(a,b){
          var x=a.children[col].textContent.trim().toLowerCase();
          var y=b.children[col].textContent.trim().toLowerCase();
          return x.localeCompare(y,'de')*state.dir;
        });
        rows.forEach(function(r){tb.appendChild(r);});
      }
      ths.forEach(function(th){
        th.addEventListener('click',function(){
          var col=parseInt(th.getAttribute('data-sort'),10);
          if(state.col===col) state.dir=-state.dir; else {state.col=col;state.dir=1;}
          sortBy(col); applyInd();
        });
      });
      applyInd();
    });
  }

  window.KB={
    init:function(opts){
      opts=opts||{};
      buildSidebar(opts.page==='home'?'__home__':(opts.id||null));
      wireSearch(); wireMenu(); wireSortableTables(); wireZoom();
      if(opts.page==='search') renderSearchPage();
      var title, fname;
      if(opts.page==='term'){ var t=byId[opts.id]||{}; title=t.term||document.title; fname=opts.id; }
      else if(opts.page==='search'){ title='Suchergebnisse'; fname='suchergebnisse'; }
      else { title='KI-Knowledge-Base - Uebersicht'; fname='ki-knowledge-base'; }
      wireExport(fname, title);
    }
  };
})();
