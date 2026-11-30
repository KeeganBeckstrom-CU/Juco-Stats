  // ---------- projector (JUCO line -> four-year projection) ----------
  // Model and comps come from projection.js (the Nov 2026 translation study: 2,004 JUCO -> four-year transfers, 2017-2026).
  // Hitters: four-year OPS+ = a + b * JUCO OPS+, fit per level. Pitchers: ln(four-year ERA-) = a + b * JUCO K-BB%, fit per level.
  // Ranges are the real 10/25/75/90th percentile misses of past transfers around those fits.
  // comps.h rows: [name, juco, four-year, level, year, juco seasons, PA, AVG, OBP, SLG, OPS+, K%, BB%, 4yr PA, 4yr AVG, 4yr OPS, 4yr OPS+, 4yr K%, regular]
  // comps.p rows: [name, juco, four-year, level, year, IP, ERA, K%, BB%, ERA+, 4yr IP, 4yr ERA, 4yr K%, 4yr BB%, 4yr ERA+, regular]
  var PJ = window.PROJ || null, PJL = ["NAIA", "D1", "D2", "D3"];
  var PJ_LG = { MCCAA: "MCCAA (Michigan)", OCCAC: "OCCAC (Ohio)", R4: "NJCAA Region 4 (N. Illinois, Wisconsin)", R24: "NJCAA Region 24 (S. Illinois, Indiana)" };
  var pjUI = { lv: "NAIA", role: "bat", state: "all", unc: false, short: false, q: "", man: { kind: "bat", lg: "MCCAA", pa: "180", avg: ".330", obp: ".430", slg: ".520", k: "15", bb: "12", ip: "60", era: "3.60", kp: "25", bbp: "10" } };
  function pjLg(s) { return /^MCCAA/.test(s.div) ? "MCCAA" : /^OCCAC/.test(s.div) ? "OCCAC" : /Region 24/.test(s.div) ? "R24" : "R4"; }
  function pjLogit(a, x) { return 1 / (1 + Math.exp(-(a[0] + a[1] * x))); }
  function pjWord(v) { return v >= 120 ? "well above average" : v >= 105 ? "above average" : v >= 95 ? "about average" : v >= 85 ? "below average" : "well below average"; }
  function pjPct(x) { return Math.round(x * 100) + "%"; }
  function pjMed(a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return !n ? NaN : n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  // Core projections from plain numbers (rates in percent).
  function pjH(lg, lv, x) {
    var e = PJ.lgH[lg], m = PJ.h[lv];
    var opsp = x.opsp != null && !isNaN(x.opsp) ? x.opsp : 100 * (x.obp / e[0] + x.slg / e[1] - 1);
    var mid = m.a + m.b * opsp, pavg = m.avg[0] + m.avg[1] * x.avg;
    return { kind: "bat", n: x.pa, avg: x.avg, iso: x.slg - x.avg, k: x.k, bb: x.bb, opsp: opsp, mid: mid,
      R: m.eq.map(function (q) { return mid + q; }), ops: m.ops[0] + m.ops[1] * mid, pavg: pavg, avgR: [pavg + m.avgq[1], pavg + m.avgq[2]],
      pk: isNaN(x.k) ? NaN : m.k[0] + m.k[1] * x.k, reg: pjLogit(m.reg, opsp) };
  }
  function pjP(lg, lv, x) {
    var m = PJ.p[lv], eraP = x.era > 0 ? 100 * PJ.lgP[lg] / x.era : x.era === 0 ? 300 : NaN, kbb = x.k - x.bb, lm = m.a + m.b * kbb;
    return { kind: "pit", n: x.ip, era: x.era, k: x.k, bb: x.bb, kbb: kbb, eraP: eraP, mid: 10000 / Math.exp(lm),
      R: [3, 2, 1, 0].map(function (i) { return 10000 / Math.exp(lm + m.eq[i]); }), pera: m.lgERA * Math.exp(lm) / 100,
      pk: m.k[0] + m.k[1] * x.k, pbb: m.bb[0] + m.bb[1] * x.bb, reg: pjLogit(m.reg, kbb) };
  }
  function pjBat(b, lv) { return pjH(pjLg(S[b.p.sid]), lv, { pa: b.PA, avg: b.BA, obp: b.OBP, slg: b.SLG, k: b.PA ? 100 * b.SO / b.PA : NaN, bb: b.PA ? 100 * b.BB / b.PA : NaN }); }
  function pjPit(r, lv) { var bf = r.outs + r.H + r.BB + (r.HBP || 0); return pjP(pjLg(S[r.p.sid]), lv, { ip: r.outs / 3, era: r.ERA, k: bf ? 100 * r.SO / bf : NaN, bb: bf ? 100 * r.BB / bf : NaN }); }
  function pjNearest(rows, f, t, sd, w) {
    return rows.map(function (r) { var a = f(r), d = 0; a.forEach(function (y, i) { if (!isNaN(t[i])) d += w[i] * Math.pow((y - t[i]) / sd[i], 2); }); return [d, r]; })
      .sort(function (a, b) { return a[0] - b[0]; }).slice(0, 10).map(function (z) { return z[1]; });
  }
  function pjComps(x, lv) {
    if (x.kind === "bat") return pjNearest(PJ.comps.h.filter(function (r) { return r[3] === lv; }), function (r) { return [r[10], r[7], r[9] - r[7], r[11], r[12]]; }, [x.opsp, x.avg, x.iso, x.k, x.bb], [39.1, .0565, .0846, 6.23, 3.99], [2, 1, 1, 1, 1]);
    return pjNearest(PJ.comps.p.filter(function (r) { return r[3] === lv; }), function (r) { return [r[7] - r[8], r[7], r[8], Math.min(r[9], 300)]; }, [x.kbb, x.k, x.bb, Math.min(x.eraP, 300)], [8.44, 6.94, 4.45, 60], [2, 1, 1, 1]);
  }
  function pjBar(x) {
    var lo = 30, hi = x.kind === "bat" ? 190 : 230, R = x.R;
    function P(v) { return Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)); }
    return h("div", { class: "pjbar", role: "img", "aria-label": "Most likely " + Math.round(x.mid) + "; middle half " + Math.round(R[1]) + " to " + Math.round(R[2]) + "; 8 in 10 between " + Math.round(R[0]) + " and " + Math.round(R[3]) },
      h("span", { class: "t" }), h("span", { class: "b80", style: "left:" + P(R[0]) + "%;width:" + (P(R[3]) - P(R[0])) + "%" }), h("span", { class: "b50", style: "left:" + P(R[1]) + "%;width:" + (P(R[2]) - P(R[1])) + "%" }),
      h("span", { class: "av", style: "left:" + P(100) + "%" }), h("span", { class: "lt", style: "left:" + P(100) + "%" }, "average 100"), h("span", { class: "md", style: "left:calc(" + P(x.mid) + "% - 1px)" }),
      R.map(function (v) { return h("span", { class: "lb", style: "left:" + P(v) + "%" }, String(Math.round(v))); }));
  }
  // The big projection block: number, words, range bar, stat tiles.
  function pjBlock(x, lv, who) {
    var bat = x.kind === "bat", u = bat ? "OPS+" : "ERA+";
    var say = bat ? "That's " + pjWord(x.mid) + " for a " + lv + " hitter. His JUCO OPS+ is " + Math.round(x.opsp) + ", " + (x.opsp >= 100 ? Math.round(x.opsp - 100) + "% better" : Math.round(100 - x.opsp) + "% worse") + " than his league."
      : "That's " + pjWord(x.mid) + " for a " + lv + " pitcher, or about a " + f2(x.pera) + " ERA where the typical " + lv + " conference ERA is " + f2(PJ.p[lv].lgERA) + ". His JUCO K-BB% is " + f1(x.kbb) + (isNaN(x.eraP) ? "" : " and his JUCO ERA+ is " + Math.round(x.eraP)) + ".";
    var tiles = bat ? [[r3(x.pavg), "projected AVG (middle half " + r3(x.avgR[0]) + "–" + r3(x.avgR[1]) + ")"], [r3(x.ops), "projected OPS"], [isNaN(x.pk) ? "—" : Math.round(x.pk) + "%", "projected K%"], [pjPct(x.reg), "chance he becomes a regular"]]
      : [[f2(x.pera), "projected ERA"], [Math.round(x.pk) + "%", "projected K%"], [Math.round(x.pbb) + "%", "projected BB%"], [pjPct(x.reg), "chance he becomes a regular"]];
    var small = bat ? x.n < 60 : x.n < 15;
    return h("div", { class: "pjblock" },
      who ? h("h3", null, who) : null,
      h("div", { class: "pjbig" }, h("b", null, String(Math.round(x.mid))), h("span", null, "projected four-year " + u + " at " + lv)),
      h("p", { class: "pjsay" }, say), pjBar(x),
      h("p", { class: "unq pjleg" }, "Navy line: most likely. Teal: where the middle half of similar past transfers landed (" + Math.round(x.R[1]) + "–" + Math.round(x.R[2]) + "). Light teal: 8 in 10 (" + Math.round(x.R[0]) + "–" + Math.round(x.R[3]) + ")."),
      h("dl", { class: "pjtiles" }, tiles.map(function (t) { return h("div", null, h("dt", null, t[0]), h("dd", null, t[1])); })),
      small ? h("p", { class: "pjwarn" }, "Only " + (bat ? Math.round(x.n) + " PA" : f1(x.n) + " IP") + ", below the study's minimum (" + (bat ? "60 PA" : "15 IP") + "). A line this short swings a lot, so treat this loosely.") : null);
  }
  function pjCompTable(x, lv) {
    var c = pjComps(x, lv), N = PJ.names, bat = x.kind === "bat";
    var regs = c.filter(function (r) { return bat ? r[18] : r[15]; }).length, md = pjMed(c.map(function (r) { return bat ? r[16] : r[14]; }));
    var head = bat ? ["Player", "JUCO", "Went to", "Year", "JUCO OPS+", "JUCO BA/OBP/SLG", "4-yr OPS+", "4-yr BA", "4-yr OPS", "Regular"]
      : ["Player", "JUCO", "Went to", "Year", "JUCO IP", "JUCO K-BB%", "JUCO ERA", "4-yr ERA+", "4-yr ERA", "4-yr K-BB%", "Regular"];
    var body = c.map(function (r) {
      var cells = bat ? [r[0], N[r[1]] || r[1], r[2], r[4], r[10], r3(r[7]) + "/" + r3(r[8]) + "/" + r3(r[9]), r[16], r3(r[14]), r3(r[15]), r[18] ? "Yes" : ""]
        : [r[0], N[r[1]] || r[1], r[2], r[4], f1(r[5]), f1(r[7] - r[8]), f2(r[6]), r[14], f2(r[11]), f1(r[12] - r[13]), r[15] ? "Yes" : ""];
      return h("tr", null, cells.map(function (v, i) { return h("td", { class: i < 3 ? "l" : (head[i] === "4-yr OPS+" || head[i] === "4-yr ERA+") ? "pjhi" : null }, String(v)); }));
    });
    return h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "10 most similar past transfers at " + lv), h("span", { class: "note" }, "Median four-year " + (bat ? "OPS+" : "ERA+") + ": " + Math.round(md) + " · " + regs + " of 10 became regulars")),
      h("div", { class: "tablewrap" }, h("table", { class: "stats" }, h("thead", null, h("tr", null, head.map(function (t, i) { return h("th", { class: i < 3 ? "l" : null, scope: "col" }, t); }))), h("tbody", null, body))));
  }
  function pjLevels(x0fn) {
    return h("table", { class: "stats pjlv" }, h("thead", null, h("tr", null, ["Level", "Projected", "Middle half", "8 in 10", "Regular chance"].map(function (t, i) { return h("th", { class: i ? null : "l", scope: "col" }, t); }))),
      h("tbody", null, PJL.map(function (lv) { var x = x0fn(lv); return h("tr", null, h("td", { class: "l" }, h("b", null, lv)), h("td", null, h("b", null, String(Math.round(x.mid)))), h("td", null, Math.round(x.R[1]) + "–" + Math.round(x.R[2])), h("td", null, Math.round(x.R[0]) + "–" + Math.round(x.R[3])), h("td", null, pjPct(x.reg))); })));
  }
  // Compact box for the player page.
  function pjPlayerBox(p) {
    if (!PJ) return null;
    var b = B[p.id], r = PI[p.id], parts = [];
    if (b && qualB(b)) parts.push(["Hitting (projected four-year OPS+)", function (lv) { return pjBat(b, lv); }]);
    if (r && qualP(r)) parts.push(["Pitching (projected four-year ERA+)", function (lv) { return pjPit(r, lv); }]);
    if (!parts.length) return null;
    return h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "Projection at the next level"), h("span", { class: "note" }, "From his 2025-26 line and 2,004 past JUCO transfers. 100 = conference average."), link("proj-" + p.id, "Range and comps →")),
      h("div", { class: "grid2", style: "margin-top:8px" }, parts.map(function (x) { return h("div", null, h("h3", { class: "pjh3" }, x[0]), pjLevels(x[1])); })));
  }
  function pjMethod() {
    return h("details", { class: "placedet" }, h("summary", null, h("strong", null, "How the projection works")),
      h("ol", { class: "pjhow" },
        h("li", null, h("b", null, "Put his line on one scale. "), "OPS+ comes from his OBP and SLG against his league's typical averages (MCCAA .401 OBP / .421 SLG, OCCAC .391 / .461, Region 4 .401 / .436, Region 24 .395 / .461). For pitchers, ERA+ uses each league's typical ERA, and K% and BB% use batters faced, estimated as outs + H + BB + HBP."),
        h("li", null, h("b", null, "Pull it toward average by what has carried over at that level. "), "This comes from 741 hitters and 515 pitchers who left these JUCOs for four-year programs in the five states, 2017-2026. At NAIA, each 10 points of JUCO OPS+ has been worth about 4 points at the four-year level; at D1, about 2.5. Pitchers are projected from K-BB% alone, since it beat ERA in testing."),
        h("li", null, h("b", null, "Show the range from real misses. "), "The ranges show how far past transfers landed from their projections. They're wide on purpose: about ±40 OPS+ points covers 8 in 10 hitters."),
        h("li", null, h("b", null, "Comps. "), "These are the 10 past transfers to the same level with the closest lines. Seeing what they actually did is the human check on the number."),
        h("li", null, h("b", null, "Limits. "), "It's built on whole JUCO careers, and these are freshman seasons, so treat short lines loosely. Tested on players it hadn't seen, it lined up with real four-year results at about .33 for NAIA hitters, .36 for D2 and .23 for D1. For pitchers it was about .30 at NAIA, .20 at D2 and near zero at D1. It can't see tools, velocity, makeup, injuries or roster fit, so use it to pick who's worth a closer look.")));
  }
  function pjManual() {
    var m = pjUI.man, out = h("div", { class: "pjout" });
    function num(v) { var x = parseFloat(v); return isFinite(x) ? x : NaN; }
    function paint() {
      out.replaceChildren();
      var x;
      if (m.kind === "bat") { if ([m.avg, m.obp, m.slg].some(function (v) { return isNaN(num(v)); })) { add(out, h("p", { class: "unq" }, "Enter at least AVG, OBP and SLG.")); return; }
        x = pjH(m.lg, pjUI.lv, { pa: num(m.pa), avg: num(m.avg), obp: num(m.obp), slg: num(m.slg), k: num(m.k), bb: num(m.bb) }); }
      else { if (isNaN(num(m.kp)) || isNaN(num(m.bbp))) { add(out, h("p", { class: "unq" }, "Enter at least K% and BB%.")); return; }
        x = pjP(m.lg, pjUI.lv, { ip: num(m.ip), era: num(m.era), k: num(m.kp), bb: num(m.bbp) }); }
      add(out, pjBlock(x, pjUI.lv, null));
    }
    function fld(key, label) {
      var i = h("input", { id: "pjm-" + key, inputmode: "decimal", value: m[key] });
      i.addEventListener("input", function () { m[key] = i.value; paint(); });
      return h("label", { class: "pjf" }, h("span", null, label), i);
    }
    var lg = h("select", { id: "pjm-lg" }, Object.keys(PJ_LG).map(function (k) { return h("option", { value: k, selected: m.lg === k }, PJ_LG[k]); }));
    lg.addEventListener("change", function () { m.lg = lg.value; paint(); });
    var fields = m.kind === "bat" ? [fld("pa", "PA"), fld("avg", "AVG"), fld("obp", "OBP"), fld("slg", "SLG"), fld("k", "K%"), fld("bb", "BB%")] : [fld("ip", "IP"), fld("era", "ERA"), fld("kp", "K%"), fld("bbp", "BB%")];
    paint();
    return h("details", { class: "placedet", open: pjUI.manOpen ? true : null, ontoggle: function (e) { pjUI.manOpen = e.target.open; } }, h("summary", null, h("strong", null, "Project a player who isn't on the site"), " ", h("span", { class: "unq" }, "Type in any JUCO line (an older player, a sophomore, or another region)")),
      h("div", { class: "pjman" }, h("div", null,
        h("div", { class: "chips" }, [["bat", "Hitter"], ["pit", "Pitcher"]].map(function (o) { return h("button", { class: "chip", type: "button", "aria-pressed": m.kind === o[0] ? "true" : "false", onclick: function () { m.kind = o[0]; pjUI.manOpen = true; render(); } }, o[1]); })),
        h("label", { class: "pjf wide" }, h("span", null, "JUCO league"), lg), h("div", { class: "pjfields" }, fields),
        h("p", { class: "unq" }, "A sample line is filled in. Use his whole JUCO career if you can. Level: " + pjUI.lv + " (change it above).")), out));
  }
  function pageProj(id) {
    setNav("proj"); document.title = "Projector | " + SITE;
    if (!PJ) return [h("h1", null, "Projector"), h("p", null, "The projection data didn't load. Refresh the page.")];
    var lv = pjUI.lv, bat = pjUI.role === "bat", q = pjUI.q.toLowerCase();
    var src = bat ? J.batting.filter(qualB) : J.pitching.filter(qualP);
    var rows = src.filter(function (r) { var s = S[r.p.sid]; return (pjUI.short || (bat ? r.PA >= 60 : r.outs >= 45)) && (pjUI.state === "all" || s.state === pjUI.state) && (!pjUI.unc || !commitOf(r.p)) && (!q || (r.p.name + " " + s.name + " " + s.short).toLowerCase().indexOf(q) >= 0); })
      .map(function (r) { return { p: r.p, row: r, x: bat ? pjBat(r, lv) : pjPit(r, lv) }; });
    var cols = [C.name, C.school, C.pos,
      bat ? { k: "_n", l: "PA", t: "2025-26 plate appearances", v: function (r) { return r.row.PA; } } : { k: "_n", l: "IP", t: "2025-26 innings", v: function (r) { return r.row.outs / 3; }, cell: function (r) { return r.row.IP; } },
      bat ? { k: "_line", l: "BA/OBP/SLG", t: "2025-26 slash line", nosort: true, v: function (r) { return r3(r.row.BA) + "/" + r3(r.row.OBP) + "/" + r3(r.row.SLG); } }
        : { k: "_era", l: "ERA", t: "2025-26 ERA", v: function (r) { return r.row.ERA; }, cell: function (r) { return f2(r.row.ERA); }, asc: true },
      bat ? { k: "_jo", l: "JUCO OPS+", t: "His OPS against his league's typical average (100 = average)", v: function (r) { return Math.round(r.x.opsp); } }
        : { k: "_kbb", l: "K-BB%", t: "Strikeouts minus walks per batter faced, 2025-26", v: function (r) { return Math.round(r.x.kbb * 10) / 10; }, cell: function (r) { return f1(r.x.kbb); } },
      { k: "_pm", l: "Proj " + (bat ? "OPS+" : "ERA+"), t: "Projected four-year " + (bat ? "OPS+" : "ERA+") + " at " + lv + " (100 = conference average)", v: function (r) { return Math.round(r.x.mid); }, cell: function (r) { return h("b", null, String(Math.round(r.x.mid))); } },
      { k: "_rng", l: "Middle half", t: "Where the middle half of similar past transfers landed", v: function (r) { return Math.round(r.x.R[1]) + "–" + Math.round(r.x.R[2]); }, sortv: function (r) { return r.x.R[1]; } },
      bat ? { k: "_pavg", l: "Proj BA", t: "Projected four-year batting average", v: function (r) { return Math.round(r.x.pavg * 1000) / 1000; }, cell: function (r) { return r3(r.x.pavg); } }
        : { k: "_pera", l: "Proj ERA", t: "Projected four-year ERA", v: function (r) { return Math.round(r.x.pera * 100) / 100; }, cell: function (r) { return f2(r.x.pera); }, asc: true },
      { k: "_reg", l: "Regular %", t: "Chance he becomes a regular (60%+ of a lineup spot's at-bats, or 8%+ of team innings, in his first two seasons)", v: function (r) { return Math.round(r.x.reg * 100); }, cell: function (r) { return r.x.reg * 100 >= 0 ? Math.round(r.x.reg * 100) + "%" : ""; } },
      C.commit,
      { k: "_go", l: "", t: "Range and comps", nosort: true, v: function () { return ""; }, cell: function (r) { return link("proj-" + r.p.id, "Range →"); } }];
    var stateSel = h("select", { id: "pj-state", onchange: function (e) { pjUI.state = e.target.value; render(); } }, [["all", "All states"]].concat(STATES.map(function (s) { return [s, s]; })).map(function (o) { return h("option", { value: o[0], selected: pjUI.state === o[0] }, o[1]); }));
    var search = h("input", { type: "search", class: "q", placeholder: "Search players or schools", value: pjUI.q });
    search.addEventListener("input", function () { pjUI.q = search.value; var pos = search.selectionStart; render(); var el = document.querySelector(".pagehead input.q"); if (el) { el.focus(); el.setSelectionRange(pos, pos); } });
    var unc = h("input", { type: "checkbox", id: "pj-unc", checked: pjUI.unc ? true : null, onchange: function (e) { pjUI.unc = e.target.checked; render(); } });
    var shortBox = h("input", { type: "checkbox", id: "pj-short", checked: pjUI.short ? true : null, onchange: function (e) { pjUI.short = e.target.checked; render(); } });
    var out = [crumbs([["Home", "home"], ["Projector"]]),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Projector"),
        h("p", { class: "lede" }, "What each freshman's 2025-26 line would look like at the next level, based on how 2,004 JUCO transfers from these five states did (2017-2026). OPS+ and ERA+ are measured against the conference: 100 is average and higher is better. These are ranges, not promises."),
        h("div", { class: "filters" }, h("strong", null, "Recruiting to:"), h("div", { class: "chips", style: "margin:0" }, PJL.map(function (L) { return h("button", { class: "chip", type: "button", "aria-pressed": lv === L ? "true" : "false", onclick: function () { pjUI.lv = L; render(); } }, L); })),
          h("div", { class: "chips", style: "margin:0" }, [["bat", "Hitters"], ["pit", "Pitchers"]].map(function (o) { return h("button", { class: "chip", type: "button", "aria-pressed": pjUI.role === o[0] ? "true" : "false", onclick: function () { pjUI.role = o[0]; render(); } }, o[1]); }))),
        h("div", { class: "filters" }, search, h("label", { for: "pj-state" }, "State "), stateSel, h("label", { class: "pjchk" }, unc, " Uncommitted only"), h("label", { class: "pjchk" }, shortBox, " Include short samples (under " + (bat ? "60 PA" : "15 IP") + ")")))) ];
    var p = id ? P[id] : null;
    if (id && !p) return notFound();
    if (p) {
      var s = S[p.sid], b = B[p.id], r = PI[p.id], cards = [];
      if (b && qualB(b)) cards.push(pjBat(b, lv));
      if (r && qualP(r)) cards.push(pjPit(r, lv));
      out.push(h("section", { class: "section pjdetail" }, h("div", { class: "sechead" }, h("h2", null, p.name), h("span", { class: "note" }, s.name + " · " + s.div + " · " + (p.pos && p.pos !== "NA" ? p.pos + " · " : "") + "2025-26"), link("p-" + p.id, "Player page"), link("proj", "Close")),
        cards.length ? h("div", { class: "grid2", style: "margin-top:10px" }, cards.map(function (x) {
          var line = x.kind === "bat" ? b.PA + " PA · " + r3(b.BA) + "/" + r3(b.OBP) + "/" + r3(b.SLG) + " · " + f1(x.k) + "% K · " + f1(x.bb) + "% BB" : r.IP + " IP · " + f2(r.ERA) + " ERA · " + f1(x.k) + "% K · " + f1(x.bb) + "% BB";
          return h("div", null, h("p", { class: "unq", style: "margin:0 0 4px" }, (x.kind === "bat" ? "Hitting: " : "Pitching: ") + line), pjBlock(x, lv, null), h("div", { style: "margin-top:10px" }, pjLevels(function (L) { return x.kind === "bat" ? pjBat(b, L) : pjPit(r, L); })));
        })) : h("p", { class: "unq" }, "Not enough at-bats or innings to project (needs 25 AB or 10 IP).")));
      cards.forEach(function (x) { out.push(pjCompTable(x, lv)); });
    }
    out.push(pjManual());
    out.push(rows.length ? table({ id: "proj-" + pjUI.role, title: rows.length + (bat ? " hitters" : " pitchers") + " projected at " + lv, note: (pjUI.short ? "Freshmen with " + (bat ? "25+ AB" : "10+ IP") + "; lines under " + (bat ? "60 PA" : "15 IP") + " swing a lot" : "Freshmen with " + (bat ? "60+ PA" : "15+ IP") + ", the study's minimum") + ". Click Range for his range and comps.", cols: cols, rows: rows, sort: { k: "_pm", dir: -1 }, file: "projections-" + (bat ? "hitters" : "pitchers") + "-" + lv.toLowerCase() })
      : h("p", { class: "unq" }, "No players match."));
    out.push(pjMethod());
    return out;
  }

