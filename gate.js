/* The front door. Every page loads this first. Without the pass it sends the visitor to gate.html,
   unless the page is on the OPEN list below.
   On an open page, a visitor without the pass sees a small lock after every link to a locked page.
   Clicking one goes to gate.html, which sends the visitor on to that page after the password.
   To open or lock a page, add or remove its path (from the site root) in OPEN. Nothing else changes.
   It does nothing when the site is opened from a folder (file://), so drafts on a computer open as before.
   This is a door, not a vault: it runs in the browser, so it keeps out visitors who were not given the password,
   but it does not protect the files from someone who goes looking for them. */
(function () {
  /* Set from the sheet "Portfolio page locks", Dec 10 2026. Every page not listed here is locked. */
  var OPEN = [
    "index.html", "riffbox.html", "five-word-fortune.html", "blind-agent-trials.html", "how-a-machine-reads.html", "three-writers.html", "pds-reference/docs/guide/color.html", "pds-reference/docs/guide/components.html", "pds-reference/docs/guide/index.html", "pds-reference/docs/guide/layout.html", "pds-reference/docs/guide/motion.html", "pds-reference/docs/guide/rules.html", "pds-reference/docs/guide/space.html", "pds-reference/docs/guide/typography.html", "pds-reference/docs/index.html", "pds-reference/index.html", "accessibility.html", "resume.html", "personal-websites.html", "intro-characterstudy.html", "intro-qr-manager.html", "lyric-video-studio.html",
    "aods-reference/docs/figma.html",
    "aods-reference/docs/guide/color.html",
    "aods-reference/docs/guide/components.html",
    "aods-reference/docs/guide/conversational.html",
    "aods-reference/docs/guide/index.html",
    "aods-reference/docs/guide/layers.html",
    "aods-reference/docs/guide/layout.html",
    "aods-reference/docs/guide/motion.html",
    "aods-reference/docs/guide/rules.html",
    "aods-reference/docs/guide/space.html",
    "aods-reference/docs/guide/typography.html",
    "aods-reference/docs/index.html",
    "aods-reference/docs/metadata.html",
    "aods-reference/docs/templates/article.html",
    "aods-reference/docs/templates/assistant.html",
    "aods-reference/docs/templates/data.html",
    "aods-reference/docs/templates/form.html",
    "aods-reference/docs/templates/index.html",
    "aods-reference/docs/templates/landing.html",
    "aods-reference/docs/templates/search.html",
    "aods-reference/docs/templates/shell.html",
    "aods-reference/index.html",
    "aods-reference/templates/article-plain.html",
    "aods-reference/templates/article.html",
    "aods-reference/templates/assistant-sheet.html",
    "aods-reference/templates/assistant.html",
    "aods-reference/templates/data-cards.html",
    "aods-reference/templates/data.html",
    "aods-reference/templates/form-single.html",
    "aods-reference/templates/form.html",
    "aods-reference/templates/index.html",
    "aods-reference/templates/landing-plain.html",
    "aods-reference/templates/landing.html",
    "aods-reference/templates/search-grid.html",
    "aods-reference/templates/search.html",
    "aods-reference/templates/shell.html"
  ];

  if (location.protocol === "file:") return;
  var s = document.currentScript, root = s.src.replace(/gate\.js(\?.*)?$/, "");
  var ok = null; try { ok = localStorage.getItem("ant-pass"); } catch (e) {}
  var want = window.GATE && window.GATE.hash ? window.GATE.hash.slice(0, 24) : null;
  if (want && ok === want) return;

  function page(p) { p = p.split(/[?#]/)[0]; return (p === "" || /\/$/.test(p)) ? p + "index.html" : p; }
  function isOpen(p) { return OPEN.indexOf(page(p)) > -1; }

  var here = location.href.slice(root.length);
  if (!isOpen(here)) {
    document.documentElement.style.visibility = "hidden";
    location.replace(root + "gate.html" + (here && here !== "index.html" ? "?to=" + encodeURIComponent(here) : ""));
    return;
  }

  var LOCK = '<svg class="gate-lock" viewBox="0 0 12 14" aria-hidden="true" focusable="false">' +
    '<path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
    '<rect x="1.5" y="6" width="9" height="7" rx="1.5" fill="currentColor"/></svg>';
  var CSS = '.gate-lock{display:inline-block;width:.68em;height:.8em;margin-left:.35em;vertical-align:-.05em;flex:none}' +
    '.gate-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}';

  /* The lock goes after the last word of el's text, held to that word so it never wraps onto a line alone. */
  function addLock(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, last = null;
    while ((n = w.nextNode())) if (n.textContent.trim() && !(n.parentNode.closest && n.parentNode.closest("svg"))) last = n;
    if (!last) { el.insertAdjacentHTML("beforeend", LOCK); return; }
    var txt = last.textContent.replace(/\s+$/, ""), cut = txt.search(/\S+$/);
    var glue = document.createElement("span"); glue.style.whiteSpace = "nowrap";
    glue.textContent = txt.slice(cut); glue.insertAdjacentHTML("beforeend", LOCK);
    last.textContent = txt.slice(0, cut);
    last.parentNode.insertBefore(glue, last.nextSibling);
  }

  function mark() {
    var st = document.createElement("style"); st.id = "gate-lock-style"; st.textContent = CSS;
    document.head.appendChild(st);
    var links = document.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.hasAttribute("data-hd-trigger") || a.hasAttribute("data-open-sheet")) continue;
      if (a.href.indexOf(root) !== 0) continue;                 /* another site */
      var to = a.href.slice(root.length);
      if (!/\.html([?#]|$)/.test(to) && !/\/([?#]|$)/.test(to)) continue;  /* files, not pages */
      if (isOpen(to) || page(to) === "gate.html") continue;
      a.classList.add("is-locked");
      /* A card link (title and subtitle on their own lines) gets the lock after its title. */
      var block = null;
      for (var k = 0; k < a.children.length; k++) {
        var c = a.children[k], d = getComputedStyle(c).display;
        if (d !== "inline" && d !== "none" && c.textContent.trim()) { block = c; break; }
      }
      var lead = a.firstChild && a.firstChild.nodeType === 3 && a.firstChild.textContent.trim();
      var flex = /flex|grid/.test(getComputedStyle(a).display);
      if (lead && (block || flex)) {      /* keep the lock on the line where the link's own text ends */
        var t = document.createElement("span"); t.className = "gate-t"; t.style.cssText = "font:inherit;color:inherit;letter-spacing:inherit;display:block";
        a.insertBefore(t, a.firstChild); t.appendChild(t.nextSibling);
        addLock(t);
      } else addLock(block || a);
      a.insertAdjacentHTML("beforeend", '<span class="gate-sr"> (password required)</span>');
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mark); else mark();
})();
