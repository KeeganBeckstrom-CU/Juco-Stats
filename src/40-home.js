  // ---------- pages ----------
  var homeQ = "";
  function homeSearch() {
    var res = h("div", { class: "hres" });
    var inp = h("input", { type: "search", class: "hsearch", placeholder: "Search any player or team…", value: homeQ, "aria-label": "Search players and teams" });
    function draw() {
      var t = homeQ.trim().toLowerCase(); res.replaceChildren();
      if (t.length < 2) return;
      var hitsH = idx.filter(function (x) { return x.key.indexOf(t) >= 0; }).slice(0, 10);
      res.append.apply(res, hitsH.length ? hitsH.map(function (x) { return h("a", { href: "#" + x.href, class: "hhit" }, h("b", null, x.t), h("span", null, x.s)); }) : [h("p", { class: "unq" }, "No matches.")]);
    }
    inp.addEventListener("input", function () { homeQ = inp.value; draw(); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = res.querySelector("a"); if (a) location.hash = a.getAttribute("href"); } });
    draw(); setTimeout(function () { if (!("ontouchstart" in window)) inp.focus(); }, 0);
    return h("div", { class: "hsearchbox" }, inp, res);
  }
  function uncommittedBox(list, label, n) {
    var L = ranked(list, all).filter(function (r) { return !commitOf(r.p); }).slice(0, n);
    return h("div", { class: "dashcard" }, h("h3", null, label),
      h("ol", { class: "dlist" }, L.map(function (r) { var s = S[r.p.sid]; return h("li", null, plink(r.p), h("span", { class: "dsub" }, s.short + " · " + (r.p.pos || "") + " "), njdTag(s.id), h("b", { class: "dscore" }, r.score.toFixed(1))); })),
      h("p", { class: "dmore" }, link("players", "All players »")));
  }
  function activityBox() {
    var items = [];
    var notes = CLOUD.on ? CLOUD.notes : {};
    if (CLOUD.on) {
      Object.keys(CLOUD.notes).forEach(function (k) { var n = CLOUD.notes[k]; if (n && n.t) items.push({ at: n.at || "", by: n.by, kind: "note", k: k, text: n.t }); });
      Object.keys(CLOUD.commits).forEach(function (id) { var m = (CLOUD.cmeta || {})[id] || {}; if (CLOUD.commits[id] && P[id]) items.push({ at: (m.at || "").slice(0, 10), by: m.by, kind: "commit", id: id, text: CLOUD.commits[id] }); });
    } else {
      Object.keys(LOCAL_NOTES).forEach(function (k) { var n = LOCAL_NOTES[k]; if (n && n.t) items.push({ at: n.at || "", kind: "note", k: k, text: n.t }); });
    }
    items.sort(function (a, b) { return a.at < b.at ? 1 : a.at > b.at ? -1 : 0; });
    var body = items.slice(0, 8).map(function (it) {
      if (it.kind === "commit") { var p = P[it.id]; return h("li", null, h("span", { class: "dtag" }, "Commit"), plink(p), " → ", commitTag(it.text), h("span", { class: "dsub" }, " " + it.at + (it.by ? " · " + it.by : ""))); }
      var t = noteTarget(it.k);
      return h("li", null, h("span", { class: "dtag" }, "Note"), t.href ? link(t.href, t.name) : t.name, h("span", { class: "dsub" }, " " + it.at + (it.by ? " · " + it.by : "")), h("div", { class: "dnote" }, it.text.length > 140 ? it.text.slice(0, 140) + "…" : it.text));
    });
    return h("div", { class: "dashcard" }, h("h3", null, CLOUD.on ? "Latest from the staff" : "Your latest notes"),
      body.length ? h("ul", { class: "dlist act" }, body) : h("p", { class: "unq" }, CLOUD.on ? "No notes or commitments yet." : "Nothing yet. Sign in with your Cleary PDP login (top right) to see the staff's notes and commitments."),
      h("p", { class: "dmore" }, link("notes", "All notes »")));
  }
  function tierBox() {
    var cnt = TIERS.map(function () { return 0; });
    schools.forEach(function (s) { cnt[xScore(s.id).num - 1]++; });
    return h("div", { class: "dashcard" }, h("h3", null, "JUCOs by placement tier"),
      h("ul", { class: "dlist tiers" }, TIERS.map(function (t, i) {
        return h("li", null, h("a", { href: "#where", onclick: function () { wUI.tier = i + 1; } }, h("span", { class: "tier " + t[2] }, t[1])), h("b", null, " " + cnt[i]), h("span", { class: "dsub" }, cnt[i] === 1 ? " school" : " schools"));
      })),
      h("p", { class: "unq", style: "margin:6px 0 0" }, "Tier 1 programs send the most players to four-year schools, mostly D1. Tiers 3-5 are where an NAIA program usually wins recruits."),
      h("p", { class: "dmore" }, link("where", "Where They Go »")));
  }
  function pageHome() {
    setNav("home"); document.title = SITE;
    var head = h("div", { class: "dashhead" },
      h("div", null, h("h1", null, "Recruiting Board"),
        h("p", { class: "lede" }, players.length + " freshmen at " + schools.length + " junior colleges in Michigan, Ohio, Indiana, Illinois and Wisconsin, with " + J.season + " stats, commitments, notes, and where each school sends its players.")),
      homeSearch());
    var boxes = ["OPS", "HR", "ERA", "SO"].map(function (k) { return leaderBox(LB.filter(function (d) { return d.k === k && (d.src === (["ERA", "SO"].indexOf(k) >= 0 ? "pit" : "bat")); })[0], all, 5); });
    return [head,
      h("div", { class: "dash" }, uncommittedBox(J.batting, "Top uncommitted hitters", 8), uncommittedBox(J.pitching, "Top uncommitted pitchers", 8), activityBox(), tierBox()),
      favSection(),
      h("div", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "League leaders"), h("span", { class: "note" }, "All five states"), h("span", { class: "tools" }, link("leaders", "All leaderboards »"))),
        h("div", { class: "grid", style: "margin-top:12px" }, boxes))];
  }
  function favSection() {
    var B = {}, PI = {};
    J.batting.forEach(function (b) { B[b.id] = b; }); J.pitching.forEach(function (r) { PI[r.id] = r; });
    var favP = FAV.p.map(function (id) { return P[id]; }).filter(Boolean), favT = FAV.t.map(function (id) { return S[id]; }).filter(Boolean);
    var head = h("div", { class: "sechead" }, h("h2", null, "\u2605 My Favorites"), h("span", { class: "note" }, favP.length + (favP.length === 1 ? " player · " : " players · ") + favT.length + (favT.length === 1 ? " team" : " teams") + " · saved in this browser"));
    if (!favP.length && !favT.length) return h("div", { class: "section favs" }, head, h("p", { class: "lede", style: "margin:8px 0 0" }, "Tap the \u2606 next to a player's name on the ", link("players", "Players"), " or ", link("teams", "Teams"), " pages to pin them here."));
    var out = [head];
    if (favP.length) {
      var rows = favP.map(function (p) { return { p: p, b: B[p.id], r: PI[p.id] }; });
      out.push(table({ id: "favp", title: "Favorite Players", file: "favorite-players", cols: [C.fname, C.school, C.cls, C.pos, C.bt, C.home, C.hs, C.major, C.commit,
        { k: "_line", l: "Batting", t: "BA/OBP/SLG, HR, AB", cls: "l", nosort: true, v: function (r) { return r.b ? r3(r.b.BA) + "/" + r3(r.b.OBP) + "/" + r3(r.b.SLG) + ", " + r.b.HR + " HR, " + r.b.AB + " AB" : ""; } },
        { k: "_pline", l: "Pitching", t: "ERA, IP, SO, BB", cls: "l", nosort: true, v: function (r) { return r.r ? f2(r.r.ERA) + " ERA, " + r.r.IP + " IP, " + r.r.SO + " SO, " + r.r.BB + " BB" : ""; } },
        { k: "_sc", l: "Score", t: "Best composite score (hitting or pitching)", v: function (r) { var a = r.b && r.b.score, c = r.r && r.r.score; var m = Math.max(a == null ? -1 : a, c == null ? -1 : c); return m < 0 ? "" : m.toFixed(1); }, sortv: function (r) { return Math.max((r.b && r.b.score) || 0, (r.r && r.r.score) || 0); } }],
        rows: rows }));
    }
    if (favT.length) out.push(h("div", { class: "grid", style: "margin-top:12px" }, favT.map(function (s) { return teamCard(s, true); })));
    return h("div", { class: "section favs" }, out);
  }
