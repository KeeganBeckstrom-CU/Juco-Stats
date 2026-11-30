  // ---------- research: what JUCO stats tell you about the next level ----------
  // Everything here is computed from translation.js (TR.research holds the summary numbers built with the data).
  function rsLabel(r) { r = Math.abs(r) < 1e-9 ? 0 : r; return r < 0.1 ? "None" : r < 0.2 ? "Weak" : r < 0.3 ? "Some" : r < 0.4 ? "Useful" : "Strong"; }
  function rsSig(r) { var l = rsLabel(r); return h("span", { class: "sg sg-" + l.toLowerCase(), title: "Rank correlation " + r.toFixed(2) + " (0 = no link, 1 = perfect)" }, l, h("small", null, " " + r.toFixed(2).replace(/^(-?)0\./, "$1."))); }
  function rsTable(head, rows, cls) {
    return h("div", { class: "tablewrap" }, h("table", { class: "stats " + (cls || "") }, h("thead", null, h("tr", null, head.map(function (t, i) { return h("th", { class: i ? null : "l", scope: "col" }, t); }))),
      h("tbody", null, rows.map(function (r) { return h("tr", null, r.map(function (c, i) { return h("td", { class: i ? null : "l" }, c); })); }))));
  }
  function rsSec(id, title, kids) { return h("section", { class: "section rsec", id: "rs-" + id }, h("div", { class: "sechead" }, h("h2", null, title)), h("div", { class: "rbody" }, kids)); }
  function rsFind(rows, name) { var f = null; rows.forEach(function (r) { if (r[0] === name && !r[5]) f = r; }); return f; }
  function rsExampleHitter() {
    var r = rsFind(TRH, "Jeremy VanOosterum"); if (!r) return null;
    var s = S[r[1]], f = FOUR_BY_ID[r[2]], lg = s ? pjLg(s) : "MCCAA", e = PJ.lgH[lg], lv = r[3], m = PJ.h[lv];
    var x = pjH(lg, lv, { pa: r[7], avg: r[8], obp: r[9], slg: r[10], k: r[12], bb: r[13] });
    var inMid = r[17] >= x.R[1] && r[17] <= x.R[2], in80 = r[17] >= x.R[0] && r[17] <= x.R[3];
    var steps = [
      ["1. His JUCO line", (s ? s.name : r[1]) + " (" + PJ_LG[lg] + "), whole JUCO career: " + r[7] + " PA, " + r3(r[8]) + " / " + r3(r[9]) + " / " + r3(r[10]) + ", " + r[12] + "% strikeouts, " + r[13] + "% walks."],
      ["2. Compare him with his league", "A typical MCCAA hitter gets on base at " + r3(e[0]) + " and slugs " + r3(e[1]) + ". OPS+ = 100 × (" + r3(r[9]) + " ÷ " + r3(e[0]) + " + " + r3(r[10]) + " ÷ " + r3(e[1]) + " − 1) = " + Math.round(x.opsp) + ". His OPS was about " + Math.round(x.opsp - 100) + "% better than his league's."],
      ["3. Adjust for sample size", x.A.f < 0.995 ? "He had " + r[7] + " PA; a typical player in the study had " + PJ_ADJ.h.ref + ". A shorter line is less certain, so his OPS+ is pulled " + Math.round((1 - x.A.f) * 100) + "% of the way back toward 100: " + Math.round(x.A.adj) + ". (Lines past " + PJ_ADJ.h.soft + ", higher than 9 in 10 transfers, would also count half above " + PJ_ADJ.h.soft + ".)" : "Not needed: he had a full sample."],
      ["4. Carry it to " + lv, "From " + m.n + " past JUCO hitters who went NAIA, the fit is: four-year OPS+ = " + f1(m.a) + " + " + m.b.toFixed(2) + " × JUCO OPS+. So " + f1(m.a) + " + " + m.b.toFixed(2) + " × " + Math.round(x.A.use) + " = " + Math.round(x.mid0) + ". In words: each 10 points of JUCO OPS+ has been worth about 4 points at NAIA, because everyone gets pulled back toward average at a new level."],
      ["5. Pull back the very top", x.mid0 > PJ.top[0] ? "Projections above " + PJ.top[0] + " ran about 10–15 points high when tested, so the part above " + PJ.top[0] + " is cut in half: " + PJ.top[0] + " + ½ × " + Math.round(x.mid0 - PJ.top[0]) + " = " + Math.round(x.mid) + "." : "Not needed: his projection is under " + PJ.top[0] + "."],
      ["6. Add the range", "Past NAIA transfers landed within −" + Math.abs(Math.round(m.eq[1])) + " to +" + Math.round(m.eq[2]) + " of their projection half the time, and within −" + Math.abs(Math.round(m.eq[0])) + " to +" + Math.round(m.eq[3]) + " 8 times in 10. So: most likely " + Math.round(x.mid) + ", middle half " + Math.round(x.R[1]) + "–" + Math.round(x.R[2]) + ", 8 in 10 between " + Math.round(x.R[0]) + " and " + Math.round(x.R[3]) + "."],
      ["7. Chance of a regular role", "Hitters with a JUCO OPS+ like his became NAIA regulars " + pjIn10(x.reg) + " times (" + pjChance(x.reg).toLowerCase() + ")."],
      ["8. What actually happened", "At " + (f ? f.name : r[2]) + " (" + r[4] + "), his first two seasons: " + r[14] + " PA, " + r3(r[15]) + " average, " + r3(r[16]) + " OPS, " + r[17] + " OPS+" + (r[19] ? ", and he was a regular." : ".") + " That's " + (inMid ? "inside the middle-half range." : in80 ? "inside the 8-in-10 range, though outside the middle half." : "outside the range, one of the misses.")]];
    return h("div", { class: "rsex" }, h("h3", null, "Hitter: Jeremy VanOosterum, Glen Oaks CC to Cleary"), h("ol", { class: "rsteps" }, steps.map(function (t) { return h("li", null, h("b", null, t[0]), h("span", null, t[1])); })));
  }
  function rsExamplePitcher() {
    var r = rsFind(TRP, "Jacob Savina"); if (!r) return null;
    var s = S[r[1]], f = FOUR_BY_ID[r[2]], lg = s ? pjLg(s) : "OCCAC", lv = r[3], m = PJ.p[lv];
    var x = pjP(lg, lv, { ip: r[6], era: r[7], k: r[8], bb: r[9] });
    var em = Math.round(10000 / x.mid), in80 = r[15] >= x.R[0] && r[15] <= x.R[3], inMid = r[15] >= x.R[1] && r[15] <= x.R[2];
    var steps = [
      ["1. His JUCO line", (s ? s.name : r[1]) + " (" + PJ_LG[lg] + "): " + f1(r[6]) + " IP, " + f2(r[7]) + " ERA, " + r[8] + "% strikeouts, " + r[9] + "% walks. That ERA is an ERA+ of " + r[10] + " (" + (r[10] >= 100 ? Math.round(r[10] - 100) + "% better" : Math.round(100 - r[10]) + "% worse") + " than his league)."],
      ["2. Use K-BB%, not ERA", r[8] + " − " + r[9] + " = " + f1(r[8] - r[9]) + " K-BB%. ERA bounces around with defense and luck; strikeouts and walks are the pitcher's own, so they carry over better."],
      ["3. Carry it to " + lv, "From " + m.n + " past JUCO pitchers who went NAIA" + (x.A.f < 0.995 ? " (his K-BB% first pulled slightly toward " + PJ_ADJ.p.to + " for sample size, to " + f1(x.A.use) + ")" : "") + ": expected ERA− = e^(" + m.a.toFixed(2) + " − " + Math.abs(m.b).toFixed(4) + " × " + f1(x.A.use) + ") = " + em + " (lower is better), which is an ERA+ of 10000 ÷ " + em + " = " + Math.round(x.mid) + ", about a " + f2(x.pera) + " ERA in a typical NAIA conference."],
      ["4. Add the range", "Pitching swings more than hitting: 8 in 10 past NAIA transfers landed between " + Math.round(x.R[0]) + " and " + Math.round(x.R[3]) + " ERA+ from a projection like this."],
      ["5. What actually happened", "At " + (f ? f.name : r[2]) + " (" + r[4] + "): " + f1(r[11]) + " IP, " + f2(r[12]) + " ERA, " + r[15] + " ERA+" + (r[16] ? ", and he was a regular." : ".") + " That's " + (inMid ? "inside the middle-half range." : in80 ? "inside the 8-in-10 range." : "outside the range, one of the misses.")]];
    return h("div", { class: "rsex" }, h("h3", null, "Pitcher: Jacob Savina, Clark State to Cleary"), h("ol", { class: "rsteps" }, steps.map(function (t) { return h("li", null, h("b", null, t[0]), h("span", null, t[1])); })));
  }
  function pageResearch() {
    setNav("research"); document.title = "Research | " + SITE;
    if (!TR) return [h("h1", null, "Research"), h("p", null, "The research data didn't load. Refresh the page.")];
    var R = TR.research, LV4 = ["D1", "D2", "NAIA", "D3"], LV3 = ["D1", "D2", "NAIA"];
    var nH = R.n.h, nP = R.n.p;
    var toc = [["answer", "Short answer"], ["data", "The data"], ["example", "One player, step by step"], ["predicts", "What predicts"], ["levels", "What each level does"], ["works", "Does it work?"], ["time", "Playing time"], ["limits", "Limits"], ["sources", "Sources"]];
    var bandRow = function (L) { var b = R.band[L], keys = ["<90", "90-109", "110-129", "130-149", "150+"]; return [h("b", null, L)].concat(keys.map(function (k) { return b[k] ? Math.round(b[k].reg * 100) + "%" + (b[k].n < 20 ? "*" : "") : "—"; })); };
    var cal = R.calH, bt = R.btH;
    return [crumbs([["Home", "home"], ["Research"]]),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "What JUCO Stats Tell You About the Next Level"),
        h("p", { class: "lede" }, "A study of " + (nH + nP).toLocaleString() + " junior college players from Michigan, Ohio, Indiana, Illinois and Wisconsin who moved to four-year programs in those states, 2017-2026: what their JUCO numbers said, and what they actually did. It's the basis for the ", link("proj", "Projector"), " and the ", link("outcomes", "Transfer outcomes"), " table."),
        h("p", { class: "rsstamp" }, "Built " + TR.updated + " · " + nH + " hitters and " + nP + " pitchers · Keegan Beckstrom, Cleary University baseball"),
        h("nav", { class: "chips rstoc", "aria-label": "On this page" }, toc.map(function (t) { return h("a", { class: "chip", href: "#research", onclick: function (e) { e.preventDefault(); var el = document.getElementById("rs-" + t[0]); if (el) el.scrollIntoView({ behavior: "smooth" }); } }, t[1]); })))),
      rsSec("answer", "The short answer", h("ul", { class: "rslist" },
        h("li", null, h("b", null, "JUCO numbers carry over, but only partly. "), "Better JUCO hitters do become better four-year hitters, but everyone gets pulled back toward average at a new level. At NAIA, each 10 points of JUCO OPS+ has been worth about 4 points; at D1, about 2.5."),
        h("li", null, h("b", null, "For hitters, power and batting average matter most. "), "Walk rate and strikeout rate tell you little about four-year production."),
        h("li", null, h("b", null, "For pitchers, strikeouts minus walks beats ERA. "), "K-BB% is the best single JUCO pitching number; JUCO ERA is one of the weakest."),
        h("li", null, h("b", null, "The numbers are most useful at NAIA and D2. "), "In testing, projections lined up with what happened two to three times better there than at D1."),
        h("li", null, h("b", null, "It sorts groups; it can't call one player. "), "Projections land within 20 OPS+ points about half the time. Use them to decide who's worth a closer look, then let video and seeing him in person decide."))),
      rsSec("data", "The data", [
        h("p", null, "Every four-year roster from 2017 to 2027 for the D1, D2, D3 and NAIA programs in the five states was read for players whose previous school was one of these junior colleges (see ", link("where", "Where They Go"), "). Each player's JUCO and four-year season stats were then pulled from The Baseball Cube team pages and matched player by player."),
        h("ul", { class: "rslist" },
          h("li", null, h("b", null, "JUCO line: "), "his whole JUCO career, compared with his league that season (MCCAA, OCCAC, NJCAA Region 4 or Region 24)."),
          h("li", null, h("b", null, "Four-year line: "), "his first two seasons combined, compared with his conference."),
          h("li", null, h("b", null, "Who counts: "), "hitters with 60+ JUCO PA and 50+ four-year PA; pitchers with 15+ innings on both sides. Players who transferred but barely played can't be measured, so they're not in the stat comparisons (they are in the playing-time numbers below)."),
          h("li", null, h("b", null, "Cleaning: "), R.n.dups + " duplicate entries were merged (the same player under a nickname, or listed under two JUCOs with the same four-year line). " + R.n.stop2 + " players' second four-year schools were set aside so no one is counted twice. " + R.n.matched.toLocaleString() + " of the players match a Where They Go roster entry by name; the rest were found by Baseball Cube player ID.")),
        rsTable(["Level", "Hitters", "Pitchers"], LV4.map(function (L) { return [h("b", null, L), R.byLv[L].h, R.byLv[L].p]; }).concat([[h("b", null, "Total"), nH, nP]]))]),
      rsSec("example", "One player, step by step", [h("p", null, "This is exactly what the Projector does, worked by hand on two former JUCO players who went to Cleary. Every projection on the site follows these steps, and any player's Details page has a Show the math button."), h("div", { class: "grid2" }, rsExampleHitter(), rsExamplePitcher())]),
      rsSec("predicts", "Which JUCO numbers predict the four-year line", [
        h("p", null, "How strongly each JUCO number lines up with the player's four-year OPS+ or ERA+. The small number is the rank correlation: 0 means no link, 1 would be perfect. In baseball, anything over about .3 is a useful signal."),
        h("h3", { class: "pjh3" }, "Hitters (against four-year OPS+)"),
        rsTable(["JUCO stat", "All levels", "D1", "D2", "NAIA"], [["OPS+ (overall production)", "ops"], ["Power (ISO)", "iso"], ["Batting average", "avg"], ["Walk rate", "bb"], ["Fewer strikeouts", "k"]].map(function (x) { return [x[0]].concat(["All"].concat(LV3).map(function (L) { return rsSig(R.hsig[L][x[1]]); })); }), "rsig"),
        h("h3", { class: "pjh3" }, "Pitchers (against four-year ERA+)"),
        rsTable(["JUCO stat", "All levels", "D1", "D2", "NAIA"], [["K-BB%", "kbb"], ["Strikeout rate", "k"], ["Fewer walks", "bb"], ["ERA+", "era"]].map(function (x) { return [x[0]].concat(["All"].concat(LV3).map(function (L) { return rsSig(R.psig[L][x[1]]); })); }), "rsig"),
        h("p", { class: "unq" }, "D3 is left out of these tables: only " + R.byLv.D3.h + " hitters and " + R.byLv.D3.p + " pitchers went D3, too few to separate a real signal from noise.")]),
      rsSec("levels", "What each level does to a JUCO line", [
        h("p", null, "Medians for the players at each level. \"OPS kept\" is four-year OPS divided by JUCO OPS. D1 takes the biggest bite, especially out of strikeout rate; NAIA and D3 hitters keep almost all of it."),
        rsTable(["Level", "Hitters", "JUCO OPS", "4-yr OPS", "OPS kept", "JUCO OPS+", "4-yr OPS+", "K% change"], LV4.map(function (L) { var k = R.keep[L]; return [h("b", null, L), k.n, r3(k.jops), r3(k.fops), Math.round(k.kept * 100) + "%", k.jopsp, k.fopsp, (k.dk > 0 ? "+" : "") + k.dk + " pts"]; })),
        rsTable(["Level", "Pitchers", "ERA", "K%", "BB%"], LV4.map(function (L) { var k = R.pkeep[L]; return [h("b", null, L), k.n, f2(k.jera) + " → " + f2(k.fera), k.jk + " → " + k.fk, k.jbb + " → " + k.fbb]; })),
        h("p", { class: "unq" }, "Who goes where matters: D1 takes the best JUCO hitters (median JUCO OPS+ " + R.keep.D1.jopsp + "), NAIA and D3 more average ones. After the move, the typical transfer is a slightly below-average hitter in his new conference at every level.")]),
      rsSec("works", "Does it work?", [
        h("p", null, "The honest test: build the projection using only players who transferred 2017-2021, then check it on the " + bt.test + " hitters who transferred 2022-2026, players it had never seen."),
        h("h3", { class: "pjh3" }, "Projected vs. what happened (hitters, test years)"),
        rsTable(["Projected OPS+", "Players", "Avg. projected", "Avg. actual", "Became regulars"], cal.map(function (c) { return [h("b", null, c.lab), c.n, c.pred, c.act, Math.round(c.reg * 100) + "%"]; })),
        h("p", null, "Through the middle of the range, projected and actual line up within a few points. At the very top (120+), actual results ran about " + (cal[cal.length - 1].pred - cal[cal.length - 1].act) + " points lower than projected, so the Projector now pulls the top back (step 5 in the example). It also pulls short samples toward average and counts extreme lines past the 90th percentile at half; tested the same way, those steps kept accuracy the same while stopping tiny samples and outliers from crowding the top of the list."),
        h("h3", { class: "pjh3" }, "Sorting players into groups"),
        rsTable(["Projection group", "Players", "Median actual OPS+", "Became regulars"], ["Bottom quarter", "Second quarter", "Third quarter", "Top quarter"].map(function (t, i) { var q = bt.quart[i]; return [h("b", null, t), q.n, q.act, Math.round(q.reg * 100) + "%"]; })),
        h("p", null, "The top quarter of projected hitters out-hit the bottom quarter by a median of " + (bt.quart[3].act - bt.quart[0].act) + " OPS+ points. How well it sorted by level (rank correlation): ", LV3.map(function (L, i) { return [i ? ", " : "", L + " ", rsSig(R.btHlv[L])]; }), ". Pitchers were harder: ", LV3.map(function (L, i) { return [i ? ", " : "", L + " ", rsSig(R.btPlv[L])]; }), "."),
        h("h3", { class: "pjh3" }, "Biggest misses (test years)"),
        h("div", { class: "grid2" },
          h("div", null, h("p", { class: "unq" }, "Did much worse than projected"), rsTable(["Player", "Route", "Proj", "Actual"], R.bust.map(function (m) { return [m[0], ((S[m[1]] || {}).short || m[1]) + " → " + ((FOUR_BY_ID[m[2]] || {}).short || m[2]) + " (" + m[3] + ", " + m[4] + ")", m[6], plusTag(m[7], "h")]; }))),
          h("div", null, h("p", { class: "unq" }, "Did much better than projected"), rsTable(["Player", "Route", "Proj", "Actual"], R.boom.map(function (m) { return [m[0], ((S[m[1]] || {}).short || m[1]) + " → " + ((FOUR_BY_ID[m[2]] || {}).short || m[2]) + " (" + m[3] + ", " + m[4] + ")", m[6], plusTag(m[7], "h")]; })))),
        h("p", { class: "unq" }, "Misses like these are why every projection comes with a range and comps. Some are injuries, role changes or swing changes that no stat line can see.")]),
      rsSec("time", "Playing time: who became a regular", [
        h("p", null, "Share of JUCO hitters who became regulars (60%+ of a lineup spot's at-bats in either of their first two seasons), by JUCO OPS+. This counts every transfer with a JUCO line, including the ones who barely played, so it's the real chance of earning a job."),
        rsTable(["Level", "Under 90", "90–109", "110–129", "130–149", "150+"], LV4.map(bandRow)),
        h("p", { class: "unq" }, "* fewer than 20 players. Across all levels about " + Math.round(R.out.ALL.H.regular * 100) + "% of hitters and " + Math.round(R.out.ALL.P.regular * 100) + "% of pitchers (8%+ of team innings) became regulars, and about 6 in 10 stayed two seasons."),
        h("h3", { class: "pjh3" }, "One hot year vs. a whole career"),
        h("p", null, "For " + R.growth.gc.career.n + " hitters with two full JUCO seasons, the whole career predicted the four-year line best (", rsSig(R.growth.gc.career.r), "), then the second year alone (", rsSig(R.growth.gc.y2.r), "), then the first (", rsSig(R.growth.gc.y1.r), "). A big jump from year one to year two predicted slightly ", h("em", null, "worse"), " four-year numbers than a steady player with the same second year: part of a big jump is a hot season that doesn't repeat.")]),
      rsSec("limits", "Limits", h("ul", { class: "rslist" },
        h("li", null, "It only sees stat lines. Tools, velocity, makeup, injuries, coaching, role and roster fit all matter, and they explain most of what happens."),
        h("li", null, "Freshman projections on this site use one season; the model was built on whole JUCO careers, so a single year is a noisier read."),
        h("li", null, "League averages are typical values across 2017-2026, not each season's exact average, so a typed-in OPS+ can be off by a few points."),
        h("li", null, "D3 has too few players to say much; D1 projections are weak for hitters and close to nothing for pitchers."),
        h("li", null, "Only programs in the five states are included, and NAIA rosters often don't list a previous school, so NAIA counts run low."),
        h("li", null, "The 2020 season was cut short, and 2026 transfers have only one four-year season so far."))),
      rsSec("sources", "Sources", h("ul", { class: "rslist" },
        h("li", null, "Rosters: each four-year program's official roster pages, 2017-2027 (Previous School field). See ", link("where", "Where They Go"), " for the gaps by school."),
        h("li", null, "Stats: The Baseball Cube team and player pages for every JUCO and four-year program here (thebaseballcube.com), pulled November 29-30, 2026."),
        h("li", null, "League and conference averages: built from every team's season totals on the same pages."),
        h("li", null, "Every player in the study, with both lines, is in ", link("outcomes", "Transfer outcomes"), " so any number here can be checked.")))];
  }

