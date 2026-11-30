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
        h("section", { class: "infobox" }, h("h3", null, "Projector"),
          h("ul", null,
            h("li", null, "Projects a freshman's 2025-26 line to the four-year level (NAIA, D1, D2 or D3), using about 1,200 JUCO transfers from these five states, 2017-2026, who played on both sides."),
            h("li", null, "Hitters: four-year OPS+ from JUCO OPS+. Pitchers: four-year ERA+ from JUCO K-BB%. OPS+ and ERA+ are measured against the conference: 100 is average, and higher is better."),
            h("li", null, "Ranges come from how far past transfers actually landed from their projections. Comps are the 10 past transfers with the closest lines."),
            h("li", null, "Each projection's Details page has a Show the math button. The full method, a worked example and the accuracy test are on the ", link("research", "Research"), " page."))),
        h("section", { class: "infobox" }, h("h3", null, "Reading OPS+, ERA+ and K-BB%"),
          h("ul", null,
            h("li", null, h("b", null, "OPS+: "), "a hitter's OPS compared with his league or conference that season. 100 is average; 120 is 20% better; 85 is 15% worse. It puts hitters from high- and low-scoring leagues on the same scale."),
            h("li", null, h("b", null, "ERA+: "), "league ERA divided by his ERA, times 100. 100 is average and higher is better, so 125 means his ERA was 20% lower than the league's."),
            h("li", null, h("b", null, "K-BB%: "), "strikeouts minus walks, as a share of batters faced. The best single JUCO pitching number for what a pitcher does next."),
            h("li", null, h("b", null, "Regular: "), "60%+ of a lineup spot's at-bats, or 8%+ of team innings, in either of a player's first two four-year seasons."),
            h("li", null, h("b", null, "Colors: "), plusTag(118, "h"), " 110 and up, ", plusTag(100, "h"), " 90-109, ", plusTag(82, "h"), " under 90."))),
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
  // ---------- commitments page ----------
  var cUI = { lv: "all", state: "all", q: "" };
  function commitLevel(name) { var f = fourOf(name); return f ? f.div : "Other"; }
  function pageCommits() {
    setNav("commits"); document.title = "Commitments | " + SITE;
    var all = players.filter(function (p) { return commitOf(p); }).map(function (p) {
      var c = commitOf(p), f = fourOf(c), m = CLOUD.on ? ((CLOUD.cmeta || {})[p.id] || {}) : {};
      var sc = Math.max((B[p.id] && B[p.id].score != null) ? B[p.id].score : -1, (PI[p.id] && PI[p.id].score != null) ? PI[p.id].score : -1);
      return { p: p, c: c, f: f, lv: f ? f.div : "Other", at: String(m.at || "").slice(0, 10), by: m.by || "", sc: sc };
    });
    var q = cUI.q.trim().toLowerCase();
    var rows = all.filter(function (r) {
      return (cUI.lv === "all" || r.lv === cUI.lv) && (cUI.state === "all" || S[r.p.sid].state === cUI.state) &&
        (!q || (r.p.name + " " + r.c + " " + S[r.p.sid].name).toLowerCase().indexOf(q) >= 0);
    });
    var byLv = {}; all.forEach(function (r) { byLv[r.lv] = (byLv[r.lv] || 0) + 1; });
    var bySchool = {}; rows.forEach(function (r) { (bySchool[r.c] = bySchool[r.c] || []).push(r); });
    var schoolsTop = Object.keys(bySchool).sort(function (a, b) { return bySchool[b].length - bySchool[a].length || a.localeCompare(b); });
    var cols = [C.fname, C.school,
      { k: "_nj", l: "JUCO Div", t: "NJCAA division", cls: "l", v: function (r) { return njdOf(r.p.sid) || "?"; }, cell: function (r) { return njdTag(r.p.sid); }, asc: true },
      C.pos, C.cls,
      { k: "_to", l: "Committed to", t: "Four-year school", cls: "l", v: function (r) { return r.c; }, cell: function (r) { return commitTag(r.c); }, asc: true },
      { k: "_lv", l: "Level", t: "D1, D2, D3, NAIA or other", cls: "l", v: function (r) { return r.lv; }, asc: true },
      { k: "_sc", l: "Score", t: "Best freshman score (hitting or pitching)", v: function (r) { return r.sc < 0 ? "" : r.sc.toFixed(1); }, sortv: function (r) { return r.sc; } },
      C.home];
    if (CLOUD.on) cols.push({ k: "_at", l: "Added", t: "When it was entered and by whom", cls: "l", v: function (r) { return r.at + (r.by ? " · " + r.by : ""); }, sortv: function (r) { return r.at; } });
    var search = h("input", { type: "search", class: "q", placeholder: "Search player, school or JUCO", value: cUI.q });
    search.addEventListener("input", function () { cUI.q = search.value; var pos = search.selectionStart; render(); var el = document.querySelector(".pagehead input.q"); if (el) { el.focus(); el.setSelectionRange(pos, pos); } });
    var lvs = ["all", "D1", "D2", "D3", "NAIA", "Other"];
    return [crumbs([["Home", "home"], ["Commitments"]]),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Commitments"),
        h("p", { class: "lede" }, all.length + " of " + players.length + " freshmen have a commitment on file. " + (CLOUD.on ? "Shared with every Cleary coach; add or change one from any player's page." : "Sign in (top right) to see the staff's shared commitments; add one from any player's page.")),
        h("dl", { class: "summary" }, ["D1", "D2", "D3", "NAIA", "Other"].map(function (L) { return h("div", null, h("dt", null, L), h("dd", null, byLv[L] || 0)); })),
        h("div", { class: "filters" }, search,
          h("div", { class: "chips" }, lvs.map(function (x) { return h("button", { class: "chip", type: "button", "aria-pressed": cUI.lv === x ? "true" : "false", onclick: function () { cUI.lv = x; render(); } }, x === "all" ? "All levels" : x); })),
          h("label", { for: "c-state" }, " JUCO state "), h("select", { id: "c-state", onchange: function (e) { cUI.state = e.target.value; render(); } }, [["all", "All"]].concat(STATES.map(function (x) { return [x, x]; })).map(function (o) { return h("option", { value: o[0], selected: cUI.state === o[0] }, o[1]); }))))),
      rows.length ? table({ id: "commits", title: rows.length + (rows.length === 1 ? " Committed Player" : " Committed Players"), cols: cols, rows: rows, sort: CLOUD.on ? { k: "_at", dir: -1 } : { k: "_to", dir: 1 }, file: "juco-commitments" })
        : h("p", { class: "unq" }, all.length ? "No commitments match." : "No commitments yet. Open a player and use Add commitment."),
      schoolsTop.length ? h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "By school"), h("span", { class: "note" }, "Where these freshmen are headed")),
        h("div", { class: "bysch" }, schoolsTop.map(function (c) {
          return h("div", { class: "byrow" }, commitTag(c), h("b", null, " " + bySchool[c].length), h("span", { class: "dsub" }, bySchool[c].map(function (r) { return r.p.name; }).join(", ")));
        }))) : null];
  }
