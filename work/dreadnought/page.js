/* Dreadnought: the drivable menu. One path through the prototype's page tree, each step on PlayStation 4, PC or the prototype. */
(function () {
  var root = document.getElementById('wt');
  if (!root) return;
  /* hot: [left, top, width, height] in percent of the picture, only where the next step's control is visible in that picture */
  var S = [
    { k: 'home', name: 'Home', page: 'Home',
      cap: 'Home. Play, Fleets, Ships and Market lead the menu on both platforms. On PlayStation 4, a prompt bar along the bottom names Select and Back.',
      alt: { ps4: 'The PlayStation 4 home screen: Play, Fleets, Ships and Market in large type at the left over a hangar, a bundle offer at the right and a Select and Back prompt bar at the bottom.',
             pc: 'The PC home screen: Play, Fleets, Ships and Market in large type at the left beside a captain, a chat panel and a bundle offer at the right.',
             proto: 'The prototype home page in gray: Play, Fleets, Ships and Market, then Social, Captain Progression, Statistics, Options and Exit, with a featured event and item.' },
      hot: { ps4: [2.5, 16.5, 27, 7.5], pc: [3, 17, 10, 7], proto: [4.8, 13.6, 6.5, 4.6] }, back: {}, label: 'Play' },
    { k: 'fleet', name: 'Select fleet', page: 'Play - select fleet',
      cap: 'The player picks a fleet tier: Recruit, Veteran or Legendary. Each card shows its battle bonus. On PC each ends in a Manage Fleet button.',
      alt: { ps4: 'The PlayStation 4 Select Fleet screen: Recruit, Veteran and Legendary cards with emblems and battle bonuses, Legendary highlighted, and a prompt bar at the bottom.',
             pc: 'The PC Select Fleet screen: the same three cards, Legendary highlighted, each with a Manage Fleet button.',
             proto: 'The prototype Select Fleet page: three gray cards, Recruit, Veteran and Legendary, each with a Manage Fleet button.' },
      hot: { ps4: [61, 14, 24, 73], pc: [62, 86, 20, 5], proto: [13.5, 73.7, 20.8, 4.4] }, back: { ps4: [9, 95, 6, 4.5], proto: [1.5, 6, 6, 3.5] }, label: 'Legendary fleet' },
    { k: 'manage', name: 'Manage fleet', page: 'Play-Manage Fleet',
      cap: 'The fleet, ship by ship, with each ship’s loadout listed under it. On PlayStation 4 the focused ship offers Edit Loadout, Edit Appearance and Ship Details, and an empty slot adds a ship to the fleet.',
      alt: { ps4: 'The PlayStation 4 Manage Fleet screen: three ship cards with their weapons, modules and officers, the first focused with Edit Loadout, Edit Appearance and Ship Details buttons, and an Add Ship to Fleet slot.',
             pc: 'The PC Manage Fleet screen: three ship cards listing weapons, modules and officer briefings, an Add Ship to Fleet slot, and Esc Back at the top left.',
             proto: 'The prototype Manage Fleet page: five ship cards, each listing weapons, modules and officer briefings, and a Play button below.' },
      hot: { ps4: [1.7, 72, 18.3, 7.5] }, back: { ps4: [9, 95, 6, 4.5], pc: [1.5, 2, 7, 4.5], proto: [1.5, 6, 6, 3.5] }, label: 'Ship details' },
    { k: 'details', name: 'Ship details', page: 'Play-Manage Fleet-Ship Details',
      cap: 'One menu below the ship leads to the loadout, the appearance and a third page: the higher-level menu, below the ship. The finals name them Loadouts, Appearance and Details, with L1 and R1 at either end on PlayStation 4. The prototype’s third button reads Techtree.',
      alt: { ps4: 'The PlayStation 4 ship details screen: the ship in the hangar, its stats at the right, Loadouts, Appearance and Details tabs below with L1 and R1 at either end, the manufacturer badge, a description and a tech-required box.',
             pc: 'The PC ship details screen: the same layout with Esc Back at the top left and no prompt bar.',
             proto: 'The prototype ship details page: a ship, its stats in a panel at the right, and Loadout, Appearance and Techtree buttons below the ship.' },
      hot: { pc: [0.5, 66, 15, 4.5], ps4: [4.5, 66, 14, 4.5], proto: [17.5, 86.4, 10.9, 4.5] }, back: { ps4: [9, 95, 6, 4.5], pc: [1.5, 2, 7, 4.5], proto: [1.5, 6, 6, 3.5] }, label: 'Loadouts' },
    { k: 'loadout', name: 'Edit loadout', page: 'Play-ManageFleet-Edit Loadout',
      cap: 'Weapons, modules and officer briefings sit in one row of slots. On PlayStation 4 a module’s options are open in a row above the slots, with an info button over the selected one.',
      alt: { ps4: 'The PlayStation 4 loadout screen: slots for weapons, modules and officer briefings below the ship, a row of module options open above them, an info button over the selected option and its stats card above.',
             pc: 'The PC loadout screen: the ship, the Loadouts tab selected, and the row of weapon, module and officer slots with Loadout A to D at the left.',
             proto: 'The prototype loadout page: a gray ship, and one row of slots headed Weapons, Modules and Officer Briefings, with mouse glyphs on the weapons and number keys 1 to 4 on the modules.' },
      hot: { ps4: [22.3, 51.5, 8.2, 4], proto: [11.2, 49, 9.2, 11] }, back: { ps4: [9, 95, 6, 4.5], pc: [1.5, 2, 7, 4.5], proto: [1.5, 6, 6, 3.5] }, label: 'Info' },
    { k: 'module', name: 'Module details', page: 'Module Details',
      cap: 'The details page behind the info button: the module’s picture and description beside the ship’s stats, its Owned, Equip and Researched state, and its options in a row along the bottom.',
      alt: { ps4: 'The PlayStation 4 module details screen: a torpedo module’s picture and description beside the ship’s stats, Owned, Equip and Researched, and a row of module options at the bottom.',
             pc: 'The PC module details screen: the same layout, with an Equip button.',
             proto: 'The prototype module details page: a picture of the weapon, its description and stats, Research and Purchase Cost, and a row of options along the bottom.' },
      hot: {}, back: { ps4: [9, 95, 6, 4.5], pc: [1.5, 2, 7, 4.5], proto: [1.5, 6, 6, 3.5] }, label: '' },
    { k: 'appearance', name: 'Ship appearance', page: 'Play-ManageFleet-Ship Appearance',
      cap: 'Appearance uses the loadout’s pattern: the same tabs and one row of slots, here for vanity, ship components and captain customization.',
      alt: { ps4: 'The PlayStation 4 appearance screen: the Appearance tab selected below the ship, and a row of vanity and ship component slots with captain customization at the right.',
             pc: 'The PC appearance screen: the same tabs and row of slots.',
             proto: 'The prototype appearance page: Ship Vanity and Ship Components panels at the left and the ship at the right.' },
      hot: {}, back: { ps4: [9, 95, 6, 4.5], pc: [1.5, 2, 7, 4.5], proto: [1.5, 6, 6, 3.5] }, label: '' }
  ];
  var VIEWS = { ps4: 'PlayStation 4', pc: 'PC', proto: 'Prototype' };
  var i = 0, view = 'ps4';
  var img = document.getElementById('wt-img'), cap = document.getElementById('wt-cap'),
      n = document.getElementById('wt-n'), nm = document.getElementById('wt-name'),
      hots = document.getElementById('wt-hots'), full = document.getElementById('wt-full'),
      list = document.getElementById('wt-steps');
  var vbtns = root.querySelectorAll('.dn-wt__view');
  var screenEl = document.getElementById('wt-screen');
  var prevB = document.getElementById('wt-prev'), nextB = document.getElementById('wt-next');
  var sideways = window.matchMedia('(orientation: landscape) and (max-height: 500px)');

  S.forEach(function (s, j) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dn-wt__step'; b.textContent = s.name;
    b.addEventListener('click', function () { go(j); });
    li.appendChild(b); list.appendChild(li);
  });

  function src(s) { return 'work/dreadnought/assets/w/' + s.k + '-' + view + '.webp'; }
  function render() {
    var s = S[i];
    img.src = src(s);
    if (view === 'proto') { img.width = 1456; img.height = 819; } else { img.width = 1600; img.height = 900; }
    img.alt = s.alt[view];
    n.textContent = (i + 1) + ' / ' + S.length;
    nm.textContent = s.name;
    cap.textContent = s.cap + (view === 'proto' ? ' Shown: the same page, “' + s.page + ',” in my Axure prototype.' : '');
    full.href = view === 'proto' ? 'work/dreadnought/assets/w/' + s.k + '-proto.webp' : 'work/dreadnought/assets/full/w/' + s.k + '-' + view + '.jpg';
    full.firstChild.nodeValue = 'Open this screen full size';
    hots.innerHTML = '';
    function hot(h, cls, label, to) {
      var a = document.createElement('button');
      a.type = 'button'; a.className = 'dn-wt__hot' + cls;
      a.style.left = (h[0] + h[2] / 2) + '%'; a.style.top = (h[1] + h[3] / 2) + '%'; a.style.width = h[2] + '%'; a.style.height = h[3] + '%';
      a.setAttribute('aria-label', label);
      a.addEventListener('click', function (e) { e.stopPropagation(); go(to); });
      hots.appendChild(a);
    }
    var h = s.hot[view], hb = s.back && s.back[view];
    if (h && i < S.length - 1) hot(h, '', s.label + ': go to ' + S[i + 1].name, i + 1);
    if (i < S.length - 1) {
      var c = document.createElement('button');
      c.type = 'button'; c.className = 'dn-wt__go'; c.textContent = 'Continue to ' + S[i + 1].name;
      c.addEventListener('click', function (e) { e.stopPropagation(); go(i + 1); });
      hots.appendChild(c);
    }
    if (hb && i > 0) hot(hb, ' dn-wt__hot--back', 'Back: go to ' + S[i - 1].name, i - 1);
    var had = document.activeElement;
    prevB.disabled = i === 0; nextB.disabled = i === S.length - 1;
    if (had === nextB && nextB.disabled) prevB.focus(); else if (had === prevB && prevB.disabled) nextB.focus();
    fitHots();
    list.querySelectorAll('.dn-wt__step').forEach(function (b, j) {
      if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    vbtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === view ? 'true' : 'false'); });
    root.setAttribute('data-step', String(i)); root.setAttribute('data-view', view);
  }
  function go(j) { i = Math.max(0, Math.min(S.length - 1, j)); render(); }
  prevB.addEventListener('click', function () { go(i - 1); });
  nextB.addEventListener('click', function () { go(i + 1); });
  /* the marked controls stay where they can be hit: on a small picture, a control under 44 px gives way to the Continue button */
  function fitHots() {
    var big = screenEl.getBoundingClientRect().width >= 900 || sideways.matches;
    hots.querySelectorAll('.dn-wt__hot').forEach(function (b) {
      b.hidden = false;
      var r = b.getBoundingClientRect();
      b.hidden = !big && (r.width < 44 || r.height < 44);
    });
    /* every step shows a marked way on: the real control, or a Continue chip where that control is not in the picture */
    var go2 = hots.querySelector('.dn-wt__go');
    if (go2) go2.hidden = !!hots.querySelector('.dn-wt__hot:not(.dn-wt__hot--back):not([hidden])');
  }
  vbtns.forEach(function (b) { b.addEventListener('click', function () { view = b.getAttribute('data-view'); render(); }); });
  root.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowRight') { go(i + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(i - 1); e.preventDefault(); }
  });
  if (sideways.addEventListener) sideways.addEventListener('change', fitHots);
  window.addEventListener('resize', fitHots);
  render();
})();



/* The loadout graybox, with five notes as switches. Arrows move, Enter selects, Esc goes back. */
(function () {
  var root = document.getElementById('lo');
  if (!root) return;
  var stage = document.getElementById('lo-stage'), menu = document.getElementById('lo-menu'), col = document.getElementById('lo-col'),
      det = document.getElementById('lo-det'), status = document.getElementById('lo-status'), read = document.getElementById('lo-read');
  var A = 'work/dreadnought/assets/lo/';
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  var GLYPH = {
    sq: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    tri: '<svg viewBox="0 0 24 24"><path d="M12 5l7.5 13h-15z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    ci: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
  };
  function opts(prefix, n, names) {
    return LETTERS.slice(0, n).map(function (L) { return { L: L, name: names ? prefix + ' ' + L + ' Name' : prefix + ' ' + L }; });
  }
  var TABS = [
    { k: 'loadout', name: 'Loadout', groups: [
      { h: 'Weapons', slots: [
        { id: 'w1', kind: 'Primary weapon', title: 'Primary Weapon', icon: 'primary', L: '', name: 'Primary Weapon', pc: '<img src="' + A + 'mouse-l.png" alt="">', ps: 'R2', o: opts('Primary', 7), eq: -1 },
        { id: 'w2', kind: 'Secondary weapon', title: 'Secondary Weapon', L: 'C', name: 'Module C Name', pc: '<img src="' + A + 'mouse-r.png" alt="">', ps: '', o: opts('Secondary', 7), eq: 2 } ] },
      { h: 'Modules', slots: [
        { id: 'm1', kind: 'Module', title: 'Module', L: 'D', name: 'Module D Name', pc: '1', ps: GLYPH.sq, o: opts('Module', 7, true), eq: 3 },
        { id: 'm2', kind: 'Module', title: 'Module', L: 'B', name: 'Module B Name', pc: '2', ps: GLYPH.tri, o: opts('Module', 7, true), eq: 1 },
        { id: 'm3', kind: 'Module', title: 'Module', L: 'D', name: 'Module D Name', pc: '3', ps: GLYPH.ci, o: opts('Module', 7, true), eq: 3 },
        { id: 'm4', kind: 'Module', title: 'Module', L: 'D', name: 'Module D Name', pc: '4', ps: GLYPH.x, o: opts('Module', 7, true), eq: 3 } ] },
      { h: 'Officer Briefings', slots: [
        { id: 'o1', kind: 'Officer briefing', icon: 'ob-comm', lock: true, name: 'Communications' },
        { id: 'o2', kind: 'Officer briefing', icon: 'ob-weapon', lock: true, name: 'Weapons' },
        { id: 'o3', kind: 'Officer briefing', icon: 'ob-nav', lock: true, name: 'Navigation' },
        { id: 'o4', kind: 'Officer briefing', icon: 'ob-engine', lock: true, name: 'Engineering' } ] } ] },
    { k: 'appearance', name: 'Appearance', groups: [
      { h: 'Ship Vanity', slots: ['Coating', 'Decal', 'Emblem', 'Pattern'].map(function (n) {
        return { id: 'v-' + n, kind: 'Ship vanity', title: n, icon: 'app-' + n.toLowerCase(), name: n, o: opts(n, 5), eq: -1 }; }) },
      { h: 'Ship Components', slots: ['Bridge', 'Forecastle', 'Hull', 'Stern'].map(function (n) {
        return { id: 'c-' + n, kind: 'Ship component', title: n, icon: 'app-' + n.toLowerCase(), name: n, o: opts(n, 5), eq: -1 }; }) } ] },
    { k: 'details', name: 'Details', groups: [] }
  ];
  var NOTES = {};
  root.querySelectorAll('.dn-note').forEach(function (li) {
    NOTES[li.getAttribute('data-row')] = { t: li.querySelector('.dn-lo__nm').textContent, f: li.querySelector('.dn-note__f').lastChild.nodeValue, s: li.querySelector('.dn-note__s').lastChild.nodeValue };
  });
  var st = { n: { 1: false, 2: false, 3: false, 4: false, 5: false }, plat: 'pc', tab: 0, mode: 'opts', open: true, cur: 1, opt: 5, tcur: 0, dopt: 0 };
  var START_OPT = 5, viaKey = false; /* the first graybox: the secondary weapon's options open in a column, F focused */

  function tab() { return TABS[st.tab]; }
  function slots() { var a = []; tab().groups.forEach(function (g) { a = a.concat(g.slots); }); return a; }
  function slot() { return slots()[st.cur]; }
  function on(k) { return st.n[k]; }
  function hk(s) {
    if (!s.pc && !s.ps) return '';
    var g = st.plat === 'ps4' ? s.ps : s.pc;
    return g ? '<span class="lo-hk" aria-hidden="true">' + g + '</span>' : '';
  }
  function tileHTML(s, i) {
    var cls = 'lo-tile' + (s.lock ? ' lo-tile--lock' : '') + (st.mode === 'slots' && i === st.cur ? ' lo-cur' : '') + (st.open && st.mode !== 'slots' && i === st.cur && on(1) ? ' lo-cur' : '');
    var inner = '';
    if (s.lock) inner = '<img src="' + A + s.icon + '.png" alt=""><img class="lo-lk" src="' + A + 'lock.png" alt="">';
    else {
      if (s.icon && s.eq < 0) inner += '<img src="' + A + s.icon + '.png" alt="">';
      else if (s.L) inner += '<b>' + s.L + '</b>';
      inner += '<small>' + s.name + '</small>' + hk(s);
    }
    return '<div class="' + cls + '" data-i="' + i + '" role="presentation">' + inner + '</div>';
  }
  function optHTML(o, j, s) {
    var cur = (st.mode === 'opts' && j === st.opt), info = on(5) && j === st.opt;
    return '<div class="lo-tile' + (cur ? ' lo-cur' : '') + (j === s.eq ? ' lo-on' : '') + '" data-o="' + j + '"><b>' + o.L + '</b><small>' + o.name + '</small>' +
      (info ? '<span class="lo-info' + (st.mode === 'info' ? ' lo-cur' : '') + '" data-info="1" aria-hidden="true">i</span>' : '') + '</div>';
  }
  function bump(side) { return (on(3) && st.plat === 'ps4') ? '<div class="lo-bump" data-bump="' + side + '">' + (side < 0 ? 'L1' : 'R1') + '</div>' : ''; }

  function render() {
    var t = tab(), list = slots(), h = '';
    ['1', '2', '3', '4', '5'].forEach(function (k) { root.setAttribute('data-n' + k, on(k) ? 'on' : 'off'); });
    root.setAttribute('data-plat', st.plat); root.setAttribute('data-mode', st.mode);
    if (on(2)) {
      h += '<div class="lo-tabs">' + bump(-1) + TABS.map(function (x, j) {
        return '<div class="lo-tab' + (st.mode === 'tabs' && j === st.tcur ? ' lo-cur' : '') + '" data-tab="' + j + '" aria-selected="' + (j === st.tab) + '">' + x.name + '</div>';
      }).join('') + bump(1) + '</div>';
    }
    var s = slot();
    var showOpts = st.open && s && s.o && st.mode !== 'details';
    if (showOpts && on(1)) h += '<div class="lo-opts">' + s.o.map(function (o, j) { return optHTML(o, j, s); }).join('') + '</div>';
    if (t.k === 'details') {
      h += '<div class="lo-dpanel"><div><h3>High Speed Stealth Assassin</h3><p>Ship Description, Six lines. Amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa.</p></div>' +
        '<dl class="lo-stats"><div><dt>Health</dt><dd>10000 [+2000]</dd></div><div><dt>Energy</dt><dd>100 [+20]</dd></div>' +
        '<div><dt>Optimal firepower (DPS)</dt><dd>4063 [+777]</dd></div><div><dt>Maneuverability rating</dt><dd>71 [-2]</dd></div></dl></div>';
    } else {
      var i0 = 0, groups = t.groups.map(function (g) {
        var html = '<div class="lo-g1"><p class="lo-h"><span>' + g.h + '</span></p><div class="lo-row">' + g.slots.map(function (x, j) { return tileHTML(x, i0 + j); }).join('') + '</div></div>';
        i0 += g.slots.length; return html;
      }).join('');
      var b = on(3) && st.plat === 'ps4' && !on(2);
      h += '<div class="lo-secs' + (t.k === 'appearance' ? ' lo-secs--app' : '') + (b ? ' lo-secs--b' : '') + '">' + (b ? bump(-1) : '') + groups + (b ? bump(1) : '') + '</div>';
    }
    menu.innerHTML = h;
    /* note 1 off: the options run in a column through the slot, as in the first graybox */
    if (showOpts && !on(1)) {
      col.innerHTML = s.o.map(function (o, j) { return optHTML(o, j, s); }).join('');
      col.hidden = false;
      var tile = menu.querySelector('[data-i="' + st.cur + '"]');
      if (tile) {
        var sr = stage.getBoundingClientRect(), tr = tile.getBoundingClientRect();
        var cw = Math.max(tr.width, 80);
        col.style.left = (tr.left - sr.left - (cw - tr.width) / 2) + 'px'; col.style.width = cw + 'px';
        /* on a narrow screen the column starts under the tabs, so note 2 stays readable */
        var tb = menu.querySelector('.lo-tabs');
        col.style.top = tb && sr.width < 600 ? (tb.getBoundingClientRect().bottom - sr.top + 4) + 'px' : '';
      }
    } else { col.hidden = true; col.innerHTML = ''; }
    /* module details, behind the info button */
    if (st.mode === 'details' && s && s.o) {
      var weapon = /weapon/i.test(s.kind);
      det.innerHTML = '<div class="lo-det__h"><span>' + (s.title || s.kind) + '</span><span>II LONGSHIPNAME</span></div>' +
        '<div class="lo-det__b"><div class="lo-det__art"><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean euismod bibendum laoreet.</p>' +
        '<div class="lo-det__row">' + s.o.map(function (o, j) { return '<div class="lo-tile' + (j === st.dopt ? ' lo-cur' : '') + (j === s.eq ? ' lo-on' : '') + '" data-d="' + j + '"><small>' + o.name + '</small></div>'; }).join('') + '</div></div>' +
        '<div class="lo-det__p"><h3>Name of the selected ' + (weapon ? 'weapon' : 'module') + '</h3><p>Module Description, Three lines. Amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor.</p>' +
        '<dl class="lo-stats"><div><dt>Average DPS</dt><dd>1270<span>[+180]</span></dd></div><div><dt>Projectile speed (m/sec)</dt><dd>1000<span>[+80]</span></dd></div>' +
        '<div><dt>Max range (meters)</dt><dd>700</dd></div><div><dt>Clip size (shots)</dt><dd>700</dd></div>' +
        '<div><dt>Damage per shot</dt><dd>450<span>[+150]</span></dd></div><div><dt>Reload time (seconds)</dt><dd>2.5<span>[-0.5]</span></dd></div>' +
        '<div><dt>Rate of fire (shots per min)</dt><dd>100</dd></div></dl>' +
        '<p class="lo-det__buy"><b>Research for 1240</b><span>Purchase Cost: 2500</span></p></div></div>';
      det.hidden = false;
    } else { det.hidden = true; det.innerHTML = ''; }
    stage.querySelector('.lo-prompt').innerHTML = '<span class="lo-g">' + GLYPH.x + '</span> Select <span class="lo-g">' + GLYPH.ci + '</span> Back';
    say();
  }

  function say() {
    var s = slot(), m = '';
    var sel = st.plat === 'ps4' ? 'The action button' : (viaKey ? 'Enter' : 'Select'), back = st.plat === 'ps4' ? 'the back button' : (viaKey ? 'Esc' : 'Back');
    if (st.mode === 'tabs') m = TABS[st.tcur].name + '. ' + sel + ' opens it.';
    else if (tab().k === 'details' && st.mode === 'slots') m = 'Ship details. Up returns to the menu.';
    else if (!s) m = '';
    else if (st.mode === 'slots') m = s.lock ? s.name + ' briefing, locked.' : s.kind + ': ' + s.name + '. ' + sel + ' or Up opens its options.';
    else if (st.mode === 'opts') m = s.o[st.opt].name + '. ' + sel + ' equips it, ' + back + ' closes the options.' + (on(5) ? (viaKey || st.plat === 'ps4' ? (on(1) ? ' Up' : ' Right') + ' reaches the info button.' : ' The i button opens its details.') : '');
    else if (st.mode === 'info') m = 'Info button. ' + sel + ' opens the details page.';
    else if (st.mode === 'details') m = 'Details: ' + s.o[st.dopt].name + '. ' + sel + ' equips it, ' + back + ' returns.';
    status.textContent = m;
  }
  function flash(msg) { status.textContent = msg; }

  function equip(s, j) { s.eq = j; s.L = s.o[j].L; s.name = s.o[j].name; }
  function openOpts() { var s = slot(); if (!s || s.lock || !s.o) return false; st.mode = 'opts'; st.open = true; st.opt = s.eq >= 0 ? s.eq : 0; return true; }
  function shut() { st.open = false; st.mode = 'slots'; }

  /* three buttons by direction: Down drops the cursor to the row below, Up from a slot opens its options (as Select does),
     Up from the options row climbs to the info button, then the higher-level menu. Left and Right move within a row. */
  function key(k) {
    var list = slots(), s = slot(), n = list.length;
    function equipNow(j) { equip(s, j); shut(); render(); flash('Equipped ' + s.name + '.'); }
    if (st.mode === 'details') {
      if (k === 'ArrowLeft') st.dopt = Math.max(0, st.dopt - 1);
      else if (k === 'ArrowRight') st.dopt = Math.min(s.o.length - 1, st.dopt + 1);
      else if (k === 'Enter') return equipNow(st.dopt);
      else if (k === 'Escape') st.mode = 'opts';
    } else if (st.mode === 'info') {
      if (k === 'Enter') { st.mode = 'details'; st.dopt = st.opt; }
      else if (k === 'Escape') st.mode = 'opts';
      else if (on(1)) {
        if (k === 'ArrowDown') st.mode = 'opts';
        else if (k === 'ArrowUp' && on(2)) { st.mode = 'tabs'; st.tcur = st.tab; }
      } else {
        if (k === 'ArrowLeft') st.mode = 'opts';
        else if (k === 'ArrowRight') { shut(); st.cur = Math.min(n - 1, st.cur + 1); }
      }
    } else if (st.mode === 'opts') {
      if (on(1)) {
        if (k === 'ArrowLeft') st.opt = Math.max(0, st.opt - 1);
        else if (k === 'ArrowRight') st.opt = Math.min(s.o.length - 1, st.opt + 1);
        else if (k === 'ArrowUp') { if (on(5)) st.mode = 'info'; else if (on(2)) { st.mode = 'tabs'; st.tcur = st.tab; } }
        else if (k === 'ArrowDown') st.mode = 'slots';
      } else {
        if (k === 'ArrowUp') st.opt = Math.max(0, st.opt - 1);
        else if (k === 'ArrowDown') st.opt = Math.min(s.o.length - 1, st.opt + 1);
        else if (k === 'ArrowRight') { if (on(5)) st.mode = 'info'; else { shut(); st.cur = Math.min(n - 1, st.cur + 1); } }
        else if (k === 'ArrowLeft') { shut(); st.cur = Math.max(0, st.cur - 1); }
      }
      if (k === 'Enter') return equipNow(st.opt);
      if (k === 'Escape') shut();
    } else if (st.mode === 'tabs') {
      if (k === 'ArrowLeft') st.tcur = Math.max(0, st.tcur - 1);
      else if (k === 'ArrowRight') st.tcur = Math.min(TABS.length - 1, st.tcur + 1);
      else if (k === 'Enter' || k === 'ArrowDown') {
        if (st.tcur !== st.tab) { st.tab = st.tcur; st.cur = 0; shut(); }
        else st.mode = (st.open && on(1) && slot() && slot().o) ? 'opts' : 'slots';
      }
      else if (k === 'Escape') st.mode = 'slots';
    } else {
      if (k === 'ArrowLeft' && n) { st.cur = Math.max(0, st.cur - 1); st.open = false; }
      else if (k === 'ArrowRight' && n) { st.cur = Math.min(n - 1, st.cur + 1); st.open = false; }
      else if (k === 'ArrowUp') {
        if (st.open && on(1) && s && s.o) st.mode = 'opts';
        else if (s && !s.lock && s.o) openOpts();
        else if (on(2)) { st.mode = 'tabs'; st.tcur = st.tab; }
        else if (s && s.lock) { flash(s.name + ' briefing is locked.'); return; }
      }
      else if (k === 'Enter' && s) { if (!openOpts()) { flash(s.lock ? s.name + ' briefing is locked.' : ''); return; } }
      else if (k === 'Escape') { if (st.open) st.open = false; else { flash('This is the top of ship customization.'); return; } }
    }
    render();
  }
  function jump(dir) {
    if (on(2)) { st.tab = Math.max(0, Math.min(TABS.length - 1, st.tab + dir)); st.tcur = st.tab; st.cur = 0; shut(); render(); return; }
    var t = tab(), starts = [], i0 = 0;
    t.groups.forEach(function (g) { starts.push(i0); i0 += g.slots.length; });
    var g = 0; starts.forEach(function (x, j) { if (st.cur >= x) g = j; });
    g = Math.max(0, Math.min(starts.length - 1, g + dir));
    st.cur = starts[g]; shut(); render();
  }

  stage.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'Esc') k = 'Escape';
    if (k === ' ' || k === 'Spacebar') k = 'Enter';
    if (!e.ctrlKey && !e.metaKey && !e.altKey) k = ({ w: 'ArrowUp', a: 'ArrowLeft', s: 'ArrowDown', d: 'ArrowRight', W: 'ArrowUp', A: 'ArrowLeft', S: 'ArrowDown', D: 'ArrowRight' })[k] || k;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Escape'].indexOf(k) < 0) return;
    e.preventDefault(); viaKey = true; key(k);
  });
  stage.addEventListener('click', function (e) {
    viaKey = false;
    var t = e.target.closest('[data-i],[data-o],[data-info],[data-tab],[data-bump],[data-d]');
    stage.focus({ preventScroll: true });
    if (!t) return;
    if (t.hasAttribute('data-info')) { st.mode = 'details'; st.dopt = st.opt; render(); return; }
    if (t.hasAttribute('data-bump')) { jump(+t.getAttribute('data-bump')); return; }
    if (t.hasAttribute('data-tab')) { st.tab = st.tcur = +t.getAttribute('data-tab'); st.cur = 0; shut(); render(); return; }
    if (t.hasAttribute('data-d')) { st.dopt = +t.getAttribute('data-d'); render(); return; }
    if (t.hasAttribute('data-o')) {
      var j = +t.getAttribute('data-o');
      if (on(5) && j !== st.opt) { st.opt = j; st.mode = 'opts'; render(); return; }
      st.opt = j; st.mode = 'opts'; key('Enter'); return;
    }
    if (t.hasAttribute('data-i')) {
      var i = +t.getAttribute('data-i');
      if (st.open && i === st.cur) { shut(); render(); return; }
      st.cur = i; shut();
      if (!openOpts()) { render(); flash(slot().lock ? slot().name + ' briefing is locked.' : ''); return; }
      render();
    }
  });
  root.querySelectorAll('.dn-lo__k').forEach(function (b) {
    b.addEventListener('click', function () { viaKey = false; key(b.getAttribute('data-k')); });
  });

  /* the five switches: each one shows its change on the screen below it */
  function setNote(k, v) {
    st.n[k] = v;
    if (k === '2' && !v) { st.tab = 0; if (st.mode === 'tabs') st.mode = st.open ? 'opts' : 'slots'; if (st.cur >= slots().length) st.cur = 0; }
    if (k === '3' && v && st.plat !== 'ps4') {
      st.plat = 'ps4';
      var pb = root.querySelector('.dn-lo__pb[data-plat="ps4"]');
      if (pb) { pb.classList.remove('dn-lo__flash'); void pb.offsetWidth; pb.classList.add('dn-lo__flash'); }
    }
    if ((k === '1' || k === '5') && v && st.mode !== 'opts' && st.mode !== 'info') {
      if (tab().k !== 'loadout') st.tab = 0;
      var s = slot(); if (!s || !s.o) st.cur = 1;
      openOpts();
    }
    if (k === '5' && !v && (st.mode === 'info' || st.mode === 'details')) st.mode = 'opts';
    if (st.mode === 'details' && !on(5)) st.mode = 'opts';
  }
  function sync(last) {
    root.querySelectorAll('.dn-lo__sw').forEach(function (b) { b.setAttribute('aria-pressed', on(b.getAttribute('data-note')) ? 'true' : 'false'); });
    root.querySelectorAll('.dn-note').forEach(function (li) { li.setAttribute('data-on', on(li.getAttribute('data-row')) ? 'true' : 'false'); });
    root.querySelectorAll('.dn-lo__pb').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-plat') === st.plat ? 'true' : 'false'); });
    if (last) {
      var t = NOTES[last];
      read.textContent = t.t + (on(last) ? ' on. ' + t.s : ' off.') + (last === '3' && on('3') ? ' Shown on PlayStation 4, where the bumpers are.' : '');
    }
    render();
  }
  /* keep the change in view: after a switch, the part it changed scrolls in if it is below the window, and the switch stays visible */
  var hdr = document.querySelector('.pds-gh');
  var TARGET = { 1: '.lo-opts', 2: '.lo-tabs', 3: '.lo-bump', 4: '.lo-menu', 5: '.lo-info' };
  function reveal(k, from) {
    var el = stage.querySelector(TARGET[k]) || stage;
    var r = el.getBoundingClientRect(), dy = r.bottom - (window.innerHeight - 8);
    if (dy <= 0) return;
    var head = hdr ? hdr.getBoundingClientRect().bottom : 0;
    dy = Math.min(dy, from.getBoundingClientRect().top - Math.max(0, head) - 8);
    if (dy > 2) window.scrollBy(0, dy);
  }
  root.querySelectorAll('.dn-lo__sw').forEach(function (b) {
    b.addEventListener('click', function () { var k = b.getAttribute('data-note'); setNote(k, !on(k)); sync(k); reveal(k, b); });
  });
  /* narrow screens show one note at a time */
  var curNote = 1, nOut = document.getElementById('lo-n');
  function showNote(n) { curNote = (n + 4) % 5 + 1; root.setAttribute('data-cur', String(curNote)); nOut.textContent = 'Note ' + curNote + ' of 5'; }
  document.getElementById('lo-prev').addEventListener('click', function () { showNote(curNote - 1); });
  document.getElementById('lo-next').addEventListener('click', function () { showNote(curNote + 1); });
  document.getElementById('lo-all').addEventListener('click', function () {
    ['1', '2', '3', '4', '5'].forEach(function (k) { setNote(k, true); });
    st.tab = 0; st.cur = 1; openOpts(); sync();
    read.textContent = 'All five fixes on.';
  });
  document.getElementById('lo-reset').addEventListener('click', function () {
    ['1', '2', '3', '4', '5'].forEach(function (k) { st.n[k] = false; });
    TABS[0].groups.forEach(function (g) { g.slots.forEach(function (s) { if (s.orig) { s.L = s.orig.L; s.name = s.orig.name; s.eq = s.orig.eq; } }); });
    TABS[1].groups.forEach(function (g) { g.slots.forEach(function (s) { s.name = s.orig.name; s.eq = -1; }); });
    st.plat = 'pc'; st.tab = 0; st.cur = 1; st.mode = 'opts'; st.open = true; st.opt = START_OPT; sync(); showNote(1);
    read.textContent = 'The first graybox. All five notes off.';
  });
  root.querySelectorAll('.dn-lo__pb').forEach(function (b) {
    b.addEventListener('click', function () { st.plat = b.getAttribute('data-plat'); sync(); });
  });
  [TABS[0], TABS[1]].forEach(function (t) { t.groups.forEach(function (g) { g.slots.forEach(function (s) { s.orig = { L: s.L, name: s.name, eq: s.eq }; }); }); });
  var ro = window.ResizeObserver ? new ResizeObserver(function () { if (!col.hidden) render(); }) : null;
  if (ro) ro.observe(stage); else window.addEventListener('resize', function () { if (!col.hidden) render(); });
  sync();
})();
