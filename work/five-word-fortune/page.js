/* Five Word Fortune: the chosen grid folds, row by row, into the fortune slip; the color drain; the five words as a poster.
   Data: assets/readings.js (four sample games, real output of the site's generator, unedited). Every section follows the picked game. */
(function () {
  var R = window.FWF_READINGS || [], SITE = "fivewordfortune.com", ROWS = 6, SIZE = 44, GAP = 8;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var root = document.querySelector("[data-reader]");
  if (!root || !R.length) return;
  function f(n) { return document.querySelector('[data-f="' + n + '"]'); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function curly(s) { return String(s).replace(/(\w)'(\w)/g, "$1\u2019$2"); }
  function game(id) { return R.filter(function (x) { return x.id === id; })[0] || R[0]; }
  /* each separator stays with the word before it, so no line starts with a dot */
  function dots(list) { return list.map(function (w, i) { return '<span class="fwf-nw">' + esc(w) + (i < list.length - 1 ? ' ·' : '') + '</span>'; }).join(" "); }

  var stage = f("stage"), grid = f("grid"), slip = f("slip"), read = f("read"), live = f("live"), said = f("said"), manual = f("manual");
  var radios = [].slice.call(root.querySelectorAll('[role="radio"]'));
  var current = game("squeak6"), open = false, run = 0, anim = null;

  function drawGrid(g) {
    grid.setAttribute("aria-label", "Wordle grid for " + g.name + ": solved on row " + g.rows.length + " of 6");
    var out = "";
    for (var r = 0; r < ROWS; r++) {
      out += '<div class="fwf-row"><span class="fwf-row__front">' + window.FWFSquares.grid([g.rows[r] || "EEEEE"], { size: SIZE, gap: GAP, rows: 1 }) + '</span><span class="fwf-row__back"></span></div>';
    }
    grid.innerHTML = out;
  }
  function fillSlip(g) {
    f("game").innerHTML = dots(["Sample reading"].concat(g.eyebrow.split(" · ")));
    f("words").innerHTML = dots(g.words);
    f("para").textContent = curly(g.paragraph);
    f("luck").innerHTML = dots(g.lucky);
    f("why").innerHTML = g.beats.slice(0, 3).map(function (b) { return "<li>" + esc(b.caption) + "</li>"; }).join("");
  }
  function fillPoster(g) {
    f("pline").textContent = "The reading · " + g.name;
    f("five").innerHTML = g.items.map(function (it) {
      return '<div class="fwf-five__r"><dt>' + esc(it.label) + '</dt><dd class="fwf-five__w">' + esc(it.handle.toLowerCase()) + '</dd><dd class="fwf-five__t">' + esc(curly(it.text)) + '</dd></div>';
    }).join("");
  }
  function showGrid(g) {
    run++; if (anim) { anim.cancel(); anim = null; }
    current = g; open = false;
    drawGrid(g); fillSlip(g); fillPoster(g);
    slip.hidden = true; grid.hidden = false; manual.hidden = true; said.textContent = ""; live.textContent = "";
    read.textContent = "Read my squares"; stage.classList.remove("is-folding");
  }
  function showSlip() {
    open = true;
    grid.hidden = true; slip.hidden = false; stage.classList.remove("is-folding");
    read.textContent = "Try another game";
    live.textContent = "Your five words: " + current.words.join(", ") + ".";
  }
  /* the rows fold top to bottom, each one down over the next, until one strip of paper is left; the strip opens */
  function fold() {
    var me = ++run, rows = [].slice.call(grid.children);
    stage.classList.add("is-folding");
    (function next(i) {
      if (me !== run) return;
      if (i === rows.length - 1) return unroll(rows[i]);
      anim = rows[i].animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(-180deg)" }], { duration: 190, easing: "ease-in-out", fill: "forwards" });
      anim.onfinish = function () {
        if (me !== run) return;
        rows[i + 1].classList.add("is-paper"); rows[i].classList.add("is-gone"); next(i + 1);
      };
    })(0);
  }
  function unroll(strip) {
    var a = strip.querySelector(".fwf-row__back").getBoundingClientRect();
    showSlip();
    var b = slip.getBoundingClientRect();
    var top = Math.max(0, Math.min(a.top - b.top, b.height - a.height)), side = Math.max(0, (b.width - a.width) / 2), low = Math.max(0, b.height - top - a.height);
    anim = slip.animate([
      { clipPath: "inset(" + top + "px " + side + "px " + low + "px " + side + "px)" },
      { clipPath: "inset(" + top + "px 0px " + low + "px 0px)", offset: 0.4 },
      { clipPath: "inset(0px 0px 0px 0px)" }
    ], { duration: 700, easing: "ease-out" });
  }
  read.addEventListener("click", function () {
    if (stage.classList.contains("is-folding")) return;
    if (!open) {
      if ((calm && calm.matches) || !grid.animate) { run++; showSlip(); } else fold();
      return;
    }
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
