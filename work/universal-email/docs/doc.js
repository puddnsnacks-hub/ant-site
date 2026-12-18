/* Document template (WO-04): the table of contents.
   Desktop (960 px and wider): the contents stay open and sticky; the link for the section in view is marked.
   Phones: the contents start closed under a "Contents" bar and close again after a link is chosen.
   Without JavaScript the contents simply stay open. */
(function () {
  var toc = document.querySelector('.doc-toc');
  if (!toc) return;
  var det = toc.querySelector('details');
  var mq = window.matchMedia('(max-width: 959px)');

  function fit() { if (det) det.open = !mq.matches; }
  fit();
  if (mq.addEventListener) mq.addEventListener('change', fit); else if (mq.addListener) mq.addListener(fit);

  if (det) {
    // On desktop the summary is hidden; keep the list open even if something toggles it.
    det.addEventListener('toggle', function () { if (!mq.matches && !det.open) det.open = true; });
    toc.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a && mq.matches) det.open = false;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mq.matches && det.open) { det.open = false; toc.querySelector('summary').focus(); }
    });
  }

  // Mark the section in view.
  var links = [].slice.call(toc.querySelectorAll('a[href^="#"]'));
  var map = {};
  links.forEach(function (a) { var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) map[el.id] = a; });
  var targets = Object.keys(map).map(function (id) { return document.getElementById(id); });
  if (!targets.length) return;
  targets.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
  var ticking = false;
  function mark() {
    ticking = false;
    var line = mq.matches ? 140 : 120, cur = targets[0];
    targets.forEach(function (t) { if (t.getBoundingClientRect().top <= line) cur = t; });
    links.forEach(function (a) { if (a !== map[cur.id]) a.removeAttribute('aria-current'); });
    map[cur.id].setAttribute('aria-current', 'location');
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();
})();

/* Block pages (apn-blk): mark a spec card that fits the screen with .is-fit, so doc.css can keep it in view
   beside a taller module stack. A card taller than the screen gets no class and scrolls normally.
   Without JavaScript every card scrolls normally. */
(function () {
  var cards = [].slice.call(document.querySelectorAll('.apn-blk>.d-stackspec>.d-spec'));
  if (!cards.length) return;
  var TOP = 104, GAP = 24;
  function check() {
    var room = window.innerHeight - TOP - GAP;
    cards.forEach(function (c) { c.classList.toggle('is-fit', c.offsetHeight <= room); });
  }
  check();
  window.addEventListener('resize', check);
  if (window.ResizeObserver) { var ro = new ResizeObserver(check); cards.forEach(function (c) { ro.observe(c); }); }
})();
