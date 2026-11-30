  // ---------- formatting ----------
  function r3(x) { if (x == null || isNaN(x)) return ""; var s = x.toFixed(3); return s.indexOf("0.") === 0 ? s.slice(1) : s; }
  function f2(x) { return x == null || isNaN(x) ? "" : x.toFixed(2); }
  function f1(x) { return x == null || isNaN(x) ? "" : x.toFixed(1); }
  function ipFromOuts(o) { return Math.floor(o / 3) + "." + (o % 3); }

  // ---------- column sets ----------
  var C = {
    rk: { k: "_rk", l: "Rk", t: "Rank", f: String, cls: "rk", nosort: true },
    name: { k: "_name", l: "Player", t: "Player name", cls: "l nm", v: function (r) { return r.p.name; }, cell: function (r) { return [plink(r.p), socials(r.p)]; }, sortv: function (r) { return lastName(r.p.name) + " " + r.p.name; }, asc: true },
    fname: { k: "_name", l: "Player", t: "Player name (star to save as a favorite)", cls: "l nm", v: function (r) { return r.p.name; }, cell: function (r) { return [star("p", r.p.id, r.p.name), plink(r.p), socials(r.p)]; }, sortv: function (r) { return lastName(r.p.name) + " " + r.p.name; }, asc: true },
    school: { k: "_school", l: "School", t: "School", cls: "l school", v: function (r) { return S[r.p.sid].name; }, cell: function (r) { var s = S[r.p.sid]; return [logo(s, "mini"), tlink(s)]; }, asc: true },
    bt: { k: "_bt", l: "B/T", t: "Bats/Throws", cls: "l", v: function (r) { return r.p.bt === "NA" ? "" : r.p.bt; }, asc: true },
    home: { k: "_home", l: "Hometown", t: "Hometown", cls: "l", v: function (r) { return r.p.home === "NA" ? "" : r.p.home; }, asc: true },
    hs: { k: "_hs", l: "High School", t: "High school", cls: "l", v: function (r) { return r.p.hs === "NA" ? "" : r.p.hs; }, asc: true },
    major: { k: "_major", l: "Major", t: "Major / program of study (click one to see every player with that major)", cls: "l", v: function (r) { return r.p.major === "NA" ? "" : r.p.major; }, cell: function (r) { return majorLinks(r.p); }, asc: true },
    commit: { k: "_commit", l: "Committed", t: "School the player has committed to", cls: "l", v: function (r) { return commitOf(r.p); }, cell: function (r) { return commitTag(commitOf(r.p)); }, asc: true },
    prev: { k: "_prev", l: "Prev. School", t: "Previous college", cls: "l", v: function (r) { return r.p.prev === "NA" ? "" : r.p.prev; }, asc: true },
    cls: { k: "_cls", l: "Cls", t: "Class (FR, redshirt FR, or first year where class isn't published)", cls: "l", v: function (r) { return r.p.cls; }, asc: true },
    pos: { k: "_pos", l: "Pos", t: "Position", cls: "l", v: function (r) { return r.p.pos === "NA" ? "" : r.p.pos; }, asc: true },
    no: { k: "_no", l: "#", t: "Jersey number", v: function (r) { return r.p.no; }, sortv: function (r) { return +r.p.no || 999; }, asc: true },
    score: { k: "score", l: "Score", t: "Freshman composite score, 0-100 (see Glossary)", f: function (v) { return v == null ? "" : v.toFixed(1); } }
  };
  function n(k, l, t, f, asc) { return { k: k, l: l, t: t, f: f || String, asc: !!asc }; }
  var BAT = [n("G", "G", "Games played"), n("PA", "PA", "Plate appearances"), n("AB", "AB", "At bats"), n("R", "R", "Runs scored"), n("H", "H", "Hits"),
    n("D", "2B", "Doubles"), n("T", "3B", "Triples"), n("HR", "HR", "Home runs"), n("RBI", "RBI", "Runs batted in"), n("SB", "SB", "Stolen bases"),
    n("CS", "CS", "Caught stealing"), n("BB", "BB", "Walks"), n("SO", "SO", "Strikeouts"), n("BA", "BA", "Batting average", r3), n("OBP", "OBP", "On-base percentage", r3),
    n("SLG", "SLG", "Slugging percentage", r3), n("OPS", "OPS", "On-base plus slugging", r3), n("ISO", "ISO", "Isolated power (SLG minus BA)", r3),
    n("BBK", "BB/K", "Walks per strikeout", f2), n("TB", "TB", "Total bases"), n("HBP", "HBP", "Hit by pitch"), n("SF", "SF", "Sacrifice flies")];
  var PIT = [n("W", "W", "Wins"), n("L", "L", "Losses"), n("ERA", "ERA", "Earned run average (9 innings)", f2, true), n("G", "G", "Games pitched"), n("GS", "GS", "Games started"),
    n("SV", "SV", "Saves"), { k: "outs", l: "IP", t: "Innings pitched", f: ipFromOuts }, n("H", "H", "Hits allowed", null, true), n("R", "R", "Runs allowed", null, true),
    n("ER", "ER", "Earned runs allowed", null, true), n("HR", "HR", "Home runs allowed", null, true), n("BB", "BB", "Walks", null, true), n("SO", "SO", "Strikeouts"),
    n("HBP", "HBP", "Hit batters", null, true), n("WHIP", "WHIP", "(Walks + hits) per inning", f2, true), n("H9", "H9", "Hits per 9 innings", f1, true),
    n("K9", "SO9", "Strikeouts per 9 innings", f1), n("BB9", "BB9", "Walks per 9 innings", f1, true), n("SOW", "SO/W", "Strikeouts per walk", f2),
    n("BAA", "BAA*", "Batting average against, estimated as H / (H + outs recorded)", r3, true)];
  var RATE_B = { BA: 1, OBP: 1, SLG: 1, OPS: 1, ISO: 1, BBK: 1 }, RATE_P = { ERA: 1, WHIP: 1, H9: 1, K9: 1, BB9: 1, SOW: 1, BAA: 1 };

  // ---------- table component ----------
  var sortState = {};
  function table(opts) {
    var id = opts.id, cols = opts.cols, rows = opts.rows.slice();
    var st = sortState[id] || opts.sort || null;
    if (st) {
      var col = cols.filter(function (c) { return c.k === st.k; })[0];
      if (col) rows.sort(function (a, b) {
        var x = val(col, a, true), y = val(col, b, true);
        var nx = x === "" || x == null, ny = y === "" || y == null;
        if (nx && !ny) return 1; if (ny && !nx) return -1;
        if (typeof x === "number" && typeof y === "number") return (x - y) * st.dir;
        return String(x).localeCompare(String(y)) * st.dir;
      });
    }
    var leads = {};
    if (opts.leaders) cols.forEach(function (c) {
      if (c.k.charAt(0) === "_" || c.k === "score" || (opts.leaders === "bat" && (c.k === "SO" || c.k === "CS"))) return;
      var rate = opts.leaders === "bat" ? RATE_B[c.k] : RATE_P[c.k];
      var pool = rows.filter(function (r) { return !rate || (opts.leaders === "bat" ? qualB(r) : qualP(r)); });
      if (!pool.length) return;
      var best = null;
      pool.forEach(function (r) { var v = r[c.k]; if (v == null) return; if (best == null || (c.asc ? v < best : v > best)) best = v; });
      if (best != null && best !== 0) leads[c.k] = best;
    });
    var thead = h("tr", null, cols.map(function (c) {
      var th = h("th", { class: ((/\bl\b/.test(c.cls || "") ? "l" : "") + (/\bnm\b/.test(c.cls || "") ? " nm" : "") + (/\brec\b/.test(c.cls || "") ? " rec" : "") + (/\bteam\b/.test(c.cls || "") ? " team" : "")).trim() || null, scope: "col", title: c.t },
        h("abbr", { title: c.t }, c.l));
      if (st && st.k === c.k) th.setAttribute("aria-sort", st.dir > 0 ? "ascending" : "descending");
      if (!c.nosort) th.addEventListener("click", function () {
        var cur = sortState[id] || opts.sort;
        sortState[id] = { k: c.k, dir: cur && cur.k === c.k ? -cur.dir : (c.asc ? 1 : -1) };
        render();
      });
      return th;
    }));
    var tb = h("tbody");
    rows.forEach(function (r, i) {
      var tr = h("tr");
      cols.forEach(function (c) {
        var td = h("td", { class: c.cls || null });
        if (c.k === "_rk") { td.textContent = r._rk != null ? r._rk : (i + 1); if (r.p) td.style.setProperty("--rowc", S[r.p.sid].c1); }
        else if (c.cell) add(td, c.cell(r));
        else if (c.v) td.textContent = c.v(r);
        else { var v = r[c.k]; td.textContent = v == null ? "" : (c.f ? c.f(v) : v); }
        if (leads[c.k] != null && r[c.k] === leads[c.k]) td.className = (td.className + " lead").trim();
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    var tf = null;
    if (opts.foot) {
      tf = h("tfoot", null, h("tr", null, cols.map(function (c, i) {
        var v = opts.foot[c.k];
        return h("td", { class: c.cls ? c.cls.replace("nm", "") : null }, i === 0 ? opts.foot._label : (v == null ? "" : (c.f ? c.f(v) : v)));
      })));
    }
    var tbl = h("table", { class: "stats", id: id }, h("thead", null, thead), tb, tf);
    var csv = function () {
      var lines = [cols.map(function (c) { return c.l; }).join(",")];
      rows.forEach(function (r, i) {
        lines.push(cols.map(function (c) {
          var v = c.k === "_rk" ? (r._rk != null ? r._rk : i + 1) : c.v ? c.v(r) : (r[c.k] == null ? "" : (c.f ? c.f(r[c.k]) : r[c.k]));
          v = String(v); return /[",]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
        }).join(","));
      });
      return lines.join("\n");
    };
    var tools = h("div", { class: "tools" },
      h("button", { type: "button", onclick: function () {
        var t = csv();
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast("Table copied as CSV"); }, function () { showCsv(t); });
        else showCsv(t);
      } }, "Copy CSV"),
      h("button", { type: "button", onclick: function () {
        if (FRAMED) { showCsv(csv(), h("span", null, "Downloads are blocked in this preview. Copy the CSV below and paste it into Google Sheets or Excel, or open the ", h("a", { href: LIVE_SITE + location.hash, target: "_blank", rel: "noopener" }, "live site"), " to download the file.")); return; }
        try {
          var a = h("a", { href: URL.createObjectURL(new Blob([csv()], { type: "text/csv" })), download: (opts.file || id) + ".csv" });
          document.body.appendChild(a); a.click(); a.remove();
        } catch (e) { showCsv(csv()); }
      } }, "Download CSV"));
    return h("section", { class: "section", id: "sec-" + id },
      h("div", { class: "sechead" }, h("h2", null, opts.title), opts.note ? h("span", { class: "note" }, opts.note) : null, tools),
      h("div", { class: "tablewrap" }, tbl));
  }
  function val(c, r, forSort) {
    if (forSort && c.sortv) return c.sortv(r);
    if (c.v) return c.v(r);
    return r[c.k];
  }
  // Inside the Claude viewer the page runs in a sandboxed frame that refuses file downloads.
  var FRAMED = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
  var LIVE_SITE = "https://keeganbeckstrom-cu.github.io/Juco-Stats/";
  function showCsv(t, why) {
    var ta = h("textarea", { style: "width:100%;height:180px;font:12px monospace", readonly: true }); ta.value = t;
    var copyBtn = h("button", { class: "btn", type: "button", onclick: function () {
      ta.focus(); ta.select();
      var done = function () { copyBtn.textContent = "Copied"; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { try { document.execCommand("copy"); done(); } catch (e) {} });
      else { try { document.execCommand("copy"); done(); } catch (e) {} }
    } }, "Copy");
    var box = h("div", { class: "infobox csvbox" },
      h("p", null, why || "Select the text and copy it:"), ta,
      h("div", { style: "display:flex;gap:6px;margin-top:6px;flex-wrap:wrap" }, copyBtn, h("button", { class: "btn", type: "button", onclick: function () { box.remove(); } }, "Close")));
    document.body.appendChild(box); ta.focus(); ta.select();
  }

  // ---------- totals ----------
  function batTotals(rows) {
    var t = { _label: "Freshman totals" };
    ["G", "PA", "AB", "R", "H", "D", "T", "HR", "RBI", "SB", "CS", "BB", "SO", "HBP", "SF", "TB"].forEach(function (k) { t[k] = rows.reduce(function (a, r) { return a + r[k]; }, 0); });
    t.G = null;
    if (t.AB) { t.BA = t.H / t.AB; t.SLG = t.TB / t.AB; t.OBP = (t.H + t.BB + t.HBP) / (t.AB + t.BB + t.HBP + t.SF); t.OPS = t.OBP + t.SLG; t.ISO = t.SLG - t.BA; t.BBK = t.SO ? t.BB / t.SO : t.BB; }
    return t;
  }
  function pitTotals(rows) {
    var t = { _label: "Freshman totals" };
    ["W", "L", "SV", "outs", "H", "R", "ER", "HR", "BB", "SO", "HBP"].forEach(function (k) { t[k] = rows.reduce(function (a, r) { return a + r[k]; }, 0); });
    if (t.outs) { t.ERA = t.ER * 27 / t.outs; t.WHIP = (t.H + t.BB) * 3 / t.outs; t.H9 = t.H * 27 / t.outs; t.K9 = t.SO * 27 / t.outs; t.BB9 = t.BB * 27 / t.outs; t.SOW = t.BB ? t.SO / t.BB : t.SO; t.BAA = t.H / (t.H + t.outs); }
    return t;
  }

  // ---------- rankings ----------
  function ranked(list, scopeFn) {
    return list.filter(function (r) { return r.score != null && scopeFn(r); }).sort(function (a, b) { return b.score - a.score; });
  }
  function rankOf(list, r, scopeFn) { var L = ranked(list, scopeFn); var i = L.indexOf(r); return i < 0 ? null : { n: i + 1, of: L.length }; }
  function inState(st) { return function (r) { return S[r.p.sid].state === st; }; }
  function inDiv(st, dv) { return function (r) { var s = S[r.p.sid]; return s.state === st && s.div === dv; }; }
  function all() { return true; }

  // ---------- leader boxes ----------
  var LB = [
    { k: "BA", l: "Batting Average", f: r3, q: qualB, src: "bat" }, { k: "OBP", l: "On-Base %", f: r3, q: qualB, src: "bat" },
    { k: "SLG", l: "Slugging %", f: r3, q: qualB, src: "bat" }, { k: "OPS", l: "OPS", f: r3, q: qualB, src: "bat" },
    { k: "HR", l: "Home Runs", src: "bat" }, { k: "RBI", l: "Runs Batted In", src: "bat" }, { k: "H", l: "Hits", src: "bat" },
    { k: "R", l: "Runs", src: "bat" }, { k: "SB", l: "Stolen Bases", src: "bat" }, { k: "BB", l: "Walks", src: "bat" },
    { k: "ISO", l: "Isolated Power", f: r3, q: qualB, src: "bat" }, { k: "TB", l: "Total Bases", src: "bat" },
    { k: "ERA", l: "ERA", f: f2, q: qualP, asc: true, src: "pit" }, { k: "WHIP", l: "WHIP", f: f2, q: qualP, asc: true, src: "pit" },
    { k: "SO", l: "Strikeouts", src: "pit" }, { k: "outs", l: "Innings Pitched", f: ipFromOuts, src: "pit" },
    { k: "W", l: "Wins", src: "pit" }, { k: "SV", l: "Saves", src: "pit" }, { k: "K9", l: "Strikeouts per 9", f: f1, q: qualP, src: "pit" },
    { k: "BB9", l: "Walks per 9", f: f1, q: qualP, asc: true, src: "pit" }, { k: "SOW", l: "Strikeout-to-Walk", f: f2, q: qualP, src: "pit" },
    { k: "BAA", l: "Opp. Batting Avg*", f: r3, q: qualP, asc: true, src: "pit" }
  ];
  function leaderBox(def, scopeFn, nTop) {
    var src = def.src === "bat" ? J.batting : J.pitching;
    var L = src.filter(function (r) { return scopeFn(r) && (!def.q || def.q(r)); }).sort(function (a, b) { return def.asc ? a[def.k] - b[def.k] : b[def.k] - a[def.k]; }).slice(0, nTop || 10);
    var rank = 0, prev = null;
    return h("div", { class: "lbox" },
      h("h3", null, def.l, h("small", null, def.q ? (def.src === "bat" ? "min. 25 AB" : "min. 10 IP") : "")),
      h("ol", null, L.map(function (r, i) {
        if (r[def.k] !== prev) { rank = i + 1; prev = r[def.k]; }
        var s = S[r.p.sid];
        return h("li", null, h("span", { class: "n" }, rank + "."),
          h("span", { class: "who" }, plink(r.p), " ", h("small", null, s.name)),
          h("span", { class: "v" }, def.f ? def.f(r[def.k]) : r[def.k]));
      })));
  }

  // ---------- shell ----------
  function crumbs(list) {
    var c = h("nav", { class: "crumbs", "aria-label": "Breadcrumb" });
    list.forEach(function (x, i) { if (i) add(c, " > "); add(c, x[1] ? link(x[1], x[0]) : x[0]); });
    return c;
  }
  // ---------- favorites (saved in this browser) ----------
  var FAVKEY = "glj-favorites";
  var FAV = (function () { try { var v = JSON.parse(localStorage.getItem(FAVKEY) || "{}"); return { p: v.p || [], t: v.t || [] }; } catch (e) { return { p: [], t: [] }; } })();
  function saveFav() { try { localStorage.setItem(FAVKEY, JSON.stringify(FAV)); } catch (e) {} }
  function isFav(kind, id) { return FAV[kind].indexOf(id) >= 0; }
  function star(kind, id, label) {
    var b = h("button", { type: "button", class: "star", "data-fav": kind + ":" + id });
    function paint() { var on = isFav(kind, id); b.textContent = on ? "\u2605" : "\u2606"; b.setAttribute("aria-pressed", on ? "true" : "false"); b.setAttribute("aria-label", (on ? "Remove " : "Add ") + label + (on ? " from" : " to") + " favorites"); b.title = on ? "Remove from favorites" : "Add to favorites"; }
    b.onclick = function (e) {
      e.preventDefault(); e.stopPropagation();
      var L = FAV[kind], i = L.indexOf(id); if (i >= 0) L.splice(i, 1); else L.push(id); saveFav();
      document.querySelectorAll('.star[data-fav="' + kind + ":" + id + '"]').forEach(function (x) { x._paint && x._paint(); });
      if (location.hash === "" || location.hash === "#home") render();
    };
    b._paint = paint; paint(); return b;
  }

  function setNav(key) {
    // States and divisions live under Teams; Rankings is a tab of Leaders.
    if (/^lg-|^d-/.test(key)) key = "teams";
    if (key === "rankings") key = "leaders";
    document.querySelectorAll(".nav a").forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-k") === key); });
  }
  function tabs(items, cur) {
    return h("div", { class: "tabs", role: "tablist" }, items.map(function (x) { return h("a", { class: "tab" + (x[0] === cur ? " on" : ""), href: "#" + x[0], role: "tab", "aria-selected": x[0] === cur ? "true" : "false" }, x[1]); }));
  }
  function stateTabs(cur) { return tabs([["teams", "All teams"]].concat(STATES.map(function (st) { return ["lg-" + slug(st), st]; })), cur); }
  function leaderTabs(cur) { return tabs([["leaders", "Leaderboards"], ["rankings", "Rankings (composite score)"]], cur); }

