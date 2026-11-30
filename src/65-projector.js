  // ---------- projector (JUCO line -> four-year projection) ----------
  // Model and comps come from translation.js (TR.model; comps are TRH / TRP rows, first four-year stop only).
  // Hitters: four-year OPS+ = a + b * JUCO OPS+, fit per level; projections above model.top[0] are pulled model.top[1] of the way back
  // (in back-testing the very top projections ran high). Pitchers: ln(four-year ERA-) = a + b * JUCO K-BB%, fit per level; ERA+ = 10000 / ERA-.
  // Ranges are the real 10/25/75/90th percentile misses of past transfers. Regular chance: logistic fit by level.
  var PJ = TR ? TR.model : null, PJL = ["NAIA", "D1", "D2", "D3"];
  var PJ_LG = { MCCAA: "MCCAA (Michigan)", OCCAC: "OCCAC (Ohio)", R4: "NJCAA Region 4 (N. Illinois, Wisconsin)", R24: "NJCAA Region 24 (S. Illinois, Indiana)" };
  var PJ_COMP_H = TRH.filter(function (r) { return !r[5]; }), PJ_COMP_P = TRP.filter(function (r) { return !r[5]; });
  var pjUI = { lv: "NAIA", role: "bat", state: "all", unc: false, short: false, q: "", cmp: { pick: "", name: "", avg: ".300", obp: ".390", slg: ".450", k: "17", era: "5.00", kp: "19", bbp: "10" },
    man: { kind: "bat", lg: "MCCAA", pa: "180", avg: ".330", obp: ".430", slg: ".520", k: "15", bb: "12", ip: "60", era: "3.60", kp: "25", bbp: "10" } };
  // Sample-size and extreme-line adjustments (apply before the fit): a short line is pulled toward average by how much smaller
  // it is than a typical study player's (214 PA / 54 IP), and anything past the study's 90th percentile counts half.
  var PJ_ADJ = { h: { ref: 214, k: 200, to: 100, soft: 166 }, p: { ref: 54, k: 40, to: 10, soft: 22 } };
  function pjAdj(kind, v, n) {
    var A = PJ_ADJ[kind], f = isNaN(n) || n == null ? 1 : Math.min(1, (n / (n + A.k)) / (A.ref / (A.ref + A.k)));
    var adj = A.to + (v - A.to) * f, use = adj > A.soft ? A.soft + 0.5 * (adj - A.soft) : adj;
    return { f: f, adj: adj, use: use };
  }
  function pjLg(s) { return /^MCCAA/.test(s.div) ? "MCCAA" : /^OCCAC/.test(s.div) ? "OCCAC" : /Region 24/.test(s.div) ? "R24" : "R4"; }
  function pjLogit(a, x) { return 1 / (1 + Math.exp(-(a[0] + a[1] * x))); }
  function pjWord(v) { return v >= 120 ? "well above average" : v >= 105 ? "above average" : v >= 95 ? "about average" : v >= 85 ? "below average" : "well below average"; }
  // Chance of a regular role, in words.
  function pjChance(p) { return p >= 0.75 ? "Very likely" : p >= 0.6 ? "Likely" : p >= 0.45 ? "Toss-up" : p >= 0.3 ? "Unlikely" : "Long shot"; }
  function pjIn10(p) { return "about " + Math.max(1, Math.min(9, Math.round(p * 10))) + " in 10"; }
  function pjChanceTag(p) { return h("span", { class: "chance ch-" + pjChance(p).toLowerCase().replace(/[^a-z]/g, ""), title: "Players like him became regulars " + pjIn10(p) + " times" }, pjChance(p)); }
  // Core projections from plain numbers (rates in percent).
  function pjH(lg, lv, x) {
    var e = PJ.lgH[lg], m = PJ.h[lv];
    var raw = x.opsp != null && !isNaN(x.opsp) ? x.opsp : 100 * (x.obp / e[0] + x.slg / e[1] - 1);
    var A = pjAdj("h", raw, x.pa), opsp = A.use, mid0 = m.a + m.b * opsp, T = PJ.top[0], mid = mid0 > T ? T + PJ.top[1] * (mid0 - T) : mid0;
    var pavg = m.avg[0] + m.avg[1] * x.avg;
    return { kind: "bat", n: x.pa, avg: x.avg, obp: x.obp, slg: x.slg, iso: x.slg - x.avg, k: x.k, bb: x.bb, opsp: raw, A: A, capped: A.adj > m.cap, mid0: mid0, mid: mid, a: m.a, b: m.b,
      R: m.eq.map(function (q) { return mid + q; }), ops: m.ops[0] + m.ops[1] * mid, pavg: pavg, avgR: [pavg + m.avgq[1], pavg + m.avgq[2]],
      pk: isNaN(x.k) ? NaN : m.k[0] + m.k[1] * x.k, reg: pjLogit(m.reg, opsp), lg: lg };
  }
  function pjP(lg, lv, x) {
    var m = PJ.p[lv], eraP = x.era > 0 ? 100 * PJ.lgP[lg] / x.era : x.era === 0 ? 300 : NaN, kbb0 = x.k - x.bb, A = pjAdj("p", kbb0, x.ip), kbb = A.use, lm = m.a + m.b * kbb;
    return { kind: "pit", n: x.ip, era: x.era, k: x.k, bb: x.bb, kbb: kbb0, A: A, capped: A.adj > m.cap, eraP: eraP, lm: lm, mid: 10000 / Math.exp(lm), a: m.a, b: m.b,
      R: [3, 2, 1, 0].map(function (i) { return 10000 / Math.exp(lm + m.eq[i]); }), pera: m.lgERA * Math.exp(lm) / 100,
      pk: m.k[0] + m.k[1] * x.k, pbb: m.bb[0] + m.bb[1] * x.bb, reg: pjLogit(m.reg, kbb), lg: lg };
  }
  function pjBat(b, lv) { return pjH(pjLg(S[b.p.sid]), lv, { pa: b.PA, avg: b.BA, obp: b.OBP, slg: b.SLG, k: b.PA ? 100 * b.SO / b.PA : NaN, bb: b.PA ? 100 * b.BB / b.PA : NaN }); }
  function pjPit(r, lv) { var bf = r.outs + r.H + r.BB + (r.HBP || 0); return pjP(pjLg(S[r.p.sid]), lv, { ip: r.outs / 3, era: r.ERA, k: bf ? 100 * r.SO / bf : NaN, bb: bf ? 100 * r.BB / bf : NaN }); }
  function pjNearest(rows, f, t, sd, w) {
    return rows.map(function (r) { var a = f(r), d = 0; a.forEach(function (y, i) { if (!isNaN(t[i])) d += w[i] * Math.pow((y - t[i]) / sd[i], 2); }); return [d, r]; })
      .sort(function (a, b) { return a[0] - b[0]; }).slice(0, 10).map(function (z) { return z[1]; });
  }
  function pjComps(x, lv) {
    if (x.kind === "bat") return pjNearest(PJ_COMP_H.filter(function (r) { return r[3] === lv; }), function (r) { return [r[11], r[8], r[10] - r[8], r[12], r[13]]; }, [x.opsp, x.avg, x.iso, x.k, x.bb], [39.1, .0565, .0846, 6.23, 3.99], [2, 1, 1, 1, 1]);
    return pjNearest(PJ_COMP_P.filter(function (r) { return r[3] === lv; }), function (r) { return [r[8] - r[9], r[8], r[9], Math.min(r[10], 300)]; }, [x.kbb, x.k, x.bb, Math.min(x.eraP, 300)], [8.44, 6.94, 4.45, 60], [2, 1, 1, 1]);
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
  function pjBlock(x, lv) {
    var bat = x.kind === "bat", u = bat ? "OPS+" : "ERA+";
    var say = bat ? "That's " + pjWord(x.mid) + " for a " + lv + " hitter. His JUCO OPS+ is " + Math.round(x.opsp) + ", meaning his OPS was " + (x.opsp >= 100 ? Math.round(x.opsp - 100) + "% better" : Math.round(100 - x.opsp) + "% worse") + " than his league's average."
      : "That's " + pjWord(x.mid) + " for a " + lv + " pitcher, or about a " + f2(x.pera) + " ERA where the typical " + lv + " conference ERA is " + f2(PJ.p[lv].lgERA) + ". His JUCO K-BB% is " + f1(x.kbb) + (isNaN(x.eraP) ? "" : " and his JUCO ERA+ is " + Math.round(x.eraP)) + ".";
    var tiles = bat ? [[r3(x.pavg), "projected batting average"], [r3(x.ops), "projected OPS"], [isNaN(x.pk) ? "—" : Math.round(x.pk) + "%", "projected strikeout rate"], [pjChance(x.reg), "regular role: " + pjIn10(x.reg)]]
      : [[f2(x.pera), "projected ERA"], [Math.round(x.pk) + "%", "projected strikeout rate"], [Math.round(x.pbb) + "%", "projected walk rate"], [pjChance(x.reg), "regular role: " + pjIn10(x.reg)]];
    var small = bat ? x.n < 60 : x.n < 15;
    return h("div", { class: "pjblock" },
      h("div", { class: "pjbig" }, h("b", null, String(Math.round(x.mid))), h("span", null, "projected four-year " + u + " at " + lv)),
      h("p", { class: "pjsay" }, say), pjBar(x),
      h("p", { class: "unq pjleg" }, "Navy line: most likely. Teal: the middle half of similar past transfers landed here (" + Math.round(x.R[1]) + "–" + Math.round(x.R[2]) + "). Light teal: 8 in 10 did (" + Math.round(x.R[0]) + "–" + Math.round(x.R[3]) + ")."),
      h("dl", { class: "pjtiles" }, tiles.map(function (t) { return h("div", null, h("dt", null, t[0]), h("dd", null, t[1])); })),
      x.capped ? h("p", { class: "pjwarn" }, "His line is beyond almost every past transfer (over " + (bat ? "JUCO OPS+ " + Math.round(PJ.h[lv].cap) : "K-BB% " + f1(PJ.p[lv].cap)) + "), so there's little history to project from. Lean on the comps.") : null,
      small ? h("p", { class: "pjwarn" }, "Only " + (bat ? Math.round(x.n) + " PA" : f1(x.n) + " IP") + ", below the study's minimum (" + (bat ? "60 PA" : "15 IP") + "). A line this short swings a lot, so treat this loosely.") : null);
  }
  // "Show the math" for one projection.
  function pjSteps(x, lv, withStats) {
    var bat = x.kind === "bat", e = PJ.lgH[x.lg], steps, m = bat ? PJ.h[lv] : PJ.p[lv];
    if (bat) {
      steps = [
        ["His league", PJ_LG[x.lg] + ": typical OBP " + r3(e[0]) + ", typical SLG " + r3(e[1]) + "."],
        ["JUCO OPS+", "100 × (" + r3(x.obp) + " ÷ " + r3(e[0]) + " + " + r3(x.slg) + " ÷ " + r3(e[1]) + " − 1) = " + Math.round(x.opsp) + "."],
        x.A.f < 0.995 ? ["Adjust for sample size", Math.round(x.n) + " PA is fewer than the " + PJ_ADJ.h.ref + " PA a typical player in the study had, so his OPS+ is pulled " + Math.round((1 - x.A.f) * 100) + "% of the way toward 100: " + Math.round(x.A.adj) + "."] : null,
        x.A.adj > PJ_ADJ.h.soft ? ["Soften an extreme line", "Past " + PJ_ADJ.h.soft + " (higher than 9 in 10 past transfers), each extra point counts half: " + PJ_ADJ.h.soft + " + ½ × " + Math.round(x.A.adj - PJ_ADJ.h.soft) + " = " + Math.round(x.A.use) + "."] : null,
        ["Carry it to " + lv, f1(x.a) + " + " + x.b.toFixed(2) + " × " + Math.round(x.A.use) + " = " + Math.round(x.mid0) + ". At " + lv + ", each 10 points of JUCO OPS+ has been worth about " + f1(x.b * 10) + " points."],
        x.mid0 > PJ.top[0] ? ["Pull back the top", "Projections above " + PJ.top[0] + " ran high in testing, so the part above " + PJ.top[0] + " is cut in half: " + PJ.top[0] + " + ½ × " + Math.round(x.mid0 - PJ.top[0]) + " = " + Math.round(x.mid) + "."] : null,
        ["Range", "Past transfers missed their projection by these amounts: 8 in 10 between " + Math.round(PJ.h[lv].eq[0]).toString().replace("-", "−") + " and +" + Math.round(PJ.h[lv].eq[3]) + ", half between " + Math.round(PJ.h[lv].eq[1]).toString().replace("-", "−") + " and +" + Math.round(PJ.h[lv].eq[2]) + "."]];
    } else {
      steps = [
        ["K-BB%", f1(x.k) + "% strikeouts − " + f1(x.bb) + "% walks = " + f1(x.kbb) + "."],
        x.A.f < 0.995 ? ["Adjust for sample size", f1(x.n) + " IP is fewer than the " + PJ_ADJ.p.ref + " IP a typical pitcher in the study had, so his K-BB% is pulled " + Math.round((1 - x.A.f) * 100) + "% of the way toward " + PJ_ADJ.p.to + ": " + f1(x.A.adj) + "."] : null,
        x.A.adj > PJ_ADJ.p.soft ? ["Soften an extreme line", "Past " + PJ_ADJ.p.soft + " K-BB% (higher than 9 in 10 past transfers), each extra point counts half: " + f1(x.A.use) + "."] : null,
        ["Carry it to " + lv, "Expected ERA− = e^(" + x.a.toFixed(2) + " " + (x.b < 0 ? "−" : "+") + " " + Math.abs(x.b).toFixed(4) + " × " + f1(x.A.use) + ") = " + Math.round(10000 / x.mid) + ", so ERA+ = 10000 ÷ " + Math.round(10000 / x.mid) + " = " + Math.round(x.mid) + "."],
        ["ERA", "Typical " + lv + " conference ERA " + f2(PJ.p[lv].lgERA) + " × " + Math.round(10000 / x.mid) + " ÷ 100 = " + f2(x.pera) + "."],
        ["Range", "Past " + lv + " pitchers missed their projection by a lot: with a projection like this, half landed between " + Math.round(x.R[1]) + " and " + Math.round(x.R[2]) + " ERA+, and 8 in 10 between " + Math.round(x.R[0]) + " and " + Math.round(x.R[3]) + "."]];
    }
    if (withStats) steps = steps.concat(bat ? [
      ["Batting average", "From past " + lv + " transfers: " + r3(m.avg[0]) + " + " + m.avg[1].toFixed(2) + " × his JUCO average " + r3(x.avg) + " = " + r3(x.pavg) + "."],
      ["OPS", "Turned from his projected OPS+ with the typical " + lv + " link between the two: " + m.ops[0].toFixed(3).replace(/^0/, "") + " + " + m.ops[1].toFixed(4) + " × " + Math.round(x.mid) + " = " + r3(x.ops) + "."],
      isNaN(x.pk) ? null : ["Strikeout rate", f1(m.k[0]) + " + " + m.k[1].toFixed(2) + " × his JUCO " + f1(x.k) + "% = " + Math.round(x.pk) + "%. Strikeout rate follows a hitter more than any other stat."]]
      : [["Strikeout rate", f1(m.k[0]) + " + " + m.k[1].toFixed(2) + " × his JUCO " + f1(x.k) + "% = " + Math.round(x.pk) + "%."], ["Walk rate", f1(m.bb[0]) + " + " + m.bb[1].toFixed(2) + " × his JUCO " + f1(x.bb) + "% = " + Math.round(x.pbb) + "%."]]);
    return steps.filter(Boolean);
  }
  function pjOl(steps) { return h("ol", null, steps.map(function (s) { return h("li", null, h("b", null, s[0] + ": "), s[1]); })); }
  // How a compare's numbers are found: the JUCO player's projection, the four-year player's line, the odds, the edge column.
  function pjCmpMath(x, lv, o, jName, typed) {
    var bat = x.kind === "bat", m = bat ? PJ.h[lv] : PJ.p[lv], sd = (m.eq[3] - m.eq[0]) / 2.563, other;
    if (!typed) other = o.name + "'s real first two seasons at " + o.school + ", from The Baseball Cube. His " + (bat ? "OPS+" : "ERA+") + " of " + Math.round(o.plus) + " compares him with his own conference those seasons, so it's on the same scale as the projection.";
    else if (bat) other = "Typed-in line: OPS = OBP + SLG = " + r3(o.ops) + ". It's turned into OPS+ with the typical " + lv + " link between OPS and OPS+: (" + r3(o.ops) + " − " + m.ops[0].toFixed(3).replace(/^0/, "") + ") ÷ " + m.ops[1].toFixed(4) + " = " + Math.round(o.plus) + ". That uses an average " + lv + " conference, so it's close but not exact for his actual conference.";
    else other = "Typed-in line: ERA+ = 100 × typical " + lv + " conference ERA " + f2(m.lgERA) + " ÷ his ERA " + f2(o.era) + " = " + Math.round(o.plus) + ".";
    var odds = bat
      ? "Past " + lv + " hitters landed within " + Math.round(-m.eq[0]) + " points below to " + Math.round(m.eq[3]) + " above their projection 8 times in 10. Treated as a bell curve, that's a typical miss of about " + Math.round(sd) + " points. " + o.name + "'s " + Math.round(o.plus) + " is " + Math.abs(Math.round(o.plus - x.mid)) + " points " + (o.plus >= x.mid ? "above" : "below") + " the projection of " + Math.round(x.mid) + ", so the chance " + jName + " ends up higher is about " + Math.round(o.p * 100) + "% (" + pjIn10(o.p) + ")."
      : "Pitching results spread more: 8 in 10 past " + lv + " pitchers landed within a factor of about " + Math.exp(m.eq[3]).toFixed(2) + " of their projected ERA either way. Treated as a bell curve on that scale, the chance " + jName + "'s real ERA+ beats " + Math.round(o.plus) + " (projection " + Math.round(x.mid) + ") is about " + Math.round(o.p * 100) + "% (" + pjIn10(o.p) + ").";
    return h("details", { class: "pjmath pjcmpmath" }, h("summary", null, "How these numbers are found"),
      h("h4", null, "1. " + jName.charAt(0).toUpperCase() + jName.slice(1) + "'s projected line at " + lv), pjOl(pjSteps(x, lv, true)),
      h("h4", null, "2. The four-year player's line"), h("p", null, other),
      h("h4", null, "3. The odds"), h("p", null, odds),
      h("h4", null, "4. The Edge column"), h("p", null, "Projected minus four-year, in that stat's units. Teal means the JUCO player has the edge, red means the four-year player does. For ERA, strikeouts and walks, the better direction is used (a lower ERA or walk rate is an edge)."),
      h("p", { class: "unq" }, link("research", "Full method, worked examples and accuracy test →")));
  }
  function pjMath(x, lv) {
    var steps = pjSteps(x, lv, false);
    return h("details", { class: "pjmath" }, h("summary", null, "Show the math"), pjOl(steps),
      h("p", { class: "unq" }, "Regular role: " + Math.round(x.reg * 100) + "% of players like him became regulars at " + lv + " (" + pjChance(x.reg).toLowerCase() + "). ", link("research", "How this was built →")));
  }
  function pjCompTable(x, lv) {
    var c = pjComps(x, lv), bat = x.kind === "bat";
    var regs = c.filter(function (r) { return bat ? r[19] : r[16]; }).length, md = trMed(c.map(function (r) { return bat ? r[17] : r[15]; }));
    var head = bat ? ["Player", "JUCO", "Went to", "Year", "JUCO OPS+", "JUCO BA/OBP/SLG", "4-yr OPS+", "4-yr BA", "4-yr OPS", "Regular"]
      : ["Player", "JUCO", "Went to", "Year", "JUCO IP", "JUCO K-BB%", "JUCO ERA", "4-yr ERA+", "4-yr ERA", "4-yr K-BB%", "Regular"];
    var body = c.map(function (r) {
      var s = S[r[1]], jl = s ? link("w-" + s.id, s.short) : r[1], fl = d1Tag(r[2]);
      var cells = bat ? [r[0], jl, fl, r[4], plusTag(r[11], "h"), r3(r[8]) + "/" + r3(r[9]) + "/" + r3(r[10]), plusTag(r[17], "h"), r3(r[15]), r3(r[16]), r[19] ? "Yes" : ""]
        : [r[0], jl, fl, r[4], f1(r[6]), f1(r[8] - r[9]), f2(r[7]), plusTag(r[15], "p"), f2(r[12]), f1(r[13] - r[14]), r[16] ? "Yes" : ""];
      return h("tr", null, cells.map(function (v, i) { return h("td", { class: i < 3 || i === cells.length - 1 ? "l" : null }, v); }));
    });
    return h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "His 10 closest comps at " + lv), h("span", { class: "note" }, "Past transfers to " + lv + " with the most similar JUCO lines. Median four-year " + (bat ? "OPS+" : "ERA+") + ": " + Math.round(md) + ". " + regs + " of 10 became regulars.")),
      h("div", { class: "tablewrap" }, h("table", { class: "stats pjnm" }, h("thead", null, h("tr", null, head.map(function (t, i) { return h("th", { class: i < 3 || i === head.length - 1 ? "l" : null, scope: "col" }, t); }))), h("tbody", null, body))));
  }
  function pjLevels(fn) {
    return h("div", { class: "tablewrap" }, h("table", { class: "stats pjlv" }, h("thead", null, h("tr", null, ["Level", "Projected", "Middle half", "8 in 10", "Regular role"].map(function (t, i) { return h("th", { class: i === 0 || i === 4 ? "l" : null, scope: "col" }, t); }))),
      h("tbody", null, PJL.map(function (lv) { var x = fn(lv); return h("tr", null, h("td", { class: "l" }, h("b", null, lv), lv === "D3" ? h("small", { class: "unq", title: "Only about 60 hitters and 33 pitchers in the data went D3" }, " (thin data)") : null), h("td", null, h("b", null, String(Math.round(x.mid)))), h("td", null, Math.round(x.R[1]) + "–" + Math.round(x.R[2])), h("td", null, Math.round(x.R[0]) + "–" + Math.round(x.R[3])), h("td", { class: "l" }, pjChanceTag(x.reg))); }))));
  }
  function pjNcdf(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
  // Compare with a four-year player (from the outcomes data or typed in), at that player's level.
  function pjCompare(fn, kind, who) {
    var c = pjUI.cmp, bat = kind === "bat", out = h("div", { class: "pjcmpout" });
    var pool = bat ? TRH : TRP, lab = function (r) { return r[0] + " — " + ((FOUR_BY_ID[r[2]] || {}).short || r[2]) + " (" + r[4] + ")"; };
    var listId = "pjc-list-" + kind;
    var dl = h("datalist", { id: listId }, pool.map(function (r) { return h("option", { value: lab(r) }); }));
    function num(v) { var x = parseFloat(v); return isFinite(x) ? x : NaN; }
    function paint() {
      out.replaceChildren();
      var row = null; pool.forEach(function (r) { if (lab(r) === c.pick) row = r; });
      var lv = row ? row[3] : (c.lv || "NAIA"), x = fn(lv), o;
      if (bat) {
        if (row) o = { name: row[0], school: (FOUR_BY_ID[row[2]] || {}).name || row[2], sub: ((FOUR_BY_ID[row[2]] || {}).short || row[2]) + ", first two seasons", plus: row[17], avg: row[15], ops: row[16], k: row[18] };
        else { var a = num(c.avg), ob = num(c.obp), sl = num(c.slg); if ([a, ob, sl].some(isNaN)) { add(out, h("p", { class: "unq" }, "Pick a four-year player or type his AVG, OBP and SLG.")); return; }
          var m = PJ.h[lv]; o = { name: c.name || "Four-year player", sub: "typed-in line at " + lv, plus: (ob + sl - m.ops[0]) / m.ops[1], avg: a, ops: ob + sl, k: num(c.k) }; }
      } else {
        if (row) o = { name: row[0], school: (FOUR_BY_ID[row[2]] || {}).name || row[2], sub: ((FOUR_BY_ID[row[2]] || {}).short || row[2]) + ", first two seasons", plus: row[15], era: row[12], k: row[13], bb: row[14] };
        else { var er = num(c.era), kp = num(c.kp), bp = num(c.bbp); if ([er, kp, bp].some(isNaN) || er <= 0) { add(out, h("p", { class: "unq" }, "Pick a four-year pitcher or type his ERA, K% and BB%.")); return; }
          o = { name: c.name || "Four-year pitcher", sub: "typed-in line at " + lv, plus: 100 * PJ.p[lv].lgERA / er, era: er, k: kp, bb: bp }; }
      }
      function edge(d, dec, better) { if (isNaN(d)) return ""; var mag = dec ? Math.abs(d).toFixed(dec).replace(/^0/, "") : String(Math.round(Math.abs(d))); if (parseFloat(mag) === 0) return h("span", { class: "unq" }, "even"); var g = d * better; return h("span", { class: g > 0 ? "plus pl-good" : "plus pl-low" }, (d > 0 ? "+" : "−") + mag); }
      var rows = bat ? [["OPS+ (100 = conference average)", Math.round(x.mid), Math.round(o.plus), edge(x.mid - o.plus, 0, 1)], ["Batting average", r3(x.pavg), r3(o.avg), edge(x.pavg - o.avg, 3, 1)], ["OPS", r3(x.ops), r3(o.ops), edge(x.ops - o.ops, 3, 1)], ["Strikeout rate", isNaN(x.pk) ? "—" : Math.round(x.pk) + "%", isNaN(o.k) ? "—" : Math.round(o.k) + "%", edge(x.pk - o.k, 0, -1)]]
        : [["ERA+ (100 = conference average)", Math.round(x.mid), Math.round(o.plus), edge(x.mid - o.plus, 0, 1)], ["ERA", f2(x.pera), f2(o.era), edge(x.pera - o.era, 2, -1)], ["Strikeout rate", Math.round(x.pk) + "%", Math.round(o.k) + "%", edge(x.pk - o.k, 0, 1)], ["Walk rate", Math.round(x.pbb) + "%", Math.round(o.bb) + "%", edge(x.pbb - o.bb, 0, -1)]];
      // Chance of out-doing him, from the spread of past misses (normal approximation of the 10th-90th percentile band).
      var p;
      if (bat) { var sd = (PJ.h[lv].eq[3] - PJ.h[lv].eq[0]) / 2.563; p = 1 - pjNcdf((o.plus - x.mid) / sd); }
      else { var sdl = (PJ.p[lv].eq[3] - PJ.p[lv].eq[0]) / 2.563; p = pjNcdf((Math.log(10000 / o.plus) - x.lm) / sdl); }
      var d = x.mid - o.plus; o.p = p;
      add(out, [h("div", { class: "tablewrap" }, h("table", { class: "stats pjnm" }, h("thead", null, h("tr", null, h("th", { class: "l" }, "At " + lv), h("th", null, (who || "JUCO player") + " (projected)"), h("th", null, o.name + " (" + o.sub + ")"), h("th", null, "Edge"))),
        h("tbody", null, rows.map(function (r) { return h("tr", null, h("td", { class: "l" }, r[0]), h("td", null, h("b", null, String(r[1]))), h("td", null, String(r[2])), h("td", null, r[3])); })))),
        h("p", { class: "pjsay" }, (who || "He") + " projects " + (Math.abs(d) < 5 ? "about even with " : Math.round(Math.abs(d)) + " " + (bat ? "OPS+" : "ERA+") + " points " + (d > 0 ? "ahead of " : "behind ")) + o.name + ". Going by how far past transfers landed from their projections, his odds of " + (bat ? "out-hitting him" : "preventing runs better") + " are " + pjIn10(p) + "."),
        h("p", { class: "unq" }, "The JUCO side is a projection with a wide range; the four-year side is a real line. Both are measured against the " + lv + " conference average."),
        pjCmpMath(x, lv, o, who || "the JUCO player", !row)]);
    }
    var pick = h("input", { list: listId, placeholder: "Search a four-year player", value: c.pick });
    pick.addEventListener("change", function () { c.pick = pick.value; paint(); });
    pick.addEventListener("input", function () { if (!pick.value) { c.pick = ""; paint(); } });
    function fld(key, label) { var i = h("input", { inputmode: "decimal", value: c[key] }); i.addEventListener("input", function () { c[key] = i.value; c.pick = ""; pick.value = ""; paint(); }); return h("label", { class: "pjf" }, h("span", null, label), i); }
    var lvSel = h("select", null, PJL.map(function (L) { return h("option", { value: L, selected: (c.lv || "NAIA") === L }, L); }));
    lvSel.addEventListener("change", function () { c.lv = lvSel.value; c.pick = ""; pick.value = ""; paint(); });
    var nm = h("input", { value: c.name, placeholder: "Name" }); nm.addEventListener("input", function () { c.name = nm.value; paint(); });
    paint();
    return h("details", { class: "placedet pjcmp", open: c.open ? true : null, ontoggle: function (e) { c.open = e.target.open; } }, h("summary", null, h("strong", null, "Compare with a four-year player"), " ", h("span", { class: "unq" }, "for example one of your own players, on the same scale")),
      h("div", { class: "pjman" }, h("div", null, dl, h("label", { class: "pjf" }, h("span", null, "Four-year player from Transfer outcomes"), pick), h("p", { class: "unq" }, "Or type a four-year line:"),
        h("div", { class: "pjfields" }, h("label", { class: "pjf" }, h("span", null, "Name"), nm), h("label", { class: "pjf" }, h("span", null, "Level"), lvSel),
          bat ? [fld("avg", "AVG"), fld("obp", "OBP"), fld("slg", "SLG"), fld("k", "K%")] : [fld("era", "ERA"), fld("kp", "K%"), fld("bbp", "BB%")])), out));
  }
  // Compact box for the player page.
  function pjPlayerBox(p) {
    if (!PJ) return null;
    var b = B[p.id], r = PI[p.id], parts = [];
    if (b && qualB(b)) parts.push(["Hitting: projected four-year OPS+", function (lv) { return pjBat(b, lv); }]);
    if (r && qualP(r)) parts.push(["Pitching: projected four-year ERA+", function (lv) { return pjPit(r, lv); }]);
    if (!parts.length) return null;
    return h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "Projection at the next level"), h("span", { class: "note" }, "From his 2025-26 line and " + (PJ_COMP_H.length + PJ_COMP_P.length).toLocaleString() + " past JUCO transfers. 100 = conference average."), link("proj-" + p.id, "Range, comps and math →")),
      h("div", { class: "grid2", style: "margin-top:8px" }, parts.map(function (x) { return h("div", null, h("h3", { class: "pjh3" }, x[0]), pjLevels(x[1])); })));
  }
  function pjKey() {
    return h("dl", { class: "pjkey" },
      [["Proj OPS+ / ERA+", "His most likely four-year line, compared with the conference. 100 is average; 115 is 15% better."],
       ["Middle half", "Half of past transfers with lines like his landed in this range."],
       ["Regular role", "How often players like him earned 60%+ of a lineup spot's at-bats or 8%+ of team innings: very likely, likely, toss-up, unlikely or long shot."],
       ["JUCO OPS+", "His 2025-26 OPS compared with his league's typical OPS. 100 is average."],
       ["K-BB%", "Strikeout rate minus walk rate: the best single pitching number for the next level."]].map(function (x) { return h("div", null, h("dt", null, x[0]), h("dd", null, x[1])); }));
  }
  function pjManual() {
    var m = pjUI.man, out = h("div", { class: "pjout" });
    function num(v) { var x = parseFloat(v); return isFinite(x) ? x : NaN; }
    function cur(lv) { return m.kind === "bat" ? pjH(m.lg, lv, { pa: num(m.pa), avg: num(m.avg), obp: num(m.obp), slg: num(m.slg), k: num(m.k), bb: num(m.bb) }) : pjP(m.lg, lv, { ip: num(m.ip), era: num(m.era), k: num(m.kp), bb: num(m.bbp) }); }
    function bad() { return m.kind === "bat" ? [m.avg, m.obp, m.slg].some(function (v) { return isNaN(num(v)); }) : (isNaN(num(m.kp)) || isNaN(num(m.bbp))); }
    function paint() {
      out.replaceChildren();
      if (bad()) { add(out, h("p", { class: "unq" }, m.kind === "bat" ? "Enter at least AVG, OBP and SLG." : "Enter at least K% and BB%.")); return; }
      var x = cur(pjUI.lv); add(out, [pjBlock(x, pjUI.lv), pjMath(x, pjUI.lv)]);
    }
    function fld(key, label) { var i = h("input", { id: "pjm-" + key, inputmode: "decimal", value: m[key] }); i.addEventListener("input", function () { m[key] = i.value; paint(); }); return h("label", { class: "pjf" }, h("span", null, label), i); }
    var lg = h("select", { id: "pjm-lg" }, Object.keys(PJ_LG).map(function (k) { return h("option", { value: k, selected: m.lg === k }, PJ_LG[k]); }));
    lg.addEventListener("change", function () { m.lg = lg.value; paint(); });
    var fields = m.kind === "bat" ? [fld("pa", "PA"), fld("avg", "AVG"), fld("obp", "OBP"), fld("slg", "SLG"), fld("k", "K%"), fld("bb", "BB%")] : [fld("ip", "IP"), fld("era", "ERA"), fld("kp", "K%"), fld("bbp", "BB%")];
    paint();
    return h("details", { class: "placedet", open: pjUI.manOpen ? true : null, ontoggle: function (e) { pjUI.manOpen = e.target.open; } }, h("summary", null, h("strong", null, "Project a player who isn't on the site"), " ", h("span", { class: "unq" }, "Type in any JUCO line: a sophomore's career, an older player, or another region")),
      h("div", { class: "pjman" }, h("div", null,
        h("div", { class: "chips" }, [["bat", "Hitter"], ["pit", "Pitcher"]].map(function (o) { return h("button", { class: "chip", type: "button", "aria-pressed": m.kind === o[0] ? "true" : "false", onclick: function () { m.kind = o[0]; pjUI.manOpen = true; render(); } }, o[1]); })),
        h("label", { class: "pjf" }, h("span", null, "JUCO league"), lg), h("div", { class: "pjfields" }, fields),
        h("p", { class: "unq" }, "Sample line filled in. Use his whole JUCO career if you can. Level: " + pjUI.lv + " (change it above).")), out),
      pjCompare(function (lv) { return bad() ? cur(lv) : cur(lv); }, m.kind));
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
      bat ? { k: "_jo", l: "JUCO OPS+", t: "His 2025-26 OPS compared with his league's typical OPS (100 = average)", v: function (r) { return Math.round(r.x.opsp); } }
        : { k: "_kbb", l: "K-BB%", t: "Strikeout rate minus walk rate, 2025-26", v: function (r) { return Math.round(r.x.kbb * 10) / 10; }, cell: function (r) { return f1(r.x.kbb); } },
      { k: "_pm", l: "Proj " + (bat ? "OPS+" : "ERA+"), t: "Most likely four-year " + (bat ? "OPS+" : "ERA+") + " at " + lv + " (100 = conference average)", v: function (r) { return Math.round(r.x.mid); }, cell: function (r) { return plusTag(r.x.mid, bat ? "h" : "p"); } },
      { k: "_rng", l: "Middle half", t: "Half of past transfers with lines like his landed in this range", v: function (r) { return Math.round(r.x.R[1]) + "–" + Math.round(r.x.R[2]); }, sortv: function (r) { return r.x.R[1]; } },
      bat ? { k: "_pavg", l: "Proj BA", t: "Projected four-year batting average", v: function (r) { return Math.round(r.x.pavg * 1000) / 1000; }, cell: function (r) { return r3(r.x.pavg); } }
        : { k: "_pera", l: "Proj ERA", t: "Projected four-year ERA", v: function (r) { return Math.round(r.x.pera * 100) / 100; }, cell: function (r) { return f2(r.x.pera); }, asc: true },
      { k: "_reg", l: "Regular role", t: "How often players like him became regulars (60%+ of a lineup spot's at-bats, or 8%+ of team innings, in his first two seasons)", cls: "l", v: function (r) { return pjChance(r.x.reg); }, sortv: function (r) { return r.x.reg; }, cell: function (r) { return pjChanceTag(r.x.reg); } },
      C.commit,
      { k: "_go", l: "", t: "Range, comps and the math", nosort: true, cls: "l", v: function () { return ""; }, cell: function (r) { return link("proj-" + r.p.id, "Details →"); } }];
    var stateSel = h("select", { id: "pj-state", onchange: function (e) { pjUI.state = e.target.value; render(); } }, [["all", "All states"]].concat(STATES.map(function (s) { return [s, s]; })).map(function (o) { return h("option", { value: o[0], selected: pjUI.state === o[0] }, o[1]); }));
    var search = h("input", { type: "search", class: "q", placeholder: "Search players or schools", value: pjUI.q });
    search.addEventListener("input", function () { pjUI.q = search.value; var pos = search.selectionStart; render(); var el = document.querySelector(".pagehead input.q"); if (el) { el.focus(); el.setSelectionRange(pos, pos); } });
    var unc = h("input", { type: "checkbox", id: "pj-unc", checked: pjUI.unc ? true : null, onchange: function (e) { pjUI.unc = e.target.checked; render(); } });
    var shortBox = h("input", { type: "checkbox", id: "pj-short", checked: pjUI.short ? true : null, onchange: function (e) { pjUI.short = e.target.checked; render(); } });
    var out = [crumbs([["Home", "home"], ["Projector"]]),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Projector"),
        h("p", { class: "lede" }, "What each freshman's 2025-26 line would most likely turn into at the next level, based on how " + (PJ_COMP_H.length + PJ_COMP_P.length).toLocaleString() + " JUCO transfers from these five states actually did (2017-2026). These are ranges, not promises. ", link("research", "How it was built and how well it works →")),
        pjKey(),
        h("div", { class: "filters" }, h("strong", null, "Recruiting to:"), h("div", { class: "chips", style: "margin:0" }, PJL.map(function (L) { return h("button", { class: "chip", type: "button", "aria-pressed": lv === L ? "true" : "false", onclick: function () { pjUI.lv = L; render(); } }, L); })),
          h("div", { class: "chips", style: "margin:0" }, [["bat", "Hitters"], ["pit", "Pitchers"]].map(function (o) { return h("button", { class: "chip", type: "button", "aria-pressed": pjUI.role === o[0] ? "true" : "false", onclick: function () { pjUI.role = o[0]; render(); } }, o[1]); })),
          lv === "D3" ? h("span", { class: "unq" }, "Thin data at D3: about 60 hitters and 33 pitchers.") : null),
        h("div", { class: "filters" }, search, h("label", { for: "pj-state" }, "State "), stateSel, h("label", { class: "pjchk" }, unc, " Uncommitted only"), h("label", { class: "pjchk" }, shortBox, " Include short samples (under " + (bat ? "60 PA" : "15 IP") + ")")))) ];
    var p = id ? P[id] : null;
    if (id && !p) return notFound();
    if (p) {
      var s = S[p.sid], b = B[p.id], r = PI[p.id], cards = [];
      if (b && qualB(b)) cards.push([pjBat(b, lv), function (L) { return pjBat(b, L); }]);
      if (r && qualP(r)) cards.push([pjPit(r, lv), function (L) { return pjPit(r, L); }]);
      out.push(h("section", { class: "section pjdetail" }, h("div", { class: "sechead" }, h("h2", null, p.name), h("span", { class: "note" }, s.name + " · " + s.div + " · " + (p.pos && p.pos !== "NA" ? p.pos + " · " : "") + "2025-26"), link("p-" + p.id, "Player page"), link("proj", "Close")),
        cards.length ? h("div", { class: "grid2", style: "margin-top:10px" }, cards.map(function (c) {
          var x = c[0], line = x.kind === "bat" ? b.PA + " PA · " + r3(b.BA) + "/" + r3(b.OBP) + "/" + r3(b.SLG) + " · " + f1(x.k) + "% K · " + f1(x.bb) + "% BB" : r.IP + " IP · " + f2(r.ERA) + " ERA · " + f1(x.k) + "% K · " + f1(x.bb) + "% BB";
          return h("div", null, h("p", { class: "unq", style: "margin:0 0 4px" }, (x.kind === "bat" ? "Hitting: " : "Pitching: ") + line), pjBlock(x, lv), pjMath(x, lv), h("div", { style: "margin-top:10px" }, pjLevels(c[1])), pjCompare(c[1], x.kind, p.name));
        })) : h("p", { class: "unq" }, "Not enough at-bats or innings to project (needs 25 AB or 10 IP).")));
      cards.forEach(function (c) { out.push(pjCompTable(c[0], lv)); });
    }
    out.push(pjManual());
    out.push(rows.length ? table({ id: "proj-" + pjUI.role, title: rows.length + (bat ? " hitters" : " pitchers") + " projected at " + lv, note: (pjUI.short ? "Freshmen with " + (bat ? "25+ AB" : "10+ IP") + "; lines under " + (bat ? "60 PA" : "15 IP") + " swing a lot" : "Freshmen with " + (bat ? "60+ PA" : "15+ IP") + ", the study's minimum") + ". Hover a column for its meaning; Details shows the range, comps and math.", cols: cols, rows: rows, sort: { k: "_pm", dir: -1 }, file: "projections-" + (bat ? "hitters" : "pitchers") + "-" + lv.toLowerCase() })
      : h("p", { class: "unq" }, "No players match."));
    return out;
  }

