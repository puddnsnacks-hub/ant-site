/* show the card that wears the picked badge */
(function () {
  'use strict';
  var g = document.getElementById('pw-switch');
  if (!g) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.pw-cards .pw-card'));
  g.addEventListener('pds:choice', function (e) {
    var v = e.detail.choice.dataset.v;
    cards.forEach(function (c) { c.hidden = c.dataset.s !== v; });
  });
})();
