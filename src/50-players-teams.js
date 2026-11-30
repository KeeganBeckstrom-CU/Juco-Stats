  // ---------- NJCAA division (2025-26) ----------
  // From NJCAA 2025-26 baseball division listings and Region 4 / 24 standings. Bay and Bryant & Stratton (OH) weren't listed.
  var NJD = {"hfc": "D2", "jc": "D2", "mcc": "D2", "mott": "D2", "sc": "D2", "sc4": "D2", "acc": "D2", "delta": "D3", "grcc": "D2", "mmc": "D2", "mcc-j": "D2", "gocc": "D2", "kvcc": "D2", "kcc": "D2", "lmc": "D2", "lcc": "D2", "mua": "D2", "vu": "D2", "csc": "D2", "tri-c": "D2", "escc": "D2", "lake": "D2", "hock": "D1", "lccc": "D3", "occ": "D1", "tscc": "D3", "ssc": "D1", "mchenry": "D1", "ohc": "D1", "triton": "D3", "kish": "D2", "kkc": "D1", "madison": "D2", "bhc": "D2", "rvc": "D2", "morton": "D2", "kankakee": "D2", "bs-wi": "D2", "svcc": "D2", "psc": "D2", "highland": "D2", "ecc": "D2", "mvcc": "D2", "matc": "D2", "ivcc": "D2", "sandburg": "D2", "clc": "D2", "harper": "D2", "jjc": "D3", "oakton": "D3", "cod": "D3", "wcc": "D3", "jalc": "D1", "swic": "D1", "lakeland": "D1", "wvc": "D1", "frontier": "D1", "ltc": "D1", "rlc": "D1", "kaskaskia": "D1", "sic": "D1", "olney": "D1", "shawnee": "D1", "heartland": "D2", "parkland": "D2", "icc": "D2", "jwcc": "D2", "dacc": "D2", "llcc": "D2", "lc": "D2", "src": "D2", "wtc": "D3"};
  function njdOf(id) { return NJD[id] || ""; }
  function njdTag(id) { var d = njdOf(id); return d ? h("span", { class: "njd njd-" + d.toLowerCase(), title: "NJCAA Division " + d.slice(1) + (d === "D1" ? " (full scholarships)" : d === "D2" ? " (tuition, fees and books)" : " (no athletic aid)") }, "NJCAA " + d) : h("span", { class: "njd", title: "NJCAA division not listed" }, "NJCAA ?"); }
  function teamCard(s, withStar) {
    var a = h("a", { href: "#t-" + s.id, class: "tcard", style: "--c1:" + s.c1 }, logo(s), h("span", null, h("b", null, s.name), h("small", null, s.mascot + " · " + (njdOf(s.id) ? "NJCAA " + njdOf(s.id) + " · " : "") + s.rec)));
    return withStar ? h("div", { class: "tcwrap" }, a, star("t", s.id, s.name)) : a;
  }

  function pagePlayer(id) {
    var p = P[id]; if (!p) return notFound();
    var s = S[p.sid], b = B[id], r = PI[id];
    setNav("players"); document.title = p.name + " Stats | " + SITE;
    var bio = [];
    function line(lbl, v) { if (v && v !== "NA") bio.push(h("p", null, h("strong", null, lbl + ": "), v)); }
    line("Position", p.pos); line("Bats/Throws", p.bt); line("Class", p.cls + " (2025-26)");
    bio.push(h("p", null, h("strong", null, "School: "), tlink(s), " (" + s.div + ", " + s.state + ") ", njdTag(s.id)));
    line("High School", p.hs); line("Hometown", p.home); line("Previous School", p.prev); if (p.major && p.major !== "NA") bio.push(h("p", null, h("strong", null, "Major: "), majorLinks(p)));
    if (p.no) line("Uniform", "#" + p.no);
    var sum = [];
    if (b) sum.push(["G", b.G], ["AB", b.AB], ["H", b.H], ["HR", b.HR], ["BA", r3(b.BA)], ["OBP", r3(b.OBP)], ["SLG", r3(b.SLG)], ["OPS", r3(b.OPS)]);
    if (r) sum.push(["W-L", r.W + "-" + r.L], ["ERA", f2(r.ERA)], ["IP", r.IP], ["SO", r.SO], ["WHIP", f2(r.WHIP)]);
    var rankBits = [];
    [[b, J.batting, "Hitter"], [r, J.pitching, "Pitcher"]].forEach(function (x) {
      var row = x[0]; if (!row) return;
      if (row.score == null) { rankBits.push(h("p", null, h("strong", null, x[2] + " score: "), h("span", { class: "unq" }, "not ranked (below " + (x[2] === "Hitter" ? "25 AB" : "10 IP") + ")"))); return; }
      var d = rankOf(x[1], row, inDiv(s.state, s.div)), st = rankOf(x[1], row, inState(s.state)), a = rankOf(x[1], row, all);
      rankBits.push(h("p", null, h("strong", null, x[2] + " score: "), row.score.toFixed(1),
        " · #" + d.n + " in ", link("d-" + s.dslug, s.div), " · #" + st.n + " in ", link("rankings", s.state), " · #" + a.n + " of " + a.of + " overall"));
    });
    var head = h("div", { class: "pagehead" }, logo(s),
      h("div", { class: "meta" }, h("h1", null, p.name, " ", star("p", p.id, p.name)), h("div", { class: "plinks" }, socials(p, true), googleBtn(p)), h("div", { class: "facts" }, bio), rankBits,
        h("dl", { class: "summary" }, sum.map(function (x) { return h("div", null, h("dt", null, x[0]), h("dd", null, x[1])); })),
        h("div", { class: "teambar", style: "background:linear-gradient(90deg," + s.c1 + " 70%," + s.c2 + " 70%)" })));
    var fromM = cameFromMajor();
    var out = [crumbs([["Home", "home"], ["Teams", "teams"], [s.state, "lg-" + slug(s.state)], [s.name, "t-" + s.id], [p.name]]),
      fromM ? h("div", { class: "majnav" }, h("a", { class: "btn majback", href: "#m-" + fromM.slug }, "← Back to " + fromM.name), h("a", { class: "btn", href: "#majors" }, "All majors")) : null, head,
      h("div", { class: "scout" }, h("div", { class: "scard" }, h("h3", null, "Commitment"), commitBox(p)), h("div", { class: "scard" }, noteBox("p:" + p.id, p.name))), pjPlayerBox(p)];
    if (b) { var rb = Object.assign({}, b, { _season: J.season, _team: s.name }); out.push(table({ id: "bat-" + id, title: "Standard Batting", file: slug(p.name) + "-batting", cols: [{ k: "_season", l: "Year", t: "Season", cls: "l", v: function () { return J.season; }, cell: function () { return J.season; } }, { k: "_team", l: "Tm", t: "Team", cls: "l", v: function () { return s.name; }, cell: function () { return tlink(s); } }, C.cls].concat(BAT, [C.score]), rows: [rb] })); }
    if (r) { var rp = Object.assign({}, r); out.push(table({ id: "pit-" + id, title: "Standard Pitching", file: slug(p.name) + "-pitching", cols: [{ k: "_season", l: "Year", t: "Season", cls: "l", v: function () { return J.season; }, cell: function () { return J.season; } }, { k: "_team", l: "Tm", t: "Team", cls: "l", v: function () { return s.name; }, cell: function () { return tlink(s); } }, C.cls].concat(PIT, [C.score]), rows: [rp] })); }
    out.push(placeDetails(s.id));
    var mates = players.filter(function (q) { return q.sid === p.sid && q.id !== p.id; }).sort(function (a, c) { return lastName(a.name).localeCompare(lastName(c.name)); });
    out.push(h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "More " + s.name + " freshmen")),
      h("p", { style: "font-size:13px;line-height:1.9" }, mates.map(function (q, i) { return [i ? " · " : "", plink(q)]; }))));
    return out;
  }

  function rosterOf(id) {
    return J.players.filter(function (p) { return p.sid === id; }).map(function (p) { return { p: p }; });
  }
  function pageTeam(id) {
    var s = S[id]; if (!s) return notFound();
    setNav("teams"); document.title = s.name + " Freshman Stats | " + SITE;
    var bat = J.batting.filter(function (b) { return b.p.sid === id; });
    var pit = J.pitching.filter(function (r) { return r.p.sid === id; });
    var head = h("div", { class: "pagehead" }, logo(s),
      h("div", { class: "meta" }, h("h1", null, J.season + " " + s.name + " " + s.mascot, " ", star("t", s.id, s.name)),
        h("p", null, h("strong", null, "Record: "), s.rec),
        h("p", null, h("strong", null, "Division: "), njdTag(s.id), " · ", link("d-" + s.dslug, s.div), " · ", link("lg-" + slug(s.state), s.state)),
        h("p", null, h("strong", null, "Freshmen: "), (bat.length || pit.length) ? bat.length + " batters, " + pit.length + " pitchers" : ["none listed. This school's stats page gives no class years, so freshmen can't be picked out. ", link("sources", "See sources")]),
        h("p", null, h("strong", null, "Colors: "), h("span", { class: "swatch", style: "background:" + s.c1 }), s.c1 + "  ", h("span", { class: "swatch", style: "background:" + s.c2 }), s.c2),
        h("div", { class: "teambar", style: "background:linear-gradient(90deg," + s.c1 + " 70%," + s.c2 + " 70%)" })));
    return [crumbs([["Home", "home"], ["Teams", "teams"], [s.state, "lg-" + slug(s.state)], [s.name]]), head, noteBox("t:" + id, s.name),
      table({ id: "tr-" + id, title: "Freshman Roster", note: "From team rosters, The Baseball Cube and PBR. \"(planned)\" majors come from the player's FieldLevel profile", file: slug(s.short) + "-roster", cols: [C.no, C.fname, C.cls, C.pos, C.bt, C.home, C.hs, C.major, C.prev, C.commit], rows: rosterOf(id), sort: { k: "_name", dir: 1 } }),
      table({ id: "tb-" + id, title: "Freshman Batting", note: "Turquoise marks the team leader · rate leaders need 25 AB", file: slug(s.short) + "-batting", leaders: "bat", cols: [C.no, C.fname, C.cls, C.pos].concat(BAT, [C.score]), rows: bat, sort: { k: "PA", dir: -1 }, foot: batTotals(bat) }),
      table({ id: "tp-" + id, title: "Freshman Pitching", note: "Rate leaders need 10 IP", file: slug(s.short) + "-pitching", leaders: "pit", cols: [C.no, C.fname, C.cls].concat(PIT, [C.score]), rows: pit, sort: { k: "outs", dir: -1 }, foot: pitTotals(pit) }), whereBox(id)];
  }

  function pageTeams() {
    setNav("teams"); document.title = "Teams | " + SITE;
    var out = [crumbs([["Home", "home"], ["Teams"]]), stateTabs("teams"), h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Teams"), h("p", { class: "lede" }, schools.length + " junior college baseball programs, by state and conference division.")))];
    STATES.forEach(function (st) {
      divsOf(st).forEach(function (dv) {
        out.push(h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, link("d-" + slug(st + " " + dv), st + " · " + dv))),
          h("div", { class: "grid", style: "margin-top:10px" }, schoolsIn(st, dv).map(function (s) { return teamCard(s, true); }))));
      });
    });
    return out;
  }

  function teamRowsFor(list) {
    return list.map(function (s) {
      var bat = J.batting.filter(function (b) { return b.p.sid === s.id; }), pit = J.pitching.filter(function (r) { return r.p.sid === s.id; });
      var bt = batTotals(bat), pt = pitTotals(pit);
      return { s: s, _team: s.name, rec: s.rec, nb: bat.length, np: pit.length, BA: bt.BA, OPS: bt.OPS, HR: bt.HR, ERA: pt.ERA, SO: pt.SO, outs: pt.outs,
        top: ranked(bat.concat(pit), all)[0] };
    });
  }
  var TEAMCOLS = [
    { k: "_team", l: "Team", t: "School", cls: "l nm team", v: function (r) { return r.s.name; }, cell: function (r) { return [logo(r.s, "mini"), tlink(r.s), h("small", { class: "mrec" }, r.s.rec)]; }, asc: true },
    { k: "rec", l: "Record", t: "2025-26 overall (conference)", cls: "l rec", nosort: true },
    n("nb", "Fr Bat", "Freshman batters"), n("np", "Fr Pit", "Freshman pitchers"),
    n("BA", "Fr BA", "Freshman batting average", r3), n("OPS", "Fr OPS", "Freshman OPS", r3), n("HR", "Fr HR", "Freshman home runs"),
    n("ERA", "Fr ERA", "Freshman ERA", f2, true), { k: "outs", l: "Fr IP", t: "Freshman innings", f: ipFromOuts }, n("SO", "Fr SO", "Freshman strikeouts"),
    { k: "_top", l: "Top-ranked freshman", t: "Highest composite score on the team", cls: "l", nosort: true, v: function (r) { return r.top ? r.top.p.name : ""; }, cell: function (r) { return r.top ? [plink(r.top.p), " (" + r.top.score.toFixed(1) + ")"] : ""; } }];

  function rankTables(scopeFn, limit, idp, label) {
    var hc = [C.rk, C.name, C.school, C.cls, n("AB", "AB", "At bats"), n("BA", "BA", "Batting average", r3), n("OBP", "OBP", "On-base %", r3), n("OPS", "OPS", "OPS", r3), n("BBK", "BB/K", "Walks per strikeout", f2), n("ISO", "ISO", "Isolated power", r3), n("HR", "HR", "Home runs"), n("RBI", "RBI", "Runs batted in"), n("SB", "SB", "Stolen bases"), C.score];
    var pc = [C.rk, C.name, C.school, C.cls, { k: "outs", l: "IP", t: "Innings pitched", f: ipFromOuts }, n("ERA", "ERA", "ERA", f2, true), n("K9", "SO9", "Strikeouts per 9", f1), n("BB9", "BB9", "Walks per 9", f1, true), n("BAA", "BAA*", "Est. batting average against", r3, true), n("SO", "SO", "Strikeouts"), n("BB", "BB", "Walks", null, true), n("WHIP", "WHIP", "WHIP", f2, true), C.score];
    var hb = ranked(J.batting, scopeFn).slice(0, limit).map(function (r, i) { return Object.assign(Object.create(r), { _rk: i + 1 }); });
    var pb = ranked(J.pitching, scopeFn).slice(0, limit).map(function (r, i) { return Object.assign(Object.create(r), { _rk: i + 1 }); });
    return [table({ id: idp + "-h", title: label + " Hitters", note: "OPS 40% · BB/K 25% · ISO 20% · BA 15% · min. 25 AB" + (hb.length < limit ? " · only " + hb.length + " qualify" : ""), cols: hc, rows: hb, file: idp + "-hitters" }),
      table({ id: idp + "-p", title: label + " Pitchers", note: "ERA 35% · IP 25% · SO9 20% · BB9 12% · BAA 8% · min. 10 IP" + (pb.length < limit ? " · only " + pb.length + " qualify" : ""), cols: pc, rows: pb, file: idp + "-pitchers" })];
  }

  function pageLeague(st) {
    st = STATES.filter(function (x) { return slug(x) === st; })[0]; if (!st) return notFound();
    setNav("lg-" + slug(st)); document.title = st + " JUCOs | " + SITE;
    var out = [crumbs([["Home", "home"], ["Teams", "teams"], [st]]), stateTabs("lg-" + slug(st)), h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, J.season + " " + st + " Junior College Baseball"),
      h("p", { class: "lede" }, schoolsIn(st).length + " programs in " + divsOf(st).length + " divisions. Freshman stats only."),
      h("div", { class: "chips" }, divsOf(st).map(function (dv) { return link("d-" + slug(st + " " + dv), dv, "chip"); }))))];
    divsOf(st).forEach(function (dv) {
      out.push(table({ id: "div-" + slug(dv), title: dv, note: "Team freshman totals", cols: TEAMCOLS, rows: teamRowsFor(schoolsIn(st, dv)), file: slug(st + " " + dv) + "-teams" }));
    });
    return out.concat(rankTables(inState(st), 25, "st-" + slug(st), st + " Top 25"));
  }

  function pageDivision(ds) {
    var s0 = schools.filter(function (s) { return s.dslug === ds; })[0]; if (!s0) return notFound();
    var st = s0.state, dv = s0.div;
    setNav("lg-" + slug(st)); document.title = dv + " (" + st + ") | " + SITE;
    return [crumbs([["Home", "home"], ["Teams", "teams"], [st, "lg-" + slug(st)], [dv]]), stateTabs("lg-" + slug(st)),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, J.season + " " + dv), h("p", null, st + " · " + schoolsIn(st, dv).length + " teams"),
        h("div", { class: "chips" }, divsOf(st).map(function (d) { return link("d-" + slug(st + " " + d), d, "chip"); }), link("lg-" + slug(st), st + " Top 25", "chip")))),
      table({ id: "dt-" + ds, title: "Teams", cols: TEAMCOLS, rows: teamRowsFor(schoolsIn(st, dv)), file: ds + "-teams" })]
      .concat(rankTables(inDiv(st, dv), 10, "dv-" + ds, "Top 10"),
        [h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "Division leaders")), h("div", { class: "grid", style: "margin-top:12px" }, ["BA", "OPS", "HR", "SB", "ERA", "SO"].map(function (k) { return leaderBox(LB.filter(function (d) { return d.k === k && d.src === (["ERA", "SO"].indexOf(k) >= 0 ? "pit" : "bat"); })[0], inDiv(st, dv), 5); })))]);
  }

  var rankUI = { scope: "All", sub: null };
  function pageRankings() {
    setNav("rankings"); document.title = "Freshman Rankings | " + SITE;
    var scope = rankUI.scope, out = [crumbs([["Home", "home"], ["Freshman Rankings"]]), leaderTabs("rankings"),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Freshman Rankings"),
        h("p", { class: "lede" }, "Composite score from 0 to 100. Each stat is a percentile against every qualified freshman in all five states, so a score means the same thing everywhere. ", link("glossary", "How it's calculated")),
        h("div", { class: "chips", role: "tablist" }, ["All"].concat(STATES).map(function (x) {
          return h("button", { class: "chip", type: "button", "aria-pressed": scope === x ? "true" : "false", onclick: function () { rankUI.scope = x; rankUI.sub = null; render(); } }, x === "All" ? "All 5 States · Top 40" : x);
        }))))];
    if (scope === "All") return out.concat(rankTables(all, 40, "all", "Top 40"));
    var divs = divsOf(scope), sub = rankUI.sub || "TOP";
    out.push(h("div", { class: "chips" }, divs.concat(["TOP"]).map(function (d) {
      return h("button", { class: "chip", type: "button", "aria-pressed": sub === d ? "true" : "false", onclick: function () { rankUI.sub = d; render(); } }, d === "TOP" ? scope + " Top 25" : d + " Top 10");
    })));
    if (sub === "TOP") return out.concat(rankTables(inState(scope), 25, "st-" + slug(scope), scope + " Top 25"));
    return out.concat(rankTables(inDiv(scope, sub), 10, "dv-" + slug(scope + " " + sub), sub + " Top 10"));
  }

  var leadUI = { scope: "all" };
  function pageLeaders() {
    setNav("leaders"); document.title = "Leaderboards | " + SITE;
    var opts = [["all", "All 5 states"]];
    STATES.forEach(function (st) { opts.push(["s:" + st, st]); divsOf(st).forEach(function (d) { opts.push(["d:" + st + "|" + d, st + " · " + d]); }); });
    var sel = h("select", { id: "lead-scope", onchange: function (e) { leadUI.scope = e.target.value; render(); } }, opts.map(function (o) { return h("option", { value: o[0], selected: leadUI.scope === o[0] }, o[1]); }));
    var sc = leadUI.scope, fn = all;
    if (sc.indexOf("s:") === 0) fn = inState(sc.slice(2));
    if (sc.indexOf("d:") === 0) { var a = sc.slice(2).split("|"); fn = inDiv(a[0], a[1]); }
    return [crumbs([["Home", "home"], ["Leaderboards"]]), leaderTabs("leaders"),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, J.season + " Freshman Leaderboards"),
        h("div", { class: "filters" }, h("label", { for: "lead-scope" }, "Show: "), sel, h("span", { class: "unq" }, "Rate stats need 25 AB or 10 IP")))),
      h("h2", { style: "font-size:22px;margin:0 0 10px" }, "Batting"), h("div", { class: "grid", style: "margin-bottom:24px" }, LB.filter(function (d) { return d.src === "bat"; }).map(function (d) { return leaderBox(d, fn, 10); })),
      h("h2", { style: "font-size:22px;margin:0 0 10px" }, "Pitching"), h("div", { class: "grid" }, LB.filter(function (d) { return d.src === "pit"; }).map(function (d) { return leaderBox(d, fn, 10); }))];
  }

  var plUI = { letter: "All", state: "all", role: "all", major: "all", mtype: "both", commit: "all" };
  // A major can sit in more than one group ("Business / Exercise Science").
  var MAJOR_GROUPS = [
    ["Business", /business|financ|account|sales|entrepreneur|supply chain|industry management|(^|[^s] )marketing|^marketing/i],
    ["Sports Management & Marketing", /sports? (management|marketing|media)|athletic scout/i],
    ["Exercise Science & Sports Medicine", /exercise|kinesiology|athletic training|movement science|physical therapy|occupational therapy|sports? (medicine|science|physiology|psychology)|personal trainer/i],
    ["Engineering & Technology", /engineer|computer|electric|aviation|automotive|diesel|lineman|construction|architecture/i],
    ["Science & Math", /(?<!exercise |sports? |computer |movement |health )science|biology|chemistry|neuroscience|astrophysics|math|actuarial/i],
    ["Health & Nursing", /nursing|health|medical/i],
    ["Criminal Justice", /criminal|criminology|law enforcement/i],
    ["Education", /education/i],
    ["Communications, Arts & General Studies", /communication|liberal arts|general studies|graphic design|international affairs|psychology/i],
    ["Undecided", /undecided/i]
  ];
  var NO_MAJOR = "Not listed";
  function majorGroups(p) {
    if (!p.major || p.major === "NA") return [NO_MAJOR];
    var g = MAJOR_GROUPS.filter(function (x) { return x[1].test(p.major); }).map(function (x) { return x[0]; });
    return g.length ? g : ["Communications, Arts & General Studies"];
  }
  function isPlanned(p) { return /\(planned\)/i.test(p.major || ""); }
  function majorTypeOk(p) {
    if (plUI.mtype === "both" || !p.major || p.major === "NA") return true;
    return plUI.mtype === "planned" ? isPlanned(p) : !isPlanned(p);
  }
  function pagePlayers() {
    setNav("players"); document.title = "Players | " + SITE;
    var letters = ["All"].concat("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
    var rows = players.filter(function (p) {
      var s = S[p.sid];
      if (plUI.letter !== "All" && lastName(p.name).charAt(0).toUpperCase() !== plUI.letter) return false;
      if (plUI.state !== "all" && s.state !== plUI.state) return false;
      if (plUI.role === "bat" && !B[p.id]) return false;
      if (plUI.role === "pit" && !PI[p.id]) return false;
      if (plUI.major !== "all" && majorGroups(p).indexOf(plUI.major) < 0) return false;
      if (plUI.mtype !== "both" && (!p.major || p.major === "NA" || !majorTypeOk(p))) return false;
      if (plUI.commit === "yes" && !commitOf(p)) return false;
      if (plUI.commit === "no" && commitOf(p)) return false;
      return true;
    }).map(function (p) { return { p: p, b: B[p.id], r: PI[p.id] }; });
    var cols = [C.fname, C.school, C.cls, C.pos, C.bt, C.home, C.hs, C.major, C.commit,
      { k: "_role", l: "Role", t: "Batting and/or pitching lines", cls: "l", v: function (r) { return (r.b ? "Bat" : "") + (r.b && r.r ? " / " : "") + (r.r ? "Pitch" : ""); }, asc: true },
      { k: "_line", l: "Line", t: "Key stats", cls: "l", nosort: true, v: function (r) { return (r.b ? r3(r.b.BA) + "/" + r3(r.b.OBP) + "/" + r3(r.b.SLG) : "") + (r.b && r.r ? "; " : "") + (r.r ? f2(r.r.ERA) + " ERA, " + r.r.IP + " IP" : ""); } }];
    cols.forEach(function (c) { if (!c.cell && c.v) c.cell = c.v; });
    return [crumbs([["Home", "home"], ["Players"]]),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Players"), h("p", { class: "lede" }, players.length + " freshmen. Pick a letter of the last name, or use the search box at the top."),
        h("div", { class: "letters" }, letters.map(function (L) { return h("button", { type: "button", "aria-pressed": plUI.letter === L ? "true" : "false", style: L === "All" ? "width:auto;padding:0 8px" : null, onclick: function () { plUI.letter = L; render(); } }, L); })),
        h("div", { class: "filters" },
          h("label", { for: "pl-state" }, "State "), h("select", { id: "pl-state", onchange: function (e) { plUI.state = e.target.value; render(); } }, [["all", "All"]].concat(STATES.map(function (s) { return [s, s]; })).map(function (o) { return h("option", { value: o[0], selected: plUI.state === o[0] }, o[1]); })),
          h("label", { for: "pl-role" }, "Role "), h("select", { id: "pl-role", onchange: function (e) { plUI.role = e.target.value; render(); } }, [["all", "All"], ["bat", "Hitters"], ["pit", "Pitchers"]].map(function (o) { return h("option", { value: o[0], selected: plUI.role === o[0] }, o[1]); })),
          h("label", { for: "pl-major" }, "Major "), h("select", { id: "pl-major", onchange: function (e) { plUI.major = e.target.value; render(); } }, [h("option", { value: "all", selected: plUI.major === "all" }, "All majors")].concat(MAJOR_GROUPS.map(function (x) { return x[0]; }).concat([NO_MAJOR]).map(function (g) { var n = players.filter(function (p) { return majorGroups(p).indexOf(g) >= 0; }).length; return h("option", { value: g, selected: plUI.major === g }, g + " (" + n + ")"); }))),
          h("label", { for: "pl-mtype" }, "Major type "), h("select", { id: "pl-mtype", onchange: function (e) { plUI.mtype = e.target.value; render(); } }, [["both", "Listed + planned"], ["listed", "Listed only"], ["planned", "Planned only"]].map(function (o) { return h("option", { value: o[0], selected: plUI.mtype === o[0] }, o[1]); })),
          h("label", { for: "pl-commit" }, "Commitment "), h("select", { id: "pl-commit", onchange: function (e) { plUI.commit = e.target.value; render(); } }, [["all", "All"], ["yes", "Committed (" + players.filter(function (p) { return commitOf(p); }).length + ")"], ["no", "Not committed"]].map(function (o) { return h("option", { value: o[0], selected: plUI.commit === o[0] }, o[1]); })),
          h("span", { class: "unq" }, rows.length + " shown"),
          Object.keys(LOCAL_COMMITS).length && !CLOUD.on ? h("span", { class: "unq" }, Object.keys(LOCAL_COMMITS).length + " commitment edit(s) only in this browser. Sign in (top right) and use Upload them to share.") : null))),
      table({ id: "players", title: "Player Index", cols: cols, rows: rows, sort: { k: "_name", dir: 1 }, file: "players" })];
  }

  var SOURCE_LIST = [["NJCAA Region XII baseball", "Freshman stats for Michigan and Ohio programs", "https://region12.prestosports.com/sports/bsb/index"], ["NJCAA Region XXIV baseball", "Vincennes stats and record", "https://njcaa24.prestosports.com/sports/bsb/index"], ["The Baseball Cube: NJCAA Region 4", "Northern Illinois and Wisconsin programs, divisions and records", "https://www.thebaseballcube.com/content/college_summary/2026~NJCAA-Reg4/"], ["The Baseball Cube: NJCAA Region 24", "Central and southern Illinois programs, divisions and records", "https://www.thebaseballcube.com/content/college_summary/2026~NJCAA-Reg24/"], ["The Baseball Cube: NJCAA Region 13", "Western Technical College record", "https://www.thebaseballcube.com/content/college_summary/2026~NJCAA-Reg13/"], ["Spoon River College 2025-26 roster", "Spoon River class years, positions and hometowns", "https://www.src.edu/wp-content/uploads/2026/03/25-26-ADA-Base-Roster.pdf"], ["MCCAA baseball", "Michigan divisions, standings and team stats", "https://mccaa.prestosports.com/sports/bsb/index"], ["OCCAC baseball", "Ohio divisions, standings and team stats", "https://occac.org/sports/bsb/2025-26/teams/hocking"], ["The Baseball Cube", "Stats compilation and player details", "https://www.thebaseballcube.com/"], ["Prep Baseball Report (PBR)", "Player details, including high school and handedness, and the X and Instagram accounts listed on each player's PBR profile", "https://www.prepbaseball.com/"], ["FieldLevel", "Majors marked \"(planned)\"", "https://www.fieldlevel.com/"], ["X (formerly Twitter)", "Player X accounts not listed on PBR, found by name search and kept only when the profile itself names the player's junior college or high school", "https://x.com/"]];
  var SCHOOL_SOURCES = [["hfc", "Team stats page", "https://www.mccaa.org/sports/bsb/2025-26/teams/henryfordcollege", 0], ["jc", "2025-26 roster", "https://jccmi.prestosports.com/sports/bsb/2025-26/roster", 1], ["mcc", "2024-25 roster file", "https://mccaa.prestosports.com/sports/bsb/2024-25/files/macomb_baseball_roster.docx", 0], ["mott", "Team stats page", "https://mccaa.org/sports/bsb/2025-26/teams/mottcommunitycollege", 0], ["sc", "Team stats page", "https://www.njcaaregion12.org/sports/bsb/2025-26/teams/schoolcraftcollege", 0], ["sc4", "2025-26 roster", "https://www.sc4skippers.com/sports/bsb/2025-26/roster", 1], ["acc", "2025-26 roster", "https://acclumberjacks.com/sports/bsb/2025-26/roster", 1], ["bay", "2025-26 roster", "https://www.baycollegenorse.com/sports/bsb/2025-26/roster", 1], ["delta", "2025-26 roster", "https://delta.prestosports.com/sports/bsb/2025-26/roster", 0], ["grcc", "Team roster", "https://grccraiders.com/sports/baseball/roster", 0], ["mmc", "2025-26 roster", "https://www.midmichlakers.com/sports/bsb/2025-26/roster", 1], ["mcc-j", "2025-26 roster", "https://muskegonjayhawks.com/sports/bsb/2025-26/roster", 1], ["gocc", "The Baseball Cube team page", "https://www.thebaseballcube.com/content/stats_college/2026~21161", 0], ["kvcc", "Team stats page", "https://athletics.kvcc.edu/sports/bsb/2025-26/teams", 0], ["kcc", "PBR team preview", "https://www.prepbaseball.com/news/MI/2026-juco-team-preview--kellogg-cc-bruins", 0], ["lmc", "Team stats page", "https://redhawks.lakemichigancollege.edu/sports/bsb/2025-26/teams", 0], ["lcc", "Team baseball page", "https://www.lccstars.com/sports/bsb/headlines-featured", 0], ["mua", "2024-25 team stats page", "https://ancilla.prestosports.com/sports/bsb/2024-25/teams", 0], ["vu", "2024-25 roster", "https://vincennes.prestosports.com/sports/bsb/2024-25/roster", 0], ["b-s", "2025-26 roster", "https://ohio.bscbobcats.com/sports/bsb/2025-26/roster", 1], ["csc", "2025-26 roster", "https://www.clarkstateeagles.com/sports/bsb/2025-26/roster", 0], ["tri-c", "2025-26 roster (positions only)", "https://athletics.tri-c.edu/sports/bsb/2025-26/roster", 1], ["escc", "2025-26 roster", "https://athletics.edisonohio.edu/sports/bsb/2025-26/roster", 0], ["lake", "Team baseball news", "https://athletics.lakelandcc.edu/sports/bsb/2025-26/news", 0], ["hock", "2025-26 roster", "https://athletics.hocking.edu/sports/bsb/2025-26/roster", 1], ["lccc", "2025-26 roster", "https://athletics.lorainccc.edu/sports/bsb/2025-26/roster", 1], ["occ", "2025-26 roster", "https://www.owensexpress.com/sports/bsb/2025-26/roster", 1], ["tscc", "2025-26 roster", "https://terrastatetitans.com/sports/bsb/2025-26/roster", 1], ["ssc", "2025-26 roster", "https://www.ssc.edu/athletics/baseball/baseball-roster/", 1], ["mchenry", "Team roster", "https://mccscots.com/sports/bsb/2025-26/roster", 1], ["ohc", "The Baseball Cube team page", "https://www.thebaseballcube.com/content/stats_college/2026~22146/", 1], ["triton", "Team roster", "https://tritonathletics.com/sports/baseball/roster", 1], ["kish", "Team roster", "https://www.kishkougars.com/sports/bsb/2025-26/roster", 1], ["kkc", "The Baseball Cube team page", "https://www.thebaseballcube.com/content/stats_college/2026~21515/", 1], ["madison", "2025-26 roster", "https://madisoncollegeathletics.com/sports/baseball/roster/2026", 1], ["bhc", "2025-26 roster", "https://www.bhc.edu/athletics/mens-basketball/baseball/baseball-roster/", 1], ["rvc", "2025-26 roster", "https://rvcsports.com/sports/baseball/roster/2025-26", 1], ["morton", "2025-26 roster", "https://gomcpanthers.com/sports/baseball/roster/2026", 1], ["kankakee", "Team roster", "https://athletics.kcc.edu/sports/bsb/2025-26/roster", 1], ["bs-wi", "Team roster", "https://wisconsin.bscbobcats.com/sports/bsb/2025-26/roster", 1], ["svcc", "2025-26 roster", "https://www.svcc.edu/athletics/baseball/roster.html", 1], ["psc", "2025-26 roster", "https://prairiestateathletics.com/sports/baseball/roster/2025-26", 1], ["highland", "Team roster", "https://highlandcougars.com/sports/baseball/roster", 1], ["ecc", "Team roster", "https://elginspartans.com/sports/bsb/2025-26/roster", 1], ["mvcc", "Team roster", "https://mvcyclones.com/sports/bsb/2025-26/roster", 1], ["matc", "2025-26 roster", "https://matcstormers.com/sports/baseball/roster/2026", 1], ["ivcc", "Team roster", "https://ivcceagles.com/sports/bsb/2025-26/roster", 1], ["sandburg", "Team roster", "https://sandburgchargers.com/sports/bsb/2025-26/roster", 1], ["clc", "2025-26 roster", "https://clclancers.com/sports/baseball/roster/2026", 1], ["harper", "2025-26 roster", "https://www.harperhawks.net/sports/baseball/roster/2026", 1], ["jjc", "The Baseball Cube team page", "https://www.thebaseballcube.com/content/stats_college/2026~21508/", 1], ["oakton", "The Baseball Cube team page", "https://www.thebaseballcube.com/content/stats_college/2026~21056/", 1], ["cod", "2025-26 roster", "https://gochapsgo.com/sports/baseball/roster/2026", 1], ["wcc", "Team roster", "https://gochiefs.com/sports/bsb/2025-26/roster", 1], ["jalc", "Team roster", "https://loganvols.com/sports/bsb/2025-26/roster", 1], ["swic", "2025-26 roster", "https://www.swic.edu/students/services/student-life/athletics/baseball/roster/", 1], ["lakeland", "Team roster", "https://lakelandcollegeathletics.com/sports/bsb/2025-26/roster", 1], ["wvc", "Team roster", "https://wvcwarriorathletics.com/sports/bsb/2025-26/roster", 1], ["frontier", "Team roster", "https://fccbobcats.com/sports/bsb/2025-26/roster", 1], ["ltc", "Team roster", "https://ltcathletics.com/sports/bsb/2025-26/roster", 1], ["rlc", "Team roster", "https://rendlakewarriors.com/sports/bsb/2025-26/roster", 1], ["kaskaskia", "Team roster", "https://kaskaskiaathletics.com/sports/bsb/2025-26/roster", 1], ["sic", "2025-26 roster", "https://sic.edu/athletics/baseball/roster/", 1], ["olney", "Team roster", "https://olneycentralathletics.com/sports/bsb/2025-26/roster", 1], ["shawnee", "2025-26 roster", "https://www.shawneecc.edu/athletics/baseball/baseball-player-profiles/", 1], ["heartland", "Team roster", "https://heartlandhawks.com/sports/baseball/roster", 1], ["parkland", "2025-26 roster", "https://athletics.parkland.edu/sports/baseball/roster/2025-26", 1], ["icc", "2025-26 roster", "https://illinoiscentralcougars.com/sports/baseball/roster/2025-26", 1], ["jwcc", "Team roster", "https://johnwoodblazers.com/sports/bsb/2025-26/roster", 1], ["dacc", "2025-26 roster", "https://danvillejaguars.com/sports/baseball/roster/2025-26", 1], ["llcc", "2025-26 roster", "https://lincolnlandloggers.com/sports/baseball/roster/2026", 1], ["lc", "Team roster", "https://trailblazers.lc.edu/sports/bsb/2025-26/roster", 1], ["src", "The Baseball Cube team page", "https://www.thebaseballcube.com/content/stats_college/2026~21711/", 1], ["wtc", "Team roster", "https://westerncavaliers.com/sports/bsb/2025-26/roster", 1]];
  function ext(url, text) { return h("a", { href: url, target: "_blank", rel: "noopener noreferrer" }, text); }
  function pageSources() {
    setNav("sources"); document.title = "Sources | " + SITE;
    return [crumbs([["Home", "home"], ["Sources"]]),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Sources"), h("p", { class: "lede" }, "Where the stats and player details on this site come from. Anything not found in these sources is shown as NA or left blank."))),
      h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "Stats and player details")),
        h("div", { class: "tablewrap" }, h("table", { class: "stats" }, h("thead", null, h("tr", null, h("th", { class: "l" }, "Source"), h("th", { class: "l" }, "Used for"))),
          h("tbody", null, SOURCE_LIST.map(function (r) { return h("tr", null, h("td", { class: "l" }, ext(r[2], r[0])), h("td", { class: "l" }, r[1])); }))))),
      h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "School pages")),
        h("p", { class: "lede", style: "margin:8px 0" }, "Pages marked \"Yes\" were read directly: Michigan, Ohio and Indiana rosters on November 4, 2026, and Illinois and Wisconsin rosters on November 14, 2026. For other schools, player details were compiled earlier from team rosters, The Baseball Cube and PBR, and the link is the best page on record for that school."),
        h("div", { class: "tablewrap" }, h("table", { class: "stats" }, h("thead", null, h("tr", null, h("th", { class: "l" }, "School"), h("th", { class: "l" }, "Page"), h("th", { class: "l" }, "Read directly"))),
          h("tbody", null, SCHOOL_SOURCES.map(function (r) { return h("tr", null, h("td", { class: "l" }, tlink(S[r[0]])), h("td", { class: "l" }, ext(r[2], r[1])), h("td", { class: "l" }, r[3] ? "Yes" : "No")); }))))),
      h("section", { class: "infobox" }, h("h3", null, "Notes"),
        h("ul", null,
          h("li", null, "Positions shown as \"2B or OF\" mean two sources disagree. The first is the position already on file, and the second is from the school's roster."),
          h("li", null, "Bats/throws from the Tri-C roster are not used because that roster lists left-handed pitchers as throwing right-handed."),
          h("li", null, "Team colors come from each school's logo or official branding. Some are approximate. Logos belong to their schools."),
          h("li", null, "Illinois and Wisconsin team colors are approximate and those schools show initials until logos are added."),
          h("li", null, "Olive-Harvey College is listed without players because its stats page gives no class years, so its freshmen can't be picked out. Its roster page (and Kennedy-King's) on the City Colleges of Chicago athletics site currently redirects to an unrelated site, so it couldn't be checked."),
          h("li", null, "Joliet's 2026 roster page lists no players and Oakton's page only shows the 2026-27 roster, so those players keep only what The Baseball Cube lists. Black Hawk, Sauk Valley and Southeastern Illinois show next season's roster, so only returning players were filled."),
          h("li", null, "Spoon River: class years for most pitchers come from the school's roster. Two freshman pitchers named Burke (Mason and Masyn) share one name on the stats page, so which pitching line belongs to which is not confirmed."),
          h("li", null, "Overall records are left off for Illinois Valley, Kennedy-King, Lewis and Clark, Moraine Valley and Waubonsee because the published overall record doesn't match the games played; their region record is shown instead.")))];
  }

  function majorIndex() {
    var M = {};
    players.forEach(function (p) { majorsOf(p).forEach(function (m) { var e = M[m.slug] || (M[m.slug] = { name: m.name, slug: m.slug, n: 0, planned: 0 }); e.n++; if (m.planned) e.planned++; }); });
    return Object.keys(M).map(function (k) { return M[k]; });
  }
  var mjUI = { sort: "n" };
  function pageMajors() {
    setNav("majors"); document.title = "Majors | " + SITE;
    var L = majorIndex().sort(mjUI.sort === "n" ? function (a, b) { return b.n - a.n || a.name.localeCompare(b.name); } : function (a, b) { return a.name.localeCompare(b.name); });
    var listed = players.filter(function (p) { return p.major && p.major !== "NA"; }).length;
    return [crumbs([["Home", "home"], ["Majors"]]),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Majors"),
        h("p", { class: "lede" }, L.length + " majors across " + listed + " freshmen with a listed or planned major. Pick one to see every player with it. A player with two majors (\"Business / Finance\") shows under both."),
        h("div", { class: "chips" }, h("button", { class: "chip", type: "button", "aria-pressed": mjUI.sort === "n" ? "true" : "false", onclick: function () { mjUI.sort = "n"; render(); } }, "Most players"), h("button", { class: "chip", type: "button", "aria-pressed": mjUI.sort === "az" ? "true" : "false", onclick: function () { mjUI.sort = "az"; render(); } }, "A to Z")))),
      h("div", { class: "majgrid" }, L.map(function (m) { return h("a", { href: "#m-" + m.slug, class: "majcard" }, h("b", null, m.name), h("small", null, m.n + " player" + (m.n === 1 ? "" : "s") + (m.planned ? " · " + m.planned + " planned" : ""))); }))];
  }
  var mUI = { mtype: "both" };
  function pageMajor(ms) {
    var M = majorIndex().filter(function (m) { return m.slug === ms; })[0]; if (!M) return notFound();
    setNav("majors"); document.title = M.name + " Majors | " + SITE;
    var rows = players.filter(function (p) { return majorsOf(p).some(function (m) { return m.slug === ms && (mUI.mtype === "both" || (mUI.mtype === "planned") === m.planned); }); }).map(function (p) { return { p: p, b: B[p.id], r: PI[p.id] }; });
    var cols = [C.fname, C.school, C.cls, C.pos, C.bt, C.home, C.major, C.commit,
      { k: "_line", l: "Line", t: "Key stats", cls: "l", nosort: true, v: function (r) { return (r.b ? r3(r.b.BA) + "/" + r3(r.b.OBP) + "/" + r3(r.b.SLG) : "") + (r.b && r.r ? "; " : "") + (r.r ? f2(r.r.ERA) + " ERA, " + r.r.IP + " IP" : ""); } },
      { k: "_sc", l: "Score", t: "Best composite score (hitting or pitching)", v: function (r) { var a = r.b && r.b.score, c = r.r && r.r.score; var m = Math.max(a == null ? -1 : a, c == null ? -1 : c); return m < 0 ? "" : m.toFixed(1); }, sortv: function (r) { return Math.max((r.b && r.b.score) || 0, (r.r && r.r.score) || 0); } }];
    cols.forEach(function (c) { if (!c.cell && c.v) c.cell = c.v; });
    var order = majorIndex().sort(mjUI.sort === "n" ? function (a, b) { return b.n - a.n || a.name.localeCompare(b.name); } : function (a, b) { return a.name.localeCompare(b.name); });
    var at = order.map(function (x) { return x.slug; }).indexOf(ms), pv = order[at - 1], nx = order[at + 1];
    var nav = h("div", { class: "majnav" },
      h("a", { class: "btn majback", href: "#majors" }, "← All majors"),
      pv ? h("a", { class: "btn", href: "#m-" + pv.slug, title: "Previous major" }, "‹ " + pv.name) : null,
      nx ? h("a", { class: "btn", href: "#m-" + nx.slug, title: "Next major" }, nx.name + " ›") : null);
    return [crumbs([["Home", "home"], ["Majors", "majors"], [M.name]]), nav,
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, M.name),
        h("p", { class: "lede" }, M.n + " freshm" + (M.n === 1 ? "an" : "en") + (M.planned ? ", " + M.planned + " of them planned (from FieldLevel)" : "") + "."),
        h("div", { class: "filters" }, h("label", { for: "m-type" }, "Major type "), h("select", { id: "m-type", onchange: function (e) { mUI.mtype = e.target.value; render(); } }, [["both", "Listed + planned"], ["listed", "Listed only"], ["planned", "Planned only"]].map(function (o) { return h("option", { value: o[0], selected: mUI.mtype === o[0] }, o[1]); })), h("span", { class: "unq" }, rows.length + " shown"), link("majors", "All majors")))),
      table({ id: "major-" + ms, title: M.name + " Players", cols: cols, rows: rows, sort: { k: "_sc", dir: -1 }, file: ms + "-players" })];
  }


