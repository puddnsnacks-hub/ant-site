/* Research sub-page: the stage rail (progress as you scroll, buttons that scroll to a stage) and stage 6's folder tabs. */
(function () {
  var CALM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var rail = document.querySelector('.rrail'); if (!rail) return;
  var btns = [].slice.call(rail.querySelectorAll('.rrail__b'));
  var secs = btns.map(function (b) { return document.getElementById(b.dataset.go); });
  var bar = rail.querySelector('.rrail__bar span');
  var now = document.createElement('p'); now.className = 'rrail__now'; now.setAttribute('aria-hidden', 'true'); rail.appendChild(now);
  var lock = 0;
  function mark(i) {
    btns.forEach(function (b, j) {
      if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.classList.toggle('is-done', j < i);
    });
    now.textContent = (i + 1) + ' / ' + btns.length + ' · ' + btns[i].querySelector('.rrail__t').textContent;
    rail.style.setProperty('--prog', (btns.length > 1 ? i / (btns.length - 1) * 100 : 0) + '%');
  }
  function spy() {
    if (Date.now() < lock) return;
    var line = window.innerHeight * 0.35, cur = 0;
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= line) cur = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = secs.length - 1;
    mark(cur);
  }
  btns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      mark(i); lock = Date.now() + (CALM.matches ? 100 : 2500);
      secs[i].scrollIntoView({ behavior: CALM.matches ? 'auto' : 'smooth', block: 'start' });
      var h = secs[i].querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    });
  });
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('scrollend', function () { if (lock) { lock = 0; spy(); } });
  window.addEventListener('resize', spy);
  spy();

  var tabs = [].slice.call(document.querySelectorAll('.rtab'));
  function select(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t, false); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return; e.preventDefault(); select(tabs[(n + tabs.length) % tabs.length], true);
    });
  });
})();
