/* Character Study. Three pieces: the letter grid with its outline, the set you build, and the baseline you measure.
   Everything works by keyboard; reduced motion skips the glide. */
(function(){
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){ return document.getElementById(id); }
  function all(sel, root){ return [].slice.call((root || document).querySelectorAll(sel)); }
  function press(list, on){ list.forEach(function(b){ b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); }); }
  var live = $('cs-live');

  /* ---------- the letter grid ---------- */
  var grid = $('cs-grid'), letters = all('.cs-ltr', grid), spots = all('.cs-spot', grid), over = $('cs-over'), names = $('cs-names');
  function flip(sw, key){
    var on = sw.getAttribute('aria-checked') !== 'true';
    sw.setAttribute('aria-checked', on ? 'true' : 'false');
    grid.setAttribute('data-' + key, on ? 'on' : 'off');
  }
  over.addEventListener('click', function(){ flip(over, 'over'); });
  names.addEventListener('click', function(){ flip(names, 'names'); });
  letters.forEach(function(b){
    b.addEventListener('click', function(){
      press(letters, b);
      grid.toggleAttribute('data-one', b.dataset.ch.length === 1);
      all('text', grid).forEach(function(t){ t.textContent = b.dataset.ch; });
    });
  });
  spots.forEach(function(s){
    s.addEventListener('click', function(){
      press(spots, s);
      $('cs-over-f').textContent = s.dataset.name;
      all('.cs-spot__o', grid).forEach(function(t){ t.setAttribute('class', 'cs-spot__o cs-gf--' + s.dataset.f); });
      if (grid.dataset.over === 'off') flip(over, 'over');
      live.textContent = s.dataset.name + ' is outlined over every font.';
    });
  });

  /* ---------- the set ---------- */
  var build = $('cs-build'), roles = all('.cs-role'), tiles = all('.cs-tile'), size = $('cs-size'), lh = $('cs-lh'), role = 'heading';
  var small = window.innerWidth < 768;
  var set = {
    heading: {face: 3, size: small ? 40 : 64, lh: 1.05, min: 28, max: small ? 48 : 88},
    body: {face: 6, size: 20, lh: 1.5, min: 16, max: 28},
    label: {face: 4, size: 20, lh: 1.2, min: 14, max: 28}
  };
  var weight = {1: 700, 2: 400, 3: 800, 4: 400, 5: 900, 6: 400, 7: 400, 8: 400};
  var family = {1: '"Fraunces", serif', 2: '"Fraunces", serif', 3: '"Bricolage Grotesque", sans-serif', 4: '"Afacad Flux", sans-serif', 5: '"Afacad Flux", sans-serif', 6: '"Sarabun", sans-serif', 7: '"Libertinus Serif", serif', 8: '"Boldonse", sans-serif'};
  function title(face){ return tiles[face - 1].dataset.name; }
  /* Boldonse draws far larger than the rest at the same size, so it stops sooner and needs more room between lines. */
  function limit(s){ return s.face === 8 ? Math.round(s.max * .6) : s.max; }
  function floor(s){ return s.face === 8 ? 1.5 : .9; }
  function draw(){
    Object.keys(set).forEach(function(r){
      var s = set[r]; s.size = Math.min(s.size, limit(s)); s.lh = Math.max(s.lh, floor(s));
      var p = '--type-' + r + '-';
      all('[data-for="' + r + '"]', build).forEach(function(el){
        if (el.parentNode.id === 'cs-try') el.hidden = r !== role;
        el.className = el.className.replace(/cs-face--\d/, 'cs-face--' + s.face);
        el.classList.toggle('is-on', r === role);
        el.style.setProperty('--size', s.size); el.style.setProperty('--lh', s.lh);
      });
      $('cs-' + r + '-f').textContent = title(s.face);
      $('cs-css').querySelector('[data-role="' + r + '"]').textContent = p + 'family: ' + family[s.face] + ';\n' + (s.face === 2 ? p + 'style: italic;\n' : '') + p + 'weight: ' + weight[s.face] + ';\n' + p + 'size: ' + s.size + 'px;\n' + p + 'line-height: ' + s.lh + ';';
    });
    var now = set[role], top = limit(now);
    press(roles, roles.filter(function(b){ return b.dataset.role === role; })[0]);
    press(tiles, tiles[now.face - 1]);
    size.min = now.min; size.max = top; size.value = now.size; lh.min = floor(now); lh.value = now.lh;
    $('cs-size-o').textContent = now.size + 'px'; $('cs-line-o').textContent = now.lh;
  }
  roles.forEach(function(b){ b.addEventListener('click', function(){ role = b.dataset.role; draw(); }); });
  tiles.forEach(function(t){ t.addEventListener('click', function(){ set[role].face = +t.dataset.face; draw(); live.textContent = t.dataset.name + ' is the ' + role + ' font.'; }); });
  size.addEventListener('input', function(){ set[role].size = +size.value; draw(); });
  lh.addEventListener('input', function(){ set[role].lh = +lh.value; draw(); });
  draw();

  /* ---------- baselines fib ---------- */
  var TRUE = .08, MAX = .16, KEY = .004;
  var band = $('cs-fibs'), stage = $('cs-stage'), range = $('cs-range'), read = $('cs-read'), say = $('cs-say'), go = $('cs-measure'), raf = 0;
  var lines = {
    rest: 'Where the file says it stands.',
    under: 'Keep going.',
    landed: 'It really stands here.',
    over: 'Too high. Come back down.'
  };
  function move(v, gliding){
    v = Math.max(0, Math.min(MAX, v));
    if (!gliding && Math.abs(v - TRUE) < .0035) v = TRUE; /* the line catches on the real baseline */
    v = Math.round(v * 1000) / 1000;
    var state = v === 0 ? 'rest' : v < TRUE ? 'under' : v === TRUE ? 'landed' : 'over';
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
  range.addEventListener('input', function(){ stop(); move(+range.value); });
  range.addEventListener('keydown', function(e){
    var d = {ArrowUp: KEY, ArrowRight: KEY, ArrowDown: -KEY, ArrowLeft: -KEY, PageUp: KEY * 5, PageDown: -KEY * 5}[e.key];
    if (!d) return;
    e.preventDefault(); stop(); move(+range.value + d);
  });
  /* with a mouse the line can be pulled from anywhere on the letter; touch uses the rail, so the page still scrolls */
  function fromY(y){
    var r = range.getBoundingClientRect(), grip = parseFloat(getComputedStyle(stage.querySelector('.cs-grip')).height);
    return (r.bottom - grip / 2 - y) / (r.height - grip) * MAX;
  }
  stage.addEventListener('pointerdown', function(e){
    if (e.pointerType !== 'mouse' || e.button || e.target === range) return;
    e.preventDefault(); stop(); stage.setPointerCapture(e.pointerId); move(fromY(e.clientY));
  });
  stage.addEventListener('pointermove', function(e){ if (stage.hasPointerCapture(e.pointerId)) move(fromY(e.clientY)); });
  go.addEventListener('click', function(){
    stop();
    if (band.dataset.state === 'landed') { move(0); return; }
    if (still) { move(TRUE); return; }
    var from = +range.value, t0 = performance.now(), ms = 1400;
    (function step(now){
      var p = Math.min(1, Math.max(0, (now - t0) / ms)), e = 1 - Math.pow(1 - p, 3);
      move(p < 1 ? from + (TRUE - from) * e : TRUE, p < 1);
      raf = p < 1 ? requestAnimationFrame(step) : 0;
    })(t0);
  });
  move(0);
})();
