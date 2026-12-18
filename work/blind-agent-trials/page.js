/* Blind Agent Trials. pds.js runs the radio group (roles, arrow keys). This file lights the chosen band across
   the drawing and the twelve saved builds, says the count, and opens one build at a time in a dialog. */
(function () {
  var fig = document.querySelector('.bt-twelve'), list = document.querySelector('.bt-builds'); if (!fig || !list) return;
  var said = {
    all: ['All five bands', 'in the same order, top to bottom'],
    alert: ['Alert band', 'in 12 of 12 builds'],
    headline: ['Headline', 'in 12 of 12 builds'],
    figure: ['Figure band', 'in 11 of 12 builds. Build 7 has none.'],
    signup: ['Sign-up row', 'in 12 of 12 builds'],
    footer: ['Footer', 'in 12 of 12 builds']
  };
  var b = fig.querySelector('[data-count]'), t = fig.querySelector('[data-count-t]');
  fig.addEventListener('pds:choice', function (e) {
    var k = e.detail && e.detail.choice && e.detail.choice.getAttribute('data-band');
    if (!said[k]) return;
    fig.setAttribute('data-on', k); list.setAttribute('data-on', k);
    b.textContent = said[k][0]; t.textContent = said[k][1];
  });

  var dlg = document.querySelector('.bt-dlg'); if (!dlg || !dlg.showModal) return;
  var opens = [].slice.call(list.querySelectorAll('.bt-open')), at = 0, from = 0;
  var title = dlg.querySelector('.bt-dlg__h'), img = dlg.querySelector('.bt-dlg__img'), bands = dlg.querySelector('.bt-dlg__bands'), plate = dlg.querySelector('.bt-dlg__plate');
  function show(i) {
    at = (i + opens.length) % opens.length;
    var src = opens[at].querySelector('img'), w = +src.getAttribute('width'), h = +src.getAttribute('height');
    title.textContent = 'Build ' + (at + 1) + ' of ' + opens.length;
    img.width = w; img.height = h; img.src = src.getAttribute('src');
    img.alt = 'Build ' + (at + 1) + ', a whole page drawn in gray bars, from the alert band at the top to a dark footer.';
    plate.style.setProperty('--page-ratio', w / h);
    bands.textContent = '';
    [].forEach.call(opens[at].querySelectorAll('.bt-b'), function (m) {
      var li = document.createElement('li'), k = m.getAttribute('data-band');
      li.setAttribute('data-band', k); li.textContent = said[k][0]; li.style.top = m.style.top; bands.appendChild(li);
    });
    if (!opens[at].querySelector('.bt-b[data-band="figure"]')) {
      var no = document.createElement('li'); no.setAttribute('data-band', 'none'); no.textContent = 'No figure band'; no.style.top = '44%';
      bands.insertBefore(no, bands.children[2]);
    }
  }
  opens.forEach(function (o, i) { o.addEventListener('click', function () { from = i; show(i); dlg.showModal(); }); });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { dlg.close(); return; }
    var k = e.target.getAttribute && e.target.getAttribute('data-dlg');
    if (k === 'close') dlg.close(); else if (k === 'prev') show(at - 1); else if (k === 'next') show(at + 1);
  });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { show(at - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { show(at + 1); e.preventDefault(); }
  });
  /* the browser hands focus back to the build that was opened; after Previous or Next it moves to the one last seen */
  dlg.addEventListener('close', function () { if (at !== from) opens[at].focus(); });
})();
