/* RiffBox note system, ported from the RiffBox Scales app (work/riffbox/assets/app/index.html, 2026-12-09 ramp).
   Values and geometry are copied from the app, not redrawn: IV_FILL, IV_FAM, the family shapes,
   SHAPE_H, noteShape, NOTE_NUDGE, NOTE_CAP_RATIO, the accidental dot, SCALES and the spelling rules.
   GLYPH (the letter outlines) is verbatim from the app. */
var RB = (function(){
  var SVGNS = 'http://www.w3.org/2000/svg';
  var GLYPH = {
    A: { d:'M -255 1000 L -481 1000 L -136 0 L 136 0 L 481 1000 L 255 1000 L 4 229 L -4 229 L -255 1000 Z M -269 607 L 266 607 L 266 772 L -269 772 L -269 607 Z', bbox:[-481,0,481,1000], oc:0 },
    B: { d:'M -386 1000 L -386 0 L 15 0 C 88 0 150 11 199 33 C 248 55 285 85 310 124 C 334 162 347 206 347 256 C 347 295 339 330 323 359 C 308 389 286 413 259 432 C 232 450 201 463 166 471 L 166 481 C 204 483 240 493 273 513 C 306 533 334 561 354 597 C 375 632 386 674 386 724 C 386 777 373 824 346 866 C 320 907 282 940 230 964 C 179 988 116 1000 42 1000 L -386 1000 Z M -174 827 L -2 827 C 57 827 100 816 127 793 C 154 771 167 740 167 703 C 167 675 161 651 147 629 C 134 608 115 592 90 580 C 66 568 37 562 3 562 L -174 562 L -174 827 Z M -174 418 L -18 418 C 11 418 37 413 60 403 C 82 393 100 378 113 359 C 127 340 133 318 133 292 C 133 255 120 226 95 204 C 69 182 33 171 -14 171 L -174 171 L -174 418 Z', bbox:[-386,0,386,1000], oc:0 },
    C: { d:'M 450 350 L 236 350 C 232 322 224 298 212 276 C 200 255 185 236 166 221 C 147 205 125 194 100 186 C 76 177 49 173 21 173 C -31 173 -76 186 -115 212 C -153 237 -183 274 -204 323 C -225 372 -236 431 -236 500 C -236 571 -225 631 -204 680 C -182 728 -152 765 -114 790 C -76 814 -31 827 19 827 C 48 827 74 823 98 815 C 122 808 144 797 163 783 C 182 768 197 750 210 729 C 222 709 231 685 236 658 L 450 659 C 444 705 431 749 408 792 C 387 834 357 872 320 906 C 283 939 239 965 188 985 C 137 1004 80 1014 16 1014 C -73 1014 -153 993 -223 953 C -293 913 -349 854 -389 778 C -430 701 -450 609 -450 500 C -450 391 -429 298 -388 222 C -347 145 -292 87 -221 47 C -151 7 -72 -14 16 -14 C 74 -14 128 -6 177 11 C 227 27 271 51 309 82 C 348 113 379 151 403 196 C 427 241 443 292 450 350 Z', bbox:[-450,-14,450,1014], oc:0 },
    D: { d:'M -67 1000 L -422 1000 L -422 0 L -64 0 C 36 0 123 20 195 60 C 268 100 324 157 363 231 C 402 306 422 395 422 499 C 422 603 402 693 363 768 C 324 842 268 900 194 940 C 121 980 34 1000 -67 1000 Z M -210 819 L -76 819 C -14 819 39 808 82 786 C 125 763 157 729 178 682 C 200 634 211 574 211 499 C 211 425 200 365 178 318 C 157 271 125 236 82 214 C 39 192 -13 181 -76 181 L -210 181 L -210 819 Z', bbox:[-422,0,422,1000], oc:0 },
    E: { d:'M -338 1000 L -338 0 L 336 0 L 336 174 L -126 174 L -126 413 L 301 413 L 301 587 L -126 587 L -126 826 L 338 826 L 338 1000 L -338 1000 Z', bbox:[-338,0,338,1000], oc:0 },
    F: { d:'M -331 1000 L -331 0 L 331 0 L 331 174 L -120 174 L -120 413 L 287 413 L 287 587 L -120 587 L -120 1000 L -331 1000 Z', bbox:[-331,0,331,1000], oc:0 },
    G: { d:'M 228 323 C 221 299 212 278 199 260 C 187 242 172 226 154 213 C 136 200 116 190 94 184 C 71 177 46 173 19 173 C -32 173 -77 186 -116 211 C -154 237 -184 274 -206 322 C -227 370 -238 429 -238 499 C -238 569 -227 628 -206 677 C -185 726 -155 763 -116 789 C -78 814 -32 827 21 827 C 69 827 109 818 143 801 C 177 784 204 760 221 729 C 240 697 249 660 249 618 L 292 624 L 34 624 L 34 465 L 452 465 L 452 591 C 452 679 434 754 397 817 C 360 880 309 929 243 963 C 178 997 104 1014 20 1014 C -74 1014 -156 993 -227 952 C -298 910 -354 851 -393 774 C -433 698 -452 606 -452 501 C -452 420 -441 348 -417 284 C -393 220 -360 166 -318 122 C -275 78 -225 44 -169 21 C -112 -2 -51 -14 15 -14 C 72 -14 125 -5 174 11 C 222 28 266 51 303 81 C 342 111 373 146 397 188 C 421 229 436 274 443 323 L 228 323 Z', bbox:[-452,-14,452,1014], oc:0 },
  };
  var IV_FILL = ['#000000','#004000','#563B02','#004E55','#714b00','#545454','#CF00D2','#767676','#0265B3','#b24300','#7265D7','#d05759'];
  var IV_FAM = ['root','minor','major','minor','major','perfect','altered','perfect','minor','major','minor','major'];
  var FAM_SHAPE = { root:'circle', major:'down', minor:'up', perfect:'square', altered:'diamond' };
  function ivx(iv){ return ((iv % 12) + 12) % 12; }
  function shapeOf(iv){ var i = ivx(iv); return i === 7 ? 'rdiamond' : FAM_SHAPE[IV_FAM[i]]; }
  function famOf(iv){ return IV_FAM[ivx(iv)]; }
  function fillOf(iv){ return IV_FILL[ivx(iv)]; }
  var SHAPE_H = { circle:1.00, square:0.95, up:1.07, down:1.07, diamond:1.30, rdiamond:1.30 };
  var NOTE_NUDGE = { circle:0, square:0, diamond:0, rdiamond:0, up:0.12, down:-0.12 };
  var NOTE_CAP_RATIO = 0.32;
  var ACC_DOT_R = 0.197, ACC_DOT_GAP = 0.20, ACC_MARK_EXTENT = ACC_DOT_GAP + 2 * ACC_DOT_R;
  var ROOT_RING = '#c2703c';

  function el(tag, attrs){
    var e = document.createElementNS(SVGNS, tag);
    for(var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function noteShape(shape, cx, cy, r, attrs){
    var a = {}, k; for(k in attrs) a[k] = attrs[k];
    function poly(pts){ a.points = pts; a['stroke-linejoin'] = 'miter'; a['stroke-miterlimit'] = 8; return el('polygon', a); }
    switch(shape){
      case 'up':
        return poly([cx, cy - r*1.07, cx + r*1.24, cy + r*1.07, cx - r*1.24, cy + r*1.07].join(' '));
      case 'down':
        return poly([cx, cy + r*1.07, cx + r*1.24, cy - r*1.07, cx - r*1.24, cy - r*1.07].join(' '));
      case 'square':
        a.x = cx - r*0.95; a.y = cy - r*0.95; a.width = r*1.9; a.height = r*1.9; a.rx = r*0.46;
        return el('rect', a);
      case 'diamond':
        return poly([cx, cy - r*1.3, cx + r*1.3, cy, cx, cy + r*1.3, cx - r*1.3, cy].join(' '));
      case 'rdiamond':
        var side = r * 2.6 / 1.41421356;
        a.x = cx - side/2; a.y = cy - side/2; a.width = side; a.height = side; a.rx = side * 0.20;
        a.transform = 'rotate(45 ' + cx.toFixed(2) + ' ' + cy.toFixed(2) + ')';
        return el('rect', a);
      default:
        a.cx = cx; a.cy = cy; a.r = r;
        return el('circle', a);
    }
  }
  function accShift(acc, H){ return acc === 'sharp' ? H * ACC_MARK_EXTENT / 2 : acc === 'flat' ? -H * ACC_MARK_EXTENT / 2 : 0; }
  /* One marker: silhouette, fill, white letter outline, and the dot for an accidental.
     name is a spelled note ('C', 'F♯', 'B♭'). opts.plain draws the "obvious design" dot instead. */
  function marker(g, iv, name, cx, cy, r, opts){
    opts = opts || {};
    var shp = opts.plain ? 'circle' : shapeOf(iv);
    var isRoot = ivx(iv) === 0 && !opts.plain;
    g.appendChild(noteShape(shp, cx, cy, r, { fill: fillOf(iv), stroke: isRoot ? ROOT_RING : 'rgba(0,0,0,.20)', 'stroke-width': isRoot ? Math.max(2.2, r * 0.16) : 1 }));
    if(opts.plain || !name) return;
    var letter = name.charAt(0), acc = name.length > 1 ? (name.charAt(1) === '♯' ? 'sharp' : 'flat') : '';
    var noteH = 2 * (SHAPE_H[shp] || 1) * r, capH = noteH * NOTE_CAP_RATIO;
    var capTop = cy - capH / 2 + (NOTE_NUDGE[shp] || 0) * noteH + accShift(acc, capH);
    glyph(g, letter, acc, cx, capTop, capH, { fill: '#ffffff' });
  }
  /* The letter and its dot, filled by paint ({ fill } or { class }) */
  function glyph(g, letter, acc, cx, capTop, capH, paint){
    var gl = GLYPH[letter], dr = capH * ACC_DOT_R, gap = capH * ACC_DOT_GAP;
    function add(tag, a){ for(var k in paint) a[k] = paint[k]; g.appendChild(el(tag, a)); }
    if(gl) add('path', { d: gl.d, transform: 'translate(' + cx.toFixed(2) + ',' + capTop.toFixed(2) + ') scale(' + (capH / 1000).toFixed(5) + ')' });
    if(acc === 'sharp') add('circle', { cx: cx, cy: capTop - gap - dr, r: dr });
    if(acc === 'flat') add('circle', { cx: cx, cy: capTop + capH + gap + dr, r: dr });
  }
  /* A letter on its own, centered with its dot */
  function letterOnly(g, name, cx, cy, capH, paint){
    var acc = name.length > 1 ? (name.charAt(1) === '♯' ? 'sharp' : 'flat') : '';
    glyph(g, name.charAt(0), acc, cx, cy - capH / 2 + accShift(acc, capH), capH, paint);
  }

  /* ---------- scales and spelling, from the app ---------- */
  var SHARPS = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  var FLATS  = ['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
  var NAT_PC = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
  var LETTERS = ['C','D','E','F','G','A','B'];
  var SCALES = {
    major: [
      { n:'Major (Ionian)',   iv:[0,2,4,5,7,9,11] },
      { n:'Major Pentatonic', iv:[0,2,4,7,9] },
      { n:'Major Blues',      iv:[0,2,3,4,7,9] },
      { n:'Lydian',           iv:[0,2,4,6,7,9,11] },
      { n:'Mixolydian',       iv:[0,2,4,5,7,9,10] },
      { n:'Harmonic Major',   iv:[0,2,4,5,7,8,11] }
    ],
    minor: [
      { n:'Natural Minor (Aeolian)', iv:[0,2,3,5,7,8,10] },
      { n:'Minor Pentatonic',        iv:[0,3,5,7,10] },
      { n:'Blues',                   iv:[0,3,5,6,7,10] },
      { n:'Dorian',                  iv:[0,2,3,5,7,9,10] },
      { n:'Phrygian',                iv:[0,1,3,5,7,8,10] },
      { n:'Locrian',                 iv:[0,1,3,5,6,8,10] },
      { n:'Harmonic Minor',          iv:[0,2,3,5,7,8,11] },
      { n:'Melodic Minor',           iv:[0,2,3,5,7,9,11] }
    ]
  };
  /* ---------- chords, from the app: the same twelve markers, only the notes of the chord ---------- */
  var CHORDS = {
    major: [
      { n:'Major',      iv:[0,4,7] },
      { n:'Major 6',    iv:[0,4,7,9] },
      { n:'Major 7',    iv:[0,4,7,11] },
      { n:'Dominant 7', iv:[0,4,7,10] },
      { n:'Major 9',    iv:[0,2,4,7,11] },
      { n:'add9',       iv:[0,2,4,7] },
      { n:'sus2',       iv:[0,2,7] },
      { n:'sus4',       iv:[0,5,7] },
      { n:'Augmented',  iv:[0,4,8] }
    ],
    minor: [
      { n:'Minor',           iv:[0,3,7] },
      { n:'Minor 6',         iv:[0,3,7,9] },
      { n:'Minor 7',         iv:[0,3,7,10] },
      { n:'Minor 9',         iv:[0,2,3,7,10] },
      { n:'Minor/Major 7',   iv:[0,3,7,11] },
      { n:'Diminished',      iv:[0,3,6] },
      { n:'Half-dim (m7♭5)', iv:[0,3,6,10] },
      { n:'Diminished 7',    iv:[0,3,6,9] }
    ]
  };
  ['major', 'minor'].forEach(function(q){ CHORDS[q].forEach(function(c){ c.iv.chord = true; }); });
  /* In a chord, the 2nd over a 3rd is the 9th, a raised 5th is augmented, and a fully diminished 7th is a 7th. */
  function chordParts(iv, ivs){
    function has(n){ return ivs.indexOf(n) !== -1; }
    if(iv === 2 && (has(3) || has(4))) return { q:'M', n:'9' };
    if(iv === 8 && has(4) && !has(7)) return { q:'A', n:'5' };
    if(iv === 9 && has(6) && !has(7)) return { q:'d', n:'7' };
    return null;
  }
  function degParts(iv, ivs){
    var c = ivs.chord && chordParts(iv, ivs); if(c) return c;
    var aug4 = (iv === 6 && ivs.indexOf(7) !== -1 && ivs.indexOf(5) === -1);
    return ({ 0:{q:'R',n:''},  1:{q:'m',n:'2'},  2:{q:'M',n:'2'},  3:{q:'m',n:'3'},
              4:{q:'M',n:'3'}, 5:{q:'P',n:'4'},  6:aug4?{q:'A',n:'4'}:{q:'d',n:'5'},
              7:{q:'P',n:'5'}, 8:{q:'m',n:'6'},  9:{q:'M',n:'6'}, 10:{q:'m',n:'7'},
             11:{q:'M',n:'7'} })[iv];
  }
  /* key = { letter:'A', acc:'' | '♯' | '♭', qual:'major' | 'minor' } */
  function rootPc(key){ return (NAT_PC[key.letter] + (key.acc === '♯' ? 1 : key.acc === '♭' ? -1 : 0) + 12) % 12; }
  function useFlats(key){
    if(key.acc === '♭') return true;
    if(key.acc === '♯') return false;
    return key.qual === 'minor' ? 'DGCF'.indexOf(key.letter) !== -1 : key.letter === 'F';
  }
  /* Spelling by scale degree: each interval takes the letter of its degree above the root letter
     (a 3rd is two letters up), so F# harmonic minor reads F# G# A B C# D E#. Where that would need a
     double sharp or flat, the single-accidental name is used, because the marker carries one dot. */
  function speller(key, ivs){
    var start = LETTERS.indexOf(key.letter), r = rootPc(key);
    return function(pc){
      pc = ((pc % 12) + 12) % 12;
      var iv = ((pc - r) % 12 + 12) % 12, d = degParts(iv, ivs);
      var L = LETTERS[(start + (d.n ? +d.n - 1 : 0)) % 7];
      var off = ((pc - NAT_PC[L]) % 12 + 12) % 12;
      if(off === 0) return L;
      if(off === 1) return L + '♯';
      if(off === 11) return L + '♭';
      return (useFlats(key) ? FLATS : SHARPS)[pc];
    };
  }
  var Q_WORD = { R:'root', m:'minor', M:'major', P:'perfect', d:'diminished', A:'augmented' };
  var ORD = { '2':'2nd', '3':'3rd', '4':'4th', '5':'5th', '6':'6th', '7':'7th', '9':'9th' };
  function ivWords(iv, ivs){ var d = degParts(iv, ivs); return d.q === 'R' ? 'the root' : Q_WORD[d.q] + ' ' + ORD[d.n]; }
  return { el:el, marker:marker, noteShape:noteShape, letter:letterOnly, ROOT_RING:ROOT_RING, shapeOf:shapeOf, famOf:famOf, fillOf:fillOf, SHAPE_H:SHAPE_H, IV_FILL:IV_FILL,
           SETS:{ scale:SCALES, chord:CHORDS }, rootPc:rootPc, speller:speller, ivWords:ivWords, degParts:degParts };
})();

/* ---------- sound: short plucked tones made on the spot, through one mute. Nothing sounds before a press. ---------- */
var RBSound = (function(){
  var ctx = null, out = null, muted = false, queue = [];
  function make(){
    if(ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return false;
    try{
      ctx = new AC(); out = ctx.createGain(); out.gain.value = 0.9;
      var comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination);
    }catch(e){ ctx = null; return false; }
    return true;
  }
  function voice(midi, t){
    var f = 440 * Math.pow(2, (midi - 69) / 12), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    [['triangle', 1, 1], ['sine', 2, 0.35], ['sawtooth', 1, 0.08]].forEach(function(o){
      var osc = ctx.createOscillator(), og = ctx.createGain();
      osc.type = o[0]; osc.frequency.value = f * o[1]; og.gain.value = o[2];
      osc.connect(og); og.connect(lp); osc.start(t); osc.stop(t + 1.5);
    });
    lp.connect(g); g.connect(out);
  }
  function flush(){
    if(!ctx || ctx.state !== 'running') return;
    queue.splice(0).forEach(function(m, i){ voice(m, ctx.currentTime + 0.01 + i * 0.045); });
  }
  /* A phone only lets sound start when the finger lifts, so the first strum is kept and played then. */
  function unlock(){ if(ctx && ctx.state !== 'running' && queue.length){ var p = ctx.resume(); if(p && p.then) p.then(flush, function(){}); } }
  ['pointerup', 'touchend', 'click', 'keyup'].forEach(function(n){ document.addEventListener(n, unlock); });
  return {
    pluck: function(midi, delay){
      if(muted || !make()) return;
      if(ctx.state === 'running') voice(midi, ctx.currentTime + (delay || 0));
      else { queue.push(midi); if(queue.length > 24) queue.shift(); unlock(); }
    },
    drop: function(){ queue.length = 0; },
    mute: function(m){ muted = m; if(m) queue.length = 0; if(out) out.gain.value = m ? 0 : 0.9; }
  };
})();

/* ---------- the neck ---------- */
(function(){
  var stage = document.getElementById('rb-stage'); if(!stage) return;
  var host = document.getElementById('rb-neck'), tip = document.getElementById('rb-tip'), say = document.getElementById('rb-say');
  var read = document.getElementById('rb-read'), picks = document.getElementById('rb-picks'), wrap = document.getElementById('rb-measure');
  var OPEN = [4, 9, 2, 7, 11, 4], MIDI = [40, 45, 50, 55, 59, 64];      // low E to high e, the app's tuning
  var GAUGE = [4, 3.4, 2.8, 2.2, 1.7, 1.4], SNAME = ['E', 'A', 'D', 'G', 'B', 'e'];
  var SPOKEN = ['low E', 'A', 'D', 'G', 'B', 'high E'];
  var el = RB.el, still = window.matchMedia('(prefers-reduced-motion: reduce)'), coarse = window.matchMedia('(pointer: coarse)');
  var st = { pc: 9, qual: 'minor', kind: 'scale',
    name: { scale: { major: 'Major (Ionian)', minor: 'Natural Minor (Aeolian)' }, chord: { major: 'Major', minor: 'Minor' } },
    on: window.innerWidth < 768 ? { s: 4, f: 5 } : { s: 2, f: 2 } };
  var marks = [], geo = null, strings = [], vib = [], raf = 0;

  function spoken(t){ return t.replace(/\u266F/g, ' sharp').replace(/\u266D/g, ' flat'); }
  function keyName(){ return document.querySelector('.rb-key[data-pc="' + st.pc + '"]').getAttribute('data-' + st.qual); }
  function keyObj(){ var n = keyName(); return { letter: n.charAt(0), acc: n.slice(1), qual: st.qual }; }
  function setObj(){ return RB.SETS[st.kind][st.qual].filter(function(s){ return s.n === st.name[st.kind][st.qual]; })[0]; }
  function title(){ return keyName() + ' ' + setObj().n + (st.kind === 'chord' ? ' chord' : ''); }
  function where(m){ return SPOKEN[m.s] + ' string, ' + (m.f === 0 ? 'open' : 'fret ' + m.f); }
  function what(m){ return m.iv === 0 ? 'the root' : 'the ' + RB.ivWords(m.iv, setObj().iv) + ' of ' + keyName(); }

  /* geo: along runs down the neck, across runs over the strings. Vertical on phones and touch screens, so a strum is sideways and the page still scrolls. */
  function layout(){
    var W = Math.round(host.clientWidth), box = wrap.getBoundingClientRect(), left = box.left - host.getBoundingClientRect().left, right = left + box.width;
    var g = { W: W, vert: W < 768 || coarse.matches };
    if(g.vert){
      var wide = W >= 768;
      g.gap = Math.min(wide ? 104 : 72, (right - left - 72) / 5); g.r = wide ? 22 : Math.min(18, g.gap / 2.9); g.fret = wide ? 60 : 47;
      g.first = wide ? (W - 5 * g.gap) / 2 : left + 44; g.nut = 26 + g.fret; g.frets = wide ? 10 : 8;
      g.L = g.nut + g.frets * g.fret + 12; g.H = g.L; g.end = g.L;
      g.x = function(s, a){ return [g.first + s * g.gap, a]; };
      g.across = function(p){ return (p.x - g.first) / g.gap; }; g.along = function(p){ return p.y; };
    } else {
      g.gap = W > 1000 ? 55 : 48; g.nut = left + 78; g.fret = (right - g.nut) / 12; g.r = Math.min(W > 1000 ? 21.5 : 19, g.fret / 2.7);
      g.frets = Math.ceil((W - g.nut) / g.fret); g.first = 40; g.H = Math.round(g.first + 5 * g.gap + 64); g.end = W;
      g.x = function(s, a){ return [a, g.first + (5 - s) * g.gap]; };
      g.across = function(p){ return 5 - (p.y - g.first) / g.gap; }; g.along = function(p){ return p.x; };
    }
    g.at = function(f){ return f === 0 ? g.nut - (g.vert ? g.fret * 0.5 : 40) : g.nut + (f - 0.5) * g.fret; };
    g.left = left;
    return g;
  }
  function seg(a0, s0, a1, s1, cls, w){
    var p = geo.x(s0, a0), q = geo.x(s1, a1);
    return el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], 'class': cls, 'stroke-width': w });
  }
  function label(g, x, y, s){ var t = el('text', { x: x, y: y, 'class': 'rb-t' }); t.textContent = s; g.appendChild(t); }
  function stringPath(s, from, amp){
    var a = geo.x(s, 0), b = geo.x(s, from), c = geo.x(s, (from + geo.end) / 2), d = geo.x(s, geo.end), v = geo.vert;
    return 'M' + a + 'L' + b + 'Q' + (v ? [c[0] + amp * 2, c[1]] : [c[0], c[1] + amp * 2]) + ' ' + d;
  }
  function draw(){
    if(host.clientWidth < 200) return;
    geo = layout();
    var set = setObj(), root = RB.rootPc(keyObj()), sp = RB.speller(keyObj(), set.iv), had = host.contains(document.activeElement);
    var svg = el('svg', { viewBox: '0 0 ' + geo.W + ' ' + geo.H, width: geo.W, height: geo.H, role: 'group', 'class': 'rb-svg',
      'aria-label': spoken(title()) + ' on a guitar neck. Arrow keys move between notes, Enter plays one.' });
    svg.appendChild(el('rect', { x: 0, y: 0, width: geo.W, height: geo.H, 'class': 'rb-wood' }));
    var grain = el('g', { 'aria-hidden': 'true' }), span = geo.vert ? geo.W : geo.H, len = geo.vert ? geo.H : geo.W;
    for(var i = 0; i < span / 9; i++){                                    // wood grain: long slow lines, the same every time
      var b = i * 9 + (i * 37 % 7), w1 = (i * 53 % 11) - 5, w2 = (i * 29 % 13) - 6, pts = [[0, b], [len * 0.33, b + w1], [len * 0.66, b + w2], [len, b + w1 - w2]];
      if(geo.vert) pts = pts.map(function(p){ return [p[1], p[0]]; });
      grain.appendChild(el('path', { d: 'M' + pts[0] + 'C' + pts[1] + ' ' + pts[2] + ' ' + pts[3], 'class': 'rb-grain', 'stroke-width': 1 + (i * 17 % 4) }));
    }
    svg.appendChild(grain);
    var deco = el('g', { 'aria-hidden': 'true' }); svg.appendChild(deco);
    for(var f = 1; f <= geo.frets; f++){
      var a = geo.nut + f * geo.fret; if(a < geo.end) deco.appendChild(seg(a, -0.5, a, 5.5, 'rb-fret', 4));
      if([3, 5, 7, 9, 12, 15, 17, 19].indexOf(f) === -1 || geo.at(f) > geo.end - 8) continue;   // numbers, not inlay dots: here a dot means sharp or flat
      if(geo.vert) label(deco, geo.first - geo.r * 1.3 - 14, geo.at(f) + 6, f); else label(deco, geo.at(f), geo.H - 14, f);
    }
    deco.appendChild(seg(geo.nut, -0.5, geo.nut, 5.5, 'rb-nut', 8));
    strings = [];
    for(var s = 0; s < 6; s++){
      var path = el('path', { d: stringPath(s, geo.nut, 0), 'class': 'rb-str', 'stroke-width': GAUGE[s] }); strings.push(path); deco.appendChild(path);
      if(geo.vert) label(deco, geo.x(s, 0)[0] + 12, 18, SNAME[s]); else if(geo.left >= 18) label(deco, geo.left - (geo.left > 40 ? 16 : 6), geo.x(s, 0)[1] - 8, SNAME[s]);
    }
    marks = [];
    for(s = 0; s < 6; s++) for(f = 0; f <= geo.frets; f++){
      var pc = (OPEN[s] + f) % 12, iv = (pc - root + 12) % 12, al = geo.at(f);
      if(set.iv.indexOf(iv) === -1 || al > geo.end - geo.r * 1.4) continue;
      var xy = geo.x(s, al), name = sp(pc);
      var m = { s: s, f: f, a: al, x: xy[0], y: xy[1], iv: iv, name: name, midi: MIDI[s] + f };
      m.node = el('g', { 'class': 'rb-n', role: 'button', tabindex: '-1' });
      m.node.setAttribute('aria-label', spoken(name) + ', ' + spoken(what(m)) + ', ' + where(m));
      m.ring = el('circle', { 'class': 'rb-n__ring', cx: m.x, cy: m.y, r: geo.r * 1.62 });
      m.body = el('g', { 'class': 'rb-n__body' });
      RB.marker(m.body, iv, name, m.x, m.y, geo.r);
      m.node.appendChild(m.ring); m.node.appendChild(m.body); svg.appendChild(m.node); marks.push(m); keys(m);
    }
    host.innerHTML = ''; host.appendChild(svg);
    var on = st.on && marks.filter(function(x){ return x.s === st.on.s && x.f === st.on.f; })[0];
    (on || marks[0]).node.setAttribute('tabindex', '0');
    if(on) show(on); else hide();
    if(had) (on || marks[0]).node.focus();
    read.innerHTML = ''; var bn = document.createElement('b'); bn.textContent = title(); read.appendChild(bn);
    function degree(v){ return +RB.degParts(v, set.iv).n || 1; }
    set.iv.slice().sort(function(a, b){ return degree(a) - degree(b) || a - b; }).forEach(function(v){ var e = document.createElement('span'); e.textContent = sp(root + v); e.setAttribute('data-iv', v); read.appendChild(e); });
  }

  /* ---------- the answer beside the note ---------- */
  function show(m){
    st.on = { s: m.s, f: m.f };
    marks.forEach(function(x){ x.node.classList.toggle('is-on', x === m); x.node.setAttribute('tabindex', x === m ? '0' : '-1'); });
    document.getElementById('rb-tip-n').textContent = m.name;
    document.getElementById('rb-tip-i').textContent = what(m);
    document.getElementById('rb-tip-w').textContent = where(m);
    tip.hidden = false;
    var bw = tip.offsetWidth, bh = tip.offsetHeight, gap = geo.r * 1.5 + 6, best = null, low = Infinity;
    [[m.x - bw / 2, m.y - gap - bh], [m.x - bw / 2, m.y + gap], [m.x + gap, m.y - bh / 2], [m.x - gap - bw, m.y - bh / 2]].forEach(function(c){
      var l = Math.max(6, Math.min(geo.W - bw - 6, c[0])), t = Math.max(6, Math.min(geo.H - bh - 6, c[1])), n = 0;
      if(m.x > l - geo.r && m.x < l + bw + geo.r && m.y > t - geo.r && m.y < t + bh + geo.r) return;   // never over the note itself
      marks.forEach(function(o){ if(o !== m && o.x > l - geo.r && o.x < l + bw + geo.r && o.y > t - geo.r && o.y < t + bh + geo.r) n++; });
      if(n < low){ low = n; best = [l, t]; }
    });
    best = best || [Math.max(6, Math.min(geo.W - bw - 6, m.x - bw / 2)), Math.max(6, m.y - gap - bh)];
    tip.style.left = Math.round(best[0]) + 'px'; tip.style.top = Math.round(best[1]) + 'px';
  }
  function hide(){ st.on = null; tip.hidden = true; marks.forEach(function(x){ x.node.classList.remove('is-on'); }); }

  /* ---------- play: sound, flare, and the string shakes ---------- */
  function flare(m, delay){
    setTimeout(function(){
      m.node.classList.add('is-hit'); clearTimeout(m.t); m.t = setTimeout(function(){ m.node.classList.remove('is-hit'); }, 480);
      var lit = read.querySelector('[data-iv="' + m.iv + '"]');
      if(lit){ lit.classList.add('is-lit'); clearTimeout(lit._t); lit._t = setTimeout(function(){ lit.classList.remove('is-lit'); }, 480); }
      if(still.matches || !m.body.animate) return;
      m.body.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.42)', offset: 0.18 }, { transform: 'scale(1)' }], { duration: 460, easing: 'ease-out' });
      m.ring.animate([{ transform: 'scale(.7)', opacity: 1 }, { transform: 'scale(1.75)', opacity: 0 }], { duration: 460, easing: 'ease-out' });
      vib[m.s] = { t: performance.now(), from: Math.max(geo.nut, m.a) }; if(!raf) raf = requestAnimationFrame(shake);
    }, delay * 1000);
  }
  function shake(now){
    var busy = false;
    for(var s = 0; s < 6; s++){
      var v = vib[s]; if(!v) continue;
      var t = Math.max(0, now - v.t), amp = t > 900 ? 0 : 9 * Math.exp(-t / 260) * Math.sin(t * 0.11);
      strings[s].setAttribute('d', stringPath(s, v.from, amp));
      if(t > 900) vib[s] = null; else busy = true;
    }
    raf = busy ? requestAnimationFrame(shake) : 0;
  }
  function play(m, delay){ RBSound.pluck(m.midi, delay || 0); flare(m, delay || 0); }
  function tap(m){ play(m); show(m); say.textContent = spoken(m.name) + ', ' + spoken(what(m)) + ', ' + where(m); }
  function nearest(s, a){
    var best = null; marks.forEach(function(m){ if(m.s === s && (!best || Math.abs(m.a - a) < Math.abs(best.a - a))) best = m; });
    return best;
  }

  /* ---------- pointer: a tap plays one note, a drag strums every string it crosses ---------- */
  var drag = null;
  function pt(e){ var b = host.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  function under(p){ return nearest(Math.max(0, Math.min(5, Math.round(geo.across(p)))), geo.along(p)); }
  host.addEventListener('pointerdown', function(e){
    if(e.button > 0 || drag) return;
    var p = pt(e); drag = { id: e.pointerId, p: p, from: p, moved: false, last: null, touch: e.pointerType === 'touch' };
    if(!drag.touch){ e.preventDefault(); drag.last = under(p); tap(drag.last); try{ host.setPointerCapture(e.pointerId); }catch(x){} }
  });
  host.addEventListener('pointermove', function(e){
    if(!drag || e.pointerId !== drag.id) return;
    var p = pt(e), c0 = geo.across(drag.p), c1 = geo.across(p), hits = [], up = c1 > c0;
    if(!drag.moved && Math.hypot(p.x - drag.from.x, p.y - drag.from.y) > 7){ drag.moved = true; hide(); }
    if(!drag.moved) return;
    for(var i = 0; i < 6; i++){
      var s = up ? i : 5 - i;
      if(up ? (c0 < s && s <= c1) : (c1 <= s && s < c0)){ var k = (s - c0) / (c1 - c0); hits.push(nearest(s, geo.along(drag.p) + k * (geo.along(p) - geo.along(drag.p)))); }
    }
    if(!hits.length && !drag.touch && drag.last && Math.abs(c1 - drag.last.s) < 0.4){ var n = nearest(drag.last.s, geo.along(p)); if(n !== drag.last) hits.push(n); }   // a run along one string
    hits.forEach(function(m, j){ if(m !== drag.last || hits.length > 1) play(m, j * 0.03); drag.last = m; });
    drag.p = p;
  });
  function lift(e){
    if(!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    if(e.type === 'pointercancel'){ RBSound.drop(); return; }
    if(d.touch && !d.moved) tap(under(d.from));
    else if(d.moved && d.last) show(d.last);
  }
  host.addEventListener('pointerup', lift); host.addEventListener('pointercancel', lift);

  /* ---------- keyboard and assistive click ---------- */
  function keys(m){
    m.node.addEventListener('click', function(e){ if(e.detail === 0) tap(m); });
    m.node.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); if(!e.repeat) tap(m); return; }
      var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key], best = null, bd = Infinity;
      if(e.key === 'Home') best = marks[0]; else if(e.key === 'End') best = marks[marks.length - 1]; else if(!d) return;
      e.preventDefault();
      if(!best) marks.forEach(function(o){
        var fwd = (o.x - m.x) * d[0] + (o.y - m.y) * d[1], off = Math.abs(d[0] ? o.y - m.y : o.x - m.x), far = fwd + off * 2.5;
        if(o !== m && fwd > 1 && far < bd){ bd = far; best = o; }
      });
      if(best){ show(best); best.node.focus({ preventScroll: false }); }
    });
  }
  /* A chord shape a hand can hold: the root in the bass, one note on each string above it, every note of the
     chord (the 5th may drop out of the bigger ones), four frets, four fingers. The lowest, fullest one wins. */
  function voicing(){
    var need = setObj().iv, best = null, low = Infinity;
    function rate(v){
      var fr = v.map(function(m){ return m.f; }).filter(Boolean), lo = Math.min.apply(null, fr), hi = Math.max.apply(null, fr.concat(0));
      if(fr.length && hi - lo > 3) return;
      var fingers = fr.length < v.length ? fr.length : 1 + fr.filter(function(f){ return f > lo; }).length; if(fingers > 4) return;
      var gone = need.filter(function(iv){ return !v.some(function(m){ return m.iv === iv; }); });
      if(gone.length && !(need.length > 3 && gone.length === 1 && gone[0] === 7)) return;
      var same = v.filter(function(m, i){ return i && m.midi <= v[i - 1].midi; }).length;
      var cost = hi + (6 - v.length) * 2 + fingers / 2 + gone.length * 2 + same * 2;
      if(cost < low){ low = cost; best = v; }
    }
    function grow(v, s){
      if(s === 6){ rate(v); return; }
      if(s === 5) rate(v);                                                // the high e may stay quiet
      marks.forEach(function(m){
        if(m.s === s && v.every(function(o){ return !o.f || !m.f || Math.abs(o.f - m.f) < 4; })) grow(v.concat(m), s + 1);
      });
    }
    marks.forEach(function(m){ if(m.iv === 0 && m.s < 3) grow([m], m.s + 1); });
    return best;
  }
  /* Strum: a chord plays its shape. A scale plays the root, third and fifth nearest the nut, one on each string. */
  document.getElementById('rb-strum').addEventListener('click', function(){
    var names = [], shape = st.kind === 'chord' && voicing();
    hide();
    if(shape) shape.forEach(function(m, i){ play(m, i * 0.055); names.push(spoken(m.name)); });
    else for(var s = 0; s < 6; s++){
      var own = marks.filter(function(m){ return m.s === s; }), m = own.filter(function(x){ return [0, 3, 4, 7].indexOf(x.iv) !== -1; })[0] || own[0];
      play(m, s * 0.055); names.push(spoken(m.name));
    }
    say.textContent = 'Strummed ' + names.join(', ');
  });

  /* ---------- color off: the neck drains ---------- */
  var mat = document.getElementById('rb-drain-m'), level = 0, dr = 0, G = [0.2126, 0.7152, 0.0722];
  function setLevel(k){
    level = k;
    var v = []; for(var r = 0; r < 3; r++){ for(var c = 0; c < 3; c++) v.push(((r === c ? 1 - k : 0) + G[c] * k).toFixed(4)); v.push(0, 0); }
    mat.setAttribute('values', v.join(' ') + ' 0 0 0 1 0'); host.classList.toggle('is-drained', k > 0);
  }
  var off = document.getElementById('rb-off');
  off.addEventListener('click', function(){
    var to = off.getAttribute('aria-pressed') === 'true' ? 0 : 1, from = level, t0 = performance.now();
    off.setAttribute('aria-pressed', String(!!to)); cancelAnimationFrame(dr);
    if(still.matches){ setLevel(to); return; }
    dr = requestAnimationFrame(function step(now){ var k = Math.min(1, Math.max(0, (now - t0) / 500)); setLevel(from + (to - from) * k); if(k < 1) dr = requestAnimationFrame(step); });
  });
  var mute = document.getElementById('rb-mute');
  mute.addEventListener('click', function(){ var m = mute.getAttribute('aria-pressed') !== 'true'; mute.setAttribute('aria-pressed', String(m)); RBSound.mute(m); });

  /* ---------- key, chord or scale, and which one ---------- */
  var sel = document.getElementById('rb-scale');
  function fill(){
    sel.textContent = ''; document.getElementById('rb-scale-k').textContent = st.kind === 'chord' ? 'Chord' : 'Scale';
    [['major', 'Major family'], ['minor', 'Minor family']].forEach(function(q){
      var og = document.createElement('optgroup'); og.label = q[1];
      RB.SETS[st.kind][q[0]].forEach(function(s){ var o = document.createElement('option'); o.value = q[0] + '|' + s.n; o.textContent = s.n; og.appendChild(o); });
      sel.appendChild(og);
    });
    sel.value = st.qual + '|' + st.name[st.kind][st.qual];
  }
  function relabel(){ document.querySelectorAll('.rb-key').forEach(function(b){ var n = b.getAttribute('data-' + st.qual); b.textContent = n; b.setAttribute('aria-label', spoken(n)); }); }
  sel.addEventListener('change', function(){ var v = sel.value.split('|'); st.qual = v[0]; st.name[st.kind][st.qual] = v[1]; st.on = null; relabel(); draw(); });
  document.getElementById('rb-keys').addEventListener('pds:choice', function(e){ st.pc = +e.detail.choice.getAttribute('data-pc'); st.on = null; draw(); });

  document.getElementById('rb-kind').addEventListener('pds:choice', function(e){ st.kind = e.detail.choice.getAttribute('data-kind'); st.on = null; fill(); draw(); });

  /* the pickers sit above the neck on a wide screen and below it on a phone; moved in the page so the tab order matches */
  var narrow = window.matchMedia('(max-width: 767px)'), top = document.getElementById('rb-above'), low = document.getElementById('rb-below');
  function place(){ (narrow.matches ? low : top).appendChild(picks); }
  place(); relabel(); fill(); draw();
  var rt = 0, lastW = window.innerWidth;
  window.addEventListener('resize', function(){ if(window.innerWidth === lastW) return; lastW = window.innerWidth; clearTimeout(rt); rt = setTimeout(function(){ place(); draw(); }, 100); });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
})();

/* ---------- a small neck: the first five frets, marking the notes in on and dotting the notes in rest ---------- */
RB.frets = function(svg, root, name, on, rest){
  var OPEN = [4, 9, 2, 7, 11, 4], GAUGE = [4, 3.4, 2.8, 2.2, 1.7, 1.4], el = RB.el, f, s;
  function y(s){ return 25 + (5 - s) * 40; }
  function line(x1, y1, x2, y2, cls, w){ svg.appendChild(el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'class': cls, 'stroke-width': w })); }
  svg.textContent = '';
  for(f = 1; f <= 5; f++) line(70 + f * 96, 5, 70 + f * 96, 245, 'rb-fret', 4);
  line(70, 5, 70, 245, 'rb-nut', 8);
  for(s = 0; s < 6; s++) line(0, y(s), 560, y(s), 'rb-str', GAUGE[s]);
  for(s = 0; s < 6; s++) for(f = 0; f <= 5; f++){
    var pc = (OPEN[s] + f) % 12, iv = (pc - root + 12) % 12, x = f ? 22 + f * 96 : 32;
    if(on.indexOf(iv) !== -1) RB.marker(svg, iv, name(pc), x, y(s), 16);
    else if(rest.indexOf(iv) !== -1) svg.appendChild(el('circle', { cx: x, cy: y(s), r: 6, 'class': 'rb-ai__rest' }));
  }
};

/* ---------- where AI came in: one scale, and one chord placed in it ---------- */
(function(){
  var KEY = { letter: 'A', acc: '', qual: 'minor' };
  function pick(kind, n){ return RB.SETS[kind].minor.filter(function(s){ return s.n === n; })[0].iv; }
  var scale = pick('scale', 'Natural Minor (Aeolian)'), chord = pick('chord', 'Minor');
  document.querySelectorAll('.rb-ai__neck').forEach(function(svg){
    RB.frets(svg, RB.rootPc(KEY), RB.speller(KEY, scale), svg.getAttribute('data-show') === 'chord' ? chord : scale, scale);
  });
})();

/* ---------- the notation: each tap shows the next of the twelve markers, taken apart ---------- */
(function(){
  var b = document.getElementById('rb-next'); if(!b) return;
  var cap = document.getElementById('rb-next-cap'), say = document.getElementById('rb-next-say'), still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var rows = document.querySelectorAll('#rb-parts > div'), big = b.firstElementChild;
  /* An order where every tap changes the shape, the color and the letter, all the way around. */
  var ORDER = [4, 10, 0, 9, 7, 1, 6, 11, 3, 5, 2, 8], at = 0;
  var NAME = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var SHORT = ['root', 'min 2', 'maj 2', 'min 3', 'maj 3', 'perfect 4', 'tritone', 'perfect 5', 'min 6', 'maj 6', 'min 7', 'maj 7'];
  var LONG = ['the root', 'minor 2nd', 'major 2nd', 'minor 3rd', 'major 3rd', 'perfect 4th', 'tritone', 'perfect 5th', 'minor 6th', 'major 6th', 'minor 7th', 'major 7th'];
  var SHAPE = {
    circle: 'A circle is the root, the note the key is named for.',
    down: 'A wedge with its weight on top is major. Minor sits low.',
    up: 'A wedge with its weight low is minor. Major sits high.',
    square: 'A square is the perfect 4th. Stood on a corner, it’s the 5th.',
    rdiamond: 'A square stood on a corner is the perfect 5th.',
    diamond: 'A diamond with sharp corners is the tritone.'
  };
  var WARM = 'Warm for major, cool for minor, and the same fill in every key.';
  var COLOR = { root: 'Black with a copper ring, the same in every key.', major: WARM, minor: WARM, perfect: 'Gray for the perfect 4th and 5th, the same in every key.', altered: 'Magenta for the tritone, the same in every key.' };
  function fresh(svg){ svg.textContent = ''; return svg; }
  function pic(row, text){ row.children[1].textContent = text; return fresh(row.children[2].firstElementChild); }
  b.addEventListener('click', function(){
    at = (at + 1) % ORDER.length;
    var iv = ORDER[at], name = NAME[iv], flat = name.length > 1, letter = name.charAt(0), spoken = flat ? letter + ' flat' : letter;
    RB.marker(fresh(big), iv, name, 48, 48, 36.92);
    pic(rows[0], SHAPE[RB.shapeOf(iv)]).appendChild(RB.noteShape(RB.shapeOf(iv), 48, 48, 33, { 'class': 'rb-p-line' }));
    var sw = { x: 8, y: 8, width: 80, height: 80, fill: RB.fillOf(iv) };
    if(iv === 0){ sw.stroke = RB.ROOT_RING; sw['stroke-width'] = 6; }
    pic(rows[1], COLOR[RB.famOf(iv)]).appendChild(RB.el('rect', sw));
    RB.letter(pic(rows[2], flat ? spoken + '. The dot below the letter makes it flat.' : letter + ', the note itself, set inside.'), name, 48, 48, 58, { 'class': 'rb-p-ink' });
    cap.textContent = SHORT[iv] + ', in the key of C';
    b.setAttribute('aria-label', spoken + ', ' + LONG[iv] + '. Show another note');
    say.textContent = spoken + ', ' + LONG[iv] + '. ' + SHAPE[RB.shapeOf(iv)];
    RBSound.pluck(60 + iv);
    if(!still.matches && big.animate) big.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1.05)', offset: 0.45 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  });
})();

/* ---------- the close: take notes out of C Major or put notes in, and the neck follows ---------- */
(function(){
  var neck = document.getElementById('rb-edit-neck'); if(!neck) return;
  var say = document.getElementById('rb-edit-say'), bs = [].slice.call(document.querySelectorAll('.rb-edit__b')), timers = [];
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var BASE = RB.SETS.scale.major[0].iv, NAME = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'], on = BASE.slice();
  function has(iv){ return on.indexOf(iv) !== -1; }
  function list(a){ return a.map(function(iv){ return NAME[iv].replace('♭', ' flat'); }).join(', ').replace(/, ([^,]*)$/, ' and $1'); }
  function draw(){
    RB.frets(neck, 0, function(pc){ return NAME[pc]; }, on, BASE);
    bs.forEach(function(b, iv){
      var svg = b.firstElementChild, shape = RB.shapeOf(iv); svg.textContent = '';
      if(has(iv)) RB.marker(svg, iv, NAME[iv], 48, 48, 34);
      else {
        svg.appendChild(RB.noteShape(shape, 48, 48, 34, { 'class': 'rb-edit__off' }));
        RB.letter(svg, NAME[iv], 48, 48 + (shape === 'up' ? 10 : shape === 'down' ? -10 : 0), 26, { 'class': 'rb-p-ink' });
      }
      b.setAttribute('aria-pressed', String(has(iv)));
    });
    var out = BASE.filter(function(iv){ return !has(iv); }), plus = on.filter(function(iv){ return BASE.indexOf(iv) === -1; }).sort(function(a, b){ return a - b; });
    say.textContent = 'C Major' + (out.length ? ', without ' + list(out) : '') + (plus.length ? ', plus ' + list(plus) : '');
  }
  function ping(iv, up){
    var b = bs[iv];
    RBSound.pluck(60 + iv + (up || 0));
    b.classList.add('is-playing'); clearTimeout(b._t); b._t = setTimeout(function(){ b.classList.remove('is-playing'); }, 300);
    if(!still.matches && b.firstElementChild.animate) b.firstElementChild.animate([{ transform: 'none' }, { transform: 'translateY(-8px)', offset: 0.3 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  }
  function stop(){ timers.splice(0).forEach(clearTimeout); }
  bs.forEach(function(b, iv){ b.addEventListener('click', function(){
    stop();
    if(has(iv)) on.splice(on.indexOf(iv), 1); else on.push(iv);
    draw(); ping(iv);
  }); });
  document.getElementById('rb-edit-play').addEventListener('click', function(){
    var run = on.slice().sort(function(a, b){ return a - b; }).map(function(iv){ return [iv, 0]; });
    stop(); if(has(0)) run.push([0, 12]);
    run.forEach(function(n, i){ if(i) timers.push(setTimeout(function(){ ping(n[0], n[1]); }, i * 260)); else ping(n[0], n[1]); });
  });
  document.getElementById('rb-edit-reset').addEventListener('click', function(){ stop(); on = BASE.slice(); draw(); });
  draw();
})();

/* ---------- the twelve markers, seen four ways ---------- */
(function(){
  var fig = document.getElementById('rb-sw'), say = document.getElementById('rb-sw-say');
  var SAY = {
    color: 'Warm is major and cool is minor.',
    pro: 'A simulation of red-blind vision. D flat and D turn almost the same color, and the wedge still tells them apart.',
    deu: 'A simulation of green-blind vision. D flat and D turn almost the same color, and the wedge still tells them apart.',
    off: 'The color is gone. Every marker still has its shape and its letter.'
  };
  fig.addEventListener('pds:choice', function(e){
    var v = e.detail.choice.getAttribute('data-view');
    fig.setAttribute('data-view', v); say.textContent = SAY[v];
  });
})();
