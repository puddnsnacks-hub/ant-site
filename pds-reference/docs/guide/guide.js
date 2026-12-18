/* AODS; style guide renderer.
   Reads dist/manifest.js + dist/tokens.js + docs/specimens.js at load.
   It states no token value, no component, no rule, no count. Rebuild the system
   and these pages change with it. If a fact is not in dist/, it is not on the page. */
(() => {
const M = window.AODS_MANIFEST, T = window.AODS_TOKENS, S = window.AODS_SPECIMENS || {};
if (!M || !T) { document.body.innerHTML = '<p style="padding:2rem">dist/ not loaded. Open this from aods/docs/guide/ so ../../dist/*.js resolve.</p>'; return; }

const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
const $  = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const mount = (id, node) => { const h = document.getElementById(id); if (h && node) h.replaceChildren(node); };

/* token helpers; every lookup goes through here so nothing is typed twice */
const tok    = n => T[n];
const val    = n => (T[n] ? T[n].light : "");
const grp    = pre => Object.keys(T).filter(k => k.startsWith(pre)).map(k => [k, T[k]]);
const px     = v => String(v || "").replace("px", "");
const cssvar = n => (T[n] ? `var(${T[n].cssVar})` : "inherit");
const desc   = n => String((T[n] && T[n].description) || "").replace(/^\s*(RULE|RULING)\b[:\s-]*/i, "");
const themeName = id => ((M.themes.themes.find(x => x.id === id) || {}).name) || id;
const subjectName = id => ((M.themes.subjectNames || {})[id]) || id;
const cons   = n => ((T[n] && T[n].consumers) || []);
const uses   = n => cons(n).length;
/* consumers are c-tier token paths (c.<component>.<token>) plus the odd file like docs/doc.css.
   The component id is the second segment; so the list below is derived, never typed. */
const usedComps = n => [...new Set(cons(n).filter(c => c.startsWith("c.")).map(c => c.split(".")[1]))].sort();
const usedByNote = n => {
  const all = cons(n), comps = usedComps(n), other = all.filter(c => !c.startsWith("c."));
  if (!all.length) return `<b>USED BY</b>: nothing binds this yet`;
  let out = `<b>USED BY</b>: ${all.length} token${all.length === 1 ? "" : "s"} across ${comps.length} component${comps.length === 1 ? "" : "s"}`;
  if (comps.length) out += `<span class="g-used">${comps.map(esc).join("  ·  ")}</span>`;
  if (other.length) out += `<span class="g-used">also: ${other.map(esc).join("  ·  ")}</span>`;
  return out;
};

/* section opener; eyebrow · rule · heading · body, the shape the guide uses everywhere */
/* a count in running text carries data-count, so a page's words can be compared across releases apart from its numbers */
const counted = n => `<span data-count>${n}</span>`, raw = html => ({ html });
const lawRow = (l, node) => { node.setAttribute("data-law", l.id); if (l.changedSince) node.setAttribute("data-changed-since", l.changedSince); return node; };
function opener(eyebrow, heading, bodies) {
  const s = el("section", "g-section");
  s.append(el("p", "g-eyebrow", esc(eyebrow)), el("div", "g-rule"), el(document.querySelector("h1, #g-main h2") ? "h2" : "h1", "g-heading", heading.html ?? esc(heading)));
  for (const b of [].concat(bodies || [])) if (b) s.append(el("p", "g-body", esc(b)));
  return s;
}
/* the row primitive: id column, then specimen + token name + notes */
function row(idTop, idSub, specimenHTML, tokenName, notes) {
  const r = el("div", "g-row");
  r.append(el("div", "g-id", `<b>${esc(idTop)}</b>${idSub ? `<span class="g-sub">${esc(idSub)}</span>` : ""}`));
  const body = el("div", "");
  body.append(el("div", "g-specimen", specimenHTML));
  if (tokenName) { const css = T[tokenName] ? T[tokenName].cssVar : tokenName;
    body.append(el("p", "g-token", esc(css) + (/^--pds-[gsc]-[\w-]+$/.test(css) ? ` <button type="button" class="pds-copy" data-copy="${esc(css)}" aria-label="Copy ${esc(css)}">Copy</button>` : ""))); }
  for (const n of [].concat(notes || [])) if (n) body.append(el("p", "g-note", n));
  r.append(body);
  return r;
}
const rows = list => { const w = el("div", "g-rows"); list.forEach(n => n && w.append(n)); return w; };

/* ---------- chrome shared by every page ---------- */
const PAGES = [
  ["index.html",      "Cover",      "Two themes, one accent color per project."],
  ["typography.html", "Typography", "One ramp, two themes. Which face a role picks and why."],
  ["color.html",      "Color",     "The ramps, the semantic roles, and what changes in the Snacks theme."],
  ["space.html",      "Measure",    "Space, width, offset, measure, radius and timing: every rung."],
  ["layout.html",     "Layout",     "Grounds and bands, the slanted edges, measures and gutters, and the stamped chrome."],
  ["motion.html",     "Motion",     "Two durations, what moves, and what stops it."],
  ["components.html", "Components", "Every component, its modifiers, its states, and a live instance."],
  ["rules.html",      "Rules",      "Every law in RULES.md, with the reason a reader can see."]
];
function bar() {
  const here = (location.pathname.split("/").pop() || "index.html");
  const b = el("nav", "g-bar"), w = el("div", "g-wrap");
  const back = el("a", "g-back", "\u2190 Reference"); back.href = "../index.html";
  w.append(back);
  const cur = PAGES.find(p => p[0] === here) || PAGES[0];
  const fold = el("button", "g-chapters", "Chapter: " + esc(cur[1])); fold.type = "button"; fold.setAttribute("aria-expanded", "false"); fold.setAttribute("aria-controls", "g-links");
  fold.addEventListener("click", () => fold.setAttribute("aria-expanded", String(fold.getAttribute("aria-expanded") !== "true")));
  const links = el("div", "g-links"); links.id = "g-links"; b.setAttribute("aria-label", "Chapters");
  w.append(fold, links);
  for (const [href, label, , since] of PAGES) {
    const a = el("a", null, esc(label)); a.href = href;
    if (since) a.setAttribute("data-since", since);
    if (href === here) a.setAttribute("aria-current", "page");
    links.append(a);
  }
  w.append(el("span", "g-ver", `<span data-version>v${esc(M.version)} · built ${esc(M.generated)}</span>`));
  b.append(w); return b;
}
function foot() {
  const f = el("footer", "g-foot"), w = el("div", "g-wrap");
  w.innerHTML = `<span data-version>PDS v${esc(M.version)}, built ${esc(M.generated)}</span>`;
  f.append(w); return f;
}

/* ================= COVER ================= */
function pageCover(main) {
  const cover = el("header", "aods-hero g-cover"); cover.setAttribute("data-surface", "dark");
  const cw = el("div", "g-wrap");
  cw.append(el("p", "g-eyebrow", `${esc(M.name)} · STYLE GUIDE`), el("div", "g-rule"));
  cw.append(el("h1", "g-title pds-hero__title", "Built as code, documented by the same build"));
  cw.append(el("p", "g-lede g-what", esc(M.about || "")));
  cw.append(el("p", "g-lede",
    "It has two themes: Story for the story and the case studies, and Snacks for the snack pages. Each project brings its own accent color. These pages are built from the system's own files, so a change to the system changes them too."));
  cw.append(el("p", "g-note",
    `<span data-version>v${esc(M.version)}, built ${esc(M.generated)}</span>`));
  
  cover.append(cw); main.append(cover);
  /* one PDS slanted edge under the cover, the system's own divider component */
  main.append(el("div", "pds-band pds-band--slant g-cover-edge", `<div class="pds-edge" aria-hidden="true"></div>`));

  const page = el("div", "g-wrap"); main.append(page);
  if (M.components.callout && M.components.callout.html) {
    const lv = opener("TRY A THEME", "Two themes, and a color for every project", "Pick a theme and a project color, and the callout and the button change with it.");
    const picks = el("div", "try__controls"); picks.setAttribute("data-doc-try", "");
    const d = el("div", "g-live pds-page pds-main", `<p class="pds-callout pds-callout--accent"><span class="pds-pq">The look sits on top of the structure.</span></p>` + (M.components.cta && M.components.cta.html ? `<p>${M.components.cta.html.replace('href="#h1" rel="noopener" target="_blank"', 'href="../index.html"').replace("Open the live app", "Open the reference")}</p>` : ""));
    lv.append(picks, d); page.append(lv);
  }
  const s = opener("CONTENTS", "Read it by chapter", null);
  const cards = el("div", "g-cards");
  const counts = {
    "typography.html": `${grp("s.type.").length} type tokens · ${grp("s.font.").length} font tokens`,
    "color.html":      `${grp("g.color.").length} globals · ${grp("s.color.").length} roles · ${grp("s.color.").filter(([, t]) => t.flips).length} change in Snacks`,
    "space.html":      `${NUM_GROUPS.reduce((n, [g]) => n + grp(`s.${g}.`).length, 0)} rungs`,
    "components.html": `${Object.values(M.components).filter(c => c.family !== CONV_FAMILY).length} components · ${Object.keys(S).length} live specimens`,
    "rules.html":      `${M.laws.laws.length} laws · ${((M.laws.topics) || []).length} sections`,
    "layout.html":     `${(M.layout.grounds || []).length} grounds · ${lawsOf("layout", "chrome").length} laws`,
    "motion.html":     `${Object.keys(M.motion.durations || {}).length} durations · ${(M.motion.moves || []).length} transitions`,
    "index.html":      `v${M.version}`
  };
  for (const [href, label, blurb, since] of PAGES) {
    if (href === "index.html") continue;
    const a = el("a", "g-card", `<h3>${esc(label)}</h3><p>${esc(blurb)}</p><span class="g-count" data-count>${esc(counts[href] || "")}</span>`);
    a.href = href; if (since) a.setAttribute("data-since", since); cards.append(a);
  }
  s.append(cards); page.append(s);

  const law9 = ((M.laws || {}).laws || []).find(l => l.id === "9");
  const t = opener("THE THREE TIERS", "A token is only ever one of three things",
    law9 ? law9.plain || law9.law : null);
  t.append(rows(Object.entries(M.tiers).map(([k, d]) =>
    row(`${k}-`, `${Object.values(T).filter(x => x.tier === k).length} tokens`,
      `<p class="g-body" style="margin:0">${esc(d)}</p>`, `--pds-${k}-*`, null))));
  page.append(t);
}

/* ================= TYPOGRAPHY ================= */
/* Weight and tracking are OFF pending the tracking fix (g.font.tracking.ui is 0.06px where
   0.06em was meant, and the per-step --c-text-*-tracking tokens the role rules reference do
   not exist). Flip this to true once that lands; it restores them on every ramp row. */
const SHOW_WEIGHT_TRACKING = false;

const ROLE_FAMILY = { h1: "s.font.display", h2: "s.font.display", h3: "s.font.display", h4: "s.font.display", body: "s.font.body", lead: "s.font.body", small: "s.font.body", ui: "s.font.ui", label: "s.font.label", eyebrow: "s.font.label", quote: "s.font.quote" };
const FACE_STEP = { display: "h3", body: "body", label: "label", ui: "ui", quote: "quote", chrome: "ui", code: "body" };
const SAMPLE = {
  display: "An email design system",
  h1: "An email design system", h2: "The tilted section heading", h3: "A third-level heading", h4: "A fourth-level heading",
  body:    "Body copy carries the argument at a size meant for reading at length.",
  lead:    "One lead paragraph states the idea of the section in plain words.",
  small:   "A caption under a figure.",
  ui:      "Open the case study",
  label:   "Tip · Category", eyebrow: "Case study",
  quote:   "Everything is a sea of blue.",
  code:    "--pds-c-divider-accent"
};
function pageTypography(main) {
  main.append(opener("TYPOGRAPHY", "One ramp, read by role", [
    "Every piece of text is set by a token, never by a loose font size. A type token names a role and a step; the role picks the face, the step picks the size and the line height it is paired with.",
    "Pick the role by what the text is doing on the page, never by how big you want it to be."
  ]));

  /* the faces; descriptions come from the tokens themselves */
  const FACES = grp("s.font.").filter(([, t]) => t.type === "fontFamily");
  const faces = opener("THE FACES", `${FACES.length} face roles, one job each`,
    "Role is the only segment that changes the face. The theme decides which face a role gets.");
  faces.append(rows(FACES.map(([name, t]) => {
    const short = name.split(".").slice(2).join("-");
    const spec = SAMPLE[short.split("-")[0]] || SAMPLE.body;
    const step = FACE_STEP[short.split("-")[0]] || "body";
    return row(short, `Story ${t.light}${t.flips ? " · Snacks " + t.dark : ""} · shown at ${step}`,
      `<div style="font-family:${cssvar(name)}, system-ui, sans-serif; font-size:${cssvar("s.type." + step + ".size")}; line-height:${cssvar("s.type." + step + ".line")}; color:var(--s-color-text-primary)">${esc(spec)}</div>`,
      name, [desc(name) ? `<b>RULE</b>: ${esc(desc(name))}` : null,
             usedByNote(name)]);
  })));
  main.append(faces);

  /* the ramp; grouped by role prefix, live at real size */
  const steps = grp("s.type.").filter(([k]) => k.endsWith(".size"));
  const byRole = {};
  for (const [k] of steps) {
    const step = k.split(".").slice(2, -1).join(".");   // e.g. "h1", "body.sm"
    const role = /^\d/.test(step) ? "size" : step.split(".")[0];
    (byRole[role] = byRole[role] || []).push(step);
  }
  const ramp = opener("THE RAMP", `${steps.length} steps across ${Object.keys(byRole).length} roles`,
    "Each step pairs a size with the line height it is meant to be set at. They are one decision, not two.");
  for (const [role, list] of Object.entries(byRole)) {
    const fam = ROLE_FAMILY[role] || "s.font.body";
    const head = el("div", "g-row");
    head.append(el("div", "g-id", `<b>${esc(role)}</b><span class="g-sub">${esc(val(fam))} · ${list.length} step${list.length === 1 ? "" : "s"}</span>`));
    head.append(el("div", "", `<p class="g-note" style="margin:0">${esc(desc(fam) || "")}</p>`));
    const wrap = el("div", "g-rows"); wrap.append(head);
    for (const step of list) {
      const sz = `s.type.${step}.size`, lh = T[`s.type.${step}.line`] ? `s.type.${step}.line` : null;
      wrap.append(row(step, `${px(val(sz))}${lh ? " / " + px(val(lh)) : ""}${tok(sz).flips ? " · Snacks " + px(tok(sz).dark) : ""}`,
        `<p class="aods-text" style="margin:0;font-family:${cssvar(fam)};font-size:${cssvar(sz)};line-height:${lh ? cssvar(lh) : "normal"}">${esc(SAMPLE[role] || SAMPLE.body)}</p>`,
        lh ? `${sz}   ·   ${lh}` : sz,
        [`<span data-resolve><b>RESOLVED</b>: measuring…</span>`]));
    }
    ramp.append(wrap);
  }
  main.append(ramp);

}

function inkOn(color) {
  color = (String(color).match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/i) || [color])[0];   /* a gradient: read its first stop */
  const probe = document.createElement("span"); probe.style.color = color; document.body.append(probe);
  const m = getComputedStyle(probe).color.match(/[\d.]+/g); probe.remove();
  if (!m) return "var(--s-color-text-primary)";
  const a = m.length > 3 ? +m[3] : 1, over = c => c * a + 255 * (1 - a);        /* a film is read over the white page */
  const L = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = 0.2126 * L(over(+m[0])) + 0.7152 * L(over(+m[1])) + 0.0722 * L(over(+m[2]));
  /* MEASURED, NOT ASSUMED: the dark ink is the system's own primary text ink, read from the page, and the swatch gets
     whichever of it and white measures higher. inkOn.best holds that ratio, so a caller can move a label that still fails. */
  const ink = getComputedStyle(document.body).getPropertyValue("--s-color-text-primary").trim() || "#000";
  const pi = document.createElement("span"); pi.style.color = ink; document.body.append(pi);
  const q = getComputedStyle(pi).color.match(/[\d.]+/g).map(Number); pi.remove();
  const dark = 0.2126 * L(q[0]) + 0.7152 * L(q[1]) + 0.0722 * L(q[2]);
  const onWhite = 1.05 / (lum + 0.05), onInk = (lum + 0.05) / (dark + 0.05);
  inkOn.best = Math.max(onWhite, onInk);
  return onWhite >= onInk ? "#fff" : "var(--s-color-text-primary)";
}
/* ================= COLOR ================= */
function pageColor(main) {
    /* THE LAWS, rendered here so the page that shows every ramp and role also states the rules they
     obey. They are read from manifest.laws (topics color and dark), the one home for system rules. */
  const CL = M.color || {};
  {
    const list = lawsOf(...(CL.lawTopics || ["color", "dark"]));
    const cl = opener("THE LAWS", "What color may say", null);
    cl.append(lawRows(list));
    main.append(cl);
  }
  if (CL.vocabulary) {
    const vo = opener("THE FIVE WORDS", "What a color is for",
      "Where a word could mean two things, only one of them is correct here. \u201cRule\u201d means a law of the system; it is never a line.");
    vo.append(rows(Object.entries(CL.vocabulary).map(([k, v]) =>
      row(k, null, `<p class="g-body" style="margin:0">${esc(v)}</p>`, null, null))));
    main.append(vo);
  }
main.append(opener("COLOR", "Globals hold the values, roles hold the meaning", [
    "A global is a literal and references nothing. A semantic role references a global and is the only tier a theme or a subject re-points: it is where the Story and Snacks values sit side by side.",
    "Bind a role. A component never reaches a global."
  ]));

  /* global ramps */
  const fams = {};
  for (const [k, t] of grp("g.color.")) { const f = t.family || k.split(".")[2]; (fams[f] = fams[f] || []).push(k); }
  const gs = opener("THE RAMPS", "Every color the system owns", `${Object.keys(fams).length} ramps in the global tier. A subject's ramp carries its name.`);
  for (const [fam, keys] of Object.entries(fams)) {
    const r = el("div", "g-row");
    r.append(el("div", "g-id", `<b>${esc(fam)}</b><span class="g-sub">${keys.length} step${keys.length === 1 ? "" : "s"}</span>`));
    const ramp = el("div", "g-ramp");
    for (const k of keys) {
      const t = T[k], step = k.split(".").pop();
      const sw = el("div", "g-swatch", `<span>${esc(step)}</span><span>${esc(t.light)}</span>`);
      sw.style.background = t.light;
      sw.style.color = inkOn(t.light);
      /* neither ink reaches 4.5:1 on this swatch: the label moves under it, onto the page ground */
      if (inkOn.best < 4.5) { sw.classList.add("g-swatch--tag"); sw.style.color = "var(--s-color-text-primary)"; }
      ramp.append(sw);
    }
    const box = el("div", ""); box.append(ramp);
    if (desc(keys[0])) box.append(el("p", "g-note", `<b>NOTE</b>: ${esc(desc(keys[0]))}`));
    r.append(box); gs.append(r);
  }
  main.append(gs);

  /* semantic roles, light + dark side by side */
  const sems = grp("s.color.");
  const flips = sems.filter(([, t]) => t.flips).length;
  const ss = opener("THE ROLES", `${sems.length} roles · ${flips} change in the Snacks theme`,
    "The left half is the Story value and the right half is the Snacks value. A role with one value is the same in both themes by design. A subject re-points the accent and hero roles on top of either theme.");
  const byGroup = {};
  for (const [k, t] of sems) { const g = k.split(".")[2]; (byGroup[g] = byGroup[g] || []).push([k, t]); }
  for (const [g, list] of Object.entries(byGroup)) {
    const wrap = el("div", "g-rows");
    const head = el("div", "g-row");
    head.append(el("div", "g-id", `<b>${esc(g)}</b><span class="g-sub">${list.length} role${list.length === 1 ? "" : "s"}</span>`));
    head.append(el("div", ""));
    wrap.append(head);
    for (const [k, t] of list) {
      const duo = el("div", "g-duo");
      const a = el("div", "", `<span>${esc(t.light)}</span>`); a.style.background = t.light; a.style.color = inkOn(t.light); a.style.mixBlendMode = "normal";
      const b = el("div", "", `<span style="color:${inkOn(t.dark)}">${esc(t.dark)}</span>`); b.style.background = t.dark;
      duo.append(a, b);
      wrap.append(row(k.split(".").slice(2).join("/"), t.flips ? "changes in Snacks" : "same in both",
        duo.outerHTML, k, [desc(k) ? `<b>NOTE</b>: ${esc(desc(k))}` : null,
                           usedByNote(k)]));
    }
    ss.append(wrap);
  }
  main.append(ss);
  colorSubjects(main);
}

function colorSubjects(main) {
  const SJ = (M.color || {}).subjects; if (!SJ) return;
  const ss = opener("SUBJECTS", "One accent per project", `Each subject re-points the accent and hero roles at its own ramp, at the same rungs. The rows paint live from the tokens.`);
  ss.append(rows([null].concat(SJ.ids).map(id => row(id ? subjectName(id) : "theme default", id ? "data-subject=\"" + id + "\"" : "no data-subject",
    `<div class="g-ramp"${id ? ` data-subject="${esc(id)}"` : ""}>` + SJ.rungs.map(([lab, v]) => `<div class="g-swatch g-swatch--tag" style="background:var(${v})"><span>${esc(lab)}</span></div>`).join("") + `</div>`, null, null))));
  main.append(ss);
  const P = (M.color || {}).pairs; if (!P) return;
  const ps = opener("CONTRAST", "Every pairing, computed", `${P.rows.length} theme and subject scopes, ${P.labels.length} pairings each, measured from the token values by the build. Pairs below their threshold: ${P.fails}.`);
  ps.append(rows(P.rows.map(r => row(subjectName(r.scope), themeName(r.theme), `<p class="g-body" style="margin:0">${r.cells.map((c, i) => `${esc(P.labels[i][0])} <b>${c.toFixed(2)}</b>`).join(" · ")}</p>`, null, null))));
  main.append(ps);
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".pds-copy"); if (!b) return;
  const v = b.dataset.copy, done = ok => { b.textContent = ok ? "Copied" : "Select and copy"; b.setAttribute("aria-label", (ok ? "Copied " : "Could not copy ") + v);
    setTimeout(() => { b.textContent = "Copy"; b.setAttribute("aria-label", "Copy " + v); }, 1600); };
  const fallback = () => { const ta = document.createElement("textarea"); ta.value = v; ta.setAttribute("readonly", ""); ta.style.position = "absolute"; ta.style.left = "-9999px";
    document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (x) {} ta.remove(); done(ok); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(() => done(true), fallback); else fallback();
});
/* ================= MEASURE ================= */
const NUM_GROUPS = [
  ["space",        "The stack and gap rungs. Spacing is the grouping."],
  ["width",        "Strokes, rings and divider weights."],
  ["offset",       "How far a hard shadow sits from what casts it."],
  ["callout",      "The story callout's ring and its two shadow offsets."],
  ["card",         "The book and learn-more card's shadow."],
  ["icon",         "Icon boxes."],
  ["measure",      "How wide a block of content may grow."],
  ["radius",       "Square in the Story theme, 6 px in the Snacks theme."],
  ["slant",        "The slant of a band's edge."],
  ["band",         "The padding above and below a band."],
  ["tilt",         "The tilt of a heading, a title and a callout."],
  ["duration",     "The two durations. Reduced motion stops both."]
];
function pageSpace(main) {
  main.append(opener("MEASURE", "Every number comes off a rung", [
    "Nothing between the rungs exists. A page that needs a number takes the nearest rung, and a number the system lacks is a request to the system, never a literal in page CSS."
  ]));
  for (const [g, blurb] of NUM_GROUPS) {
    const list = grp(`s.${g}.`);
    if (!list.length) continue;
    const s = opener(g.toUpperCase(), `s.${g}.*`, blurb || null);
    const max = Math.max(...list.map(([, t]) => parseFloat(t.light) || 0), 1);
    s.append(rows(list.map(([k, t]) => {
      const n = parseFloat(t.light) || 0;
      const viz = /px$/.test(t.light)
        ? `<div class="g-bar-viz" style="width:${Math.max(2, (n / max) * 100)}%"></div>`
        : "";
      return row(k.split(".").slice(2).join("-"), t.light + (t.flips ? " · Snacks " + t.dark : ""), viz, `${t.cssVar}   →   ${t.raw}`,
        [desc(k) ? `<b>NOTE</b>: ${esc(desc(k))}` : null]);
    })));
    main.append(s);
  }
}

/* ================= COMPONENTS ================= */
const CONV_FAMILY = "conversation";
const FAM = M.families || { order: [], gloss: {}, members: {} };
const gloss = f => { const g = (FAM.gloss || {})[f] || ""; return g ? g.charAt(0).toUpperCase() + g.slice(1) : ""; };
/* members in their listed order; a record whose family is not in the order is appended, never dropped */
function familyGroups(comps) {
  const out = new Map(FAM.order.map(f => [f, []]));
  for (const c of comps) { if (!out.has(c.family)) out.set(c.family, []); out.get(c.family).push(c); }
  for (const [f, list] of out) {
    const rank = (FAM.members || {})[f] || [];
    const at = c => { const i = rank.indexOf(c.id); return i < 0 ? rank.length : i; };
    list.sort((a, b) => at(a) - at(b));
  }
  return out;
}
const RULE_WORDS = { in: "in", notIn: "never in", on: "on", first: "first in", last: "last in", before: "before",
  after: "after", notAdjacent: "never next to" };
const placeText = p => {
  if (!p) return "";
  const out = Object.entries(p).filter(([k]) => k !== "gate" && k !== "otherwise")
    .map(([k, v]) => `${RULE_WORDS[k] || k} ${[].concat(v).join(" or ")}`);
  if (p.otherwise) out.push("otherwise " + placeText(p.otherwise));
  return out.join(" · ");
};
const countText = c => [].concat(c || []).map(x => {
  const n = x.min != null && x.max != null ? (x.min === x.max ? `${x.min}` : `${x.min} to ${x.max}`)
          : x.max != null ? `at most ${x.max}` : `at least ${x.min}`;
  return `${n}${x.of ? " " + x.of : ""} per ${x.per}`;
}).join(" · ");
const gatesOf = (...fs) => [...new Set(fs.flatMap(f => [].concat(f || []).flatMap(x => [].concat((x && x.gate) || []))))];
const rulesLines = c => {
  const L = [];
  if (c.place) L.push(["where", placeText(c.place), gatesOf(c.place)]);
  if (c.count) L.push(["how many", countText(c.count), gatesOf(c.count)]);
  if (c.never && c.never.length) L.push(["never", c.never.join(" · "), []]);
  return L;
};
function componentRow(c) {
  const notes = [];
  if (c.summary) notes.push(`<b>IS</b>: ${esc(c.summary)}`);
  /* the summary is one sentence; the rules it used to carry are place, count and never */
  for (const [k, v, g] of rulesLines(c)) notes.push(`<b>${esc(k.toUpperCase())}</b>: ${esc(v)}${g.length ? " (" + esc(g.join(" ")) + ")" : ""}`);
  if (c.element) notes.push(`<b>ELEMENT</b>: ${esc(c.element)}`);
  const behIds = ((window.AODS_MANIFEST || {}).behavior || {}).ids || {};
  for (const it of [].concat(c.a11y || [])) {
    if (!it || typeof it !== "object") continue;
    const kind = ["check", "behavior", "app", "review"].find(k => k in it) || "?";
    const text = kind === "behavior" && behIds[it[kind]] ? `${it[kind]}: ${behIds[it[kind]].text}` : String(it[kind]);
    notes.push(`<b>A11Y ${esc(kind.toUpperCase())}</b>: ${esc(text)} (${esc([].concat(it.wcag || []).join(" "))})`);
  }
  if (c.ground)  notes.push(`<b>GROUND</b>: ${[].concat(c.ground).join(" · ")}`);
  if (c.states && c.states.length) notes.push(`<b>STATES</b>: ${esc(c.states.join(" · "))}`);
  /* a pattern is {id, rule} - printing the object printed "[object Object]" */
  if (c.patterns) [].concat(c.patterns).forEach(pt => notes.push(`<b>PATTERN</b>: ${pt && typeof pt === "object" ? `${esc(pt.id)}: ${esc(pt.rule)}` : esc(pt)}`));
  /* picks: which value of a prop, and when. No record fills it yet; it renders the day one does. */
  for (const [prop, spec] of Object.entries(c.picks || {})) {
    const when = Object.entries(spec || {}).filter(([k]) => k !== "test").map(([v, w]) => `${esc(v)}: ${esc(w)}`);
    notes.push(`<b>PICK ${esc(prop)}</b>: ${spec && spec.test ? esc(spec.test) : ""}${when.length ? `<span class="g-used">${when.join("  ·  ")}</span>` : ""}`);
  }
  if (c.tokens)  notes.push(`<b>TOKENS</b>: binds ${Array.isArray(c.tokens) ? c.tokens.length : Object.keys(c.tokens).length} c-tier tokens`);

  let demo = "";
  if (S[c.id]) demo = `<div class="g-demo">${S[c.id]}</div>`;

  let props = "";
  if (c.props && Object.keys(c.props).length) {
    props = `<table class="g-props"><tbody>` + Object.entries(c.props).map(([k, v]) =>
      `<tr><th>${esc(k)}</th><td>${esc([].concat(v).join("  ·  "))}</td></tr>`).join("") + `</tbody></table>`;
  }
  return row(c.id, `.${c.class}`, demo + props, c.class ? `.${c.class}` : "", notes);
}

function pageComponents(main) {
  const comps = Object.values(M.components).filter(c => c.family !== CONV_FAMILY);
  const head = opener("COMPONENTS", `${comps.length} components`, [
    "Each entry is the stylesheet speaking for itself: the modifiers and attributes are what you write, the states are what the browser applies. Where a live specimen exists it is real markup from the reference page wearing pds-components.css, not a picture.",
    "They are grouped by family: named for the end the user has in mind, not for how the component is built."
  ]);
  /* opener() escapes its bodies, which printed this link as markup; the one line that carries a link is built here */
  main.append(head);
  for (const [fam, list] of familyGroups(comps)) {
    if (!list.length) continue;
    const s = opener(String(fam).toUpperCase(), `${gloss(fam) || fam} · ${list.length} component${list.length === 1 ? "" : "s"}`, null);
    const wrap = el("div", "g-rows");
    for (const c of list) wrap.append(componentRow(c));
    s.append(wrap); main.append(s);
  }
}

/* ================= RULES ================= */
function pageRules(main) {
  const all = (M.laws && M.laws.laws) || [];
  main.append(opener("LAWS", raw(`${counted(all.length)} laws in ${counted(((M.laws && M.laws.topics) || []).length)} sections`), [
    "One sentence each, grouped by kind, then by section of RULES.md, with the reason a reader can see. The label is the law's number. pds-lint.py checks the ones a machine can see on a page."
  ]));
  const KINDS = [["structural", "STRUCTURAL", "Setup, tokens, structure and accessibility. Both themes keep these."],
                 ["look", "LOOK", "How the Story theme looks, and where the Snacks theme departs from it."]];
  for (const [kind, title, gloss] of KINDS) {
    const of = all.filter(l => l.kind === kind);
    main.append(opener(title, raw(`${counted(of.length)} laws`), gloss));
    for (const t of (M.laws && M.laws.topics) || []) {
      const list = of.filter(l => l.topic === t.id);
      if (!list.length) continue;
      const sec = opener(`${title} · ${t.id.toUpperCase()}`, t.gloss, null);
      if (t.since) sec.setAttribute("data-since", t.since);
      const rl = el("div", "g-rows");
      for (const l of list) {
        const pair = el("div", "g-pair");
        if (l.ok)  { const c = el("div", "g-case", `<p class="g-kicker">passes</p><pre>${esc(l.ok)}</pre>`); c.setAttribute("data-case", "ok");  pair.append(c); }
        if (l.bad) { const c = el("div", "g-case", `<p class="g-kicker">fails</p><pre>${esc(l.bad)}</pre>`);  c.setAttribute("data-case", "bad"); pair.append(c); }
        rl.append(lawRow(l, row(lawGate(l), l.kind, lawText(l) + (l.why ? `<p class="g-why"><b>Why</b> ${esc(l.why)}</p>` : "") + (pair.children.length ? pair.outerHTML : ""), null, null)));
      }
      sec.append(rl); main.append(sec);
    }
  }

  const su = M.surface;
  if (su) {
  const sf = opener("THE SURFACE CONTRACT", `${su.attribute}="${[].concat(su.values).join("|")}"`, su.note || null);
  sf.append(rows([
    row("dark-capable", `${su.darkCapable.length} components`, `<p class="g-note" style="margin:0">${esc(su.darkCapable.join(" · "))}</p>`, null, null),
    row("light-only",   `${su.lightOnly.length} components`,   `<p class="g-note" style="margin:0">${esc([].concat(su.lightOnly).join(" · "))}</p>`, null,
      ["<b>WHY</b>: these keep their light values inside a dark scope; the build pins them so a surrounding dark surface cannot reach them."]),
    su.partial ? row("partial", `${Object.keys(su.partial).length} components`, `<p class="g-note" style="margin:0">${esc(Object.keys(su.partial).join(" · "))}</p>`, null,
      ["<b>WHY</b>: only the label or help text flips; the control itself does not."]) : null
  ]));
  main.append(sf);
  }

  const li = opener("LINT", raw(`${counted((M.lint.checks || []).length)} checks`), "What pds-lint.py checks on every portfolio page.");
  const lw = el("div", "g-rows");
  for (const c of M.lint.checks || []) lw.append(row(c.id, null, `<p class="g-body" style="margin:0">${esc(c.label)}</p>`, null, null));
  li.append(lw); main.append(li);
}

/* Read back what the browser actually computed for each ramp specimen. This is the only
   honest source for weight and tracking; aods.css sets those on the ROLE rule
   (.aods-text[data-role^="ui"] etc.), so they are not per-step tokens to look up. */
function resolveSpecimens() {
  for (const slot of document.querySelectorAll("[data-resolve]")) {
    const rowEl = slot.closest(".g-row");
    const spec  = rowEl && rowEl.querySelector(".g-specimen .aods-text");
    if (!spec) { slot.remove(); continue; }
    const c = getComputedStyle(spec);
    const face = esc(c.fontFamily.split(",")[0].replace(/["']/g, "").replace(/ [a-z]+$/, ""));   // a theme face is named "<Family> <theme id>"; show the family
    let out = `<b>RESOLVED</b>: size ${esc(c.fontSize)} · line-height ${esc(c.lineHeight)} · ${face}`;
    if (SHOW_WEIGHT_TRACKING) {
      const track = c.letterSpacing === "normal" ? "none" : c.letterSpacing;
      out += ` · weight ${esc(c.fontWeight)} · tracking ${esc(track)}`;
    }
    slot.innerHTML = out;
  }
}


/* ================= MOTION ================= */
function pageMotion(main) {
  const mo = M.motion;
  if (!mo) { main.append(opener("MOTION", "No motion data in this build", null)); return; }
  const laws = lawsOf("motion");
  main.append(opener("MOTION", "Two durations, and what they move", [
    laws.map(l => l.law).join(" "),
    "Everything below is read out of the shipped stylesheet: " + mo.moves.length + " transitions in " + mo.noPreferenceBlocks +
    " no-preference blocks, " + mo.animations + " animations and " + mo.reducedMotionBlocks + " reduced-motion block. Press a " +
    "duration to play it. Nothing on this page moves until you ask it to, and if your system asks for reduced motion the controls stay still."
  ]));
  const ds = opener("DURATION", "--pds-s-duration-*", [
    "One number per kind of move: a hover answers fast. A tip opening is a little slower because its height is changing under the text."
  ]);
  ds.append(rows(Object.entries(mo.durations).map(([name, val]) => {
    const n = parseFloat(val) * (/ms$/.test(val) ? 1 : 1000) || 0;
    return row(name, val,
      `<div class="g-bar-viz" style="width:${Math.max(2, (n / 400) * 100)}%"></div>` +
      `<button type="button" class="g-play" data-play="dur" data-ms="${n}">Play</button>`,
      "--pds-s-duration-" + name + "   →   " + val, null);
  })));
  main.append(ds);
  const ws = opener("WHAT MOVES", raw(`${counted(mo.moves.length)} transitions`), [
    "Each one is a hover or an open, written inside prefers-reduced-motion: no-preference, so it only exists for a reader who has not asked for less. Hover a live specimen to see it."
  ]);
  const owner = sel => (sel.match(/\.pds-([a-z0-9]+)/) || [])[1];
  ws.append(rows(mo.moves.map(m => {
    const id = owner(m.selector);
    return row(m.property, m.duration.replace("--pds-s-duration-", ""), S[id] ? `<div class="g-demo">${S[id]}</div>` : "",
      `${m.selector} { transition: ${m.property} var(${m.duration}) }`, [id ? `<b>COMPONENT</b>: ${esc(id)}` : null]);
  })));
  main.append(ws);
  const rs = opener("REDUCED MOTION", "The one thing that is not optional", [
    "prefers-reduced-motion: reduce stops all of it: inside a PDS page every transition and animation is set to none and scrolling jumps. A reader who has asked their system for less motion has told you something about how they read, and the system does not argue."
  ]);
  rs.append(rows([row("your setting", null, `<b class="g-num" id="g-rm">reading</b>`, "@media (prefers-reduced-motion: reduce) { " + mo.reduce + " }",
    ["Read live from this browser. If it says <b>reduce</b>, every control on this page is inert and that is the correct behavior, not a bug."])]));
  main.append(rs);
  wireMotion();
}

/* the demonstrations. One listener, delegated, and a hard stop when the user wants less motion. */
function wireMotion() {
  const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const badge = document.getElementById("g-rm");
  if (badge) badge.textContent = REDUCED ? "reduce" : "no preference";
  /* inert under reduced motion is disabled, said in the markup and not only in the look */
  if (REDUCED) document.querySelectorAll(".g-play").forEach(b => { b.disabled = true; b.title = "Off: your system asks for reduced motion"; });
  /* plot each cubic-bezier as a curve so it can be read without playing it */
  document.querySelectorAll(".g-ease-plot path[data-curve]").forEach(pth => {
    const m = /cubic-bezier\(([^)]+)\)/.exec(pth.getAttribute("data-curve"));
    if (!m) return;
    const [x1, y1, x2, y2] = m[1].split(",").map(v => parseFloat(v));
    pth.setAttribute("d", `M0 100 C ${x1 * 100} ${100 - y1 * 100}, ${x2 * 100} ${100 - y2 * 100}, 100 0`);
  });
  document.addEventListener("click", ev => {
    const b = ev.target.closest(".g-play"); if (!b) return;
    if (REDUCED) return;                       /* asked for less motion: the control does nothing */
    const rowEl = b.closest(".g-specimen");
    const kind = b.getAttribute("data-play");
    if (kind === "ease") {
      const dot = rowEl.querySelector(".g-ease-dot");
      dot.style.transition = "none"; dot.style.transform = "translateX(0)";
      void dot.offsetWidth;
      const track = dot.parentElement;
      const travel = Math.max(0, track.clientWidth - dot.offsetWidth - 8);
      dot.style.transition = `transform 900ms ${dot.getAttribute("data-ease")}`;
      dot.style.transform = `translateX(${travel}px)`;
    } else if (kind === "dur") {
      const ms = Math.min(parseFloat(b.getAttribute("data-ms")) || 200, 1200);
      const bar = rowEl.querySelector(".g-bar-viz");
      bar.style.transition = "none"; bar.style.opacity = ".25";
      void bar.offsetWidth;
      bar.style.transition = `opacity ${ms}ms var(--c-page-motion-ease, linear)`;
      bar.style.opacity = "1";
    } else if (kind === "kf") {
      const box = rowEl.querySelector(".g-kf-box");
      box.style.animation = "none"; void box.offsetWidth;
      box.style.animation = `${b.getAttribute("data-kf")} 700ms var(--c-page-motion-ease-enter, ease) both`;
    }
  });
}

/* ---------- boot ---------- */
/* manifest.laws, one topic at a time: each law one sentence, labeled with the gate that checks it. */
const lawsOf = (...topics) => ((M.laws && M.laws.laws) || []).filter(l => topics.includes(l.area || l.topic));
const lawGate = l => [].concat(l.gate || []).join(" ") || "unchecked";
const lawText = l => `<p class="g-body" style="margin:0">${esc(l.plain || l.law)}</p>` + (l.plain ? `<details class="g-lawtext"><summary>RULES.md wording</summary><p class="g-note">${esc(l.law)}</p></details>` : "");
const lawRows = list => rows(list.map(l =>
  row(lawGate(l), null, lawText(l) + `${l.unchecked ? `<p class="g-note">Unchecked: ${esc(l.unchecked)}</p>` : ""}${l.why ? `<p class="g-why"><b>Why</b> ${esc(l.why)}</p>` : ""}`, null, null)));

function layNum(v) { const n = parseFloat(v); return isNaN(n) ? null : n; }

function pageLayout(main) {
  const L = M.layout || {};
  const laws = lawsOf("layout", "chrome");
  const lo = opener("THE LAWS", "What a page is made of", null);
  lo.append(lawRows(laws)); main.append(lo);
  const gr = opener("GROUNDS", `${(L.grounds || []).length} grounds a band can take`, [
    "A page is a stack of full-bleed bands. The band's ground is its attribute. Everything inside reads the ink that ground decides. The loud and bright bands are rule 20c's exception: the Snacks theme only, at most one per page."
  ]);
  gr.append(rows((L.grounds || []).map(g => row(g.id, g.attr,
    `<div class="g-duo"><div style="background:var(${g.token});color:${inkOn(g.puddn)}"><span>${esc(g.puddn)}</span></div><div style="background:${esc(g.snacks)};color:${inkOn(g.snacks)}"><span>${esc(g.snacks)}</span></div></div>`,
    g.token, ["<b>LEFT</b> Story, <b>RIGHT</b> Snacks"]))));
  main.append(gr);
  const E = L.edges || {};
  const ed = opener("SLANTED EDGES", "A tapered divider tops every band", [E.note ? "From " + E.source + ": " + E.note + "." : "", E.deterministic || ""].filter(Boolean));
  ed.append(rows((E.colors || []).map(c => row(c, c === "accent" ? "the default" : `data-color="${c}"`,
    `<section class="pds-band pds-band--slant${c === "deep" || c === "light" ? " pds-band--r" : ""}" style="padding:0;min-height:var(--pds-s-space-96)"><div class="pds-edge"${c === "accent" ? "" : ` data-color="${c}"`} aria-hidden="true"></div></section>`,
    `.pds-edge${c === "accent" ? "" : `[data-color="${c}"]`}`, null))));
  main.append(ed);
  const me = opener("MEASURES AND GUTTERS", `${(L.measures || []).length} widths and pads`, [
    "How wide content may grow, how far it sits from the window's edge, and how tall a band's padding and slant are." + (L.phoneBreakpoint ? " Under " + L.phoneBreakpoint + " the phone values apply." : "")
  ]);
  me.append(rows((L.measures || []).map(m => row(m.token.replace("--pds-s-", ""), m.puddn + (m.snacks !== m.puddn ? " · Snacks " + m.snacks : "") + (m.phone ? " · phone " + m.phone : ""),
    /px$/.test(m.puddn) ? `<div class="g-bar-viz" style="width:min(100%, var(${m.token}))"></div>` : "", m.token, null))));
  main.append(me);
  const ch = opener("THE CHROME", "One header, one footer, stamped", [
    "Every page carries the same header and site-map footer, stamped from " + (L.chrome || {}).header + " and " + (L.chrome || {}).footer + " by apply-chrome.py and never edited by hand. Their faces are pinned. Their colors come from " + ((L.chrome || {}).tokens || []).length + " chrome tokens."
  ]);
  ch.append(rows(["gh", "gf"].filter(id => S[id]).map(id => row(id, "." + M.components[id].class, `<div class="g-demo">${S[id]}</div>`, "." + M.components[id].class, [`<b>IS</b>: ${esc(M.components[id].summary)}`]))));
  main.append(ch);
}

function layWidthDemo(variant) {
  const cols = variant === "hug-left"  ? "max-content minmax(0, 1fr)"
             : variant === "hug-right" ? "minmax(0, 1fr) max-content"
             : "minmax(0, 1fr) minmax(0, 1fr)";
  const a = variant === "hug-left" ? "hug" : "fill";
  const b = variant === "hug-right" ? "hug" : "fill";
  return `<div class="g-lay-row" data-variant="${variant}" style="grid-template-columns:${cols}">`
       + `<div class="g-lay-cell" data-w="${a}"><span>${a}</span></div>`
       + `<div class="g-lay-cell" data-w="${b}"><span>${b}</span></div></div>`
       + `<p class="g-lay-read"></p>`;
}

function layTruncDemo() {
  const u = "https://example.com/programs/modernization/2026/appendix-c/attachment-17-final.pdf";
  return `<div class="g-lay-trunc"><p class="g-lay-wrap">${esc(u)}</p>`
       + `<p class="g-lay-clip">${esc(u)}</p></div><p class="g-lay-read" data-trunc="1"></p>`;
}

function layMeasure() {
  const run = () => {
    document.querySelectorAll(".g-lay-row").forEach(g => {
      const k = [...g.children], out = g.parentElement.querySelector(".g-lay-read:not([data-trunc])");
      if (!out || k.length < 2) return;
      const w = n => Math.round(n.getBoundingClientRect().width);
      out.textContent = `${k[0].dataset.w} ${w(k[0])} · ${k[1].dataset.w} ${w(k[1])} · row ${w(g)}`;
    });
    document.querySelectorAll(".g-lay-trunc").forEach(d => {
      const clip = d.querySelector(".g-lay-clip"), wrap = d.querySelector(".g-lay-wrap");
      const out = d.parentElement.querySelector('.g-lay-read[data-trunc]');
      if (!out || !clip || !wrap) return;
      const box = Math.round(clip.getBoundingClientRect().width);
      const lh = parseFloat(getComputedStyle(wrap).lineHeight) || 22;
      out.textContent = `wrapping ${Math.round(wrap.getBoundingClientRect().height / lh)} lines`
        + ` · truncating 1 line · ink ${clip.scrollWidth} in a box of ${box}`
        + (clip.scrollWidth > Math.ceil(box) ? " · CLIPPED" : "");
    });
  };
  addEventListener("resize", run); run();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
}

/* ================= LAYERS ================= */
const RENDER = { cover: pageCover, typography: pageTypography, color: pageColor, space: pageSpace, layout: pageLayout, motion: pageMotion, components: pageComponents, rules: pageRules };
document.addEventListener("DOMContentLoaded", () => {
  const which = document.body.dataset.guide;
  var _mast = document.body.querySelector(":scope > .aods-header");
  if (_mast) _mast.insertAdjacentElement("afterend", bar()); else document.body.prepend(bar());
  const main = $("#g-main");
  if (main && RENDER[which]) {
    if (which !== "cover") { const w = el("div", "g-wrap"); main.append(w); RENDER[which](w); }
    else RENDER[which](main);
  }
  document.body.append(foot());
  resolveSpecimens();
  document.title = `${(PAGES.find(p => p[0] === (location.pathname.split("/").pop() || "index.html")) || [,"Guide"])[1]} · ${M.name} style guide`;
});
})();
