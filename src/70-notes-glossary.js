  var nUI = { q: "", kind: "all" };
  function noteTarget(k) {
    var kind = k.slice(0, 1), id = k.slice(2);
    if (kind === "p" && P[id]) return { kind: "Player", name: P[id].name, href: "p-" + id, sub: (S[P[id].sid] || {}).short || "" };
    if (kind === "t" && S[id]) return { kind: "JUCO", name: S[id].name, href: "t-" + id, sub: S[id].state };
    if (kind === "x" && FOUR_BY_ID[id]) return { kind: "Four-year", name: FOUR_BY_ID[id].name, href: "x-" + id, sub: FOUR_BY_ID[id].div };
    return { kind: "Other", name: k, href: null, sub: "" };
  }
  function pageNotes() {
    setNav("notes"); document.title = "Notes | " + SITE;
    var all = allNotes(), q = nUI.q.toLowerCase();
    var rows = Object.keys(all).map(function (k) { var t = noteTarget(k); return { k: k, t: t, text: all[k], at: noteAt(k) }; })
      .filter(function (r) { return (nUI.kind === "all" || r.t.kind === nUI.kind) && (!q || (r.t.name + " " + r.t.sub + " " + r.text).toLowerCase().indexOf(q) >= 0); });
    var cols = [
      { k: "_kind", l: "Type", t: "Player, JUCO or four-year school", cls: "l", v: function (r) { return r.t.kind; }, asc: true },
      { k: "_name", l: "Name", t: "Who or what the note is about", cls: "l", v: function (r) { return r.t.name; }, cell: function (r) { return r.t.href ? link(r.t.href, r.t.name) : r.t.name; }, asc: true },
      { k: "_sub", l: "Team / Level", t: "Player's JUCO, JUCO state, or four-year level", cls: "l", v: function (r) { return r.t.sub; }, asc: true },
      { k: "_text", l: "Note", t: "Note text", cls: "l ntext", nosort: true, v: function (r) { return r.text; }, cell: function (r) { return h("span", { class: "ntext" }, r.text); } },
      { k: "_at", l: "Edited", t: "Last edited (and by whom, when signed in)", cls: "l", v: function (r) { return r.at; }, asc: false }];
    var nLocal = Object.keys(LOCAL_NOTES).length;
    var search = h("input", { type: "search", class: "q", placeholder: "Search notes", value: nUI.q });
    search.addEventListener("input", function () { nUI.q = search.value; var pos = search.selectionStart; render(); var el = document.querySelector(".pagehead input.q"); if (el) { el.focus(); el.setSelectionRange(pos, pos); } });
    return [crumbs([["Home", "home"], ["Notes"]]),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Notes"),
        h("p", { class: "lede" }, CLOUD.on ? "Every note in one place, shared with every Cleary coach. Add notes from any player page, team page, or Where They Go school page." : "Every note in one place. Add notes from any player page, team page, or Where They Go school page. Signed out, notes are saved only in this browser; sign in with your Cleary PDP login (top right) to share them with the staff."),
        h("div", { class: "filters" }, search,
          h("div", { class: "chips" }, ["all", "Player", "JUCO", "Four-year"].map(function (x) { return h("button", { class: "chip", type: "button", "aria-pressed": nUI.kind === x ? "true" : "false", onclick: function () { nUI.kind = x; render(); } }, x === "all" ? "All" : x === "JUCO" ? "JUCOs" : x + "s"); })),
          nLocal && !CLOUD.on ? h("span", { class: "unq" }, nLocal + (nLocal === 1 ? " edit is" : " edits are") + " only in this browser. Sign in (top right) and use Upload them to share.") : null))),
      rows.length ? table({ id: "notes", title: rows.length + (rows.length === 1 ? " Note" : " Notes"), cols: cols, rows: rows, sort: { k: "_at", dir: -1 }, file: "juco-notes" })
        : h("p", { class: "unq" }, Object.keys(all).length ? "No notes match." : "No notes yet. Open a player or team and type in the Notes box.")];
  }
  function whereBox(jid) {
    var d = xSummary(jid, "D1"), n = xSummary(jid, "NAIA"), a = xSummary(jid, "all");
    return h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "Where They Go")),
      h("p", null, tierTag(jid, true), " · ", LVS.map(function (L, i) { var q = xSummary(jid, L); return [i ? " · " : "", L + ": ", h("b", null, q.n3), " (" + q.n + ")"]; }), " in the last three seasons (since " + XF.first + ") ", link("w-" + jid, "See every player")),
      a.top.length ? h("p", { class: "dests" }, a.top.slice(0, 10).map(function (id) { return d1Tag(id, a.dest[id], jid); })) : null);
  }

  function pageGlossary() {
    setNav("glossary"); document.title = "Glossary | " + SITE;
    var dl = h("dl", { class: "glossary" });
    BAT.concat(PIT).forEach(function (c) { add(dl, [h("dt", null, c.l), h("dd", null, c.t)]); });
    return [crumbs([["Home", "home"], ["Glossary"]]), h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Glossary & Methods"), badgeLegend())),
      h("div", { class: "grid2" },
        h("section", { class: "infobox" }, h("h3", null, "Freshman composite score"),
          h("ul", null,
            h("li", null, "Each stat is turned into a percentile against every qualified freshman in all five states, then weighted and scaled to 0-100."),
            h("li", null, "Hitters (min. 25 AB): OPS 40%, walks per strikeout 25%, ISO 20%, batting average 15%."),
            h("li", null, "Pitchers (min. 10 IP): ERA 35%, innings 25%, strikeouts per 9 IP 20%, walks per 9 IP 12% (fewer is better), BAA 8% (lower is better)."),
            h("li", null, "Ranks within a division, state or all five states sort that same score."))),
        h("section", { class: "infobox" }, h("h3", null, "Data notes"),
          h("ul", null,
            h("li", null, "Freshmen only (FR and redshirt FR), 2025-26 season."),
            h("li", null, "The Major filter on the Players page groups similar majors. A player with two listed majors can appear in both groups, and \"(planned)\" majors are included."),
            h("li", null, "Rate stats are recomputed from counting stats. BAA* is estimated as H / (H + outs recorded) because at-bats against aren't published."),
            h("li", null, "Stats: NJCAA Region XII and Region 24 stats pages, via The Baseball Cube. Ohio records: OCCAC standings. Divisions: MCCAA and OCCAC. Illinois and Wisconsin stats, class years, records and divisions: The Baseball Cube team and region pages for NJCAA Regions 4, 13 and 24."),
            h("li", null, "Roster details (position, B/T, high school, hometown) are filled for Delta, Henry Ford, Jackson and Mid Michigan; elsewhere they're blank until added. Illinois and Wisconsin players were filled in from each school's own roster page on November 14, 2026 (position, B/T, hometown, high school, and major where listed), with The Baseball Cube as the fallback.")))),
      h("section", { class: "section", style: "margin-top:20px" }, h("div", { class: "sechead" }, h("h2", null, "Stat definitions")), dl)];
  }

  function notFound() { setNav(""); return [h("h1", null, "Page not found"), h("p", null, link("home", "Back to the home page"))]; }

