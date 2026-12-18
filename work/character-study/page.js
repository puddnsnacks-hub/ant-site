/* Character Study. Two pieces: the letter wall (type, tap to see large, judge) and the x you measure yourself.
   Everything works by keyboard; reduced motion skips the pops and the glide. */
(function(){
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){ return document.getElementById(id); }

  /* ---------- the wall ---------- */
  var input = $('cs-letters'), wall = $('cs-wall'), list = $('cs-tiles'), big = $('cs-big'), nameEl = $('cs-name'), live = $('cs-live');
  var tiles = [].slice.call(list.querySelectorAll('.cs-tile'));
  var judges = [].slice.call(wall.querySelectorAll('.cs-v'));
  var picked = tiles[0], shown = 'Ag';
  var ctx = document.createElement('canvas').getContext('2d');

  function ink(el, U){ /* the letters' real ink box in this face, in em, read at the size it will be drawn (Fraunces changes shape with size) */
    var c = getComputedStyle(el);
    ctx.font = c.fontStyle + ' ' + c.fontWeight + ' ' + U + 'px ' + c.fontFamily;
    var m = ctx.measureText(shown);
    return {l: -m.actualBoundingBoxLeft / U, r: m.actualBoundingBoxRight / U, a: m.actualBoundingBoxAscent / U, d: m.actualBoundingBoxDescent / U,
            base: (1 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / U) / 2};
  }
  function place(el, k, size, baseline){
    var g = el.querySelector('.cs-g');
    g.style.fontSize = size + 'px';
    g.style.transform = 'translate(' + (el.clientWidth / 2 - (k.l + k.r) / 2 * size) + 'px,' + (baseline - k.base * size) + 'px)';
  }
  function fitOne(k, w, h){ return Math.min(w / (k.r - k.l), h / (k.a + k.d)); }
  function fit(){
    wall.classList.add('is-fit');
    var w = tiles[0].clientWidth, h = tiles[0].clientHeight, size = h / 2, own = h / 2, ks, baseline, pass;
    /* one size and one baseline for every face, so shapes compare fairly; Boldonse is far bigger, so it fits itself */
    for (pass = 0; pass < 3; pass++) {
      ks = tiles.map(function(t, i){ return ink(t, i === 7 ? own : size); });
      var a = 0, d = -1, wide = 0;
      ks.slice(0, 7).forEach(function(k){ a = Math.max(a, k.a); d = Math.max(d, k.d); wide = Math.max(wide, k.r - k.l); });
      size = Math.min(w * .8 / wide, h * .72 / (a + d));
      baseline = h / 2 + (a - d) / 2 * size;
      own = Math.min(size, fitOne(ks[7], w * .8, h * .72));
    }
    tiles.forEach(function(t, i){ place(t, ks[i], i === 7 ? own : size, baseline); });
    var s = big.clientHeight / 2, kb;
    for (pass = 0; pass < 3; pass++) { kb = ink(big, s); s = fitOne(kb, big.clientWidth * .8, big.clientHeight * .74); }
    place(big, kb, s, big.clientHeight / 2 + (kb.a - kb.d) / 2 * s);
  }
  function pop(el){ if (still) return; el.classList.remove('is-flip'); void el.offsetWidth; el.classList.add('is-flip'); }
  function sync(){
    tiles.forEach(function(t){
      var v = t.dataset.v || '';
      t.setAttribute('aria-pressed', t === picked ? 'true' : 'false');
      t.setAttribute('aria-label', t.dataset.name + ', ' + (v ? 'verdict ' + v : 'no verdict yet'));
      t.querySelector('.cs-tile__v').textContent = v ? v.charAt(0).toUpperCase() + v.slice(1) : '';
    });
    judges.forEach(function(b){ b.setAttribute('aria-pressed', picked.dataset.v === b.dataset.v ? 'true' : 'false'); });
    nameEl.textContent = picked.dataset.name;
    big.className = 'cs-pick__stage cs-face--' + picked.dataset.face;
  }
  tiles.forEach(function(t, i){
    t.style.setProperty('--i', i);
    t.addEventListener('click', function(){ picked = t; sync(); fit(); pop(big); live.textContent = t.dataset.name + ' is set large.'; });
  });
  judges.forEach(function(b){
    b.addEventListener('click', function(){
      if (picked.dataset.v === b.dataset.v) delete picked.dataset.v; else picked.dataset.v = b.dataset.v;
      sync();
      live.textContent = picked.dataset.name + ': ' + (picked.dataset.v || 'no verdict') + '.';
    });
  });
  input.addEventListener('input', function(){
    var s = input.value.replace(/[^\x21-\x7e]/g, '').slice(0, 4);
    if (s !== input.value) input.value = s;
    shown = s || 'Ag';
    [].forEach.call(wall.querySelectorAll('.cs-g'), function(g){ g.textContent = shown; });
    fit(); pop(list);
  });
  sync(); fit();
  if (document.fonts) {
    Promise.all(tiles.map(function(t){ var c = getComputedStyle(t); return document.fonts.load(c.fontStyle + ' ' + c.fontWeight + ' 100px ' + c.fontFamily, 'Ag'); })).then(fit, fit);
  }
  window.addEventListener('resize', fit);

  /* ---------- fonts fib ---------- */
  var SAID = .024, TOP = .456, MAX = .56, KEY = .012;
  var band = $('cs-fibs'), stage = $('cs-stage'), range = $('cs-range'), read = $('cs-read'), say = $('cs-say'), go = $('cs-measure'), raf = 0;
  var lines = {
    rest: 'Where is the top of this x?',
    under: 'Keep going.',
    past: 'The file stopped at 0.024. The x did not.',
    landed: 'The file said 0.024.',
    over: 'That is past the top. Come back down.'
  };
  function set(v, gliding){
    v = Math.max(0, Math.min(MAX, v));
    if (!gliding && Math.abs(v - TOP) < .011) v = TOP; /* the line catches on the real top */
    v = Math.round(v * 1000) / 1000;
    var state = v === 0 ? 'rest' : v <= SAID ? 'under' : v < TOP ? 'past' : v === TOP ? 'landed' : 'over';
    range.value = v;
    range.setAttribute('aria-valuetext', v.toFixed(3) + ' em');
    stage.style.setProperty('--page-v', v);
    read.textContent = v.toFixed(3);
    if (band.dataset.state !== state) {
      band.dataset.state = state;
      say.textContent = lines[state];
      go.textContent = state === 'landed' ? 'Start over' : 'Measure it for me';
    }
  }
  function stop(){ cancelAnimationFrame(raf); raf = 0; }
  range.addEventListener('input', function(){ stop(); set(+range.value); });
  range.addEventListener('keydown', function(e){
    var d = {ArrowUp: KEY, ArrowRight: KEY, ArrowDown: -KEY, ArrowLeft: -KEY, PageUp: KEY * 5, PageDown: -KEY * 5}[e.key];
    if (!d) return;
    e.preventDefault(); stop(); set(+range.value + d);
  });
  /* with a mouse the line can be pulled from anywhere on the letter; touch uses the rail, so the page still scrolls */
  function fromY(y){
    var r = range.getBoundingClientRect(), grip = parseFloat(getComputedStyle(stage.querySelector('.cs-grip')).height);
    return (r.bottom - grip / 2 - y) / (r.height - grip) * MAX;
  }
  stage.addEventListener('pointerdown', function(e){
    if (e.pointerType !== 'mouse' || e.button || e.target === range) return;
    e.preventDefault(); stop(); stage.setPointerCapture(e.pointerId); set(fromY(e.clientY));
  });
  stage.addEventListener('pointermove', function(e){ if (stage.hasPointerCapture(e.pointerId)) set(fromY(e.clientY)); });
  go.addEventListener('click', function(){
    stop();
    if (band.dataset.state === 'landed') { set(0); return; }
    if (still) { set(TOP); return; }
    var from = +range.value, t0 = performance.now(), ms = 1400;
    (function step(now){
      var p = Math.min(1, Math.max(0, (now - t0) / ms)), e = 1 - Math.pow(1 - p, 3);
      set(p < 1 ? from + (TOP - from) * e : TOP, p < 1);
      raf = p < 1 ? requestAnimationFrame(step) : 0;
    })(t0);
  });
  set(0);
})();
