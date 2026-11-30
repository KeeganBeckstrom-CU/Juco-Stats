  // ---------- router ----------
  function route() {
    var hsh = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!hsh || hsh === "home") return pageHome();
    if (hsh === "players") return pagePlayers();
    if (hsh === "majors") return pageMajors();
    if (hsh.indexOf("m-") === 0) return pageMajor(hsh.slice(2));
    if (hsh === "sources") return pageSources();
    if (hsh === "where") return pageWhere();
    if (hsh === "notes") return pageNotes();
    if (hsh === "commits" || hsh === "commitments") return pageCommits();
    if (hsh.indexOf("w-") === 0) return pageWhereOne(hsh.slice(2));
    if (hsh.indexOf("x-") === 0) return pageFourOne(hsh.slice(2));
    if (hsh === "proj") return pageProj(null);
    if (hsh === "outcomes") return pageOutcomes();
    if (hsh === "past") return pagePast();
    if (hsh.indexOf("pp-") === 0) return pagePastOne(hsh.slice(3));
    if (hsh === "research") return pageResearch();
    if (hsh.indexOf("proj-") === 0) return pageProj(hsh.slice(5));
    if (hsh === "teams") return pageTeams();
    if (hsh === "leaders") return pageLeaders();
    if (hsh === "rankings") return pageRankings();
    if (hsh === "glossary") return pageGlossary();
    if (hsh.indexOf("p-") === 0) return pagePlayer(hsh.slice(2));
    if (hsh.indexOf("t-") === 0) return pageTeam(hsh.slice(2));
    if (hsh.indexOf("lg-") === 0) return pageLeague(hsh.slice(3));
    if (hsh.indexOf("d-") === 0) return pageDivision(hsh.slice(2));
    return notFound();
  }
  var lastHash = null, prevHash = null, SCROLLS = {};
  function render() {
    var y = window.scrollY, same = lastHash === location.hash;
    if (!same) { if (lastHash != null) SCROLLS[lastHash] = y; prevHash = lastHash; }
    app.replaceChildren(); add(app, route());
    // Coming back to a list (majors, a major) puts you where you were.
    var back = !same && SCROLLS[location.hash] != null && /^#(majors|m-)/.test(location.hash) && /^#(m-|p-)/.test(prevHash || "");
    if (same) window.scrollTo(0, y); else if (back) window.scrollTo(0, SCROLLS[location.hash]); else window.scrollTo(0, 0);
    lastHash = location.hash;
  }
  function cameFromMajor() {
    var m = /^#m-(.+)$/.exec(decodeURIComponent(prevHash || "")); if (!m) return null;
    var M = majorIndex().filter(function (x) { return x.slug === m[1]; })[0]; return M || null;
  }
  window.addEventListener("hashchange", render);

  // ---------- search ----------
  var idx = players.map(function (p) { return { t: p.name, s: S[p.sid].name + " · " + p.cls, href: "p-" + p.id, key: p.name.toLowerCase() }; })
    .concat(schools.map(function (s) { return { t: s.name + " " + s.mascot, s: "Team · " + s.state, href: "t-" + s.id, key: (s.name + " " + s.mascot + " " + s.short).toLowerCase() }; }))
    .concat(PAST.map(function (e) { var js = S[e.j], fs = FOUR_BY_ID[e.f]; return { t: e.name, s: "Past · " + (js ? js.short : e.j) + " → " + (fs ? fs.short : e.f) + (e.yr ? " (" + e.yr + ")" : ""), href: "pp-" + e.key, key: e.name.toLowerCase() + " " + (fs ? fs.short.toLowerCase() : "") }; }));
  var q = document.getElementById("q"), box = document.getElementById("sugg"), cur = -1, hits = [];
  function showSugg() {
    var v = q.value.trim().toLowerCase();
    if (v.length < 2) { box.hidden = true; return; }
    hits = idx.filter(function (x) { return x.key.indexOf(v) >= 0; }).sort(function (a, b) { return a.key.indexOf(v) - b.key.indexOf(v); }).slice(0, 12);
    cur = hits.length ? 0 : -1;
    box.replaceChildren(); box.hidden = false;
    if (!hits.length) { box.appendChild(h("a", { href: "#players" }, "No matches. Browse the player index", h("small", null, ""))); return; }
    hits.forEach(function (x, i) { box.appendChild(h("a", { href: "#" + x.href, class: i === cur ? "on" : null, onclick: function () { box.hidden = true; q.value = ""; } }, h("span", null, x.t), h("small", null, x.s))); });
  }
  q.addEventListener("input", showSugg);
  q.addEventListener("keydown", function (e) {
    if (box.hidden || !hits.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); cur = (cur + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length; Array.prototype.forEach.call(box.children, function (a, i) { a.classList.toggle("on", i === cur); }); }
    if (e.key === "Enter") { e.preventDefault(); location.hash = hits[Math.max(cur, 0)].href; box.hidden = true; q.value = ""; q.blur(); }
    if (e.key === "Escape") { box.hidden = true; }
  });
  document.getElementById("searchform").addEventListener("submit", function (e) { e.preventDefault(); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search")) box.hidden = true; });

  // ---------- desktop / mobile view ----------
  var VIEWKEY = "gljs-view", root = document.documentElement, vbtn = document.getElementById("viewbtn");
  function savedView() { try { return localStorage.getItem(VIEWKEY); } catch (e) { return null; } }
  function setView(v, save) {
    var m = v === "mobile";
    root.classList.toggle("m", m);
    vbtn.replaceChildren(h("span", { class: "vi " + (m ? "vd" : "vm"), "aria-hidden": "true" }), h("span", null, m ? "Desktop" : "Mobile"), h("span", { class: "vs" }, " view"));
    vbtn.setAttribute("aria-pressed", m ? "true" : "false");
    vbtn.title = m ? "Switch to the full desktop layout" : "Switch to a phone-friendly layout";
    if (save) try { localStorage.setItem(VIEWKEY, v); } catch (e) {}
  }
  setView(savedView() || (window.innerWidth < 760 ? "mobile" : "desktop"));
  vbtn.addEventListener("click", function () { setView(root.classList.contains("m") ? "desktop" : "mobile", true); });

  document.getElementById("updated").textContent = "Stats through the end of the " + J.season + " season · updated " + J.updated;
  render(); CLOUD.ready = true; cloudInit(); acctLabel();
})();
