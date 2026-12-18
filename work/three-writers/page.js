/* Three writers: pick a kit, see what it held and what its builder had to write. pds.js handles the radio keys. */
(function () {
  'use strict';
  var hero = document.querySelector('.tw-hero'); if (!hero) return;
  var K = {
    doc: { handed: 'One long text contract, the values, and a header and footer to paste.', left: 'The stylesheet, the page templates, the script.', wrote: 'All of the styling, before anything showed' },
    fabio: { handed: 'Five flat data files: what exists, how it looks, the values, how pages go together, how things behave.', left: 'Scores, the change log, the documentation site.', wrote: 'A few rules for icons and the page frame' },
    tbt: { handed: 'One file per component, the stylesheet, the script, page templates, and a list of what to use for what.', left: 'Build scripts, value sources, the documentation site.', wrote: 'Nothing' }
  };
  hero.addEventListener('pds:choice', function (e) {
    var id = e.detail.choice.dataset.kit, k = K[id];
    hero.dataset.kit = id;
    Object.keys(k).forEach(function (f) { hero.querySelector('[data-f="' + f + '"]').textContent = k[f]; });
  });
})();
