/* Universal Design System */
/* Hero: one switch changes all three screens. Phones start on Phone. */
(function () {
  var g = document.getElementById('dev'), scene = document.getElementById('scene'), say = document.getElementById('dev-say');
  if (!g || !scene) return;
  var SAY = {
    desktop: 'On a desktop, the chart is a table, the form is an accordion and the carousel runs wide.',
    phone: 'On a phone, the chart becomes cards, the form is one long page and the carousel stands tall.'
  };
  g.addEventListener('pds:choice', function (e) {
    var d = e.detail.choice.getAttribute('data-dev');
    scene.setAttribute('data-dev', d);
    if (say.textContent !== SAY[d]) say.textContent = SAY[d];
  });
  if (window.matchMedia('(max-width:767px)').matches) g.querySelector('[data-dev="phone"]').click();
})();

/* Universal Design System: the Charts phone dropdown, 2.0 (one category) against 3.0 (checkboxes and Select All).
   Apply closes the dropdown and shows the ride cards it filters. The ride rows are sample copy from the Charts mock-up. */
(function () {
  var root = document.getElementById('try');
  if (!root) return;
  var cats = ['Height Requirements', 'Ride Safety', 'Expecting Mothers', 'Wheelchair Accessibility', 'Assistance Dogs'];
  var rides = [
    ['Flight of the Hippogriff', ['Guests must be 3 feet - 6 feet tall. Children between 3 feet - 4 feet need to be accompanied.', 'Ride has loud noises, jerking motions, and speed.', 'Expecting mothers should not ride.', 'Wheelchairs are permitted.', 'Assistance dogs are not permitted and will be in the waiting area.']],
    ['The Amazing Adventures of Spider-Man®', ['Guests must be at least 4 feet tall.', 'Ride has fog, smoke, strobes, water, soap bubbles, loud noises, pitch black, and scents.', 'Expecting mothers should not ride.', 'Wheelchairs are permitted.', 'Assistance dogs are not permitted and will be in the waiting area.']]
  ];
  var list = document.getElementById('try-list');
  var dd = document.getElementById('try-dd');
  var legend = document.getElementById('try-legend');
  var out = document.getElementById('try-out');
  var bar = document.getElementById('try-bar');
  var barT = document.getElementById('try-bar-t');
  var cards = document.getElementById('try-cards');
  var v = '2';
  var one = -1;                                   /* 2.0: -1 is View All */
  var many = [true, false, false, false, true];   /* 3.0: as in the Charts 3.0 mock */
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="3"/></svg>';

  function picked() {
    if (v === '2') return one < 0 ? cats.map(function (c, i) { return i; }) : [one];
    var r = []; many.forEach(function (on, i) { if (on) r.push(i); }); return r;
  }
  function row(type, idx, name, icon, checked) {
    var lead = icon ? '<img src="work/universal-design-system/assets/' + icon + '.webp" width="66" height="66" alt="">' : '<svg class="page-dd__lead" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 12.5l6 6L21 6" fill="none" stroke="currentColor" stroke-width="3.4"/></svg>';
    return '<label class="page-dd__row"><input class="page-dd__in" type="' + type + '" name="try-pick" value="' + idx + '"' + (checked ? ' checked' : '') + '>' + lead + '<span>' + name + '</span><span class="page-dd__mark" aria-hidden="true">' + CHECK + '</span></label>';
  }
  function join(names) {
    if (names.length === 1) return names[0];
    return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }
  function say() {
    var p = picked();
    if (v === '2') { out.textContent = one < 0 ? 'The chart shows every category.' : 'The chart shows ' + cats[one] + ' only.'; return; }
    out.textContent = p.length === 0 ? 'Pick at least one category.' : p.length === cats.length ? 'The chart shows every category.' : 'The chart shows ' + join(p.map(function (i) { return cats[i]; })) + '.';
  }
  function syncAll() {
    var all = list.querySelector('input[value="all"]');
    if (!all) return;
    var n = many.filter(Boolean).length;
    all.checked = n === cats.length;
    all.indeterminate = n > 0 && n < cats.length;
  }
  function render() {
    var h = '';
    if (v === '2') {
      legend.textContent = 'Select a Category';
      h += row('radio', -1, 'View All', null, one < 0);
      cats.forEach(function (c, i) { h += row('radio', i, c, 'icon-' + i, one === i); });
    } else {
      legend.textContent = 'Select Categories';
      h += row('checkbox', 'all', 'Select All', null, false);
      cats.forEach(function (c, i) { h += row('checkbox', i, c, 'icon-' + i, many[i]); });
    }
    list.innerHTML = h;
    dd.className = 'page-dd page-dd--v' + v;
    syncAll();
  }
  function drawCards() {
    var p = picked();
    if (!p.length) { cards.innerHTML = '<p class="page-card__none">No categories picked.</p>'; return; }
    cards.innerHTML = rides.map(function (r) {
      return '<div class="page-card"><p class="page-card__h">' + r[0] + '</p><ul>' + p.map(function (i) {
        return '<li><img src="work/universal-design-system/assets/icon-' + i + '.webp" width="66" height="66" alt=""><span><span class="pds-vh">' + cats[i] + ': </span>' + r[1][i] + '</span></li>';
      }).join('') + '</ul></div>';
    }).join('');
  }
  function open(isOpen, focus) {
    dd.hidden = !isOpen;
    cards.hidden = isOpen;
    bar.hidden = isOpen;
    bar.setAttribute('aria-expanded', String(isOpen));
    if (!isOpen) {
      var p = picked();
      barT.textContent = v === '2' ? (one < 0 ? 'View All' : cats[one]) : (p.length === cats.length ? 'All categories' : p.length + ' of ' + cats.length + ' categories');
      drawCards();
      if (focus) bar.focus();
    } else if (focus) {
      var first = list.querySelector('input:checked') || list.querySelector('input');
      if (first) first.focus();
    }
  }
  list.addEventListener('change', function (e) {
    var t = e.target;
    if (v === '2') { one = parseInt(t.value, 10); }
    else if (t.value === 'all') { many = cats.map(function () { return t.checked; }); list.querySelectorAll('input').forEach(function (x, i) { if (i > 0) x.checked = t.checked; }); }
    else { many[parseInt(t.value, 10)] = t.checked; }
    syncAll();
    say();
  });
  document.getElementById('try-reset').addEventListener('click', function () {
    if (v === '2') one = -1; else many = cats.map(function () { return false; });
    render(); say();
  });
  document.getElementById('try-apply').addEventListener('click', function () { say(); open(false, true); });
  bar.addEventListener('click', function () { open(true, true); });
  document.getElementById('try-v').addEventListener('pds:choice', function (e) {
    v = e.detail.choice.getAttribute('data-v');
    render(); say(); open(true, false);
  });
  render();
})();

/* Ranked Order B: tap to rank, arrows to fix a choice. */
(function () {
  var root = document.getElementById('rank');
  if (!root) return;
  var on = document.getElementById('rank-on'), off = document.getElementById('rank-off'), say = document.getElementById('rank-say');
  var all = ['Item A', 'Item B', 'Item C', 'Item D', 'Item E', 'Item F'], picked = [];
  var svg = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="3"/></svg>'; };
  function draw(focus) {
    on.innerHTML = picked.map(function (n, i) {
      return '<li><b>' + (i + 1) + '</b><span>' + n + '</span>' +
        '<button type="button" class="page-rank__mv" data-mv="-1" data-n="' + n + '" aria-label="Move ' + n + ' up"' + (i === 0 ? ' aria-disabled="true" tabindex="-1"' : '') + '>' + svg('M5 15l7-7 7 7') + '</button>' +
        '<button type="button" class="page-rank__mv" data-mv="1" data-n="' + n + '" aria-label="Move ' + n + ' down"' + (i === picked.length - 1 ? ' aria-disabled="true" tabindex="-1"' : '') + '>' + svg('M5 9l7 7 7-7') + '</button></li>';
    }).join('');
    off.innerHTML = all.filter(function (n) { return picked.indexOf(n) < 0; }).map(function (n) {
      return '<li><button type="button" class="page-rank__b" data-add="' + n + '"><span>' + n + '</span>' + svg('M12 4v16M4 12h16') + '</button></li>';
    }).join('');
    say.textContent = !picked.length ? 'Tap items to rank' : picked.length < all.length ? 'Tap items to rank or rearrange' : 'All ranked. Tap an arrow to rearrange';
    var f = focus && root.querySelector(focus);
    if (f) f.focus();
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var add = b.getAttribute('data-add'), n = b.getAttribute('data-n');
    if (add) {
      var left = all.filter(function (x) { return picked.indexOf(x) < 0; }), next = left[left.indexOf(add) + 1] || left[left.indexOf(add) - 1];
      picked.push(add);
      draw(next ? '[data-add="' + next + '"]' : '#rank-reset');
    } else if (n && b.getAttribute('aria-disabled') !== 'true') {
      var d = +b.getAttribute('data-mv'), i = picked.indexOf(n);
      picked.splice(i, 1); picked.splice(i + d, 0, n);
      var end = d < 0 ? i + d === 0 : i + d === picked.length - 1;
      draw('[data-n="' + n + '"][data-mv="' + (end ? -d : d) + '"]');
    } else if (b.id === 'rank-reset') { picked = []; draw('#rank-reset'); }
  });
  draw();
})();

/* Carousel: one slide, 8 seconds, play and pause. Nothing moves until it is pressed. */
(function () {
  var root = document.getElementById('slide');
  if (!root) return;
  var fill = document.getElementById('slide-fill'), btn = document.getElementById('slide-btn'), t = document.getElementById('slide-t');
  var num = document.getElementById('slide-n'), unit = document.getElementById('slide-u'), out = document.getElementById('slide-say');
  var LONG = 8000, spent = 0, last = 0, calm = window.matchMedia('(prefers-reduced-motion:reduce)');
  function show() {
    var s = Math.floor(spent / 1000);
    fill.style.transform = 'scaleX(' + (calm.matches ? s / 8 : spent / LONG) + ')';
    if (num.textContent !== String(s)) num.textContent = s;
  }
  function set(state, label, words) { root.setAttribute('data-state', state); t.textContent = label; unit.textContent = words; }
  function tick(now) {
    if (root.getAttribute('data-state') !== 'run') return;
    spent = Math.min(LONG, spent + now - last); last = now; show();
    if (spent >= LONG) { out.setAttribute('aria-live', 'polite'); set('done', 'Play it again', 'seconds, then the next slide'); return; }
    requestAnimationFrame(tick);
  }
  btn.addEventListener('click', function () {
    if (root.getAttribute('data-state') === 'run') { out.setAttribute('aria-live', 'polite'); set('hold', 'Play', 'seconds in, and paused'); return; }
    if (spent >= LONG) spent = 0;
    out.setAttribute('aria-live', 'off');
    set('run', 'Pause', 'of 8 seconds'); show();
    last = performance.now(); requestAnimationFrame(tick);
  });
})();
