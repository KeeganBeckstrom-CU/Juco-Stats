  // ---------- transfer outcomes: how JUCO transfers did at the four-year level ----------
  // Data: translation.js (window.TRANS). Rows are described at the top of that file.
  var TR = window.TRANS || null, TRH = TR ? TR.h : [], TRP = TR ? TR.p : [];
  var OUT_BY_X = {};
  TRH.forEach(function (r) { if (r[20]) OUT_BY_X[r[1] + "|" + r[2] + "|" + r[20]] = { k: "h", r: r }; });
  TRP.forEach(function (r) { if (r[17]) OUT_BY_X[r[1] + "|" + r[2] + "|" + r[17]] = { k: "p", r: r }; });
  var TR_ALL = TRH.map(function (r) { return { k: "h", r: r }; }).concat(TRP.map(function (r) { return { k: "p", r: r }; }));
  function outOfX(x) { return OUT_BY_X[x[0] + "|" + x[1] + "|" + x[3]] || null; }
  function trReg(o) { return o.k === "h" ? o.r[19] : o.r[16]; }
  function trPlus(o) { return o.k === "h" ? o.r[17] : o.r[15]; }
  function trJPlus(o) { return o.k === "h" ? o.r[11] : o.r[10]; }
  function trMed(a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return !n ? NaN : n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  // OPS+ / ERA+ badge: 100 = conference average.
  function plusTag(v, kind) {
    if (v == null || isNaN(v)) return "";
    var c = v >= 110 ? "pl-good" : v < 90 ? "pl-low" : "pl-avg";
    return h("span", { class: "plus " + c, title: (kind === "p" ? "ERA+" : "OPS+") + " " + Math.round(v) + ": 100 is conference average, higher is better" }, String(Math.round(v)));
  }
  function trResult(o) {
    if (!o) return h("span", { class: "unq", title: "No four-year stat line found (fewer than 50 PA or 15 IP, or not matched)" }, "—");
    return [plusTag(trPlus(o), o.k), " ", h("small", { class: "unq" }, o.k === "h" ? "OPS+" : "ERA+")];
  }
  // Summary box for a JUCO or a four-year school.
  function outcomeBox(list, label, setFilter) {
    var hh = list.filter(function (o) { return o.k === "h" && !o.r[5]; }), pp = list.filter(function (o) { return o.k === "p" && !o.r[5]; });
    if (!hh.length && !pp.length) return null;
    var allH = TRH.filter(function (r) { return !r[5]; }), allP = TRP.filter(function (r) { return !r[5]; });
    var rate = function (L, i) { return L.length ? L.filter(function (o) { return (o.r || o)[i]; }).length / L.length : NaN; };
    var bits = [];
    if (hh.length) bits.push(h("li", null, h("b", null, hh.length + " hitter" + (hh.length === 1 ? "" : "s") + ": "), "median JUCO OPS+ " + Math.round(trMed(hh.map(function (o) { return o.r[11]; }))) + " → four-year OPS+ ", plusTag(trMed(hh.map(function (o) { return o.r[17]; })), "h"),
      ". Became regulars: " + Math.round(rate(hh, 19) * 100) + "% (every JUCO: " + Math.round(rate(allH, 19) * 100) + "%)."));
    if (pp.length) bits.push(h("li", null, h("b", null, pp.length + " pitcher" + (pp.length === 1 ? "" : "s") + ": "), "median JUCO K-BB% " + f1(trMed(pp.map(function (o) { return o.r[8] - o.r[9]; }))) + " → four-year ERA+ ", plusTag(trMed(pp.map(function (o) { return o.r[15]; })), "p"),
      ". Became regulars: " + Math.round(rate(pp, 16) * 100) + "% (every JUCO: " + Math.round(rate(allP, 16) * 100) + "%)."));
    return h("section", { class: "infobox outbox" }, h("h3", null, "How " + label + " transfers did at the next level"),
      h("ul", null, bits),
      h("p", { class: "unq" }, "Counts players with a stat line on both sides (60+ JUCO PA and 50+ four-year PA, or 15+ IP each), first two four-year seasons. OPS+ and ERA+: 100 is conference average. A regular had 60%+ of a lineup spot's at-bats or 8%+ of team innings. ",
        h("a", { href: "#outcomes", onclick: function () { oUI.j = ""; oUI.f = ""; oUI.q = ""; oUI.lv = "all"; setFilter(); } }, "See every stat line →")));
  }
  var oUI = { k: "h", lv: "all", j: "", f: "", q: "" };
  function pageOutcomes() {
    setNav("where"); document.title = "Transfer Outcomes | " + SITE;
    if (!TR) return [h("h1", null, "Transfer outcomes"), h("p", null, "The outcomes data didn't load. Refresh the page.")];
    var hit = oUI.k === "h", q = oUI.q.toLowerCase();
    var rows = TR_ALL.filter(function (o) {
      var r = o.r, s = S[r[1]], f = FOUR_BY_ID[r[2]];
      return o.k === oUI.k && (oUI.lv === "all" || r[3] === oUI.lv) && (!oUI.j || r[1] === oUI.j) && (!oUI.f || r[2] === oUI.f) &&
        (!q || (r[0] + " " + (s ? s.name : r[1]) + " " + (f ? f.name + " " + f.short : r[2])).toLowerCase().indexOf(q) >= 0);
    });
    var jc = function (o) { var s = S[o.r[1]]; return s ? [logo(s, "mini"), link("w-" + s.id, s.short)] : o.r[1]; };
    var fc = function (o) { return d1Tag(o.r[2]); };
    var base = [
      { k: "_y", l: "Season", t: "First season at the four-year school", v: function (o) { return o.r[4]; } },
      { k: "_nm", l: "Player", t: "Player", cls: "l", v: function (o) { return o.r[0]; }, cell: function (o) { var e = PAST_BY[ppKey((o.k === "h" ? o.r[20] : o.r[17]) || o.r[0], o.r[1], o.r[2])]; return [e ? ppLink(e, o.r[0]) : o.r[0], o.r[5] ? h("small", { class: "unq", title: "His second four-year school; left out of the Research numbers and the Projector so he isn't counted twice" }, " (2nd stop)") : null]; }, asc: true },
      { k: "_j", l: "JUCO", t: "Junior college", cls: "l school", v: function (o) { return (S[o.r[1]] || {}).name || o.r[1]; }, cell: jc, asc: true },
      { k: "_f", l: "Went to", t: "Four-year school", cls: "l", v: function (o) { return (FOUR_BY_ID[o.r[2]] || {}).name || o.r[2]; }, cell: fc, asc: true },
      { k: "_lv", l: "Level", t: "D1, D2, D3 or NAIA", cls: "l", v: function (o) { return o.r[3]; }, asc: true }];
    var cols = hit ? base.concat([
      { k: "_jpa", l: "JUCO PA", t: "Plate appearances, whole JUCO career", v: function (o) { return o.r[7]; } },
      { k: "_jl", l: "JUCO BA/OBP/SLG", t: "Whole JUCO career", nosort: true, v: function (o) { return r3(o.r[8]) + "/" + r3(o.r[9]) + "/" + r3(o.r[10]); } },
      { k: "_jp", l: "JUCO OPS+", t: "JUCO OPS against his league (100 = average)", v: function (o) { return o.r[11]; }, cell: function (o) { return plusTag(o.r[11], "h"); } },
      { k: "_fpa", l: "4-yr PA", t: "Plate appearances, first two four-year seasons", v: function (o) { return o.r[14]; } },
      { k: "_fba", l: "4-yr BA", t: "Batting average, first two four-year seasons", v: function (o) { return o.r[15]; }, cell: function (o) { return r3(o.r[15]); } },
      { k: "_fop", l: "4-yr OPS", t: "OPS, first two four-year seasons", v: function (o) { return o.r[16]; }, cell: function (o) { return r3(o.r[16]); } },
      { k: "_fp", l: "4-yr OPS+", t: "Four-year OPS against his conference (100 = average)", v: function (o) { return o.r[17]; }, cell: function (o) { return plusTag(o.r[17], "h"); } },
      { k: "_ch", l: "Change", t: "Four-year OPS+ minus JUCO OPS+", v: function (o) { return o.r[17] - o.r[11]; }, cell: function (o) { var d = o.r[17] - o.r[11]; return (d > 0 ? "+" : "") + d; } },
      { k: "_rg", l: "Regular", t: "60%+ of a lineup spot's at-bats in either of his first two seasons", cls: "l", v: function (o) { return o.r[19] ? "Yes" : ""; } }])
      : base.concat([
      { k: "_jip", l: "JUCO IP", t: "Innings, whole JUCO career", v: function (o) { return o.r[6]; }, cell: function (o) { return f1(o.r[6]); } },
      { k: "_je", l: "JUCO ERA", t: "Whole JUCO career", v: function (o) { return o.r[7]; }, cell: function (o) { return f2(o.r[7]); }, asc: true },
      { k: "_jkb", l: "JUCO K-BB%", t: "Strikeout % minus walk %, whole JUCO career", v: function (o) { return Math.round((o.r[8] - o.r[9]) * 10) / 10; }, cell: function (o) { return f1(o.r[8] - o.r[9]); } },
      { k: "_jp", l: "JUCO ERA+", t: "League ERA divided by his ERA (100 = average)", v: function (o) { return o.r[10]; }, cell: function (o) { return plusTag(o.r[10], "p"); } },
      { k: "_fip", l: "4-yr IP", t: "Innings, first two four-year seasons", v: function (o) { return o.r[11]; }, cell: function (o) { return f1(o.r[11]); } },
      { k: "_fe", l: "4-yr ERA", t: "ERA, first two four-year seasons", v: function (o) { return o.r[12]; }, cell: function (o) { return f2(o.r[12]); }, asc: true },
      { k: "_fkb", l: "4-yr K-BB%", t: "Strikeout % minus walk %, first two four-year seasons", v: function (o) { return Math.round((o.r[13] - o.r[14]) * 10) / 10; }, cell: function (o) { return f1(o.r[13] - o.r[14]); } },
      { k: "_fp", l: "4-yr ERA+", t: "Conference ERA divided by his ERA (100 = average)", v: function (o) { return o.r[15]; }, cell: function (o) { return plusTag(o.r[15], "p"); } },
      { k: "_rg", l: "Regular", t: "8%+ of team innings in either of his first two seasons", cls: "l", v: function (o) { return o.r[16] ? "Yes" : ""; } }]);
    var jOpts = Object.keys(TR_ALL.reduce(function (a, o) { a[o.r[1]] = 1; return a; }, {})).filter(function (id) { return S[id]; }).sort(function (a, b) { return S[a].name.localeCompare(S[b].name); });
    var fOpts = Object.keys(TR_ALL.reduce(function (a, o) { a[o.r[2]] = 1; return a; }, {})).filter(function (id) { return FOUR_BY_ID[id]; }).sort(function (a, b) { return FOUR_BY_ID[a].name.localeCompare(FOUR_BY_ID[b].name); });
    var search = h("input", { type: "search", class: "q", placeholder: "Search players or schools", value: oUI.q });
    search.addEventListener("input", function () { oUI.q = search.value; var pos = search.selectionStart; render(); var el = document.querySelector(".pagehead input.q"); if (el) { el.focus(); el.setSelectionRange(pos, pos); } });
    var main = rows.filter(function (o) { return !o.r[5]; });
    var medJ = trMed(main.map(trJPlus)), medF = trMed(main.map(trPlus)), reg = main.length ? main.filter(trReg).length / main.length : NaN;
    return [crumbs([["Home", "home"], ["Where They Go", "where"], ["Transfer outcomes"]]),
      tabs([["where", "Placements"], ["outcomes", "Transfer outcomes"], ["past", "Player lookup"]], "outcomes"),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Transfer Outcomes"),
        h("p", { class: "lede" }, "How JUCO players from these five states actually did once they got to a four-year school: their whole JUCO line next to their first two four-year seasons. " + TRH.length + " hitters and " + TRP.length + " pitchers who transferred 2017-2026 and got real playing time on both sides. This is the data behind the ", link("proj", "Projector"), " and the ", link("research", "Research"), " page."),
        h("div", { class: "filters" }, h("div", { class: "chips", style: "margin:0" }, [["h", "Hitters"], ["p", "Pitchers"]].map(function (x) { return h("button", { class: "chip", type: "button", "aria-pressed": oUI.k === x[0] ? "true" : "false", onclick: function () { oUI.k = x[0]; render(); } }, x[1]); })),
          h("div", { class: "chips", style: "margin:0" }, ["all"].concat(LVS).map(function (x) { return h("button", { class: "chip", type: "button", "aria-pressed": oUI.lv === x ? "true" : "false", onclick: function () { oUI.lv = x; render(); } }, x === "all" ? "All levels" : x); }))),
        h("div", { class: "filters" }, search,
          h("label", { for: "o-j" }, "JUCO "), h("select", { id: "o-j", onchange: function (e) { oUI.j = e.target.value; render(); } }, [h("option", { value: "" }, "All")].concat(jOpts.map(function (id) { return h("option", { value: id, selected: oUI.j === id }, S[id].name); }))),
          h("label", { for: "o-f" }, "Four-year "), h("select", { id: "o-f", onchange: function (e) { oUI.f = e.target.value; render(); } }, [h("option", { value: "" }, "All")].concat(fOpts.map(function (id) { return h("option", { value: id, selected: oUI.f === id }, FOUR_BY_ID[id].name); }))),
          (oUI.j || oUI.f || oUI.q || oUI.lv !== "all") ? h("button", { class: "chip", type: "button", onclick: function () { oUI.j = ""; oUI.f = ""; oUI.q = ""; oUI.lv = "all"; render(); } }, "Clear filters") : null),
        main.length ? h("p", { class: "outsum" }, h("b", null, main.length), " " + (hit ? "hitters" : "pitchers") + " shown · median JUCO " + (hit ? "OPS+" : "ERA+") + " ", plusTag(medJ, oUI.k), " → four-year ", plusTag(medF, oUI.k), " · ", h("b", null, Math.round(reg * 100) + "%"), " became regulars") : null)),
      rows.length ? table({ id: "outcomes-" + oUI.k, title: rows.length + (hit ? " Hitters" : " Pitchers"), note: "JUCO career vs. first two four-year seasons. Hover a column for its meaning.", cols: cols, rows: rows, sort: { k: "_y", dir: -1 }, file: "transfer-outcomes-" + (hit ? "hitters" : "pitchers") }) : h("p", { class: "unq" }, "No players match."),
      h("section", { class: "infobox" }, h("h3", null, "Reading this table"), h("ul", null,
        h("li", null, h("b", null, "OPS+ and ERA+ "), "compare a player with his own league or conference that season. 100 is average and higher is better for both: 120 means 20% better than average. Colors: teal 110+, plain 90-109, red under 90."),
        h("li", null, h("b", null, "JUCO line "), "is his whole JUCO career. The ", h("b", null, "four-year line"), " is his first two seasons there combined."),
        h("li", null, h("b", null, "Who's included: "), "players with 60+ JUCO PA and 50+ four-year PA, or 15+ innings on both sides. A player who transferred but barely played isn't here, so check ", link("where", "Placements"), " for everyone who moved."),
        h("li", null, h("b", null, "Cleaning: "), "the same player listed twice (a nickname, or two JUCOs with the same four-year line) was merged. A player's second four-year school is marked \"2nd stop\" and left out of the Research numbers and the Projector."),
        h("li", null, "Stats: The Baseball Cube team pages, matched player by player. Built " + TR.updated + ".")))];
  }

