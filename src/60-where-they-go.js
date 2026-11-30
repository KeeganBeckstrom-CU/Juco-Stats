  // ---------- where they go (JUCO -> D1 / NAIA placements) ----------
  var XF = window.XFER || { rows: [], gaps: [], covered: [], first: 2017, last: 2027 };
  var FOUR_BY_ID = {}; FOUR.forEach(function (f) { FOUR_BY_ID[f.id] = f; });
  var XYEARS = []; for (var xy = XF.first; xy <= XF.last; xy++) XYEARS.push(xy);
  var RECENT_FROM = XF.last - 2; // last three seasons
  var LV_LABEL = { D1: "D1", D2: "D2", D3: "D3", NAIA: "NAIA", all: "All levels" };
  var LVS = ["D1", "D2", "D3", "NAIA"];
  function lvOf(r) { var f = FOUR_BY_ID[r[1]]; return f ? f.div : ""; }
  function xRows(jid, lv) { return XF.rows.filter(function (r) { return r[0] === jid && (!lv || lv === "all" || lvOf(r) === lv); }); }
    function xSummary(jid, lv) {
    var R = xRows(jid, lv), by = {}, dest = {};
    R.forEach(function (r) { by[r[2]] = (by[r[2]] || 0) + 1; dest[r[1]] = (dest[r[1]] || 0) + 1; });
    var n3 = R.filter(function (r) { return r[2] >= RECENT_FROM; }).length;
    var top = Object.keys(dest).sort(function (a, b) { return dest[b] - dest[a]; });
    return { rows: R, n: R.length, n3: n3, by: by, dest: dest, top: top };
  }
  // ---------- placement tiers ----------
  // Placement score = weighted four-year placements per season.
  // Each player counts by level (D1 4, D2 2.5, NAIA 2, D3 1.5); players from the last three seasons count double.
  // Total is divided by (seasons + 3) so the number reads as "points per season".
  var LV_W = { D1: 4, D2: 2.5, NAIA: 2, D3: 1.5 };
  var TIERS = [[15, "Tier 1 · Elite Pipeline", "tr1"], [10, "Tier 2 · Strong Feeder", "tr2"], [6, "Tier 3 · Steady Feeder", "tr3"], [3, "Tier 4 · Developing", "tr4"], [-1, "Tier 5 · Limited", "tr5"]];
  var _xsc = {};
  function xScore(jid) {
    if (_xsc[jid]) return _xsc[jid];
    var R = xRows(jid, "all"), pts = 0, by = { D1: 0, D2: 0, D3: 0, NAIA: 0 }, by3 = { D1: 0, D2: 0, D3: 0, NAIA: 0 };
    R.forEach(function (r) { var L = lvOf(r); if (!LV_W[L]) return; var rec = r[2] >= RECENT_FROM; pts += LV_W[L] * (rec ? 2 : 1); by[L]++; if (rec) by3[L]++; });
    var score = pts / (XYEARS.length + 3), t = TIERS.filter(function (x) { return score >= x[0]; })[0];
    var n = R.length, top = LVS.slice().sort(function (a, b) { return by[b] - by[a]; })[0];
    var lean = !n ? "No placements found" : by[top] / n >= 0.5 ? "Mostly " + top : "Mixed levels";
    return (_xsc[jid] = { score: score, tier: t[1], cls: t[2], num: TIERS.indexOf(t) + 1, lean: lean, by: by, by3: by3, n: n });
  }
  function tierTag(jid, withScore) {
    var x = xScore(jid);
    return h("span", { class: "tier " + x.cls, title: "Placement score " + x.score.toFixed(1) + " (weighted four-year placements per season; last three seasons count double). " + x.lean + "." }, x.tier + (withScore ? " · " + x.score.toFixed(1) : ""));
  }
  function placeBox(jid) {
    var s = S[jid], x = xScore(jid), a = xSummary(jid, "all");
    return h("div", { class: "placebox" },
      h("p", null, h("strong", null, "Where " + s.short + " players go: "), tierTag(jid, true), " ", h("span", { class: "unq" }, x.lean)),
      h("p", { class: "plevels" }, LVS.map(function (L, i) { return [i ? " · " : "", h("b", null, L), " " + x.by3[L] + " / " + x.by[L]]; }), h("span", { class: "unq" }, "  (last 3 seasons / since " + XF.first + ")")),
      a.top.length ? h("p", { class: "dests" }, a.top.slice(0, 6).map(function (id) { return d1Tag(id, a.dest[id], jid); }), " ", link("w-" + jid, "All " + a.n + " players →")) : null);
  }
  function badgeLegend() {
    var f = FOUR_BY_ID["grand-valley-state"] || FOUR[0];
    return h("div", { class: "legend", "aria-label": "Badge key" }, h("strong", null, "Key:"),
      h("span", null, d1Tag(f.id), "four-year school (its colors; click for its JUCO players)"),
      h("span", null, h("span", { class: "njd njd-d1" }, "NJCAA D1"), h("span", { class: "njd njd-d2" }, "D2"), h("span", { class: "njd njd-d3" }, "D3"), "JUCO level"),
      h("span", null, TIERS.map(function (t, i) { return h("span", { class: "tier " + t[2], title: t[1] }, String(i + 1)); }), "placement tier, 1 best"));
  }
  function placeDetails(jid) {
    var s = S[jid], x = xScore(jid);
    var d = h("details", { class: "placedet" }, h("summary", null, h("strong", null, "Where " + s.short + " players go"), " ", tierTag(jid, true), " ", h("span", { class: "unq" }, x.lean + " · " + x.n + " players since " + XF.first)), placeBox(jid));
    return d;
  }
  function d1Tag(id, n, jid) {
    var f = FOUR_BY_ID[id]; if (!f) return id;
    var href = jid ? "#w-" + jid + "~" + id : "#x-" + id;
    return h("a", { class: "ctag", href: href, style: "--c1:" + f.c1 + ";--c2:" + f.c2, title: f.name + " (" + DIV_LABEL[f.div] + ", " + f.conf + ")" + (jid ? ": see the players" : ": see its JUCO players") }, fourLogo(f, "sm"), f.short + (n > 1 ? " ×" + n : ""));
  }
  function sparkBars(by) {
    var max = Math.max.apply(null, XYEARS.map(function (y) { return by[y] || 0; }).concat([1]));
    return h("span", { class: "spark", title: XYEARS.map(function (y) { return y + ": " + (by[y] || 0); }).join("\n") }, XYEARS.map(function (y) {
      var v = by[y] || 0; return h("i", { class: y >= RECENT_FROM ? "rec" : null, style: "height:" + (v ? 3 + Math.round(v / max * 17) : 1) + "px" });
    }));
  }
  var wUI = { state: "all", lv: "all" };
  function lvChips(onPick) {
    return h("div", { class: "chips" }, LVS.concat(["all"]).map(function (x) {
      return h("button", { class: "chip", type: "button", "aria-pressed": wUI.lv === x ? "true" : "false", onclick: function () { wUI.lv = x; render(); } }, LV_LABEL[x]);
    }));
  }
  function pageWhere() {
    setNav("where"); document.title = "Where They Go | " + SITE;
    var lv = wUI.lv;
    var rows = schools.filter(function (s) { return (wUI.state === "all" || s.state === wUI.state) && (!wUI.nj || wUI.nj === "all" || njdOf(s.id) === wUI.nj) && (!wUI.tier || xScore(s.id).num === +wUI.tier); }).map(function (s) {
      var o = { s: s, x: xSummary(s.id, lv) }; LVS.forEach(function (L) { o[L] = xSummary(s.id, L); }); o.d = o.D1; return o;
    });
    var cols = [
      { k: "_school", l: "JUCO", t: "Junior college", cls: "l school", v: function (r) { return r.s.name; }, cell: function (r) { return [logo(r.s, "mini"), link("w-" + r.s.id, r.s.name)]; }, asc: true },
      { k: "_st", l: "St", t: "State", cls: "l", v: function (r) { return r.s.state; }, asc: true },
      { k: "_nj", l: "JUCO Div", t: "NJCAA division (D1 full scholarships, D2 tuition/books, D3 no athletic aid)", cls: "l", v: function (r) { return njdOf(r.s.id) || "?"; }, cell: function (r) { return njdTag(r.s.id); }, asc: true },
      { k: "_pt", l: "Tier", t: "Placement tier: weighted four-year placements per season (D1 4, D2 2.5, NAIA 2, D3 1.5; last three seasons count double). Tier 1 15+, Tier 2 10-15, Tier 3 6-10, Tier 4 3-6, Tier 5 under 3", cls: "l", v: function (r) { return xScore(r.s.id).tier; }, cell: function (r) { return tierTag(r.s.id); }, sortv: function (r) { return xScore(r.s.id).score; } },
      { k: "_ps", l: "Score", t: "Placement score (points per season)", v: function (r) { return xScore(r.s.id).score.toFixed(1); }, sortv: function (r) { return xScore(r.s.id).score; } }]
      .concat(LVS.map(function (L) {
        return { k: "_c" + L, l: L, t: L + " players: last three seasons (" + RECENT_FROM + "-" + XF.last + ")" + (wUI.allt ? " / all seasons since " + XF.first : ""), v: function (r) { return wUI.allt ? r[L].n3 + " / " + r[L].n : r[L].n3; }, sortv: function (r) { return r[L].n3 * 1000 + r[L].n; } };
      })).concat([
      { k: "_spark", l: lv === "all" ? "By season" : LV_LABEL[lv] + " by season", t: "Players per season (darker = last three seasons)", cls: "l", nosort: true, v: function (r) { return XYEARS.map(function (y) { return r.x.by[y] || 0; }).join(" "); }, cell: function (r) { return sparkBars(r.x.by); } },
      { k: "_top", l: lv === "all" ? "Top destinations" : "Top " + LV_LABEL[lv] + " destinations", t: "Most common destinations", cls: "l", nosort: true, v: function (r) { return r.x.top.slice(0, 4).map(function (id) { return (FOUR_BY_ID[id] || {}).short + " " + r.x.dest[id]; }).join(", "); }, cell: function (r) { return h("span", { class: "dests" }, r.x.top.slice(0, 4).map(function (id) { return d1Tag(id, r.x.dest[id], r.s.id); })); } }]);
    var cnt = function (L) { return XF.rows.filter(function (r) { return lvOf(r) === L; }).length; }, cov = function (L) { return XF.covered.filter(function (id) { return (FOUR_BY_ID[id] || {}).div === L; }).length; };
    var summ = LVS.filter(function (L) { return cov(L) > 0; }).map(function (L) { return cnt(L) + " " + L + " players on " + cov(L) + " " + L + " rosters"; }).join(", ");
    return [crumbs([["Home", "home"], ["Where They Go"]]), tabs([["where", "Placements"], ["outcomes", "Transfer outcomes"]], "where"),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Where They Go"),
        h("p", { class: "lede" }, "Where these junior colleges send players: " + summ + " in Michigan, Ohio, Indiana, Illinois and Wisconsin, " + XF.first + "-" + XF.last + " seasons. Each JUCO gets a placement tier (1-5) from how many players it sends and to what level. The D2, D3 and NAIA columns show who else is already recruiting a JUCO. Click any school badge to see the players."),
        h("div", { class: "filters" }, h("label", { for: "w-state" }, "State "), h("select", { id: "w-state", onchange: function (e) { wUI.state = e.target.value; render(); } }, [["all", "All"]].concat(STATES.map(function (x) { return [x, x]; })).map(function (o) { return h("option", { value: o[0], selected: wUI.state === o[0] }, o[1]); })),
          h("label", { for: "w-nj" }, " JUCO division "), h("select", { id: "w-nj", onchange: function (e) { wUI.nj = e.target.value; render(); } }, [["all", "All"], ["D1", "NJCAA D1"], ["D2", "NJCAA D2"], ["D3", "NJCAA D3"]].map(function (o) { return h("option", { value: o[0], selected: (wUI.nj || "all") === o[0] }, o[1]); })),
          h("label", { for: "w-tier" }, " Tier "), h("select", { id: "w-tier", onchange: function (e) { wUI.tier = +e.target.value || 0; render(); } }, [h("option", { value: "0", selected: !wUI.tier }, "All")].concat(TIERS.map(function (t, i) { return h("option", { value: String(i + 1), selected: +wUI.tier === i + 1 }, t[1]); }))),
          h("label", { class: "chk" }, h("input", { type: "checkbox", checked: !!wUI.allt, onchange: function (e) { wUI.allt = e.target.checked; render(); } }), " Show all-time counts"),
          h("span", { class: "plab" }, "Bars and destinations"), lvChips()))),
      badgeLegend(),
      table({ id: "where", title: "Placements by JUCO", note: "Click a JUCO for every player and where he went, or a school badge for the players who went there", cols: cols, rows: rows, sort: { k: "_ps", dir: -1 }, file: "juco-placements" }),
      d1Section(lv), whereNotes()];
  }
  function d1Section(lv) {
    var by = {}; XF.rows.forEach(function (r) { (by[r[1]] = by[r[1]] || []).push(r); });
    var rows = XF.covered.map(function (id) { var R = by[id] || [], j = {}; R.forEach(function (r) { j[r[0]] = (j[r[0]] || 0) + 1; }); return { f: FOUR_BY_ID[id], R: R, j: j, n3: R.filter(function (r) { return r[2] >= RECENT_FROM; }).length }; })
      .filter(function (r) { return r.f && (lv === "all" || r.f.div === lv); });
    var cols = [
      { k: "_d1", l: "School", t: "Four-year program", cls: "l", v: function (r) { return r.f.name; }, cell: function (r) { return [d1Tag(r.f.id), " ", r.f.conf]; }, asc: true },
      { k: "_lv", l: "Level", t: "D1, D2, D3 or NAIA", cls: "l", v: function (r) { return r.f.div; }, asc: true },
      { k: "_n3", l: "Last 3", t: "JUCO players added in the last three seasons", v: function (r) { return r.n3; } },
      { k: "_n", l: "Total", t: "JUCO players added, " + XF.first + "-" + XF.last, v: function (r) { return r.R.length; } },
      { k: "_from", l: "Top JUCO sources", t: "JUCOs it recruits from most", cls: "l", nosort: true, v: function (r) { return Object.keys(r.j).sort(function (a, b) { return r.j[b] - r.j[a]; }).slice(0, 5).map(function (id) { return S[id].short + " " + r.j[id]; }).join(", "); },
        cell: function (r) { return Object.keys(r.j).sort(function (a, b) { return r.j[b] - r.j[a]; }).slice(0, 5).map(function (id, i) { return [i ? ", " : "", link("w-" + id + "~" + r.f.id, S[id].short), " " + r.j[id]]; }); } }];
    return table({ id: "where-d1", title: (lv === "all" ? "Four-Year" : lv) + " Programs and Their JUCO Sources", note: "Click a school for every JUCO player it added", cols: cols, rows: rows, sort: { k: "_n", dir: -1 }, file: "program-juco-sources" });
  }
  function whereNotes() {
    return h("section", { class: "infobox" }, h("h3", null, "How this was built"), h("ul", null,
      h("li", null, "Every roster from " + XF.first + " to " + XF.last + " for the D1, D2, D3 and NAIA programs here was read, and a player counts when his previous school is one of these junior colleges. He is counted once, in his first season on that roster."),
      h("li", null, "It only sees a player's last school before that roster. A player who went JUCO to D2 to D1 counts for the D2, and his D1 roster may list the D2. Schools outside these five states are not counted."),
      h("li", null, "D2 and D3 rosters were read the same way. Where a roster has no Previous School column, a JUCO whose name is also a town (McHenry, Oakton, Kankakee, Lorain, Alpena, Vincennes, Cuyahoga, Schoolcraft) only counts when The Baseball Cube also lists the player at that JUCO, so a hometown isn't mistaken for a junior college."),
      h("li", null, "Many NAIA rosters have no Previous School column. For those, a JUCO only shows up when the school lists it with the high school, so NAIA counts run low."),
      h("li", null, "Extra players come from The Baseball Cube: a player with the same Cube player ID on a JUCO register and, in the same or a later season, a four-year register here counts for that JUCO. Cube's JUCO registers are thin before 2022, so this mostly fills 2022 on. Grand Rapids CC rosters were also name-matched against Cube's four-year registers."),
      h("li", null, "Placement tiers: each player counts by the level he went to (D1 4 points, D2 2.5, NAIA 2, D3 1.5), and players from the last three seasons count double. The total is divided by the number of seasons plus three, so the score reads as points per season. Tier 1 Elite Pipeline is 15 or more, Tier 2 Strong Feeder 10 to 15, Tier 3 Steady Feeder 6 to 10, Tier 4 Developing 3 to 6, Tier 5 Limited under 3."),
      h("li", null, "Seasons are spring seasons: " + XF.last + " is the current " + (XF.last - 1) + "-" + String(XF.last).slice(2) + " roster."),
      h("li", null, ["Gaps: ", XF.gaps.map(function (g, i) { var f = FOUR_BY_ID[g[0]]; return [i ? "; " : "", h("b", null, f ? f.name : g[0]), " (" + g[2] + ")"]; })])));
  }
  function pageWhereOne(arg) {
    var parts = arg.split("~"), jid = parts[0], dest = parts[1] && FOUR_BY_ID[parts[1]] ? parts[1] : null;
    var s = S[jid]; if (!s) return notFound();
    setNav("where"); document.title = s.name + " Placements | " + SITE;
    var d = xSummary(jid, "D1"), n = xSummary(jid, "NAIA"), x = xSummary(jid, dest ? "all" : wUI.lv);
    var rows = x.rows.filter(function (r) { return !dest || r[1] === dest; }).map(function (r) { return { r: r }; });
    var df = dest ? FOUR_BY_ID[dest] : null;
    var cols = [
      { k: "_y", l: "Season", t: "First season on that roster", v: function (o) { return o.r[2]; } },
      { k: "_nm", l: "Player", t: "Player", cls: "l", v: function (o) { return o.r[3]; }, cell: function (o) { return h("a", { href: "https://www.google.com/search?q=" + encodeURIComponent('"' + o.r[3] + '" baseball'), target: "_blank", rel: "noopener noreferrer", title: "Search Google" }, o.r[3]); }, asc: true },
      { k: "_lv", l: "Level", t: "D1, D2, D3 or NAIA", cls: "l", v: function (o) { return lvOf(o.r); }, asc: true },
      { k: "_d1", l: "School", t: "Where he went", cls: "l", v: function (o) { return (FOUR_BY_ID[o.r[1]] || {}).name || o.r[1]; }, cell: function (o) { return d1Tag(o.r[1], 0, jid); }, asc: true },
      { k: "_cf", l: "Conference", t: "Conference", cls: "l", v: function (o) { return (FOUR_BY_ID[o.r[1]] || {}).conf || ""; }, asc: true },
      { k: "_res", l: "4-yr result", t: "His four-year OPS+ (hitters) or ERA+ (pitchers), first two seasons. 100 = conference average, higher is better. Blank: no four-year stat line (under 50 PA or 15 IP, or not matched)", v: function (o) { var x = outOfX(o.r); return x ? trPlus(x) : ""; }, cell: function (o) { return trResult(outOfX(o.r)); } },
      { k: "_reg", l: "Regular", t: "Had 60%+ of a lineup spot's at-bats or 8%+ of team innings in either of his first two seasons", cls: "l", v: function (o) { var x = outOfX(o.r); return x ? (trReg(x) ? "Yes" : "No") : ""; } }];
    cols.forEach(function (c) { if (!c.cell && c.v) c.cell = c.v; });
    return [crumbs([["Home", "home"], ["Where They Go", "where"], [s.name]]),
      h("div", { class: "pagehead" }, logo(s), h("div", { class: "meta" }, h("h1", null, s.name + ": Where They Go"),
        h("p", null, njdTag(jid), " ", tierTag(jid, true), " ", h("span", { class: "unq" }, xScore(jid).lean)),
        h("p", null, LVS.map(function (L, i) { var q = xSummary(jid, L); return [i ? " · " : "", L + ": ", h("b", null, q.n3), " last three, ", h("b", null, q.n), " since " + XF.first]; })),
        dest ? h("p", null, "Showing only ", d1Tag(dest), " · ", link("w-" + jid, "Show all schools")) : lvChips(),
        h("p", null, sparkBars(x.by), " ", h("small", { class: "unq" }, LV_LABEL[wUI.lv] + ", " + XF.first + "-" + XF.last)),
        x.top.length ? h("p", { class: "dests" }, h("strong", null, "Destinations: "), x.top.map(function (id) { return d1Tag(id, x.dest[id], jid); })) : h("p", { class: "unq" }, "No " + LV_LABEL[wUI.lv] + " players found on the rosters checked."),
        h("p", null, link("t-" + jid, "Freshman stats"), " · ", link("where", "All JUCOs")))), noteBox("t:" + jid, s.name),
      outcomeBox(TR_ALL.filter(function (o) { return o.r[1] === jid; }), s.short, function () { oUI.j = jid; }),
      rows.length ? table({ id: "w1-" + jid, title: (df ? s.short + " Players at " + df.name : LV_LABEL[wUI.lv] + " Players From " + s.short), cols: cols, rows: rows, sort: { k: "_y", dir: -1 }, file: slug(s.short) + (df ? "-to-" + df.id : "-placements") }) : null, whereNotes()];
  }
  function pageFourOne(fid) {
    var f = FOUR_BY_ID[fid]; if (!f) return notFound();
    setNav("where"); document.title = f.name + " JUCO Players | " + SITE;
    var R = XF.rows.filter(function (r) { return r[1] === fid; }), j = {};
    R.forEach(function (r) { j[r[0]] = (j[r[0]] || 0) + 1; });
    var n3 = R.filter(function (r) { return r[2] >= RECENT_FROM; }).length;
    var cols = [
      { k: "_y", l: "Season", t: "First season on that roster", v: function (o) { return o.r[2]; } },
      { k: "_nm", l: "Player", t: "Player", cls: "l", v: function (o) { return o.r[3]; }, cell: function (o) { return h("a", { href: "https://www.google.com/search?q=" + encodeURIComponent('"' + o.r[3] + '" baseball'), target: "_blank", rel: "noopener noreferrer", title: "Search Google" }, o.r[3]); }, asc: true },
      { k: "_j", l: "JUCO", t: "Junior college he came from", cls: "l school", v: function (o) { return (S[o.r[0]] || {}).name || o.r[0]; }, cell: function (o) { var s = S[o.r[0]]; return s ? [logo(s, "mini"), link("w-" + s.id + "~" + fid, s.name)] : o.r[0]; }, asc: true },
      { k: "_st", l: "St", t: "JUCO state", cls: "l", v: function (o) { return (S[o.r[0]] || {}).state || ""; }, asc: true },
      { k: "_nj", l: "JUCO Div", t: "NJCAA division", cls: "l", v: function (o) { return njdOf(o.r[0]) || "?"; }, cell: function (o) { return njdTag(o.r[0]); }, asc: true },
      { k: "_res", l: "4-yr result", t: "His OPS+ (hitters) or ERA+ (pitchers) here, first two seasons. 100 = conference average, higher is better. Blank: no stat line (under 50 PA or 15 IP, or not matched)", v: function (o) { var x = outOfX(o.r); return x ? trPlus(x) : ""; }, cell: function (o) { return trResult(outOfX(o.r)); } },
      { k: "_reg", l: "Regular", t: "Had 60%+ of a lineup spot's at-bats or 8%+ of team innings in either of his first two seasons", cls: "l", v: function (o) { var x = outOfX(o.r); return x ? (trReg(x) ? "Yes" : "No") : ""; } }];
    var covered = XF.covered.indexOf(fid) >= 0;
    return [crumbs([["Home", "home"], ["Where They Go", "where"], [f.name]]),
      h("div", { class: "pagehead" }, fourLogo(f), h("div", { class: "meta" }, h("h1", null, f.name + ": JUCO Players"),
        h("p", null, DIV_LABEL[f.div] + " · " + f.conf + " · " + f.state + " · ", h("b", null, n3), " JUCO players in the last three seasons, ", h("b", null, R.length), " since " + XF.first),
        R.length ? h("p", { class: "dests" }, h("strong", null, "From: "), Object.keys(j).sort(function (a, b) { return j[b] - j[a]; }).map(function (id, i) { return [i ? ", " : "", link("w-" + id + "~" + fid, (S[id] || {}).short || id), " " + j[id]]; })) : h("p", { class: "unq" }, covered ? "No players from these junior colleges found on its rosters." : "This school's rosters haven't been checked yet."),
        h("p", null, link("where", "All JUCOs")))), noteBox("x:" + fid, f.name),
      outcomeBox(TR_ALL.filter(function (o) { return o.r[2] === fid; }), f.short + "'s JUCO", function () { oUI.f = fid; }),
      R.length ? table({ id: "x1-" + fid, title: "JUCO Players at " + f.short, cols: cols, rows: R.map(function (r) { return { r: r }; }), sort: { k: "_y", dir: -1 }, file: slug(f.short) + "-juco-players" }) : null, whereNotes()];
  }
