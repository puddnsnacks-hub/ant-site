// Five Word Fortune's own squares, redrawn as SVG from the live site's tokens (fwf.css, tokens.css, dark mode):
// square 45 px, 2 px line, 6 px corner cut. Green (correct): cut top left and bottom right, 45-degree stripes 1 px on 1.5 px.
// Yellow (present): the mirror of green, stripes 1 px on 3 px. Gray (absent): square, 10% black fill. Empty: line only.
// Colors (site tokens): correct #00f894, present #edb100, absent #6c6d62, empty #3a3b34. Data colors: use only in the grid.
// Usage: FWFSquares.grid(["XXYXX","XGXYX",...], {size: 32, gap: 6, rows: 6}) returns an <svg> string.
(function () {
  var C = { G: "#00f894", Y: "#edb100", X: "#6c6d62", E: "#3a3b34" };
  var uid = 0;
  function square(kind, x, y, s, ids) {
    var c = Math.round(s * 6 / 45 * 10) / 10, w = Math.max(1.5, s * 2 / 45), h = w / 2;
    var tl = x + h, tt = y + h, r = x + s - h, b = y + s - h;
    var pts;
    if (kind === "G") pts = [[tl + c, tt], [r, tt], [r, b - c], [r - c, b], [tl, b], [tl, tt + c]];
    else if (kind === "Y") pts = [[tl, tt], [r - c, tt], [r, tt + c], [r, b], [tl + c, b], [tl, b - c]];
    else pts = [[tl, tt], [r, tt], [r, b], [tl, b]];
    var d = pts.map(function (p) { return p[0].toFixed(2) + "," + p[1].toFixed(2); }).join(" ");
    var fill = kind === "G" ? "url(#" + ids.g + ")" : kind === "Y" ? "url(#" + ids.y + ")" : kind === "X" ? "rgba(0,0,0,.1)" : "none";
    return '<polygon points="' + d + '" fill="' + fill + '" stroke="' + C[kind] + '" stroke-width="' + w.toFixed(2) + '"/>';
  }
  function grid(rows, o) {
    o = o || {}; var s = o.size || 32, g = o.gap || 6, n = o.rows || rows.length, k = o.cols || 5;
    var id = "fwfsq" + (++uid), ids = { g: id + "g", y: id + "y" };
    var W = k * s + (k - 1) * g, H = n * s + (n - 1) * g;
    var defs = '<defs>' +
      '<pattern id="' + ids.g + '" width="2.5" height="2.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '<rect width="2.5" height="2.5" fill="' + C.G + '" fill-opacity=".1"/><rect width="1" height="2.5" fill="' + C.G + '" fill-opacity=".6"/></pattern>' +
      '<pattern id="' + ids.y + '" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">' +
      '<rect width="4" height="4" fill="' + C.Y + '" fill-opacity=".1"/><rect width="1" height="4" fill="' + C.Y + '" fill-opacity=".6"/></pattern></defs>';
    var out = "";
    for (var r = 0; r < n; r++) {
      var row = rows[r] || "EEEEE";
      for (var i = 0; i < k; i++) out += square(row[i] || "E", i * (s + g), r * (s + g), s, ids);
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" ' + (o.label ? 'role="img" aria-label="' + o.label + '"' : 'aria-hidden="true"') + '>' + defs + out + '</svg>';
  }
  window.FWFSquares = { grid: grid, colors: C };
})();
