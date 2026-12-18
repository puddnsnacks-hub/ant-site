/* How a machine reads: one line read three ways. The radio keys come from pds.js, which fires pds:choice. */
(function () {
  'use strict';
  var hero = document.querySelector('.hm-hero'); if (!hero) return;
  var G = [
    { q: 'Is “light” a setting (light or dark mode), or a folder on the way to the color?', a: 'The light-mode setting', b: 'One folder in the path', k: '.light is part of the key, so it is the mode.' },
    { q: 'Is this an arrow that broke when it was saved, or text someone meant to type?', a: 'A broken arrow', b: 'Text meant to be there', k: 'There is no arrow left to break. A key and a colon say how the two sides relate.' },
    { q: 'The line splits names with slashes. The spec file uses dots. Which is real?', a: 'Slashes', b: 'Dots, as in the spec file', k: 'Dots only, the same as the spec file.' },
    { q: 'Is 60 a step on the color scale, or a percentage?', a: 'Step 60 of the harbor scale', b: '60 percent, or an opacity', k: '60 is the last step of a path to look up, not a number to read.' },
    { q: 'Does the dot split the line into two facts, or is it part of the color?', a: 'A divider between light and dark', b: 'Part of the color', k: 'One fact per line. Nothing has to be split.' },
    { q: 'Does the arrow mean “points to”, or is it part of a name?', a: '“Light points to this color”', b: 'Part of the color’s name', k: 'The word alias says it: this name points to that color.' }
  ];
  var lines = [].slice.call(hero.querySelectorAll('.hm-line')), spots = [].slice.call(hero.querySelectorAll('.hm-g'));
  var n = hero.querySelector('.hm-n b'), nt = hero.querySelector('.hm-n span'), count = hero.querySelector('.hm-n');
  var ask = hero.querySelector('.hm-ask'), ab = hero.querySelector('.hm-ab'), next = hero.querySelector('.hm-next');
  var view = 'machine', at = 0;
  function draw() {
    var g = G[at], keys = view === 'keys', person = view === 'person';
    hero.dataset.view = view;
    lines.forEach(function (l) { l.hidden = l.dataset.for !== view; });
    spots.forEach(function (s) { s.setAttribute('aria-pressed', String(+s.dataset.g === at)); });
    count.hidden = person;
    n.textContent = keys ? '0' : '6';
    nt.textContent = keys ? 'places to guess' : 'places a machine has to guess';
    ask.textContent = person ? 'A person guesses right from experience, or asks.' : keys ? g.k : g.q;
    ab.hidden = view !== 'machine';
    ab.children[0].textContent = g.a; ab.children[2].textContent = g.b;
    next.textContent = person ? 'Read it like a machine' : keys ? 'See the next answer' : 'See the next guess';
  }
  hero.addEventListener('pds:choice', function (e) { view = e.detail.choice.dataset.view; draw(); });
  spots.forEach(function (s) { s.addEventListener('click', function () { at = +s.dataset.g; draw(); }); });
  next.addEventListener('click', function () {
    if (view === 'person') { hero.querySelector('.pds-choice[data-view="machine"]').click(); return; }
    at = (at + 1) % G.length; draw();
  });
  draw();
})();
