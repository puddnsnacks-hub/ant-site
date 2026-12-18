/* Hero: the network as raw coverage, simplified into a map by the slider.
   Data: netx/ntv-net-data.js (window.NTV_NET), built from public city and airfield
   locations and US Census state shapes (us-atlas). Nothing here is Verizon data. */
(function () {
  var D = window.NTV_NET, art = document.querySelector('.hero-art');
  if (!D || !art) return;
  var cv = art.querySelector('canvas.net'), rng = document.getElementById('net-range'), img = art.querySelector('picture img');
  if (!cv || !rng || !img || !cv.getContext) return;
  var ctx = cv.getContext('2d');

  function bytes(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function u16(s) { return new Uint16Array(bytes(s).buffer); }
  var C = { xy: u16(D.circles.xy), r: u16(D.circles.r), c: bytes(D.circles.c), d: bytes(D.circles.d), n: D.circles.n };
  var F = { xy: u16(D.fine.xy), r: bytes(D.fine.r), c: bytes(D.fine.c), d: bytes(D.fine.d), n: D.fine.n };
  function lines(L) { return { len: L.len, pts: u16(L.pts) }; }
  var LAND = lines(D.land), INNER = lines(D.inner), OUTER = lines(D.outer);
  var MXY = u16(D.major.xy), MLK = u16(D.major.links);
  var PAL = D.palette;

  /* print grain: one tile of gray noise around mid-gray, laid over with soft-light so the ground color stays put */
  var grain = null;
  function makeGrain() {
    var g = document.createElement('canvas'); g.width = g.height = 256;
    var gx = g.getContext('2d'), im = gx.createImageData(256, 256), px = im.data;
    for (var i = 0; i < px.length; i += 4) {
      var v = 128 + ((Math.random() + Math.random() + Math.random() - 1.5) * 70) | 0;
      px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255;
    }
    gx.putImageData(im, 0, 0); grain = ctx.createPattern(g, 'repeat');
  }
  var W = 0, H = 0, dpr = 1, ox = 0, oy = 0, mw = 0, mh = 0, s = 1, t = 0, queued = false;
  function ss(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function X(v) { return ox + v / 65535 * mw; }
  function Y(v) { return oy + v / 65535 * mh; }

  function layout() {
    var r = img.getBoundingClientRect(); if (!r.width) return false;
    W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    /* wide: the map sits in the right 58%, clear of the headline; square (phones): centered, room for the slider below */
    var g = W / H > 1.6 ? [0.42, 0.07, 0.975, 0.93] : [0.06, 0.06, 0.94, 0.94];
    var bw = (g[2] - g[0]) * W, bh = (g[3] - g[1]) * H;
    mw = Math.min(bw, bh * D.aspect); mh = mw / D.aspect;
    ox = g[0] * W + (bw - mw) / 2; oy = g[1] * H + (bh - mh) / 2;
    s = mw / 1370; return true;
  }

  function path(L, close) {
    var k = 0;
    for (var i = 0; i < L.len.length; i++) {
      var n = L.len[i];
      ctx.moveTo(X(L.pts[k]), Y(L.pts[k + 1]));
      for (var j = 1; j < n; j++) ctx.lineTo(X(L.pts[k + 2 * j]), Y(L.pts[k + 2 * j + 1]));
      if (close) ctx.closePath();
      k += 2 * n;
    }
  }

  function draw() {
    queued = false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#022d33'; ctx.fillRect(0, 0, W, H);

    var outline = ss(0.30, 0.37, t), states = ss(0.63, 0.70, t), links = ss(0.87, 0.93, t), nodes = ss(0.93, 0.99, t);
    var land = outline;
    if (land > 0) { ctx.globalAlpha = land; ctx.fillStyle = '#0b4249'; ctx.beginPath(); path(LAND, true); ctx.fill(); }

    /* coverage: circle outlines only, added together where they cross */
    ctx.globalCompositeOperation = 'lighter';
    /* texture first: many small, faint rings */
    ctx.lineWidth = Math.max(0.7, 0.9 * s);
    for (var f = 0; f < F.n; f++) {
      var fd = F.d[f] / 255, fa = 0.22 * (1 - ss(fd, fd + 0.15, t));
      if (fa < 0.01) continue;
      ctx.globalAlpha = fa; ctx.strokeStyle = PAL[F.c[f]];
      ctx.beginPath(); ctx.arc(X(F.xy[2 * f]), Y(F.xy[2 * f + 1]), F.r[f] / 4 * s, 0, 6.2832); ctx.stroke();
    }
    ctx.lineWidth = Math.max(1, 1.4 * s);
    for (var i = 0; i < C.n; i++) {
      var d = C.d[i] / 255, a = 0.6 * (1 - ss(d, d + 0.18, t));
      if (a < 0.01) continue;
      ctx.globalAlpha = a; ctx.strokeStyle = PAL[C.c[i]];
      ctx.beginPath(); ctx.arc(X(C.xy[2 * i]), Y(C.xy[2 * i + 1]), C.r[i] / 100 * s, 0, 6.2832); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';

    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#fff8eb';
    /* the country's outline comes in a third of the way, the state borders two thirds of the way */
    if (states > 0) { ctx.globalAlpha = 0.38 * states; ctx.lineWidth = Math.max(0.8, 1.1 * s); ctx.beginPath(); path(INNER, false); ctx.stroke(); }
    if (outline > 0) { ctx.globalAlpha = 0.75 * outline; ctx.lineWidth = Math.max(1, 1.6 * s); ctx.beginPath(); path(OUTER, false); ctx.stroke(); }

    /* the lines between the major metros come in at 90%, then the city nodes on top of them */
    if (links > 0) {
      ctx.globalAlpha = 0.85 * links; ctx.strokeStyle = '#e7b22d'; ctx.lineWidth = Math.max(1.2, 2 * s); ctx.beginPath();
      for (var k = 0; k < MLK.length; k += 2) {
        var p = MLK[k], q = MLK[k + 1];
        ctx.moveTo(X(MXY[2 * p]), Y(MXY[2 * p + 1])); ctx.lineTo(X(MXY[2 * q]), Y(MXY[2 * q + 1]));
      }
      ctx.stroke();
    }
    var mj = nodes;
    if (mj > 0) {
      ctx.globalAlpha = mj;
      var rr = Math.max(3.5, 6 * s);
      for (var m = 0; m < MXY.length; m += 2) {
        var mx = X(MXY[m]), my = Y(MXY[m + 1]);
        ctx.fillStyle = '#022d33'; ctx.beginPath(); ctx.arc(mx, my, rr + 2.5 * s, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#e7b22d'; ctx.beginPath(); ctx.arc(mx, my, rr, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#fff8eb'; ctx.beginPath(); ctx.arc(mx, my, rr * 0.42, 0, 6.2832); ctx.fill();
      }
    }
    if (!grain) makeGrain();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.5; ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = grain; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }

  /* five stops, each where the picture changes: every circle, the outline, the state borders, the routes, the hubs.
     The slider snaps to them; the picture eases to each stop unless the reader asks for reduced motion. */
  var STOP = [0, 0.38, 0.71, 0.9, 1];
  var SAY = ['Coverage: every circle', 'Outline: the country appears', 'States: the borders come in', 'Routes: lines between the major metros', 'Hubs: the clean map'];
  var labels = [].slice.call(document.querySelectorAll('.drill .scale li'));
  var still = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var anim = 0;
  function setT(instant) {
    var i = Math.max(0, Math.min(4, Math.round(+rng.value))), to = STOP[i];
    rng.setAttribute('aria-valuetext', SAY[i]);
    labels.forEach(function (li, k) { if (k === i) li.setAttribute('data-on', ''); else li.removeAttribute('data-on'); });
    if (anim) cancelAnimationFrame(anim);
    if (instant === true || still.matches) { t = to; queue(); return; }
    var from = t, t0 = 0, dur = 420;
    function step(now) {
      if (!t0) t0 = now;
      var k = Math.min(1, (now - t0) / dur); k = 1 - Math.pow(1 - k, 3);
      t = from + (to - from) * k; draw();
      anim = k < 1 ? requestAnimationFrame(step) : 0;
    }
    anim = requestAnimationFrame(step);
  }
  rng.addEventListener('input', setT);
  var key = rng.closest('.legend');
  function go() { if (layout()) { art.classList.add('live'); if (key) key.classList.add('live'); setT(true); draw(); } }
  if (window.ResizeObserver) new ResizeObserver(function () { if (layout()) draw(); }).observe(img);
  else window.addEventListener('resize', function () { if (layout()) draw(); });
  if (img.complete) go(); else img.addEventListener('load', go);
})();
