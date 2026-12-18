/* Five Word Fortune: the picked grid is read beat by beat, the five words decipher over it, then the reading opens; the color drain; the five words as a poster.
   Data: assets/readings.js (four sample games, real output of the site's generator, unedited). Every section follows the picked game. */
(function () {
  var R = window.FWF_READINGS || [], SITE = "fivewordfortune.com", ROWS = 6, SIZE = 44, GAP = 8, COLS = 5;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var root = document.querySelector("[data-reader]");
  if (!root || !R.length) return;
  function f(n) { return document.querySelector('[data-f="' + n + '"]'); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function curly(s) { return String(s).replace(/(\w)'(\w)/g, "$1\u2019$2"); }
  function cap(s) { return s.charAt(0) + s.slice(1).toLowerCase(); }
  function game(id) { return R.filter(function (x) { return x.id === id; })[0] || R[0]; }
  /* each separator stays with the word before it, so no line starts with a dot */
  function dots(list) { return list.map(function (w, i) { return '<span class="fwf-nw">' + esc(w) + (i < list.length - 1 ? ' ·' : '') + '</span>'; }).join(" "); }

  var stage = f("stage"), grid = f("grid"), slip = f("slip"), read = f("read"), live = f("live"), said = f("said"), manual = f("manual"), land = f("land");
  var radios = [].slice.call(root.querySelectorAll('[role="radio"]'));
  var current = game("squeak6"), state = "idle", run = 0, timers = [], squares = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function stop() { run++; timers.forEach(clearTimeout); timers = []; }

  function drawGrid(g) {
    grid.setAttribute("aria-label", "Wordle grid for " + g.name + ": solved on row " + g.rows.length + " of 6");
    grid.innerHTML = window.FWFSquares.grid(g.rows, { size: SIZE, gap: GAP, rows: ROWS });
    squares = [].slice.call(grid.querySelectorAll("polygon"));
    squares.forEach(function (p, i) { p.setAttribute("data-k", (g.rows[Math.floor(i / COLS)] || "EEEEE").charAt(i % COLS)); });
  }
  function say(k, n, c) { f("beatk").textContent = k; f("beatn").textContent = n; f("beatc").textContent = c; }
  /* light the squares a beat is about; the rest dim */
  function light(list) {
    grid.classList.toggle("is-reading", !!list);
    squares.forEach(function (p, i) { p.classList.toggle("is-lit", !!list && list.indexOf(i) > -1); });
  }
  /* what each beat looks at, worked out from the grid itself. Each beat is one or two groups: [squares, count]. */
  function groups(g, b) {
    var cells = g.rows.join("").split(""), solve = (g.rows.length - 1) * COLS, held = {}, fresh = [], stalled = [];
    function pick(kind, end) { return cells.map(function (c, i) { return c === kind && i < end ? i : -1; }).filter(function (i) { return i > -1; }); }
    g.rows.forEach(function (row, r) {
      var gained = 0;
      for (var c = 0; c < COLS; c++) if (row.charAt(c) === "G" && !held[c]) { held[c] = true; gained++; fresh.push(r * COLS + c); }
      if (r && !gained) for (c = 0; c < COLS; c++) stalled.push(r * COLS + c);
    });
    if (b.label === "SOLVE ROW") return [[[0, 1, 2, 3, 4].map(function (c) { return solve + c; }), "Row " + g.rows.length + " of " + ROWS]];
    if (b.label === "YELLOW TO GREEN") { var y = pick("Y", solve), gr = pick("G", solve); return [[y, b.count], [y.concat(gr), b.count + ", " + gr.length + " green"]]; }
    if (b.label === "INCORRECT TO UNUSED") {
      var x = pick("X", cells.length), un = []; for (var i = cells.length; i < ROWS * COLS; i++) un.push(i);
      return [[x, b.count], [x.concat(un), b.count + ", " + un.length + " unused"]];
    }
    if (b.label === "FOCUS") return [[stalled.length ? stalled : fresh, b.count]];
    return [[pick("G", cells.length), b.count]];   /* the pattern beat in these games: a steady climb */
  }
  function fillSlip(g) {
    f("game").innerHTML = dots(["Sample reading"].concat(g.eyebrow.split(" · ")));
    f("words").innerHTML = dots(g.words);
    f("para").textContent = curly(g.paragraph);
    f("luck").innerHTML = dots(g.lucky);
  }
  function fillPoster(g) {
    f("pline").textContent = "The reading · " + g.name;
    f("five").innerHTML = g.items.map(function (it) {
      return '<div class="fwf-five__r"><dt>' + esc(it.label) + '</dt><dd class="fwf-five__w">' + esc(it.handle.toLowerCase()) + '</dd><dd class="fwf-five__t">' + esc(curly(it.text)) + '</dd></div>';
    }).join("");
  }
  function showGrid(g) {
    stop(); current = g; state = "idle";
    drawGrid(g); fillSlip(g); fillPoster(g); light(null); land.textContent = "";
    say("", g.eyebrow.split(" · ").slice(0, 2).join(" · "), "");
    slip.hidden = true; manual.hidden = true; said.textContent = ""; live.textContent = "";
    stage.classList.remove("is-open"); read.textContent = "Read my squares";
  }
  function showSlip() {
    stop(); state = "open";
    stage.classList.add("is-open"); slip.hidden = false;
    read.textContent = "Try another game";
    live.textContent = "Your five words: " + current.words.join(", ") + ".";
    /* the slip replaces a taller grid: if its words land under the header, bring them back into view */
    var top = f("words").getBoundingClientRect().top;
    if (top < 80 && slip.getBoundingClientRect().bottom > 80) window.scrollBy({ top: top - 160, behavior: "instant" });
  }
  /* the five words decipher over the full grid, a letter at a time, as they do on the site */
  function decipher() {
    var words = current.words, all = words.join("").length, ABC = "abcdefghijklmnopqrstuvwxyz", still = calm && calm.matches, t0 = Date.now();
    light([]); say("", "", "");
    land.innerHTML = words.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join("");
    if (still) return;
    (function tick() {
      var done = Math.min(1, (Date.now() - t0) / 1200) * all, n = 0;
      words.forEach(function (w, k) {
        land.children[k].textContent = w.split("").map(function (c) { return n++ < done ? c : ABC.charAt(Math.floor(Math.random() * 26)); }).join("");
      });
      if (done < all) later(tick, 50);
    })();
  }
  /* rows fill, then each beat lights its squares with the site's own caption, then the words */
  function play() {
    stop(); state = "playing"; read.textContent = "Skip to my five words";
    var t = 150, lit = [];
    light([]);
    current.rows.forEach(function (row, r) {
      later(function () { for (var c = 0; c < COLS; c++) lit.push(r * COLS + c); light(lit); }, t); t += 140;
    });
    t += 450;
    current.beats.forEach(function (b) {
      var parts = groups(current, b), name = cap(b.label);
      parts.forEach(function (p, k) {
        later(function () {
          light(p[0]); say(name, p[1], b.caption);
          if (k === parts.length - 1) live.textContent = name + ": " + p[1] + ". " + b.caption;
        }, t);
        t += k < parts.length - 1 ? 700 : 1900;
      });
    });
    later(decipher, t);
    later(showSlip, t + 2300);
  }
  read.addEventListener("click", function () {
    if (state === "idle") return play();
    if (state === "playing") return showSlip();
    var at = radios.map(function (r) { return r.dataset.v; }).indexOf(current.id);
    radios[(at + 1) % radios.length].click();
    var box = stage.getBoundingClientRect();   /* the slip is taller than the grid: keep the new grid in view */
    if (box.top < 80) window.scrollBy({ top: box.top - 160, behavior: "instant" });
  });
  root.addEventListener("pds:choice", function (e) { showGrid(game(e.detail.choice.dataset.v)); });

  /* ---- share: copies what the site shares, the five words and then the address; if the browser refuses, the words are there to copy by hand ---- */
  function copyText(text, done) {
    function old() {
      var t = document.createElement("textarea"), ok = false, was = document.activeElement;
      t.value = text; t.setAttribute("readonly", ""); t.className = "pds-vh"; document.body.appendChild(t); t.select();
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(t); if (was && was.focus) was.focus({ preventScroll: true }); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, old);
    else old();
  }
  f("copy").addEventListener("click", function () {
    var text = current.share + "\n" + SITE, me = run;
    copyText(text, function (ok) {
      if (me !== run) return;
      said.textContent = ok ? "Copied. Go tell somebody." : "";
      manual.hidden = ok;
      if (!ok) { var t = f("manualt"); t.value = text; t.focus(); t.select(); }
    });
  });

  /* ---- the key squares, and the color drain ---- */
  document.querySelectorAll(".fwf-key__sq").forEach(function (el) {
    el.innerHTML = window.FWFSquares.grid([el.dataset.sq], { size: 128, gap: 0, rows: 1, cols: 1 });
  });
  var keys = document.querySelector("[data-keys]"), drain = document.querySelector("[data-drain]");
  drain.addEventListener("click", function () {
    var on = keys.classList.toggle("is-drained");
    drain.toggleAttribute("data-on", on);
    drain.textContent = on ? "Bring the color back" : "Drain the color";
    f("drained").textContent = on ? "Shape and stripe still tell them apart." : "";
  });

  showGrid(current);
})();
