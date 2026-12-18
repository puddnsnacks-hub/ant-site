(function(){
  var D = window.AGID; if(!D) return;
  function el(t,a,c){var e=document.createElement(t);if(a)for(var k in a){if(k==='text')e.textContent=a[k];else if(k==='html')e.innerHTML=a[k];else e.setAttribute(k,a[k]);}(c||[]).forEach(function(x){if(x)e.appendChild(x)});return e;}
  var ARROW='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  /* ---------- hero: one map, color to gray. A native range input moves the slanted split; CSS draws it ---------- */
  document.querySelectorAll('[data-split]').forEach(function(root){
    var r=root.querySelector('input[type="range"]'), box=root.querySelector('.ag-split');
    function set(){ var v=Number(r.value), d=Math.min(10,v,100-v); /* the slant closes at each end, so 0 is all gray and 100 all color */
      box.style.setProperty('--split',v+'%'); box.style.setProperty('--slant',d+'%'); r.setAttribute('aria-valuetext',v+'% of the map in color'); }
    r.addEventListener('input',set); set();
  });

  /* ---------- the map study: a color vision and patterns on or off, two pds-choices groups driving one picture ---------- */
  document.querySelectorAll('[data-study]').forEach(function(root){
    var img=root.querySelector('img'), src=root.querySelector('source'), S={vision:'achromatopsia',pat:'on'};
    function show(){ var f='work/agid-data-explorer/img/map/map-'+S.vision+'-'+S.pat;
      var name=root.querySelector('[data-vision="'+S.vision+'"]').textContent.toLowerCase(); if(S.vision==='typical')name='typical color vision';
      src.srcset=f+'-ph.webp'; img.src=f+'.webp';
      img.alt='Heat map of the United States as seen with '+name+(S.vision==='typical'?'':' (simulated)')+', patterns '+S.pat+'.'+(S.pat==='on'?' Stripes separate states whose colors are close.':' Each state is one flat color.'); }
    root.addEventListener('pds:choice',function(e){ var c=e.detail.choice, o=S.vision+S.pat;
      if(c.hasAttribute('data-vision'))S.vision=c.getAttribute('data-vision'); else S.pat=c.getAttribute('data-pat');
      if(o!==S.vision+S.pat)show(); });
  });

  /* ---------- the rail rebuild ---------- */
  document.querySelectorAll('[data-rail]').forEach(function(root){
    var L=D.labels, S={ds:[],yr:[],geo:null,st:[],el:[]}, open='ds';
    var pane=root.querySelector('.ag-rail__pane'), run=root.querySelector('.ag-rail__run'), status=root.querySelector('.ag-rail__status'), runHint=root.querySelector('.ag-rail__why');
    var G={ds:root.querySelector('[data-g="ds"]'),yr:root.querySelector('[data-g="yr"]'),geo:root.querySelector('[data-g="geo"]'),el:root.querySelector('[data-g="el"]')};
    var names={}; Object.keys(G).forEach(function(g){ var t=L.groups[g]; names[g]=t.button;
      G[g].querySelector('.ag-rail__label').textContent=t.label; G[g].querySelector('.ag-rail__help').textContent=t.help;
      G[g].querySelector('.ag-rail__clear').textContent=L.clear; });
    root.querySelector('.ag-rail__title').textContent=L.title; root.querySelector('.ag-rail__sub').textContent=L.sub;
    run.textContent=L.run; root.querySelector('.ag-rail__all').textContent=L.clearAll;
    function ready(){return S.ds.length&&S.yr.length&&S.geo&&(S.geo!=='States & Territories'||S.st.length)}
    function abbr(n){for(var k=0;k<D.states.length;k++)if(D.states[k][0]===n)return D.states[k][1];return n}
    function chipsFor(g){ if(g==='geo') return S.geo==='States & Territories'?S.st.map(abbr):(S.geo?[S.geo]:[]); return S[g]; }
    function remove(g,v){
      if(g==='geo'){ if(S.geo==='States & Territories'){ var full=D.states.filter(function(s){return s[1]===v})[0]; S.st=S.st.filter(function(x){return x!==(full?full[0]:v)}); if(!S.st.length)S.geo=null; } else S.geo=null; }
      else S[g]=S[g].filter(function(x){return x!==v});
      trimEl(); render(); }
    function clear(g){ if(g==='geo'){S.geo=null;S.st=[]} else S[g]=[]; trimEl(); render(); }
    function renderRail(){
      ['ds','yr','geo','el'].forEach(function(g){
        var box=G[g], btn=box.querySelector('.ag-rail__open'), list=box.querySelector('.ag-rail__chips'), clr=box.querySelector('.ag-rail__clear'), c=chipsFor(g);
        var label=g==='geo'&&S.geo==='States & Territories'?'States & Territories':names[g];
        btn.querySelector('.t').textContent=label+(c.length?'  ['+c.length+']':'');
        btn.setAttribute('aria-expanded',open===g?'true':'false');
        list.innerHTML=''; c.forEach(function(v){ var ch=el('button',{type:'button','class':'ag-rail__chip','aria-label':'Remove '+v},[el('span',{text:v}),el('span',{'class':'x','aria-hidden':'true',text:'×'})]);
          ch.addEventListener('click',function(){remove(g,v)}); list.appendChild(ch); });
        clr.hidden=!c.length;
      });
      G.el.hidden=!ready();
      if(!ready()) S.el=S.el;
      var ok=ready()&&S.el.length>0; run.setAttribute('aria-disabled',ok?'false':'true');
      runHint.textContent=ok?'':(ready()?'Choose data elements to run the query.':'Answer each question to run the query.');
    }
    function opt(type,val,checked,on,full){ var i=el('input',{type:type,name:'rb-'+type}); i.checked=checked; if(full&&!checked)i.disabled=true; i.addEventListener('change',function(){on(i.checked)});
      return el('label',{'class':'ag-rail__opt'},[i,el('span',{text:val})]); }
    function setOf(e){ for(var k in D.catalogs){ var ok=D[D.catalogs[k].cats].some(function(c){return c.items&&c.items.indexOf(e)>-1}); if(ok)return k; } return ''; }
    function trimEl(){ S.el=S.el.filter(function(e){ return S.ds.indexOf(setOf(e))>-1; }); }
    function capList(list,n){ list.querySelectorAll('input').forEach(function(i){ i.disabled=!i.checked&&n>=D.cap; }); }
    function confirmRow(){ var c=el('button',{type:'button','class':'ag-btn'},[]); c.innerHTML='<span></span> <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
      c.firstChild.textContent=L.confirm;
      c.addEventListener('click',function(){ var g=open, nx=nextQ(); /* the next unanswered question opens by itself */
        open=nx[0]==='run'?null:nx[0]; render();
        var f=open?pane.querySelector('input,button:not([aria-disabled="true"])'):(nx[0]==='run'?run:(G[g]&&G[g].querySelector('.ag-rail__open')));
        if(f)f.focus(); });
      return el('div',{'class':'ag-rail__foot'},[c]); }
    function renderPane(){
      pane.innerHTML='';
      if(open==='ds'){ pane.appendChild(el('p',{'class':'ag-rail__ph',text:L.groups.ds.pane}));
        var l=el('div',{'class':'ag-rail__list',role:'group','aria-label':'Data sets'}); D.dataSets.forEach(function(v){ var o=opt('checkbox',v,S.ds.indexOf(v)>-1,function(on){ S.ds=on?S.ds.concat(v):S.ds.filter(function(x){return x!==v}); trimEl(); renderRail(); });
          if(!D.catalogs[v]){ var i=o.querySelector('input'); i.disabled=true; i.setAttribute('aria-describedby','ds-off'); } l.appendChild(o); });
        pane.appendChild(l); pane.appendChild(el('p',{'class':'ag-rail__note',id:'ds-off',text:'This rebuild carries data elements for two data sets: SPR and ACS Demographic Data.'})); pane.appendChild(confirmRow()); return; }
      if(open==='yr'){ var col=el('div',{'class':'ag-rail__col'}); pane.appendChild(col); /* one column, newest first, Confirm under it */
        col.appendChild(el('p',{'class':'ag-rail__ph',text:L.groups.yr.pane}));
        col.appendChild(el('p',{'class':'ag-rail__note ag-rail__cap-n',id:'cap-yr',text:'Choose up to '+D.cap+'.'}));
        var l2=el('div',{'class':'ag-rail__list',role:'group','aria-label':'Years','aria-describedby':'cap-yr'}); D.years.forEach(function(v){ l2.appendChild(opt('checkbox',v,S.yr.indexOf(v)>-1,function(on){ S.yr=on?S.yr.concat(v):S.yr.filter(function(x){return x!==v}); S.yr.sort().reverse(); renderRail(); capList(l2,S.yr.length); },S.yr.length>=D.cap)) });
        col.appendChild(l2); col.appendChild(confirmRow()); return; }
      if(open==='geo'){ pane.appendChild(el('p',{'class':'ag-rail__ph',text:L.groups.geo.pane}));
        D.geoTypes.forEach(function(v){ var live=v==='States & Territories'||v==='National';
          var b=el('button',{type:'button','class':'ag-rail__geo','aria-pressed':S.geo===v?'true':'false'}); b.innerHTML='<span></span>'+ARROW; b.firstChild.textContent=v;
          if(!live){ b.setAttribute('aria-disabled','true'); b.setAttribute('aria-describedby','geo-off'); }
          b.addEventListener('click',function(){ if(!live)return; if(S.geo!==v){S.geo=v;S.st=[]} render();
            /* keep focus on the pressed control after the re-render */
            var same=Array.prototype.filter.call(pane.querySelectorAll('.ag-rail__geo'),function(x){return x.textContent===v})[0]; if(same)same.focus({preventScroll:true}); });
          pane.appendChild(b); });
        pane.appendChild(el('p',{'class':'ag-rail__note',id:'geo-off',text:'The two tribal-organization lists are not part of this rebuild.'}));
        if(S.geo==='States & Territories'){ pane.appendChild(el('p',{'class':'ag-rail__ph',text:'Select States & Territories'}));
          pane.appendChild(el('p',{'class':'ag-rail__note ag-rail__cap-n',id:'cap-st',text:'Choose up to '+D.cap+'.'}));
          var l3=el('div',{'class':'ag-rail__list ag-rail__list--cols',role:'group','aria-label':'States','aria-describedby':'cap-st'}); D.states.forEach(function(s){ var v=s[0]; l3.appendChild(opt('checkbox',v+' ('+s[1]+')',S.st.indexOf(v)>-1,function(on){ S.st=on?S.st.concat(v):S.st.filter(function(x){return x!==v}); renderRail(); capList(l3,S.st.length); },S.st.length>=D.cap)) });
          pane.appendChild(l3); }
        pane.appendChild(confirmRow()); return; }
      if(open==='el'){ pane.appendChild(el('p',{'class':'ag-rail__ph',text:'Data Elements'}));
        S.ds.forEach(function(set){ var cg=D.catalogs[set]; if(!cg)return;
          pane.appendChild(el('p',{'class':'ag-rail__set',text:D.setTags[set]+' · '+cg.pane}));
          D[cg.cats].forEach(function(c){ var n=c.items?c.items.filter(function(x){return S.el.indexOf(x)>-1}).length:0;
          var h=el('h4',null,[el('span',{text:c.name+' ['+n+'/'+c.total+']'}),el('span',{'class':'d',text:c.note})]); var box=el('div',{'class':'ag-rail__cat'},[h]);
          if(c.items){ var l4=el('div',{'class':'ag-rail__list'}); c.items.forEach(function(v){ l4.appendChild(opt('checkbox',v,S.el.indexOf(v)>-1,function(on){ S.el=on?S.el.concat(v):S.el.filter(function(x){return x!==v}); render();
            var same=Array.prototype.filter.call(pane.querySelectorAll('.ag-rail__opt'),function(x){return x.textContent===v})[0]; if(same)same.querySelector('input').focus({preventScroll:true}); })) }); box.appendChild(l4); }
          pane.appendChild(box); }); });
        pane.appendChild(confirmRow()); return; }
      if(open==='results'){ renderResults(); return; }
      var nx=nextQ();
      if(nx&&nx[0]!=='run'){ var go=el('button',{type:'button','class':'ag-btn'}); go.innerHTML='<span></span>'+ARROW; go.firstChild.textContent=nx[1];
        go.addEventListener('click',function(){ open=nx[0]; render(); var f=pane.querySelector('input,button'); if(f)f.focus(); });
        pane.appendChild(el('div',{'class':'ag-rail__empty'},[el('strong',{text:'Data Explorer'}),el('span',{text:'Use the Filters on the left to create custom tables.'}),el('div',{'class':'ag-rail__next'},[go])])); return; }
      pane.appendChild(el('div',{'class':'ag-rail__empty'},[el('strong',{text:'Data Explorer'}),el('span',{text:'Use the Filters on the left to create custom tables.'})]));
    }
    /* ---------- the answer, built from the query (sample values) ---------- */
    var NS='http://www.w3.org/2000/svg';
    function sv(t,a){ var e=document.createElementNS(NS,t); for(var k in a)e.setAttribute(k,a[k]); return e; }
    function list(a){ return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]; }
    function value(place,yr,elm){ /* sample only: population scale x element rate x yearly drift x stable jitter */
      var h=7, k=place+'|'+yr+'|'+elm; for(var c=0;c<k.length;c++)h=(h*31+k.charCodeAt(c))%100003;
      var big=D.perM[elm]>=1000, drift=big?1+0.006*(Number(yr)-2020):1+0.035*(Number(yr)-2013), jit=1+((h%1000)/1000-0.5)*(big?0.03:0.24);
      var v=(D.popM[place]||1)*D.perM[elm]*drift*jit; if(big){ var m=Math.pow(10,Math.floor(Math.log10(v))-1); return Math.round(v/m)*m; } return Math.max(1,Math.round(v)); } /* population samples keep two significant figures, so none reads as a census count */
    function fmt(v){ return v.toLocaleString('en-US'); }
    function short(v){ return v>=1e6?(Math.round(v/1e5)/10)+'M':(v>=1e4?Math.round(v/1e3)+'k':fmt(Math.round(v))); }
    function nice(m){ var p=Math.pow(10,Math.floor(Math.log10(m))), f=m/p; return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p; }
    function marker(g,shape,x,y){ var r=4.5;
      if(shape===0)g.appendChild(sv('circle',{cx:x,cy:y,r:r}));
      else if(shape===1)g.appendChild(sv('rect',{x:x-r,y:y-r,width:2*r,height:2*r}));
      else if(shape===2)g.appendChild(sv('path',{d:'M'+x+' '+(y-r-1)+'L'+(x+r+1)+' '+(y+r)+'L'+(x-r-1)+' '+(y+r)+'Z'}));
      else if(shape===3)g.appendChild(sv('path',{d:'M'+x+' '+(y-r-1)+'L'+(x+r+1)+' '+y+'L'+x+' '+(y+r+1)+'L'+(x-r-1)+' '+y+'Z'}));
      else g.appendChild(sv('path',{d:'M'+(x-r)+' '+(y-r)+'L'+(x+r)+' '+(y+r)+'M'+(x+r)+' '+(y-r)+'L'+(x-r)+' '+(y+r),'class':'x'})); }
    var DASH=['','7 4','2 4','10 4 2 4','14 5'];
    function chart(elm,places,yrs){ /* one line per place; marker shape and dash tell them apart without color. One year: bars. */
      var up=yrs.slice().sort(), max=0, W=280, L=46, R=20, T=12;
      places.forEach(function(p){ up.forEach(function(y){ max=Math.max(max,value(p,y,elm)); }); }); max=nice(max);
      var label=elm+': '+places.map(function(p){return p+' '+up.map(function(y){return y+' '+fmt(value(p,y,elm))}).join(', ')}).join('; ')+'. Sample values.';
      var svg, cap=el('figcaption',{'class':'ag-chart__t'},[el('span',{text:elm}),el('span',{'class':'ag-chart__y',text:(up.length>1?up[0]+' to '+up[up.length-1]:up[0]+' only')+(D.perM[elm]>=1000?' · sample values':'')})]);
      if(up.length<2){ var bh=22, gap=10, H=T+places.length*(bh+gap)+4, BL=58;
        svg=sv('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':label});
        places.forEach(function(p,n){ var v=value(p,up[0],elm), y=T+n*(bh+gap), w=Math.max(2,(W-BL-64)*v/max);
          var t=sv('text',{x:BL-8,y:y+bh/2+5,'text-anchor':'end'}); t.textContent=p; svg.appendChild(t);
          svg.appendChild(sv('rect',{x:BL,y:y,width:w.toFixed(1),height:bh,'class':'bar'}));
          var vt=sv('text',{x:BL+w+6,y:y+bh/2+5,'class':'v'}); vt.textContent=short(v)+(D.perM[elm]>=1000?' (sample)':''); svg.appendChild(vt); });
        return el('figure',{'class':'ag-chart ag-chart--bars'},[cap,svg]); }
      var H=190, B=30; svg=sv('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':label});
      for(var t=0;t<=4;t++){ var yv=max*t/4, yy=T+(H-T-B)*(1-t/4); svg.appendChild(sv('line',{x1:L,x2:W-R,y1:yy,y2:yy,'class':'grid'})); var tx=sv('text',{x:L-6,y:yy+4,'text-anchor':'end'}); tx.textContent=short(yv); svg.appendChild(tx); }
      function X(i){ return L+(W-R-L)*i/(up.length-1); }
      up.forEach(function(y,i){ var tx=sv('text',{x:X(i),y:H-8,'text-anchor':'middle'}); tx.textContent=up.length>3&&i%2&&i!==up.length-1?'':y; svg.appendChild(tx); });
      places.forEach(function(p,n){ var g=sv('g',{'class':'s s'+(n%5)}); var d='';
        up.forEach(function(y,i){ var yy=T+(H-T-B)*(1-value(p,y,elm)/max); d+=(i?'L':'M')+X(i).toFixed(1)+' '+yy.toFixed(1); });
        g.appendChild(sv('path',{d:d,'class':'line','stroke-dasharray':DASH[n%5]}));
        up.forEach(function(y,i){ marker(g,n%5,X(i),T+(H-T-B)*(1-value(p,y,elm)/max)); }); svg.appendChild(g); });
      var key=el('ul',{'class':'ag-chart__key'}); places.forEach(function(p,n){ var s=sv('svg',{viewBox:'0 0 34 12','aria-hidden':'true'}); var g=sv('g',{'class':'s s'+(n%5)});
        g.appendChild(sv('path',{d:'M1 6H33','class':'line','stroke-dasharray':DASH[n%5]})); marker(g,n%5,17,6); s.appendChild(g); key.appendChild(el('li',null,[s,el('span',{text:p})])); });
      return el('figure',{'class':'ag-chart'},[cap,svg,key]); }
    function renderResults(){
      var places=S.geo==='States & Territories'?S.st.map(abbr):[S.geo], els=[];
      S.ds.forEach(function(set){ var cg=D.catalogs[set]; if(!cg)return; D[cg.cats].forEach(function(c){ (c.items||[]).forEach(function(x){ if(S.el.indexOf(x)>-1)els.push(x); }); }); });
      var two=S.ds.filter(function(x){return D.catalogs[x]}).length>1;
      pane.appendChild(el('p',{'class':'ag-rail__ph ag-rail__rh',tabindex:'-1',text:L.results}));
      pane.appendChild(el('p',{'class':'ag-rail__q',text:list(S.ds)+' · '+list(S.yr)+' · '+list(places)+' · '+list(els)}));
      var tb=el('table',{'class':'ag-rail__table ag-rail__table--sample'}), hr=el('tr');
      tb.appendChild(el('caption',{text:'Sample values, not AGID figures'}));
      [S.geo==='States & Territories'?'Place':'Geography','Year'].forEach(function(h){ hr.appendChild(el('th',{scope:'col',text:h})); });
      els.forEach(function(e){ var th=el('th',{scope:'col'}); var big=D.perM[e]>=1000; if(two||big)th.appendChild(el('span',{'class':'ag-rail__tag',text:(two?D.setTags[setOf(e)]:'')+(two&&big?' · ':'')+(big?'Sample':'')})); th.appendChild(document.createTextNode(e)); hr.appendChild(th); });
      tb.appendChild(el('thead',null,[hr])); var body=el('tbody');
      places.forEach(function(p){ S.yr.forEach(function(y){ var r=el('tr',null,[el('th',{scope:'row',text:p}),el('td',{text:y})]);
        els.forEach(function(e){ r.appendChild(el('td',{'class':'n',text:fmt(value(p,y,e))})); }); body.appendChild(r); }); });
      tb.appendChild(body); pane.appendChild(tb);
      var charts=el('div',{'class':'ag-charts'}); els.forEach(function(e){ var f=chart(e,places,S.yr); if(two)f.querySelector('.ag-chart__t').insertBefore(el('span',{'class':'ag-rail__tag',text:D.setTags[setOf(e)]}),f.querySelector('.ag-chart__t').firstChild); charts.appendChild(f); }); pane.appendChild(charts);
      pane.appendChild(el('p',{'class':'ag-rail__cap',html:'<strong>Your query, answered with sample values.</strong>'})); }
    var side=root.querySelector('.ag-rail__side'), home=pane.parentNode, phone=window.matchMedia('(max-width:767px)');
    function place(){ /* phones: the pane opens right under the control that opened it, where the reader is */
      if(phone.matches&&open&&G[open]){ G[open].appendChild(pane); }
      else if(phone.matches&&open==='results'){ side.appendChild(pane); }
      else if(phone.matches&&!open){ side.insertBefore(pane, root.querySelector('.ag-rail__run')); }
      else if(pane.parentNode!==home){ home.appendChild(pane); }
      root.classList.toggle('is-closed',!open); }
    function nextQ(){ var G2=L.groups; if(!S.ds.length)return['ds',G2.ds.label,1,G2.ds.q]; if(!S.yr.length)return['yr',G2.yr.label,2,G2.yr.q];
      if(!S.geo||(S.geo==='States & Territories'&&!S.st.length))return['geo',G2.geo.label,3,G2.geo.q]; if(!S.el.length)return['el',G2.el.label,4,G2.el.q]; return['run',L.run,5,'']; }
    var hint=document.getElementById('try-l');
    function render(){ renderRail(); renderPane(); place(); status.textContent=(ready()&&S.el.length)?L.run+' is ready.':'';
      if(hint){ var q=nextQ(); hint.textContent=open==='results'?L.results:(q[0]==='run'?L.run+' is ready':'Question '+q[2]+' of 4: '+q[3]); } }
    if(phone.addEventListener) phone.addEventListener('change',function(){ place(); });
    Object.keys(G).forEach(function(g){ var b=G[g].querySelector('.ag-rail__open'); b.innerHTML='<span class="t"></span>'+ARROW;
      b.addEventListener('click',function(){ if(open!==g){ open=g; render(); } var f=pane.querySelector('input:not([disabled]),button:not([aria-disabled="true"])'); if(f)f.focus({preventScroll:true}); });
      G[g].querySelector('.ag-rail__clear').addEventListener('click',function(){clear(g)}); });
    run.addEventListener('click',function(){ if(!ready()||!S.el.length)return; open='results'; render();
      /* focus the Results heading; bring it to the top unless the answer already has most of the screen */
      var h=pane.querySelector('.ag-rail__rh'); if(h){ var r=h.getBoundingClientRect(); if(r.top<0||r.top>window.innerHeight*0.4)h.scrollIntoView({block:'start'}); h.focus({preventScroll:true}); } });
    var sample=document.querySelector('[data-sample]');
    if(sample)sample.addEventListener('click',function(){ /* a ready-made query */
      S={ds:['State Performance Reports (SPR)'],yr:['2022','2021','2020'],geo:'States & Territories',st:['Arizona','Colorado','Utah'],el:['Congregate Meals','Home Delivered Meals','Nutrition Education']};
      open=null; render(); run.click(); });
    root.querySelector('.ag-rail__all').addEventListener('click',function(){ S={ds:[],yr:[],geo:null,st:[],el:[]}; open='ds'; render();
      /* the rail gets shorter, so bring its top (and question 1) back where the reader is */
      var top=(hint||root).getBoundingClientRect().top; if(top<0||top>window.innerHeight*0.5)(hint||root).scrollIntoView({block:'start'});
      var f=pane.querySelector('input'); if(f)f.focus({preventScroll:true}); });
    render();
  });
})();
