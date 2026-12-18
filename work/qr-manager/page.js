// Repoint demo: one control swaps the destination, the scan page, the flyer's age and the
// code's history in place, counts the changes, and the reprint count never moves.
// Restore in the history is a real button: it repoints the code to that older page.
(function(){
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var DEST = ['example.com/biscuit/lost','example.com/biscuit/home'];
  // Retired is a status, so day 60 closes the last destination and adds no row to the history
  var ROUTE = [DEST[0], DEST[1], 'a goodbye page'];
  var STATUS = ['Active','Active','Retired'];
  var CAP = ['Change the destination and this page stays here, one tap from Restore.','The old page waits in the code’s history, one tap from Restore.','The history stays, and the address is never given to another code.'];
  // each day's history, newest first: [destination, when, restore-to day or null]
  var HIST = [
    [[0,'Day 1 to now',null]],
    [[1,'Day 11 to now',null],[0,'Day 1 to Day 11',0]],
    [[1,'Day 11 to Day 60',null],[0,'Day 1 to Day 11',null]]
  ];
  document.querySelectorAll('[data-stepper]').forEach(function(root){
    var btns=[].slice.call(root.querySelectorAll('[data-step]'));
    var panels=[].slice.call(root.querySelectorAll('[data-panel]'));
    var route=root.querySelector('[data-route]');
    var changes=root.querySelector('[data-changes]');
    var hist=root.querySelector('[data-history]');
    var status=root.querySelector('[data-status]'), cap=root.querySelector('[data-hist-cap]');
    var cur=0;
    function drawHistory(){
      hist.textContent=''; status.textContent=STATUS[cur]; cap.textContent=CAP[cur];
      HIST[cur].forEach(function(row, k){
        var li=document.createElement('li');
        var u=document.createElement('span'); u.className='qa-hist__url'; u.textContent=DEST[row[0]]; li.appendChild(u);
        var w=document.createElement('span'); w.className='qa-hist__when'; w.textContent=row[1]; li.appendChild(w);
        if(k===0 && cur<2){ var c=document.createElement('span'); c.className='qa-hist__now'; c.textContent='Current'; li.appendChild(c); }
        else if(row[2]!==null){
          var b=document.createElement('button'); b.type='button'; b.className='qa-hist__restore'; b.textContent='Restore';
          b.setAttribute('aria-label','Restore '+DEST[row[0]]);
          b.addEventListener('click',function(){ go(row[2]); btns[row[2]].focus(); });
          li.appendChild(b);
        }
        hist.appendChild(li);
      });
    }
    function go(i, focus){
      if(focus) btns[i].focus();
      if(i===cur) return;
      cur=i; root.dataset.day=String(i);
      btns.forEach(function(b){ b.setAttribute('aria-pressed', String(+b.dataset.step===i)); });
      panels.forEach(function(p){ p.hidden = +p.dataset.panel!==i; });
      route.textContent=ROUTE[i];
      changes.textContent=i;
      drawHistory();
      if(!still.matches){
        [route, changes, hist.firstChild].concat(panels.filter(function(p){return !p.hidden;})).forEach(function(el){
          el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new');
        });
      }
    }
    btns.forEach(function(b,i){
      b.addEventListener('click',function(){ go(i); });
      b.addEventListener('keydown',function(e){
        if(e.key==='ArrowRight'||e.key==='ArrowDown'){ e.preventDefault(); go((i+1)%btns.length,true); }
        if(e.key==='ArrowLeft'||e.key==='ArrowUp'){ e.preventDefault(); go((i+btns.length-1)%btns.length,true); }
      });
    });
    drawHistory();
  });
})();

// Sticker: picking a week changes the destination. The printed address and the reprint count stay put.
// Back of house: one set of tabs changes the laptop and the phone together.
// pds.js owns the keys and the selected state of both controls and sends these events.
(function(){
  var sticker=document.querySelector('[data-sticker]');
  if(sticker) sticker.addEventListener('pds:choice',function(e){
    sticker.querySelector('[data-say-out]').textContent=e.detail.choice.dataset.say;
  });
  var boh=document.querySelector('[data-boh]');
  if(boh) boh.addEventListener('pds:tab',function(e){
    var i=[].indexOf.call(boh.querySelectorAll('[role="tab"]'),e.detail.tab);
    boh.querySelectorAll('[data-shot]').forEach(function(s){ s.hidden = +s.dataset.shot!==i; });
  });
})();
