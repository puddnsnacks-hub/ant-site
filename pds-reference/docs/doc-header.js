(function () {
  var M = window.AODS_MANIFEST;
  /* ONLY A TOP-LEVEL HEADER COUNTS. The component reference renders header SPECIMENS; live instances
     of .aods-header inside its entries; and a document-wide query sees those and concludes the page
     already has a masthead. It then ships no header to the one page that documents the header. Scope
     the test to a direct child of <body>: that is what "this page has a masthead" actually means. */
  var hasOwnHeader = function () {
    return !!(document.body && document.body.querySelector(":scope > .aods-header"));
  };

  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };

  /* THE ROOT IS MEASURED, NOT CONFIGURED. Every page already links dist/tokens.css; its href carries
     the exact number of ../ needed to reach the site root from wherever this page lives. Reading it
     means the header works at any depth with nothing to keep in sync; and cannot be wrong on one page
     the way a hand-set data attribute eventually is. */
  var link = document.querySelector('link[href$="dist/tokens.css"]');
  var ROOT;
  if (link) {
    ROOT = link.getAttribute("href").replace(/dist\/tokens\.css$/, "");
  } else {
    var seg = location.pathname.split("/").filter(Boolean);
    var i = seg.lastIndexOf("docs");
    var up = i < 0 ? 1 : (seg.length - 1 - i);        /* directories between here and the site root */
    ROOT = new Array(up + 1).join("../") || "./";
  }
  var DOCS = ROOT + "docs/", G = DOCS + "guide/";

  document.documentElement.setAttribute("data-aods-switcher", "");
  /* the top bar and the page can both carry the pickers: a change in one is shown in the other */
  var agree = function (sel) {
    [].forEach.call(document.querySelectorAll('.doc-theme__select[name="' + sel.name + '"]'), function (o) { o.value = sel.value; });
  };
  var Theme = (function () {
    var KEY = "aods-theme", started = false;
    var T = function () { return window.AODS_THEME; };
    var fx = new URLSearchParams(location.search).get("fixtures") === "1";   /* a fixture is listed only with ?fixtures=1 */
    var data = function () { var MT = (M && M.themes) || {}; return T() ? { list: T().list, house: T().house } : { list: MT.themes || [], house: MT.default }; };
    var ok = function (id) { return data().list.some(function (x) { return x.id === id; }); };
    var read = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
    var write = function (id) { try { localStorage.setItem(KEY, id); } catch (e) {} };
    var sheet = function (id) {                      /* a theme ships as one stylesheet, dist/themes/<id>.css; the house is tokens.css */
      var old = document.querySelector("link[data-aods-theme]"); if (old) old.remove();
      if (!id || id === data().house) return;
      var l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-aods-theme", id); l.href = ROOT + "dist/themes/" + id + ".css"; document.head.appendChild(l);
    };
    var attr = function (id) { sheet(id); if (id === data().house || !id) document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", id); };
    var current = null;
    var start = function () {                        /* once the theme list is known */
      if (started || !data().list.length) return;
      started = true;
      if (T()) { current = T().current(); return; }
      var q = new URLSearchParams(location.search).get("theme");
      current = ok(q) ? q : (ok(read()) ? read() : data().house);
      attr(current);
    };
    start();
    var self = {
      current: function () { return current; },
      set: function (id) {
        if (!ok(id)) return;
        current = id;
        if (T()) T().set(id, true); else { attr(id); write(id); }
      },
      /* a native <select> with a visible label: keyboard-operable, and its value is the announcement */
      control: function () {
        var house = data().house, list = data().list.filter(function (x) { return fx || !x.fixture; });   /* the house first */
        if (list.length < 2) return "";
        return '<label class="doc-theme"><span class="doc-theme__label">Theme</span><select class="doc-theme__select" name="theme">' +
          list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === current ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("") +
          "</select></label>";
      },
      wire: function (scope) {
        var sel = scope.querySelector('.doc-theme__select[name="theme"]');
        if (sel) sel.addEventListener("change", function () { self.set(sel.value); agree(sel); });
      },
      /* run fn once the theme list is known: now, or after dist/theme.js has been loaded */
      ready: function (fn) {
        if (data().list.length) { start(); fn(); return; }
        var sc = document.createElement("script"); sc.src = ROOT + "dist/theme.js";
        sc.onload = function () { start(); fn(); };
        document.head.appendChild(sc);
      }
    };
    return self;
  })();

  /* THE SUBJECT SWITCHER (PDS). The one piece of chrome PDS adds: PDS has one more axis than AODS, the subject accent,
     read from data-subject. Same order as the theme: ?subject=<id>, the id stored under `pds-subject` (written only when the
     visitor changes the control), then none (the theme default). Same native select, same styling. */
  var Subject = (function () {
    var KEY = "pds-subject";
    var list = function () { return ((M && M.themes) || {}).subjects || []; };
    var ok = function (id) { return list().indexOf(id) >= 0; };
    var read = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
    var write = function (id) { try { localStorage.setItem(KEY, id); } catch (e) {} };
    var attr = function (id) { if (id) document.documentElement.setAttribute("data-subject", id); else document.documentElement.removeAttribute("data-subject"); };
    var q = new URLSearchParams(location.search).get("subject");
    var current = ok(q) ? q : (ok(read()) ? read() : "");
    attr(current);
    return {
      control: function () {
        if (!list().length) return "";
        return '<label class="doc-theme"><span class="doc-theme__label">Subject</span><select class="doc-theme__select" name="subject">' +
          '<option value=""' + (current ? "" : " selected") + ">Theme default</option>" +
          list().map(function (x) { return '<option value="' + esc(x) + '"' + (x === current ? " selected" : "") + ">" + esc(((M.themes || {}).subjectNames || {})[x] || x) + "</option>"; }).join("") +
          "</select></label>";
      },
      wire: function (scope) {
        var sel = scope.querySelector('.doc-theme__select[name="subject"]');
        if (sel) sel.addEventListener("change", function () { current = ok(sel.value) ? sel.value : ""; attr(current); write(current); agree(sel); });
      }
    };
  })();

  var here = (location.pathname.replace(/\/$/, "/index.html").split("/docs/")[1] || "");
  var section =
    here.indexOf("guide/") === 0 ? "guide" :
    here.indexOf("templates/") === 0 ? "templates" :
    here.indexOf("metadata") === 0 ? "reference" :
    here.indexOf("figma") === 0 ? "reference" : "components";

  /* BUILT ONLY WHEN IT IS NEEDED. This all reads window.AODS_MANIFEST, and the template pages do not
     load it; they link tokens.css and aods.js and nothing else. At module scope it threw before the
     strip could mount, so the pages that most needed a way out were the ones that got none. */
  var buildMasthead = function () {
    var F = M.families || { order: [], members: {} };
    var title = function (f) { return String(f).charAt(0).toUpperCase() + String(f).slice(1); };
    var fams = F.order.slice(), members = {};
    fams.forEach(function (f) { members[f] = []; });
    Object.keys(M.components).forEach(function (k) {
      var c = M.components[k];
      if (!members[c.family]) { members[c.family] = []; fams.push(c.family); }   /* unlisted: last, never dropped */
      members[c.family].push(c.id);
    });
    fams.forEach(function (f) {
      var rank = (F.members || {})[f] || [];
      var at = function (id) { var i = rank.indexOf(id); return i < 0 ? rank.length : i; };
      members[f].sort(function (a, b) { return at(a) - at(b); });
    });
    /* A COLUMN NAMES AT MOST NAME_MEMBERS_MAX. The cap is inclusive: three families have exactly ten
       members and list every one. A longer family lists one fewer and ends on a link to the whole
       section, so the column keeps its height and the rest is one step away. Every member is written
       into the markup; fitMega (below) decides how many show. NAME_MEMBERS_MAX is set beside it. */
    var familyColumn = function (f) {
      var ids = members[f], home = DOCS + "index.html#family-" + f;
      return '<div class="aods-header__mega-column" data-family="' + esc(f) + '">' +
        '<a class="aods-header__mega-heading" href="' + home + '">' + esc(title(f) + " · " + ids.length) + "</a>" +
        '<ul class="aods-header__mega-list">' +
        ids.map(function (id, i) {
          return "<li" + (i >= NAME_MEMBERS_MAX - 1 && ids.length > NAME_MEMBERS_MAX ? " hidden" : "") + '><a class="aods-header__mega-link" href="' +
            DOCS + "index.html#c-" + id + '">' + esc(id) + "</a></li>";
        }).join("") +
        "<li data-more" + (ids.length > NAME_MEMBERS_MAX ? "" : " hidden") + '><a class="aods-header__mega-link" href="' + home + '">all ' + ids.length + " \u2192</a></li>" +
        "</ul></div>";
    };
    var column = function (heading, links, href) {
      return '<div class="aods-header__mega-column">' +
        (href ? '<a class="aods-header__mega-heading" href="' + href + '">' + esc(heading) + "</a>"
              : '<p class="aods-header__mega-heading">' + esc(heading) + "</p>") +
        '<ul class="aods-header__mega-list">' +
        links.map(function (l) {
          return '<li><a class="aods-header__mega-link" href="' + l[1] + '">' + esc(l[0]) + "</a></li>";
        }).join("") + "</ul></div>";
    };

    var megaComponents =
      '<div class="aods-header__mega" id="xdh-c" hidden><div class="aods-header__content">' +
      fams.filter(function (f) { return members[f].length; }).map(familyColumn).join("") + "</div></div>";

    var GUIDE = [["index.html", "Cover"], ["typography.html", "Typography"], ["color.html", "Color"],
      ["space.html", "Measure"], ["layout.html", "Layout"], ["motion.html", "Motion"], ["components.html", "Components"], ["rules.html", "Rules"]];
    var megaGuide =
      '<div class="aods-header__mega" id="xdh-g" hidden><div class="aods-header__content">' +
      column("The style guide · " + GUIDE.length, GUIDE.map(function (p) { return [p[1], G + p[0]]; }), G + "index.html") +
      "</div></div>";
    var lockup =
      '<a class="aods-header__lockup" href="' + ROOT + 'index.html">' +
      /* the PDS mark from the runtime copy, at the size the AODS lockup draws its own */
      '<img class="aods-header__logo" src="' + ROOT + '../pds/img/hatlamp-mark@2x.png" alt="" width="25" height="32" style="width:auto;object-fit:contain">' +
      '<span class="aods-header__brand">' + esc(M.name) + '</span></a>';

    var nav = [
      ["components", "Components", null, "xdh-c"],
      ["guide", "Guide", null, "xdh-g"]
    ].map(function (n) {
      var cur = n[0] === section ? ' aria-current="page"' : "";
      return "<li>" + (n[2]
        ? '<a class="aods-header__nav-item" href="' + n[2] + '"' + cur + ">" + n[1] + "</a>"
        : '<button class="aods-header__nav-item" type="button" aria-expanded="false" aria-controls="' +
          n[3] + '"' + cur + ">" + n[1] + "</button>") + "</li>";
    }).join("");

    var search =
      '<form class="aods-header__search" role="search" method="get" action="' + DOCS + 'index.html">' +
      '<label class="aods-sr-only" for="doc-search">Search the system</label><input class="aods-input" id="doc-search" type="search" name="q" placeholder="Search the system">' +
      '<button class="aods-button" data-variant="primary" data-icon="only" aria-label="Search" type="submit">' +
      '<svg class="aods-icon aods-button__icon" aria-hidden="true"><use href="#aods-search"></use></svg></button></form>';

    var html =
      '<header class="aods-header">' +
        '<div class="aods-header__utility" data-surface="dark"><div class="aods-header__content">' +
          '<ul class="aods-header__utility-links">' +
            '<li><a class="aods-header__utility-link" href="' + ROOT + '../index.html">&larr; Portfolio</a></li>' +
            '<li class="doc-wide"><a class="aods-header__utility-link" href="' + ROOT + 'index.html">Home</a></li>' +
            '<li class="doc-wide"><a class="aods-header__utility-link" href="' + DOCS + 'index.html#meta">System state</a></li>' +
          "</ul>" +
          '<button class="doc-fold" type="button" aria-expanded="false" aria-controls="doc-picks">Theme</button>' +
          '<div class="doc-picks" id="doc-picks">' + Theme.control() + Subject.control() + "</div></div></div>" +
        '<div class="aods-header__bar"><div class="aods-header__content">' + lockup +
          '<button class="aods-header__menu" type="button" aria-label="Menu" aria-expanded="false">' +
            '<svg class="aods-icon aods-header__menu-open" aria-hidden="true"><use href="#aods-menu"></use></svg>' +
            '<svg class="aods-icon aods-header__menu-close" aria-hidden="true"><use href="#aods-close"></use></svg></button>' +
          '<div class="aods-header__drawer"><nav aria-label="Primary"><ul class="aods-header__nav">' + nav +
          "</ul></nav>" + search + "</div>" +
        "</div></div>" + megaComponents + megaGuide +
      "</header>";
    return html;
  };

  var NAME_MEMBERS_MAX = 10, NAME_MEMBERS_MIN = 3;
  var fitMega = function (mega) {
    if (!mega || mega.hidden) return;
    var cols = [].slice.call(mega.querySelectorAll(".aods-header__mega-column[data-family]"));
    var apply = function (cap) {
      cols.forEach(function (col) {
        var items = [].slice.call(col.querySelectorAll("li:not([data-more])")), more = col.querySelector("li[data-more]");
        var cut = items.length > cap;
        items.forEach(function (li, i) { li.hidden = cut && i >= cap - 1; });
        if (more) more.hidden = !cut;
      });
    };
    var overlay = mega.parentNode && mega.parentNode.classList && mega.parentNode.classList.contains("aods-header");
    if (!overlay) { apply(Infinity); return; }
    for (var cap = NAME_MEMBERS_MAX; cap >= NAME_MEMBERS_MIN; cap--) {
      apply(cap);
      if (mega.getBoundingClientRect().bottom <= window.innerHeight) return;
    }
  };

  var mount = function () {
    if (hasOwnHeader()) return;
    if (!M || !M.components) return;                     /* no manifest, no masthead; never a broken one */
    var skip = document.querySelector('a[href^="#"][class*="skip"]');
    var box = document.createElement("div");
    box.innerHTML = buildMasthead();
    var el = box.firstChild;
    if (skip && skip.parentNode === document.body) skip.insertAdjacentElement("afterend", el);
    else document.body.insertAdjacentElement("afterbegin", el);
    /* aods.js binds on DOMContentLoaded; a header inserted after that has to ask for its own wiring.
       init(scope) searches INSIDE the scope; scope.querySelectorAll(".aods-header"); so handing it the
       header itself finds nothing and the megas never open. Hand it the parent. */
    if (window.AODS && typeof window.AODS.init === "function") window.AODS.init(el.parentNode || document);
    Theme.wire(el); Subject.wire(el);
    var fold = el.querySelector(".doc-fold");
    fold.addEventListener("click", function () { fold.setAttribute("aria-expanded", String(fold.getAttribute("aria-expanded") !== "true")); });
    /* a page that shows a live specimen puts the same pickers right above it. The guide draws its page on
       DOMContentLoaded, after this script, so an empty slot is looked for again then. */
    var pickers = function () {
      [].forEach.call(document.querySelectorAll("[data-doc-try]:empty"), function (slot) {
        slot.innerHTML = Theme.control() + Subject.control(); Theme.wire(slot); Subject.wire(slot);
      });
    };
    pickers(); document.addEventListener("DOMContentLoaded", pickers);
    var q0 = new URLSearchParams(location.search).get("q"); var sf = el.querySelector("#doc-search"); if (q0 && sf) sf.value = q0;
    var setH = function () { var bar = el.querySelector(".aods-header__bar"); var h = bar ? bar.getBoundingClientRect().height : el.getBoundingClientRect().height;
      document.documentElement.style.setProperty("--doc-header-h", Math.ceil(h) + "px");
      document.documentElement.style.setProperty("--doc-chrome-h", Math.ceil(el.getBoundingClientRect().height) + "px"); };   /* the whole stuck header */
    setH(); window.addEventListener("resize", setH);
    /* opening is aods.js flipping `hidden`, so watch the attribute rather than the click */
    var mega = el.querySelector("#xdh-c");
    if (mega && window.MutationObserver) {
      new MutationObserver(function () { fitMega(mega); }).observe(mega, { attributes: true, attributeFilter: ["hidden"] });
      window.addEventListener("resize", function () { fitMega(mega); });
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
