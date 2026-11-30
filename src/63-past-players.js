  // ---------- past players: every JUCO -> four-year transfer, searchable, with a profile page ----------
  // Built from transfers.js (everyone who moved, 2017-2027) plus translation.js (stat lines for players who played on both sides).
  // Profile route: #pp-<name slug>~<juco id>~<four-year id>
  function ppKey(name, jid, fid) { return slug(name) + "~" + jid + "~" + fid; }
  var PAST = [], PAST_BY = {};
  (function () {
    function get(name, jid, fid, yr, lv) {
      var k = ppKey(name, jid, fid), e = PAST_BY[k];
      if (!e) { e = PAST_BY[k] = { key: k, name: name, j: jid, f: fid, yr: yr, lv: lv, h: null, p: null }; PAST.push(e); }
      if (yr && (!e.yr || yr < e.yr)) e.yr = yr;
      return e;
    }
    XF.rows.forEach(function (x) { get(x[3], x[0], x[1], x[2], lvOf(x)); });
    TRH.forEach(function (r) { var e = PAST_BY[ppKey(r[20] || r[0], r[1], r[2])] || get(r[0], r[1], r[2], r[4], r[3]); e.h = r; if (!e.lv) e.lv = r[3]; });
    TRP.forEach(function (r) { var e = PAST_BY[ppKey(r[17] || r[0], r[1], r[2])] || get(r[0], r[1], r[2], r[4], r[3]); e.p = r; if (!e.lv) e.lv = r[3]; });
  })();
  function ppLink(e, text) { return link("pp-" + e.key, text || e.name); }
  function ppOfX(x) { return PAST_BY[ppKey(x[3], x[0], x[1])] || null; }
  function ppRole(e) { return e.h && e.p ? "Two-way" : e.h ? "Hitter" : e.p ? "Pitcher" : ""; }
  function ppJLine(e) { return e.h ? r3(e.h[8]) + "/" + r3(e.h[9]) + "/" + r3(e.h[10]) + ", " + e.h[7] + " PA" : e.p ? f2(e.p[7]) + " ERA, " + f1(e.p[6]) + " IP" : ""; }
  function ppFLine(e) { return e.h ? r3(e.h[15]) + " BA, " + r3(e.h[16]) + " OPS, " + e.h[14] + " PA" : e.p ? f2(e.p[12]) + " ERA, " + f1(e.p[11]) + " IP" : ""; }

  var ppUI = { q: "", lv: "all", j: "", f: "", stats: "stats", role: "all" };
  function pagePast() {
    setNav("where"); document.title = "Player Lookup | " + SITE;
    var q = ppUI.q.toLowerCase();
    var rows = PAST.filter(function (e) {
      var s = S[e.j], f = FOUR_BY_ID[e.f];
      return (ppUI.stats === "all" || (ppUI.stats === "stats" ? (e.h || e.p) : !(e.h || e.p))) && (ppUI.role === "all" || (ppUI.role === "h" ? e.h : e.p)) &&
        (ppUI.lv === "all" || e.lv === ppUI.lv) && (!ppUI.j || e.j === ppUI.j) && (!ppUI.f || e.f === ppUI.f) &&
        (!q || (e.name + " " + (s ? s.name + " " + s.short : e.j) + " " + (f ? f.name + " " + f.short : e.f)).toLowerCase().indexOf(q) >= 0);
    });
    var plus = function (e, i, k) { var r = e[k]; return r ? r[i] : null; };
    var cols = [
      { k: "_nm", l: "Player", t: "Click for his JUCO and four-year lines", cls: "l nm", v: function (e) { return e.name; }, cell: function (e) { return ppLink(e); }, sortv: function (e) { return lastName(e.name) + " " + e.name; }, asc: true },
      { k: "_role", l: "Role", t: "Hitter, pitcher, or two-way (blank: no stat line on both sides)", cls: "l", v: ppRole, asc: true },
      { k: "_j", l: "JUCO", t: "Junior college", cls: "l school", v: function (e) { return (S[e.j] || {}).name || e.j; }, cell: function (e) { var s = S[e.j]; return s ? [logo(s, "mini"), link("w-" + s.id, s.short)] : e.j; }, asc: true },
      { k: "_f", l: "Went to", t: "Four-year school", cls: "l", v: function (e) { return (FOUR_BY_ID[e.f] || {}).name || e.f; }, cell: function (e) { return d1Tag(e.f); }, asc: true },
      { k: "_lv", l: "Level", t: "D1, D2, D3 or NAIA", cls: "l", v: function (e) { return e.lv; }, asc: true },
      { k: "_y", l: "Season", t: "First season at the four-year school", v: function (e) { return e.yr; } },
      { k: "_jl", l: "JUCO line", t: "Whole JUCO career: BA/OBP/SLG and PA, or ERA and IP", cls: "l", nosort: true, v: ppJLine },
      { k: "_jp", l: "JUCO +", t: "JUCO OPS+ (hitters) or ERA+ (pitchers) against his league. 100 = average, higher is better", v: function (e) { return e.h ? e.h[11] : e.p ? e.p[10] : ""; }, cell: function (e) { return e.h ? plusTag(e.h[11], "h") : e.p ? plusTag(e.p[10], "p") : ""; } },
      { k: "_fl", l: "Four-year line", t: "First two four-year seasons combined", cls: "l", nosort: true, v: ppFLine },
      { k: "_fp", l: "4-yr +", t: "Four-year OPS+ or ERA+ against his conference. 100 = average, higher is better", v: function (e) { return e.h ? e.h[17] : e.p ? e.p[15] : ""; }, cell: function (e) { return e.h ? plusTag(e.h[17], "h") : e.p ? plusTag(e.p[15], "p") : h("span", { class: "unq" }, "—"); } },
      { k: "_rg", l: "Regular", t: "Became a regular in either of his first two seasons", cls: "l", v: function (e) { return (e.h && e.h[19]) || (e.p && e.p[16]) ? "Yes" : (e.h || e.p) ? "No" : ""; } }];
    var jOpts = Object.keys(PAST.reduce(function (a, e) { if (S[e.j]) a[e.j] = 1; return a; }, {})).sort(function (a, b) { return S[a].name.localeCompare(S[b].name); });
    var fOpts = Object.keys(PAST.reduce(function (a, e) { if (FOUR_BY_ID[e.f]) a[e.f] = 1; return a; }, {})).sort(function (a, b) { return FOUR_BY_ID[a].name.localeCompare(FOUR_BY_ID[b].name); });
    var search = h("input", { type: "search", class: "q", placeholder: "Search a player, JUCO or school", value: ppUI.q });
    search.addEventListener("input", function () { ppUI.q = search.value; var pos = search.selectionStart; render(); var el = document.querySelector(".pagehead input.q"); if (el) { el.focus(); el.setSelectionRange(pos, pos); } });
    var nStats = PAST.filter(function (e) { return e.h || e.p; }).length;
    return [crumbs([["Home", "home"], ["Where They Go", "where"], ["Player lookup"]]),
      tabs([["where", "Placements"], ["outcomes", "Transfer outcomes"], ["past", "Player lookup"]], "past"),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Past Player Lookup"),
        h("p", { class: "lede" }, "Every player who went from these junior colleges to a four-year program in the five states, " + XF.first + "-" + XF.last + ": " + PAST.length.toLocaleString() + " players, " + nStats.toLocaleString() + " of them with a stat line on both sides. Click a name for his JUCO line and OPS+ next to his four-year line, and to compare him with a current JUCO player. Past players also come up in the search box at the top of every page."),
        h("div", { class: "filters" }, search,
          h("div", { class: "chips", style: "margin:0" }, [["stats", "With stat lines"], ["all", "Everyone"], ["none", "No stat line"]].map(function (x) { return h("button", { class: "chip", type: "button", "aria-pressed": ppUI.stats === x[0] ? "true" : "false", onclick: function () { ppUI.stats = x[0]; render(); } }, x[1]); })),
          h("div", { class: "chips", style: "margin:0" }, [["all", "All"], ["h", "Hitters"], ["p", "Pitchers"]].map(function (x) { return h("button", { class: "chip", type: "button", "aria-pressed": ppUI.role === x[0] ? "true" : "false", onclick: function () { ppUI.role = x[0]; if (x[0] !== "all" && ppUI.stats === "none") ppUI.stats = "stats"; render(); } }, x[1]); }))),
        h("div", { class: "filters" },
          h("div", { class: "chips", style: "margin:0" }, ["all"].concat(LVS).map(function (x) { return h("button", { class: "chip", type: "button", "aria-pressed": ppUI.lv === x ? "true" : "false", onclick: function () { ppUI.lv = x; render(); } }, x === "all" ? "All levels" : x); })),
          h("label", { for: "pp-j" }, "JUCO "), h("select", { id: "pp-j", onchange: function (e) { ppUI.j = e.target.value; render(); } }, [h("option", { value: "" }, "All")].concat(jOpts.map(function (id) { return h("option", { value: id, selected: ppUI.j === id }, S[id].name); }))),
          h("label", { for: "pp-f" }, "Four-year "), h("select", { id: "pp-f", onchange: function (e) { ppUI.f = e.target.value; render(); } }, [h("option", { value: "" }, "All")].concat(fOpts.map(function (id) { return h("option", { value: id, selected: ppUI.f === id }, FOUR_BY_ID[id].name); }))),
          FOUR_BY_ID.cleary && ppUI.f !== "cleary" ? h("button", { class: "chip", type: "button", onclick: function () { ppUI.f = "cleary"; ppUI.stats = "all"; render(); } }, "Cleary's JUCO players") : null,
          (ppUI.q || ppUI.j || ppUI.f || ppUI.lv !== "all" || ppUI.role !== "all" || ppUI.stats !== "stats") ? h("button", { class: "chip", type: "button", onclick: function () { ppUI.q = ""; ppUI.j = ""; ppUI.f = ""; ppUI.lv = "all"; ppUI.role = "all"; ppUI.stats = "stats"; render(); } }, "Clear filters") : null))),
      rows.length ? table({ id: "past", title: rows.length.toLocaleString() + " Players", note: "JUCO + and 4-yr +: OPS+ for hitters, ERA+ for pitchers (100 = average). Hover a column for its meaning.", cols: cols, rows: rows, sort: { k: "_y", dir: -1 }, file: "past-juco-players" }) : h("p", { class: "unq" }, "No players match."),
      h("section", { class: "infobox" }, h("h3", null, "About this list"), h("ul", null,
        h("li", null, "Everyone here was found on a four-year roster with one of these JUCOs as his previous school, or matched by The Baseball Cube player ID (see ", link("where", "Where They Go"), ")."),
        h("li", null, "A stat line needs 60+ JUCO PA and 50+ four-year PA for hitters, or 15+ innings on both sides for pitchers. \"No stat line\" usually means he didn't play that much at one level, or his name didn't match on The Baseball Cube."),
        h("li", null, "The JUCO line is his whole JUCO career; the four-year line is his first two seasons there combined.")))];
  }

  // ---------- one past player ----------
  var ppCmp = { pick: "" };
  function pagePastOne(key) {
    var e = PAST_BY[key]; if (!e) return notFound();
    var s = S[e.j], f = FOUR_BY_ID[e.f];
    setNav("where"); document.title = e.name + " (" + (s ? s.short : e.j) + " to " + (f ? f.short : e.f) + ") | " + SITE;
    var out = [crumbs([["Home", "home"], ["Where They Go", "where"], ["Player lookup", "past"], [e.name]]),
      h("div", { class: "pagehead" }, s ? logo(s) : null, h("div", { class: "meta" }, h("h1", null, e.name),
        h("p", null, h("strong", null, "Route: "), s ? link("w-" + s.id, s.name) : e.j, " (" + (s ? s.div + ", " + s.state : "") + ") → ", f ? d1Tag(f.id) : e.f, f ? " " + f.name + " · " + f.div + " · " + f.conf : ""),
        h("p", null, h("strong", null, "First season at " + (f ? f.short : "the four-year school") + ": "), String(e.yr || "?"), e.h && e.h[5] || e.p && e.p[5] ? h("span", { class: "unq" }, " · his second four-year school") : null),
        h("p", null, h("a", { href: "https://www.google.com/search?q=" + encodeURIComponent('"' + e.name + '" baseball ' + (f ? f.name : "")), target: "_blank", rel: "noopener noreferrer" }, "Search Google"), " · ", link("past", "Back to Player lookup")),
        f ? h("div", { class: "teambar", style: "background:linear-gradient(90deg," + f.c1 + " 70%," + f.c2 + " 70%)" }) : null))];
    if (!e.h && !e.p) {
      if (e.yr >= XF.last) { out.push(h("section", { class: "infobox" }, h("h3", null, "No four-year stats yet"), h("p", null, "He's on " + (f ? f.name : "the four-year") + "'s " + e.yr + " roster, so he hasn't played a four-year season yet. His freshman JUCO line may be on this site: try the search box at the top."))); return out; }
      out.push(h("section", { class: "infobox" }, h("h3", null, "No stat line on both sides"), h("p", null, "He's on " + (f ? f.name : "the four-year") + "'s roster with " + (s ? s.name : "this JUCO") + " as his previous school, but there isn't a JUCO line with 60+ PA (or 15+ IP) and a four-year line with 50+ PA (or 15+ IP) for him. Usually that means he didn't play much at one level, or his name didn't match on The Baseball Cube.")));
      return out;
    }
    [["h", e.h], ["p", e.p]].forEach(function (x) { if (x[1]) out = out.concat(ppStats(x[0], x[1], e)); });
    return out;
  }
  function ppStats(kind, r, e) {
    var bat = kind === "h", lv = r[3], out = [];
    var jp = bat ? r[11] : r[10], fp = bat ? r[17] : r[15], reg = bat ? r[19] : r[16], d = fp - jp;
    out.push(h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, bat ? "Hitting" : "Pitching"), h("span", { class: "note" }, bat ? "OPS+: his OPS against his league or conference, 100 = average" : "ERA+: league ERA ÷ his ERA × 100, 100 = average; higher is better")),
      h("div", { class: "ppglance" },
        h("div", null, h("small", null, "JUCO " + (bat ? "OPS+" : "ERA+")), plusTag(jp, kind), h("span", null, bat ? (jp >= 100 ? Math.round(jp - 100) + "% better than his league" : Math.round(100 - jp) + "% worse than his league") : (jp >= 100 ? "better than his league" : "worse than his league"))),
        h("div", { class: "pparrow", "aria-hidden": "true" }, "→"),
        h("div", null, h("small", null, "Four-year " + (bat ? "OPS+" : "ERA+")), plusTag(fp, kind), h("span", null, (Math.round(d) === 0 ? "same as his JUCO number" : Math.abs(Math.round(d)) + " points " + (d > 0 ? "higher" : "lower") + " than at JUCO") + "; " + (fp >= 110 ? "well above" : fp >= 95 ? "about" : "below") + " " + lv + " average")),
        h("div", null, h("small", null, "Regular?"), h("b", { class: "ppreg" }, reg ? "Yes" : "No"), h("span", null, bat ? "60%+ of a lineup spot's at-bats" : "8%+ of team innings"))),
      h("div", { class: "tablewrap" }, h("table", { class: "stats pjnm" },
        h("thead", null, h("tr", null, (bat ? ["Line", "Seasons", "PA", "BA", "OBP", "SLG", "OPS", "ISO", "K%", "BB%", "OPS+"] : ["Line", "IP", "ERA", "K%", "BB%", "K-BB%", "ERA+"]).map(function (t, i) { return h("th", { class: i ? null : "l", scope: "col" }, t); }))),
        h("tbody", null, bat ? [
          h("tr", null, h("td", { class: "l" }, h("b", null, "JUCO career"), " ", h("small", { class: "unq" }, (S[e.j] || {}).short || e.j)), h("td", null, String(r[6] || "")), h("td", null, String(r[7])), h("td", null, r3(r[8])), h("td", null, r3(r[9])), h("td", null, r3(r[10])), h("td", null, r3(r[9] + r[10])), h("td", null, r3(r[10] - r[8])), h("td", null, f1(r[12]) + "%"), h("td", null, f1(r[13]) + "%"), h("td", null, plusTag(r[11], "h"))),
          h("tr", null, h("td", { class: "l" }, h("b", null, "Four-year, first 2 seasons"), " ", h("small", { class: "unq" }, (FOUR_BY_ID[e.f] || {}).short || e.f)), h("td", null, ""), h("td", null, String(r[14])), h("td", null, r3(r[15])), h("td", null, "—"), h("td", null, "—"), h("td", null, r3(r[16])), h("td", null, "—"), h("td", null, f1(r[18]) + "%"), h("td", null, "—"), h("td", null, plusTag(r[17], "h")))
        ] : [
          h("tr", null, h("td", { class: "l" }, h("b", null, "JUCO career"), " ", h("small", { class: "unq" }, (S[e.j] || {}).short || e.j)), h("td", null, f1(r[6])), h("td", null, f2(r[7])), h("td", null, f1(r[8]) + "%"), h("td", null, f1(r[9]) + "%"), h("td", null, f1(r[8] - r[9])), h("td", null, plusTag(r[10], "p"))),
          h("tr", null, h("td", { class: "l" }, h("b", null, "Four-year, first 2 seasons"), " ", h("small", { class: "unq" }, (FOUR_BY_ID[e.f] || {}).short || e.f)), h("td", null, f1(r[11])), h("td", null, f2(r[12])), h("td", null, f1(r[13]) + "%"), h("td", null, f1(r[14]) + "%"), h("td", null, f1(r[13] - r[14])), h("td", null, plusTag(r[15], "p")))
        ]))),
      bat ? h("p", { class: "unq" }, "The four-year line has batting average, OPS, strikeout rate and OPS+; OBP, SLG and walk rate for those seasons aren't in the data yet.") : null));
    // What the Projector would have said for his JUCO line
    if (PJ && S[e.j]) {
      var lg = pjLg(S[e.j]);
      var x = bat ? pjH(lg, lv, { pa: r[7], avg: r[8], obp: r[9], slg: r[10], k: r[12], bb: r[13], opsp: r[11] }) : pjP(lg, lv, { ip: r[6], era: r[7], k: r[8], bb: r[9] });
      var inMid = fp >= x.R[1] && fp <= x.R[2], in80 = fp >= x.R[0] && fp <= x.R[3];
      out.push(h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "What the Projector says for his JUCO line"), h("span", { class: "note" }, "At " + lv + ". He's one of the players the model was built from, so this isn't a blind test")),
        h("p", { class: "pjsay" }, "Projected " + (bat ? "OPS+" : "ERA+") + " " + Math.round(x.mid) + " (middle half " + Math.round(x.R[1]) + "–" + Math.round(x.R[2]) + "); he actually posted " + fp + ", " + (inMid ? "inside the middle half." : in80 ? "inside the 8-in-10 range." : fp > x.R[3] ? "well above the range: a breakout." : "well below the range: one of the misses.")),
        pjBar(x)));
      out.push(ppCompare(kind, r, e, lv));
    }
    return out;
  }
  // Compare a current freshman's projection at this level with this past player's actual four-year line.
  function ppCompare(kind, r, e, lv) {
    var bat = kind === "h", pool = (bat ? J.batting.filter(qualB) : J.pitching.filter(qualP));
    var lab = function (row) { return row.p.name + " — " + S[row.p.sid].short; };
    var listId = "ppc-" + kind, out = h("div");
    function paint() {
      out.replaceChildren();
      var row = null; pool.forEach(function (x) { if (lab(x) === ppCmp.pick) row = x; });
      if (!row) { add(out, h("p", { class: "unq" }, "Pick a current freshman to see his projection at " + lv + " next to " + e.name + "'s real four-year line.")); return; }
      var x = bat ? pjBat(row, lv) : pjPit(row, lv), fp = bat ? r[17] : r[15], d = x.mid - fp;
      var rowsT = bat ? [["OPS+ (100 = " + lv + " average)", Math.round(x.mid), fp], ["Batting average", r3(x.pavg), r3(r[15])], ["OPS", r3(x.ops), r3(r[16])], ["Strikeout rate", isNaN(x.pk) ? "—" : Math.round(x.pk) + "%", Math.round(r[18]) + "%"]]
        : [["ERA+ (100 = " + lv + " average)", Math.round(x.mid), fp], ["ERA", f2(x.pera), f2(r[12])], ["Strikeout rate", Math.round(x.pk) + "%", Math.round(r[13]) + "%"], ["Walk rate", Math.round(x.pbb) + "%", Math.round(r[14]) + "%"]];
      var p = bat ? 1 - pjNcdf((fp - x.mid) / ((PJ.h[lv].eq[3] - PJ.h[lv].eq[0]) / 2.563)) : pjNcdf((Math.log(10000 / fp) - x.lm) / ((PJ.p[lv].eq[3] - PJ.p[lv].eq[0]) / 2.563));
      add(out, [h("div", { class: "tablewrap" }, h("table", { class: "stats pjnm" }, h("thead", null, h("tr", null, h("th", { class: "l" }, "At " + lv), h("th", null, row.p.name + " (projected)"), h("th", null, e.name + " (actual)"))),
        h("tbody", null, rowsT.map(function (t) { return h("tr", null, h("td", { class: "l" }, t[0]), h("td", null, h("b", null, String(t[1]))), h("td", null, String(t[2]))); })))),
        h("p", { class: "pjsay" }, row.p.name + " projects " + (Math.abs(d) < 5 ? "about even with" : Math.round(Math.abs(d)) + " points " + (d > 0 ? "ahead of" : "behind")) + " what " + e.name + " actually did. Odds he does better: " + pjIn10(p) + ". ", link("proj-" + row.p.id, "His full projection →")),
        pjCmpMath(x, lv, { name: e.name, school: (FOUR_BY_ID[e.f] || {}).name || e.f, plus: fp, p: p, ops: bat ? r[16] : null, era: bat ? null : r[12] }, row.p.name, false)]);
    }
    var pick = h("input", { list: listId, placeholder: "Search a current freshman " + (bat ? "hitter" : "pitcher"), value: ppCmp.pick, class: "ppick" });
    pick.addEventListener("change", function () { ppCmp.pick = pick.value; paint(); });
    paint();
    return h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "Compare with a current JUCO player"), h("span", { class: "note" }, "His projected line at " + lv + " next to " + e.name + "'s real one")),
      h("datalist", { id: listId }, pool.map(function (x) { return h("option", { value: lab(x) }); })), h("div", { class: "filters" }, pick), out);
  }

