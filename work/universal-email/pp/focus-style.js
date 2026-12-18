/* The reader's focus style, on every page.
   The accessibility page lets a reader pick a focus ring (Standard, Periwinkle, Mint or High visibility) and saves it as
   localStorage "puddn-focus-style". This file reads that pick, sets data-focus-style on the page root and draws the ring
   from three values: ring color, ring width and the gap between ring and element. Load it in <head>, before the page's
   own styles render, so the ring never flashes back to the page default. Standard (no pick) leaves the page's own ring alone. */
(function () {
  var pick = null;
  try { pick = localStorage.getItem("puddn-focus-style"); } catch (e) {}
  if (!/^(periwinkle|mint|highvis)$/.test(pick || "")) return;
  var root = document.documentElement;
  root.setAttribute("data-focus-style", pick);

  var dark = ".gh, .gf, .s-header, .s-footer, .s-hd, .doc-head, .doc-foot, [data-surface=\"dark\"]";
  function under(sel) { return dark.split(", ").map(function (d) { return sel + " " + d + " :focus-visible"; }).join(", "); }

  var css = [
    'html[data-focus-style="periwinkle"] { --pf-ring: #6b85e0; --pf-width: 8px; --pf-gap: 4px; --pf-edge: #26231f; }',
    'html[data-focus-style="mint"] { --pf-ring: #a7d2c8; --pf-width: 8px; --pf-gap: 4px; --pf-edge: #26231f; }',
    'html[data-focus-style="highvis"] { --pf-ring: #26231f; --pf-width: 3px; --pf-gap: 2px; --pf-edge: #ffb700; }',
    'html[data-focus-style] :focus-visible { outline: var(--pf-width) solid var(--pf-ring) !important; outline-offset: var(--pf-gap) !important; box-shadow: 0 0 0 2px var(--pf-edge) !important; }',
    /* on dark bands, the thin edge flips light (periwinkle, mint) and the high-visibility ring turns yellow */
    under('html[data-focus-style="periwinkle"]') + ', ' + under('html[data-focus-style="mint"]') + ' { box-shadow: 0 0 0 2px #ffffff !important; }',
    under('html[data-focus-style="highvis"]') + ' { outline-color: #ffb700 !important; box-shadow: 0 0 0 2px #26231f !important; }'
  ].join("\n");

  var style = document.createElement("style");
  style.id = "puddn-focus-style";
  style.textContent = css;
  (document.head || root).appendChild(style);
})();
