/* WO-06, the recipe edition. Shared components (window.EDSUI) from WO-05; tips are accordions (Michael, WO-06):
   in a group, the first is open and only one is open at a time; keyboard-operable buttons with aria-expanded; no dismiss.
   Sections: 1 email-type folder tabs and sub-type tabs, 3 the AP Short block-by-block builder, 4 the pass picker, anatomy. */
(function () {
  var D = window.EDS; if (!D) return;
  var C = D.copy;
  var CALM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var BULB = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/><path d="M9 20h6M10 23h4" stroke="#ffd051" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
  function esc(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function sw(n) { return '<span class="sw" aria-hidden="true" style="background:' + D.cats[n].edge + '"></span>'; }
  function chip(n) { return '<span class="ccat">' + sw(n) + esc(n) + '</span>'; }
  function none() { return '<span class="ccat ccat--none">' + esc(C.B49) + '</span>'; }
  function joinOr(a) { return a.join(' or '); }
  function tpl(k) { return D.templates.filter(function (t) { return t.key === k; })[0]; }
  function layOf(k, lk) { var t = tpl(k); return t.layouts.filter(function (l) { return l.key === lk; })[0]; }
  function modOf(k, lk, id) { return layOf(k, lk).modules.filter(function (m) { return m.id === id; })[0]; }

  /* ---- notes ---- */
  function tipNote(tid, slot) {
    var t = D.tips[tid];
    return '<div class="note note--tip" role="note" aria-label="' + esc(t.label) + '" data-rule="' + t.rule + '" data-slot="' + esc(slot) + '">' +
      '<span class="note__i note__i--tip" aria-hidden="true">' + BULB + '</span><div class="note__b"><p class="note__k">' + esc(t.label) + '</p>' +
      t.text.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></div>';
  }
  /* tips as accordions (WO-06 r2): "Tip · [label]" collapsed, the full text when open. No outer container: a group is a plain
     stack of items, all closed at the start (Michael, 2026-12-17) and one open at a time. */
  var ACC = {}, accN = 0;
  function tipAcc(tid, gk, i, open) {
    var t = D.tips[tid], id = 'acc-' + (++accN);
    return '<div class="acc" data-rule="' + t.rule + '"><button type="button" class="acc__b" aria-expanded="' + open + '" aria-controls="' + id + '" data-acc="' + esc(gk) + '" data-i="' + i + '">' +
      '<span class="note__i note__i--tip" aria-hidden="true">' + BULB + '</span><span class="acc__h">' + esc(t.label) + (t.sub ? ' · ' + esc(t.sub) : '') + '</span>' +
      '<span class="acc__c" aria-hidden="true"></span></button>' +
      '<div class="acc__p" id="' + id + '"' + (open ? '' : ' hidden') + '>' + t.text.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></div>';
  }
  function tipGroup(ids, slot) {
    if (!ids.length) return '';
    var gk = slot + ':' + ids.join(','), cur = gk in ACC ? ACC[gk] : -1;
    var items = ids.map(function (t, i) { return tipAcc(t, gk, i, i === cur); }).join('');
    return '<div class="accs' + (ids.length === 1 ? ' accs--one' : '') + '">' + items + '</div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.acc__b'); if (!b) return;
    var gk = b.dataset.acc, i = +b.dataset.i, open = b.getAttribute('aria-expanded') === 'true';
    ACC[gk] = open ? -1 : i;
    b.closest('.accs').querySelectorAll('.acc__b').forEach(function (x) {
      var on = !open && x === b; x.setAttribute('aria-expanded', String(on));
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  });
  function guardText(tk, m, cat) {
    var g = m.guard;
    if (tk === 'Extras' && (m.id === 'featured_story' || m.id === 'featured_story_media_gallery') && cat === 'Inform') return { id: 'G02', text: D.guards.G02 };
    if (g.id === 'G03') return { id: 'G03', text: D.guards.G03 };
    if (g.id === 'G04') return { id: 'G04', text: D.guards.G04 };
    if (g.id === 'G05') return { id: 'G05', text: [D.guards.G05[0], g.why] };
    return { id: 'G01', text: [D.guards.G01[0].replace('{choice set}', joinOr(m.choices)), g.why] };
  }
  function guardNote(t, id, slot) {
    return '<div class="note note--warn" role="note" aria-label="' + esc(C.B28) + '"' + (id ? ' id="' + id + '"' : '') + ' data-guard="' + t.id + '" data-slot="' + esc(slot) + '">' +
      '<span class="note__i" aria-hidden="true">!</span><div class="note__b"><p class="note__k">' + esc(C.B28) + '</p>' +
      t.text.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></div>';
  }

  /* ---- spec card ---- */
  function field(label, inner) { return '<div class="spec__f"><p class="spec__l">' + esc(label) + '</p>' + inner + '</div>'; }
  function list(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function spec(tk, m, cat, o) {
    o = o || {};
    var k = m.card, slot = tk + ':' + m.id, hl = o.h || 4;
    var h = '<div class="spec' + (o.cls ? ' ' + o.cls : '') + '"' + (o.id ? ' id="' + o.id + '" role="region" aria-label="' + esc(m.name) + '"' : '') + ' style="--edge:' + (cat ? D.cats[cat].edge : '#9c8775') + '">' +
      '<div class="spec__top"><h' + hl + ' class="spec__name">' + esc(m.name) + '</h' + hl + '>' +
      (o.close ? '<button type="button" class="spec__close" id="close-' + tk + '-' + m.id + '" data-close="' + m.id + '">' + esc(C.B26) + '</button>' : '') + '</div>';
    var tips = (m.tips || []).slice();
    var meta = [];
    if (k.size) meta.push('<span><b>' + esc(C.B38) + ':</b> ' + esc(k.size) + '</span>');
    if (k.pos) meta.push('<span><b>' + esc(C.B39) + ':</b> ' + esc(k.pos) + '</span>');
    if (meta.length) h += '<p class="spec__meta">' + meta.join('') + '</p>';
    var left = '';
    if (k.strategy) left += field(C.B30, '<p>' + esc(k.strategy) + '</p>');
    if (!m.choices.length) left += field(C.B31, '<p>' + none() + '</p>');
    else {
      left += field(C.B31, '<p>' + chip(cat) + '</p>');
      if (m.choices.length > 1) left += field(C.B43, '<p class="spec__set">' + m.choices.map(chip).join('<span class="spec__or">or</span>') + '</p>');
    }
    if (k.role) left += field(C.B46, '<p>' + esc(k.role) + '</p>');
    if (k.lm) left += field(C.B47, '<p>' + esc(k.lm) + '</p>');
    if (k.length) left += field(C.B48, '<p>' + esc(k.length) + '</p>');
    if (k.audience) left += field(C.B32, '<p>' + esc(k.audience) + '</p>');
    if (k.purpose && k.purpose.length) left += field(C.B33, k.purpose.length > 1 ? list(k.purpose) : '<p>' + esc(k.purpose[0]) + '</p>');
    if (k.subs) { left += field(C.B34, list(k.subs)); tips.push('T12'); }
    if (k.items) left += field(C.B100, list(k.items));
    (k.lines || []).forEach(function (l) { left += '<p class="spec__line">' + esc(l) + '</p>'; });
    var right = '';
    if (k.els && k.els.length) {
      right = field(C.B35, '<ul class="els' + (k.els.length === 1 ? ' els--one' : '') + '">' + k.els.map(function (e) {
        var tag = e.tag ? '<span class="el__tag' + (e.opt ? ' el__tag--opt' : '') + '">' + esc(e.tag) + '</span>' : '';
        var ed = e.ed ? '<span class="el__tag el__tag--ed">' + esc(e.ed) + '</span>' : '';
        return '<li class="el' + (e.opt ? ' el--opt' : '') + '"><p class="el__n">' + esc(e.name) + tag + ed + '</p>' +
          (e.c.length ? '<ul class="el__c">' + e.c.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '') +
          '</li>';
      }).join('') + '</ul>');
    }
    (k.els || []).forEach(function (e) { if (e.tip) tips.push(e.tip); });
    h += right ? '<div class="spec__grid"><div>' + left + '</div><div>' + right + '</div></div>' : '<div>' + left + '</div>';
    if (o.tips !== false && tips.length) h += tipGroup(tips.filter(function (t, i) { return tips.indexOf(t) === i; }), slot);
    return h + '</div>';
  }
  /* category menu: all eight, the choice set available, the rest aria-disabled */
  function catMenu(pre, m, cat, label, refused) {
    return '<div class="catmenu" id="menu-' + pre + '" role="group" aria-label="' + esc(C.B24 + ', ' + (label || m.name)) + '">' + D.eight.map(function (o) {
      var c = D.cats[o], ok = m.choices.indexOf(o) > -1;
      return '<button type="button" class="catopt' + (ok ? '' : ' catopt--no') + '" id="opt-' + pre + '-' + o + '" data-mod="' + m.id + '" data-cat="' + o + '"' +
        (ok ? ' aria-pressed="' + (cat === o) + '"' : ' aria-disabled="true"') + (refused === o ? ' data-refused="true" aria-describedby="guard-' + pre + '"' : '') + ' style="--edge:' + c.edge + ';--soft:' + c.soft + '">' +
        sw(o) + '<span class="catopt__t">' + esc(o) + '</span>' + (ok ? '' : '<span class="sr-only">, not allowed in this slot</span>') + '</button>';
    }).join('') + '</div>';
  }
  function tabKeys(tabs, select) {
    tabs.forEach(function (t, i) {
      t.addEventListener('keydown', function (e) {
        var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); select(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
  }
  function say(el, x) { if (!el) return; el.textContent = ''; setTimeout(function () { el.textContent = x; }, 40); }
  window.EDSUI = { esc: esc, chip: chip, tipNote: tipNote, tipGroup: tipGroup, guardText: guardText, guardNote: guardNote, spec: spec, catMenu: catMenu, tabKeys: tabKeys, say: say, tpl: tpl, layOf: layOf, modOf: modOf, sw: sw };
})();

/* ================= tabs: section 1 email types, and the nested sub-type tabs ================= */
(function () {
  var U = window.EDSUI; if (!U) return;
  function wire(list) {
    var tabs = [].slice.call(list.querySelectorAll(':scope > [role=tab]'));
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { select(t, false); }); });
    U.tabKeys(tabs, select);
  }
  document.querySelectorAll('.seg').forEach(wire);
  /* section 1: one tablist; the Abandoned cart tab opens three smaller email tabs that slide out beside it */
  document.querySelectorAll('.etabs').forEach(function (list) {
    var all = [].slice.call(list.querySelectorAll('[role=tab]'));
    var sub = list.querySelector('.etabs__sub'), parent = document.getElementById('et-cart');
    var subs = sub ? [].slice.call(sub.querySelectorAll('[role=tab]')) : [];
    function fam(t) { return t === parent || subs.indexOf(t) > -1; }
    function visible() { var open = sub && sub.classList.contains('is-open'); return all.filter(function (x) { return open || subs.indexOf(x) < 0; }); }
    function select(t, focus) {
      all.forEach(function (x) {
        var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      if (sub) { sub.classList.toggle('is-open', fam(t)); parent.classList.toggle('is-parent', subs.indexOf(t) > -1); }
      if (focus) t.focus();
    }
    all.forEach(function (t) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var v = visible(), i = v.indexOf(t);
        var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: v.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); var nx = v[(n + v.length) % v.length]; select(nx, true);
      });
    });
    document.querySelectorAll('.c3__step[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () { select(document.getElementById(b.dataset.tab), true); });
    });
  });
})();

/* ================= 3 · Adaptability: the AP Short block-by-block builder ================= */
(function () {
  var D = window.EDS, U = window.EDSUI; if (!D || !U) return;
  var root = document.getElementById('builder'), live = document.getElementById('b-live');
  if (!root) return;
  var C = D.copy, esc = U.esc, WIDE = window.matchMedia('(min-width: 1100px)');
  var TK = 'AP', LK = 'short';
  /* r3 (panel): the builder opens on one refused choice, Podcast Promo to Convert, so the guardrail is seen without a prompt */
  var S = { active: WIDE.matches ? 'newsletter_cover_story_list' : null, menu: 'podcast_promo', cat: {}, guard: { id: 'podcast_promo', cat: 'Convert' } };
  function lay() { return U.layOf(TK, LK); }
  function mods() { return lay().modules; }
  function find(id) { return mods().filter(function (m) { return m.id === id; })[0]; }
  function catOf(m) { return m.choices.length ? (S.cat[m.id] || m.choices[0]) : null; }
  function uid(id) { return TK + '-' + id; }
  function firstCard() { var ms = mods(); for (var i = 0; i < ms.length; i++) if (ms[i].choices.length) return ms[i].id; return ms[0].id; }
  function row(m) {
    var act = S.active === m.id, menu = S.menu === m.id, cat = catOf(m);
    var fill = '#efebe5', edge = '#9c8775', kind = ' mod--none';
    if (cat) { fill = D.cats[cat].soft; edge = D.cats[cat].edge; kind = ''; }
    var h = '<li class="mod' + kind + (m.optional ? ' mod--opt' : '') + (act ? ' is-active is-open' : '') + '" data-mod="' + m.id + '" style="--fill:' + fill + ';--edge:' + edge + ';--h:' + m.h + 'px">';
    h += '<div class="mod__tile"><button type="button" class="mod__open" id="open-' + uid(m.id) + '" data-open="' + m.id + '" aria-expanded="' + act + '" aria-controls="spec-' + uid(m.id) + '">' +
      '<span class="mod__caret" aria-hidden="true"></span><span class="mod__name">' + esc(m.name) + '</span>' + (m.optional ? '<span class="tag-opt">' + esc(C.B23) + '</span>' : '') + '</button>';
    if (!cat) h += '<p class="tag-none">' + esc(C.B49) + '</p></div>';
    else {
      h += '<button type="button" class="mod__cat" id="cat-' + uid(m.id) + '" data-menu="' + m.id + '" aria-expanded="' + menu + '"' + (menu ? ' aria-controls="menu-' + uid(m.id) + '"' : '') + '>' +
        '<span class="mod__catlabel">' + esc(C.B24) + '</span>' + U.chip(cat) + '<span class="sr-only">, ' + esc(m.name) + '</span></button></div>';
      if (menu) h += U.catMenu(uid(m.id), m, cat, null, S.guard && S.guard.id === m.id ? S.guard.cat : null);
      var g = S.guard;
      if (g && g.id === m.id) h += '<div class="mod__notes">' + U.guardNote(U.guardText(TK, m, g.cat), 'guard-' + uid(m.id), TK + ':' + m.id) + '</div>';
    }
    if (act && !WIDE.matches) h += U.spec(TK, m, cat, { id: 'spec-' + uid(m.id), close: true });
    return h + '</li>';
  }
  function render(focusId) {
    var L = lay(), active = document.activeElement && document.activeElement.id;
    var h = '<div class="b6head"><h3 class="b6head__t" id="stack-h" tabindex="-1">' + esc(L.heading) + '</h3>' +
      (L.stack.length ? U.tipGroup(L.stack, TK + ':stack').replace('<div class="accs', '<div id="stack-notes" class="accs') : '') + '</div>';
    var main = '<div class="bwork__main"><ol class="stack" aria-labelledby="stack-h">' + mods().map(row).join('') + '</ol></div>';
    if (WIDE.matches) {
      var am = S.active && find(S.active);
      h += '<div class="bwork bwork--wide">' + main + '<div class="bwork__side">' + (am ? U.spec(TK, am, catOf(am), { id: 'spec-' + uid(am.id), close: true }) : '') + '</div></div>';
    } else h += '<div class="bwork">' + main + '</div>';
    root.innerHTML = h;
    var f = document.getElementById(focusId || active);
    if (f && (focusId || root.contains(f))) f.focus({ preventScroll: true });
    place();
  }
  /* r6 (Michael, 2026-12-17): the info panel sits beside its module, anywhere from top-aligned to centered on it. It centers on the
     module where it can, never starts below the module's top, always covers the module, and stays inside the stack's height when
     it fits, so moving between modules shifts it as little as possible. A notch on its edge points at the module's middle. */
  function place() {
    if (!WIDE.matches) return;
    var side = root.querySelector('.bwork__side'), sp = side && side.firstElementChild, li = root.querySelector('.mod.is-active');
    var main = root.querySelector('.bwork__main');
    if (!sp || !li || !main) return;
    sp.style.marginTop = '0px';
    var s = side.getBoundingClientRect().top, r = li.getBoundingClientRect();
    var mTop = r.top - s, mH = r.height, mMid = mTop + mH / 2, pH = sp.offsetHeight, stackH = main.getBoundingClientRect().height;
    var lo = Math.max(0, mTop + mH - pH), hi = mTop;
    if (pH < mH) { lo = mTop; hi = mTop + (mH - pH) / 2; }
    var top = Math.min(Math.max(mMid - pH / 2, lo), hi);
    if (top + pH > stackH) top = Math.max(lo, stackH - pH);
    top = Math.max(0, Math.round(top));
    sp.style.marginTop = top + 'px';
    sp.style.setProperty('--ny', Math.round(Math.min(Math.max(mMid - top, 22), pH - 22)) + 'px');
    sp.classList.add('spec--beside');
  }
  window.addEventListener('resize', place);
  function openSlot(id) {
    var m = find(id); S.menu = null;
    if (S.active === id) { S.active = null; render('open-' + uid(id)); U.say(live, 'Spec card closed.'); return; }
    S.active = id; render('open-' + uid(id)); U.say(live, m.name + ' spec card open.');
  }
  function closeCard() { var id = S.active; S.active = null; render(id ? 'open-' + uid(id) : 'stack-h'); U.say(live, 'Spec card closed.'); }
  function openMenu(id) {
    S.menu = S.menu === id ? null : id;
    if (S.menu && WIDE.matches) S.active = id;
    var m = find(id); render(S.menu ? 'opt-' + uid(id) + '-' + catOf(m) : 'cat-' + uid(id));
  }
  function choose(id, cat) {
    var m = find(id);
    if (m.choices.indexOf(cat) < 0) { S.guard = { id: id, cat: cat }; render('opt-' + uid(id) + '-' + cat); U.say(live, C.B28 + ': ' + U.guardText(TK, m, cat).text[0]); return; }
    S.cat[id] = cat; S.menu = null; S.guard = null; render('cat-' + uid(id)); U.say(live, m.name + ': ' + cat + '.');
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b || !root.contains(b) || b.classList.contains('acc__b')) return;
    var ds = b.dataset;
    if (ds.open) openSlot(ds.open);
    else if (ds.close) closeCard();
    else if (ds.menu) openMenu(ds.menu);
    else if (ds.cat) choose(ds.mod, ds.cat);
  });
  root.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var a = document.activeElement;
    if (S.menu) { var id = S.menu; S.menu = null; S.guard = null; render('cat-' + uid(id)); e.preventDefault(); return; }
    if (S.guard) { var g = S.guard; S.guard = null; render('cat-' + uid(g.id)); e.preventDefault(); return; }
    if (S.active && a && (a.closest('.mod') || a.closest('.spec'))) { closeCard(); e.preventDefault(); }
  });
  if (WIDE.addEventListener) WIDE.addEventListener('change', function () { if (WIDE.matches && !S.active) S.active = firstCard(); render(null); });
  render(null);
})();

/* ================= 4 · Appearance: the pass picker recolors the example layout ================= */
(function () {
  var group = document.querySelector('.passes'), ex = document.getElementById('ex-email'), live = document.getElementById('look-live');
  if (!group || !ex) return;
  var radios = [].slice.call(group.querySelectorAll('[role=radio]'));
  function pick(r, focus) {
    radios.forEach(function (x) { var on = x === r; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
    ['pb', 'pl', 'pd', 'psoft', 'pi'].forEach(function (k) { ex.style.setProperty('--' + k, r.dataset[k]); });
    if (focus) r.focus();
    if (live) { live.textContent = ''; setTimeout(function () { live.textContent = r.querySelector('.pass__n').textContent + '.'; }, 40); }
  }
  radios.forEach(function (r, i) {
    r.addEventListener('click', function () { pick(r, false); });
    r.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: radios.length - 1 }[e.key];
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pick(r, false); return; }
      if (n === undefined) return; e.preventDefault(); pick(radios[(n + radios.length) % radios.length], true);
    });
  });
})();

/* ================= Anatomy: wireframe to built email, at natural height; no auto scroll ================= */
(function () {
  var sec = document.getElementById('anatomy'); if (!sec) return;
  var U = window.EDSUI, live = document.getElementById('anat-live');
  var rows = [].slice.call(sec.querySelectorAll('.arow')), dots = [].slice.call(sec.querySelectorAll('.adot'));
  var count = document.getElementById('anat-count');
  /* r4 (Michael): each section's button toggles. "Add the content" shows the real crop; the button then reads "View the blueprint"
     and returns the section to its wireframe. The label carries the state, so no aria-pressed (it would contradict the label). */
  function fill(row, on) {
    row.classList.toggle('is-filled', on);
    row.querySelector('.asec__real').hidden = !on;
    var b = row.querySelector('.aadd'); b.disabled = false; b.removeAttribute('aria-disabled');
    b.textContent = on ? sec.dataset.view : sec.dataset.add;
    b.classList.toggle('aadd--back', on);
  }
  function sync() {
    var n = 0; rows.forEach(function (r, i) { var f = r.classList.contains('is-filled'); if (f) n++; dots[i].classList.toggle('is-filled', f); });
    count.textContent = n; sec.classList.toggle('is-done', n === rows.length);
    return n;
  }
  rows.forEach(function (r) {
    r.querySelector('.aadd').addEventListener('click', function () {
      var on = !r.classList.contains('is-filled');
      fill(r, on); var n = sync();
      U.say(live, r.dataset.name + ': ' + (on ? sec.dataset.added + (n === rows.length ? ' ' + sec.dataset.done : '') : sec.dataset.view + '.'));
    });
  });
  document.getElementById('anat-all').addEventListener('click', function () { rows.forEach(function (r) { fill(r, true); }); sync(); U.say(live, sec.dataset.done); });
  document.getElementById('anat-reset').addEventListener('click', function () { rows.forEach(function (r) { fill(r, false); }); sync(); U.say(live, sec.dataset.reset); });
  /* r4: the number menu takes the reader to the section they pick; smooth unless reduced motion is set */
  sec.querySelectorAll('.adot[data-go]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = rows[+b.dataset.go]; if (!r) return;
      r.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      r.querySelector('.adesc__name').focus({ preventScroll: true });
    });
  });
  sync();
})();

/* Tapered dividers (Michael, 2026-12-16): the thick side runs right, right, left, left, repeating.
   The thin end is 16px; the thick end is 24 to 48px in steps of 4, scaled by the section's size, ranked against the page's other sections (phones scale down, never below 16). */
(function () {
  var edges = Array.prototype.slice.call(document.querySelectorAll('.band > .edge'));
  if (!edges.length) return;
  var order = ['R', 'R', 'L', 'L'];
  function snap(n) { return Math.max(16, Math.min(48, Math.round(n / 4) * 4)); }
  function size() {
    var phone = window.matchMedia('(max-width: 767px)').matches;
    var hs = edges.map(function (e) { return e.parentElement.offsetHeight; });
    var rank = hs.map(function (h) { return hs.filter(function (x) { return x < h; }).length; });
    var n = Math.max(1, hs.length - 1);
    edges.forEach(function (e, i) {
      var t = rank[i] / n;
      var thick = snap(24 + t * 24);
      if (phone) thick = snap(16 + (thick - 16) * 0.5);
      var side = order[i % 4];
      e.style.setProperty('--tL', (side === 'L' ? thick : 16) + 'px');
      e.style.setProperty('--tR', (side === 'R' ? thick : 16) + 'px');
      e.dataset.thick = side + thick;
    });
  }
  size();
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(size, 150); });
})();

/* ================= back to top (r5): the story page's button. Shown once the first screen is out of view; it jumps, it does not scroll ================= */
(function () {
  var t = document.getElementById('totop'); if (!t) return;
  function show() { t.hidden = window.scrollY < window.innerHeight; }
  show(); window.addEventListener('scroll', show, { passive: true });
  t.addEventListener('click', function (e) {
    e.preventDefault();
    var h = document.documentElement, was = h.style.scrollBehavior;
    h.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); h.style.scrollBehavior = was;
    var first = document.querySelector('.gh__skip'); if (first) first.focus({ preventScroll: true });
  });
})();
