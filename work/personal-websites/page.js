/* two pickers: the view of Stu's events, and the card that wears the picked badge */
(function () {
  'use strict';
  function picker(id, items, key) {
    var g = document.getElementById(id);
    if (!g) return;
    var all = Array.prototype.slice.call(document.querySelectorAll(items));
    g.addEventListener('pds:choice', function (e) {
      var v = e.detail.choice.dataset.v;
      all.forEach(function (c) { c.hidden = c.dataset[key] !== v; });
    });
  }
  picker('pw-views', '#stu [data-view]', 'view');
  picker('pw-switch', '.pw-cards .pw-card', 's');
})();
