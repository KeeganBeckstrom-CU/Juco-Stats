(function () {
  "use strict";
  var J = window.JUCO, LOGOS = window.JUCO_LOGOS || {};
  var SITE = "Great Lakes JUCO Stats";
  var app = document.getElementById("app");

  // ---------- data ----------
  var schools = J.schools, players = J.players;
  var S = {}, P = {}, B = {}, PI = {};
  schools.forEach(function (s) { S[s.id] = s; s.dslug = slug(s.state + " " + s.div); });
  players.forEach(function (p) { P[p.id] = p; });
  J.batting.forEach(function (b) { B[b.id] = b; b.p = P[b.id]; });
  J.pitching.forEach(function (r) { PI[r.id] = r; r.p = P[r.id]; });
  var STATES = ["Michigan", "Ohio", "Indiana", "Illinois", "Wisconsin"];
  var MIN_AB = 25, MIN_OUTS = 30;
  function divsOf(state) { var o = []; schools.forEach(function (s) { if (s.state === state && o.indexOf(s.div) < 0) o.push(s.div); }); return o.sort(); }
  function schoolsIn(state, div) { return schools.filter(function (s) { return s.state === state && (!div || s.div === div); }); }
  function slug(t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function lastName(n) { var a = n.split(" "); return a[a.length - 1]; }
  function qualB(b) { return b.AB >= MIN_AB; }
  function qualP(r) { return r.outs >= MIN_OUTS; }

  // ---------- dom helpers ----------
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "style") el.setAttribute("style", v);
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(typeof c === "object" ? c : document.createTextNode(String(c)));
  }
  function link(href, text, cls) { return h("a", { href: "#" + href, class: cls }, text); }
  function plink(p) { return [link("p-" + p.id, p.name), commitMini(p), noteMark("p:" + p.id)]; }
  // Small committed-school badge shown next to a player's name everywhere on the site.
  function commitMini(p) {
    var c = commitOf(p); if (!c) return null;
    var f = fourOf(c);
    return h("a", { href: "#p-" + p.id, class: "cmini" + (f ? "" : " other"), title: "Committed to " + c, "aria-label": "Committed to " + c, style: f ? "--c1:" + f.c1 + ";--c2:" + f.c2 : null },
      f ? fourLogo(f, "xs") : null, h("span", null, f ? f.short : c));
  }
  function tlink(s, short) { return link("t-" + s.id, short ? s.short : s.name); }
  var SVGNS = "http://www.w3.org/2000/svg";
  var ICONS = {
    x: "M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L2.8 2h6.4l4.4 5.9L18.9 2zm-1.1 18.1h1.7L7.3 3.8H5.5l12.3 16.3z",
    ig: "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7C8.3 24 8.7 24 12 24s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 100 12.4 6.2 6.2 0 000-12.4zM12 16a4 4 0 110-8 4 4 0 010 8zm6.4-11.8a1.4 1.4 0 100 2.9 1.4 1.4 0 000-2.9z"
  };
  function icon(k) {
    var svg = document.createElementNS(SVGNS, "svg"); svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(SVGNS, "path"); path.setAttribute("d", ICONS[k]); svg.appendChild(path); return svg;
  }
  function socials(p, big) {
    if (!p.x && !p.ig) return null;
    var w = h("span", { class: big ? "soc big" : "soc" });
    if (p.x) w.appendChild(h("a", { href: "https://x.com/" + p.x, class: "sx", target: "_blank", rel: "noopener", title: "@" + p.x + " on X", "aria-label": p.name + " on X" }, icon("x"), big ? "@" + p.x : null));
    if (p.ig) w.appendChild(h("a", { href: "https://instagram.com/" + p.ig, class: "sig", target: "_blank", rel: "noopener", title: "@" + p.ig + " on Instagram", "aria-label": p.name + " on Instagram" }, icon("ig"), big ? "@" + p.ig : null));
    return w;
  }
  // ---------- shared coach data (Cleary PDP Supabase) ----------
  // Coaches sign in with their Cleary PDP login. Commitments and notes then load from and save to
  // the juco_commits / juco_notes tables (supabase/juco_scouting.sql), shared by every coach.
  // Signed out, everything works as before and edits stay in this browser.
  var SB_URL = "https://bxnxbyulbjnlkydcmppn.supabase.co", SB_KEY = "sb_publishable_8H49HwXFPXTBM4KvjLSGGg_J0J2ZhGI";
  var CLOUD = { on: false, user: null, name: "", role: "", commits: {}, notes: {}, err: "", sb: null, ready: false };
  try { if (window.supabase && window.supabase.createClient) CLOUD.sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "juco-stats-auth" } }); } catch (e) { CLOUD.sb = null; }
  function cloudLoad() {
    var sb = CLOUD.sb; if (!sb || !CLOUD.user) return Promise.resolve();
    return sb.from("profiles").select("id,full_name,role").eq("id", CLOUD.user.id).maybeSingle().then(function (r) {
      var pr = r.data || {}; CLOUD.name = pr.full_name || CLOUD.user.email; CLOUD.role = pr.role || "";
      if (CLOUD.role !== "coach") { CLOUD.on = false; CLOUD.err = "This account isn't a coach account, so shared notes are off."; return; }
      return Promise.all([sb.from("juco_commits").select("player_id,school,updated_name,updated_at"), sb.from("juco_notes").select("note_key,body,updated_name,updated_at")]).then(function (rs) {
        if (rs[0].error || rs[1].error) { CLOUD.on = false; CLOUD.err = "Shared tables aren't set up yet (run supabase/juco_scouting.sql)."; return; }
        CLOUD.commits = {}; CLOUD.cmeta = {}; (rs[0].data || []).forEach(function (x) { CLOUD.commits[x.player_id] = x.school; CLOUD.cmeta[x.player_id] = { at: String(x.updated_at || ""), by: x.updated_name || "" }; });
        CLOUD.notes = {}; (rs[1].data || []).forEach(function (x) { CLOUD.notes[x.note_key] = { t: x.body, at: String(x.updated_at || "").slice(0, 10), by: x.updated_name || "" }; });
        CLOUD.on = true; CLOUD.err = "";
      });
    });
  }
  function cloudSave(table, row) {
    if (!CLOUD.sb) return;
    CLOUD.sb.from(table).upsert(row).then(function (r) { if (r.error) toast("Couldn't save to the shared database: " + r.error.message); });
  }
  function acctLabel() {
    var b = document.getElementById("acctbtn"); if (!b) return;
    b.textContent = CLOUD.user ? (CLOUD.on ? "✓ " + (CLOUD.name.split(" ")[0] || "Coach") : "Signed in") : "Coach sign in";
    b.classList.toggle("on", !!CLOUD.on);
  }
  function localEditCount() { return Object.keys(LOCAL_COMMITS).length + Object.keys(LOCAL_NOTES).length; }
  function uploadLocal() {
    var rows = [], nr = [];
    Object.keys(LOCAL_COMMITS).forEach(function (k) { rows.push({ player_id: k, school: LOCAL_COMMITS[k] || "", updated_name: CLOUD.name }); CLOUD.commits[k] = LOCAL_COMMITS[k] || ""; });
    Object.keys(LOCAL_NOTES).forEach(function (k) { var t = (LOCAL_NOTES[k] || {}).t || ""; nr.push({ note_key: k, body: t, updated_name: CLOUD.name }); CLOUD.notes[k] = { t: t, at: new Date().toISOString().slice(0, 10), by: CLOUD.name }; });
    return Promise.all([rows.length ? CLOUD.sb.from("juco_commits").upsert(rows) : null, nr.length ? CLOUD.sb.from("juco_notes").upsert(nr) : null]).then(function (rs) {
      if (rs.some(function (r) { return r && r.error; })) { toast("Upload failed, local copies kept"); return; }
      LOCAL_COMMITS = {}; LOCAL_NOTES = {};
      try { localStorage.removeItem("juco-commits-v1"); localStorage.removeItem("juco-notes-v1"); } catch (e) {}
      toast("Uploaded " + (rows.length + nr.length) + " edits"); render();
    });
  }
  function acctPanel() {
    var old = document.getElementById("acctpanel"); if (old) { old.remove(); return; }
    var box = h("div", { class: "acctpanel", id: "acctpanel", role: "dialog", "aria-label": "Coach sign in" });
    function close() { box.remove(); }
    function draw() {
      if (!CLOUD.sb) { box.replaceChildren(h("p", null, "Couldn't load the sign-in library. Check your connection and reload."), h("button", { class: "btn", type: "button", onclick: close }, "Close")); return; }
      if (CLOUD.user) {
        var n = localEditCount();
        box.replaceChildren(h("p", null, h("strong", null, CLOUD.name || CLOUD.user.email)),
          h("p", { class: "unq" }, CLOUD.on ? "Commitments and notes are shared with every Cleary coach." : (CLOUD.err || "Loading…")),
          CLOUD.on && n ? h("p", null, n + " edit" + (n === 1 ? "" : "s") + " saved only in this browser. ", h("button", { class: "btn", type: "button", onclick: function () { uploadLocal().then(draw); } }, "Upload them")) : null,
          h("div", { class: "arow" }, h("button", { class: "btn", type: "button", onclick: function () { CLOUD.sb.auth.signOut().then(close); } }, "Sign out"), h("button", { class: "btn", type: "button", onclick: close }, "Close")));
        return;
      }
      var em = h("input", { type: "email", placeholder: "Email", autocomplete: "username" }), pw = h("input", { type: "password", placeholder: "Password", autocomplete: "current-password" }), msg = h("p", { class: "unq" }, "Use your Cleary PDP login.");
      var f = h("form", null, em, pw, msg, h("div", { class: "arow" }, h("button", { class: "btn majback", type: "submit" }, "Sign in"), h("button", { class: "btn", type: "button", onclick: close }, "Cancel")));
      f.addEventListener("submit", function (e) {
        e.preventDefault(); msg.textContent = "Signing in…";
        CLOUD.sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value }).then(function (r) { if (r.error) msg.textContent = r.error.message; });
      });
      box.replaceChildren(h("p", null, h("strong", null, "Coach sign in")), f); setTimeout(function () { em.focus(); }, 0);
    }
    CLOUD.redraw = draw; draw(); document.body.appendChild(box);
  }
  function cloudInit() {
    var b = document.getElementById("acctbtn"); if (b) b.addEventListener("click", acctPanel);
    if (!CLOUD.sb) return;
    CLOUD.sb.auth.onAuthStateChange(function (ev, session) {
      CLOUD.user = session ? session.user : null;
      if (!CLOUD.user) { CLOUD.on = false; CLOUD.commits = {}; CLOUD.notes = {}; acctLabel(); if (CLOUD.ready) render(); if (CLOUD.redraw && document.getElementById("acctpanel")) CLOUD.redraw(); return; }
      setTimeout(function () { cloudLoad().then(function () { acctLabel(); render(); if (CLOUD.redraw && document.getElementById("acctpanel")) CLOUD.redraw(); }); }, 0);
    });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && CLOUD.on) cloudLoad().then(function () { var a = document.activeElement; if (!a || a.tagName !== "TEXTAREA") render(); }); });
  }

  // ---------- commitments ----------
  // Saved commitments live in commits.js (window.COMMITS = { "player-id": "School" }).
  // Edits made on a player page are kept in this browser until they are copied into commits.js.
  var COMMITKEY = "juco-commits-v1";
  var BASE_COMMITS = window.COMMITS || {};
  var LOCAL_COMMITS = (function () { try { return JSON.parse(localStorage.getItem(COMMITKEY) || "{}") || {}; } catch (e) { return {}; } })();
  function commitOf(p) {
    if (CLOUD.on) { var c = Object.prototype.hasOwnProperty.call(CLOUD.commits, p.id) ? CLOUD.commits[p.id] : BASE_COMMITS[p.id]; return c ? String(c).trim() : ""; }
    var v = Object.prototype.hasOwnProperty.call(LOCAL_COMMITS, p.id) ? LOCAL_COMMITS[p.id] : BASE_COMMITS[p.id]; return v ? String(v).trim() : "";
  }
  function setCommit(id, v) {
    v = String(v || "").trim();
    if (CLOUD.on) { CLOUD.commits[id] = v; cloudSave("juco_commits", { player_id: id, school: v, updated_name: CLOUD.name }); return; }
    if (v === (BASE_COMMITS[id] || "")) delete LOCAL_COMMITS[id]; else LOCAL_COMMITS[id] = v;
    try { localStorage.setItem(COMMITKEY, JSON.stringify(LOCAL_COMMITS)); } catch (e) {}
  }

  // ---------- notes ----------
  // Signed in, notes live in Supabase (juco_notes). Signed out they're kept in this browser.
  // notes.js (window.NOTES) can still seed notes that everyone sees.
  // Keys: p:<player id>, t:<JUCO id>, x:<four-year school id>.
  var NOTEKEY = "juco-notes-v1";
  var BASE_NOTES = window.NOTES || {};
  var LOCAL_NOTES = (function () { try { return JSON.parse(localStorage.getItem(NOTEKEY) || "{}") || {}; } catch (e) { return {}; } })();
  function noteOf(k) {
    if (CLOUD.on) { var c = Object.prototype.hasOwnProperty.call(CLOUD.notes, k) ? (CLOUD.notes[k] || {}).t : BASE_NOTES[k]; return c ? String(c) : ""; }
    var v = Object.prototype.hasOwnProperty.call(LOCAL_NOTES, k) ? (LOCAL_NOTES[k] || {}).t : BASE_NOTES[k]; return v ? String(v) : "";
  }
  function noteAt(k) { if (CLOUD.on) { var c = CLOUD.notes[k]; return c ? (c.at || "") + (c.by ? " by " + c.by : "") : ""; } return (LOCAL_NOTES[k] || {}).at || ""; }
  function setNote(k, v) {
    v = String(v || "").replace(/\s+$/, "");
    if (CLOUD.on) { CLOUD.notes[k] = { t: v, at: new Date().toISOString().slice(0, 10), by: CLOUD.name }; cloudSave("juco_notes", { note_key: k, body: v, updated_name: CLOUD.name }); return; }
    if (v === (BASE_NOTES[k] || "")) delete LOCAL_NOTES[k]; else LOCAL_NOTES[k] = { t: v, at: new Date().toISOString().slice(0, 10) };
    try { localStorage.setItem(NOTEKEY, JSON.stringify(LOCAL_NOTES)); } catch (e) {}
  }
  function allNotes() {
    var all = {}; Object.keys(BASE_NOTES).forEach(function (k) { if (BASE_NOTES[k]) all[k] = BASE_NOTES[k]; });
    if (CLOUD.on) { Object.keys(CLOUD.notes).forEach(function (k) { var t = (CLOUD.notes[k] || {}).t; if (t) all[k] = t; else delete all[k]; }); return all; }
    Object.keys(LOCAL_NOTES).forEach(function (k) { var t = (LOCAL_NOTES[k] || {}).t; if (t) all[k] = t; else delete all[k]; });
    return all;
  }
  function noteBox(k, label) {
    var saved = h("span", { class: "nsaved" }, noteAt(k) ? "Saved " + noteAt(k) : "");
    var ta = h("textarea", { class: "notes", rows: 4, placeholder: "Notes on " + label + " (saved as you type)" });
    ta.value = noteOf(k);
    var timer = null;
    ta.addEventListener("input", function () {
      saved.textContent = "Typing…"; clearTimeout(timer);
      timer = setTimeout(function () { setNote(k, ta.value); saved.textContent = ta.value.trim() ? "Saved" : "Cleared"; }, 500);
    });
    ta.addEventListener("blur", function () { clearTimeout(timer); setNote(k, ta.value); });
    return h("section", { class: "notebox" }, h("div", { class: "nhead" }, h("strong", null, "Notes"), saved, link("notes", "All notes")), ta);
  }
  function noteMark(k) { return noteOf(k) ? h("span", { class: "nmark", title: noteOf(k).slice(0, 200) }, "📝") : null; }
  function googleBtn(p) {
    return h("a", { class: "btn gbtn", href: "https://www.google.com/search?q=" + encodeURIComponent('"' + p.name + '" baseball'), target: "_blank", rel: "noopener noreferrer", title: "Search Google for " + p.name + " baseball" }, "Google " + p.name);
  }
  // ---------- four-year schools (commitment picker) ----------
  var FOUR = window.FOUR || [];
  var FOUR_BY_NAME = {}; FOUR.forEach(function (f) { FOUR_BY_NAME[f.name.toLowerCase()] = f; });
  var DIV_LABEL = { D1: "NCAA D1", D2: "NCAA D2", D3: "NCAA D3", NAIA: "NAIA" };
  var ST_AB = { MI: "Michigan", OH: "Ohio", IN: "Indiana", IL: "Illinois", WI: "Wisconsin" };
  function fourOf(name) { return name ? FOUR_BY_NAME[String(name).toLowerCase()] || null : null; }
  function fourLogo(f, cls) {
    var box = h("span", { class: "flogo " + (cls || ""), style: "--c1:" + f.c1 + ";--c2:" + f.c2 });
    function mono() { box.replaceChildren(h("span", { class: "fmono" }, f.short.replace(/[^A-Za-z0-9]/g, "").slice(0, 3).toUpperCase())); }
    if (f.logo) { var img = h("img", { src: f.logo, alt: "", loading: "lazy", referrerpolicy: "no-referrer" }); img.onerror = mono; box.appendChild(img); } else mono();
    return box;
  }
  // A committed school as a badge in the school's colors (or a plain tag for "Other" schools).
  function commitTag(name) {
    if (!name) return "";
    var f = fourOf(name);
    if (!f) return h("span", { class: "ctag other", title: "Other school" }, name);
    return h("span", { class: "ctag", style: "--c1:" + f.c1 + ";--c2:" + f.c2, title: f.name + " " + f.mascot + " · " + DIV_LABEL[f.div] + " · " + f.conf + " · " + ST_AB[f.state] }, fourLogo(f, "sm"), f.name);
  }
  var pickUI = { div: "all", state: "all" };
  function commitPicker(current, onSave, onCancel) {
    var wrap = h("div", { class: "picker", role: "dialog", "aria-label": "Pick the school he committed to" });
    var q = h("input", { type: "search", placeholder: "Search " + FOUR.length + " schools (name, mascot, conference, state)", "aria-label": "Search schools", autocomplete: "off" });
    var list = h("ul", { class: "plist", role: "listbox" });
    var chips = h("div", { class: "pchips" });
    var otherBox = h("div", { class: "pother", hidden: true });
    function chip(kind, val, label) {
      return h("button", { type: "button", class: "chip", "aria-pressed": pickUI[kind] === val ? "true" : "false", onclick: function () { pickUI[kind] = val; drawChips(); draw(); q.focus(); } }, label);
    }
    function drawChips() {
      chips.replaceChildren(
        h("span", { class: "plab" }, "Level"), chip("div", "all", "All"), chip("div", "D1", "D1"), chip("div", "D2", "D2"), chip("div", "D3", "D3"), chip("div", "NAIA", "NAIA"),
        h("span", { class: "plab" }, "State"), chip("state", "all", "All"), chip("state", "MI", "MI"), chip("state", "OH", "OH"), chip("state", "IN", "IN"), chip("state", "IL", "IL"), chip("state", "WI", "WI"));
    }
    function draw() {
      var v = q.value.trim().toLowerCase();
      var rows = FOUR.filter(function (f) {
        if (pickUI.div !== "all" && f.div !== pickUI.div) return false;
        if (pickUI.state !== "all" && f.state !== pickUI.state) return false;
        if (!v) return true;
        return (f.name + " " + f.short + " " + f.mascot + " " + f.conf + " " + ST_AB[f.state] + " " + f.state + " " + DIV_LABEL[f.div]).toLowerCase().indexOf(v) >= 0;
      }).sort(function (a, b) { return a.name.localeCompare(b.name); });
      list.replaceChildren();
      rows.forEach(function (f) {
        list.appendChild(h("li", null, h("button", { type: "button", class: "popt", role: "option", "aria-selected": current === f.name ? "true" : "false", style: "--c1:" + f.c1 + ";--c2:" + f.c2, onclick: function () { onSave(f.name); } },
          fourLogo(f), h("span", { class: "pname" }, h("b", null, f.name), h("small", null, f.mascot + " · " + DIV_LABEL[f.div] + " · " + f.conf + " · " + f.state)))));
      });
      list.appendChild(h("li", null, h("button", { type: "button", class: "popt pother-btn", onclick: function () { showOther(q.value.trim()); } },
        h("span", { class: "flogo" }, h("span", { class: "fmono" }, "+")), h("span", { class: "pname" }, h("b", null, "Other school"), h("small", null, "Not on the list? Type it in")))));
    }
    function showOther(prefill) {
      var inp = h("input", { type: "text", placeholder: "School name", "aria-label": "Other school name", value: prefill || (current && !fourOf(current) ? current : "") });
      var save = function () { if (inp.value.trim()) onSave(inp.value.trim()); };
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") save(); if (e.key === "Escape") { otherBox.hidden = true; q.focus(); } });
      otherBox.replaceChildren(h("strong", null, "Other school: "), inp, " ", h("button", { class: "btn", type: "button", onclick: save }, "Save"));
      otherBox.hidden = false; inp.focus();
    }
    q.addEventListener("input", draw);
    q.addEventListener("keydown", function (e) {
      if (e.key === "Escape") onCancel();
      if (e.key === "Enter") { var b = list.querySelector(".popt"); if (b) { e.preventDefault(); b.click(); } }
    });
    drawChips(); draw();
    wrap.append(h("div", { class: "phead" }, q, h("button", { class: "btn", type: "button", onclick: onCancel }, "Cancel")), chips, list, otherBox);
    setTimeout(function () { q.focus(); }, 0);
    return wrap;
  }
  function commitBox(p) {
    var wrap = h("div", { class: "commit" });
    function show() {
      var c = commitOf(p);
      wrap.replaceChildren(h("div", { class: "crow" }, h("strong", null, "Committed to: "), c ? commitTag(c) : h("span", { class: "unq" }, "Not committed / unknown"), " ",
        h("button", { class: "btn", type: "button", onclick: edit }, c ? "Change" : "Add commitment"),
        c ? h("button", { class: "btn", type: "button", onclick: function () { setCommit(p.id, ""); toast("Commitment cleared"); show(); } }, "Clear") : null));
    }
    function edit() {
      wrap.replaceChildren(h("div", { class: "crow" }, h("strong", null, "Committed to: "), commitOf(p) ? commitTag(commitOf(p)) : h("span", { class: "unq" }, "pick a school")),
        commitPicker(commitOf(p), function (v) { setCommit(p.id, v); toast("Commitment saved"); show(); }, show));
    }
    show(); return wrap;
  }

  // ---------- majors ----------
  var MAJOR_SYN = { "sport management": "Sports Management", "math": "Mathematics", "early education": "Early Childhood Education" };
  function majorsOf(p) {
    if (!p.major || p.major === "NA") return [];
    var planned = /\(planned\)/i.test(p.major);
    return p.major.replace(/\(planned\)/ig, "").split(/\s*\/\s*|\s+or\s+|\s+-\s+|\s+and\s+/i).map(function (x) { return x.trim(); }).filter(Boolean)
      .map(function (x) { var n = MAJOR_SYN[x.toLowerCase()] || x; return { name: n, slug: slug(n), planned: planned }; });
  }
  function majorLinks(p) {
    if (!p.major || p.major === "NA") return "";
    var m = majorsOf(p), planned = m.length && m[0].planned;
    return [m.map(function (x, i) { return [i ? " / " : "", link("m-" + x.slug, x.name)]; }), planned ? h("span", { class: "unq" }, " (planned)") : ""];
  }

  function logo(s, size) {
    var box = h("span", { class: size === "mini" ? "mini" : "logo" });
    function mono() { return h("span", { class: "mono", style: "background:" + s.c1 + ";border-bottom:4px solid " + s.c2 }, s.short.replace(/[^A-Za-z0-9&]/g, "").slice(0, 4)); }
    if (LOGOS[s.id]) {
      var img = h("img", { src: LOGOS[s.id], alt: s.name + " logo", loading: "lazy", referrerpolicy: "no-referrer" });
      img.onerror = function () { box.replaceChildren(mono()); };
      box.appendChild(img);
    } else box.appendChild(mono());
    return box;
  }
  function toast(msg) { var t = h("div", { class: "toast", role: "status" }, msg); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1800); }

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
    return [crumbs([["Home", "home"], ["Where They Go"]]), tabs([["where", "Placements"], ["outcomes", "Transfer outcomes"], ["past", "Player lookup"]], "where"),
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
      { k: "_nm", l: "Player", t: "Player", cls: "l", v: function (o) { return o.r[3]; }, cell: function (o) { var e = ppOfX(o.r); return e ? ppLink(e) : o.r[3]; }, asc: true },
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
      { k: "_nm", l: "Player", t: "Player", cls: "l", v: function (o) { return o.r[3]; }, cell: function (o) { var e = ppOfX(o.r); return e ? ppLink(e) : o.r[3]; }, asc: true },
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

  var nUI = { q: "", kind: "all" };
  function noteTarget(k) {
    var kind = k.slice(0, 1), id = k.slice(2);
    if (kind === "p" && P[id]) return { kind: "Player", name: P[id].name, href: "p-" + id, sub: (S[P[id].sid] || {}).short || "" };
    if (kind === "t" && S[id]) return { kind: "JUCO", name: S[id].name, href: "t-" + id, sub: S[id].state };
    if (kind === "x" && FOUR_BY_ID[id]) return { kind: "Four-year", name: FOUR_BY_ID[id].name, href: "x-" + id, sub: FOUR_BY_ID[id].div };
    return { kind: "Other", name: k, href: null, sub: "" };
  }
  function pageNotes() {
    setNav("notes"); document.title = "Notes | " + SITE;
    var all = allNotes(), q = nUI.q.toLowerCase();
    var rows = Object.keys(all).map(function (k) { var t = noteTarget(k); return { k: k, t: t, text: all[k], at: noteAt(k) }; })
      .filter(function (r) { return (nUI.kind === "all" || r.t.kind === nUI.kind) && (!q || (r.t.name + " " + r.t.sub + " " + r.text).toLowerCase().indexOf(q) >= 0); });
    var cols = [
      { k: "_kind", l: "Type", t: "Player, JUCO or four-year school", cls: "l", v: function (r) { return r.t.kind; }, asc: true },
      { k: "_name", l: "Name", t: "Who or what the note is about", cls: "l", v: function (r) { return r.t.name; }, cell: function (r) { return r.t.href ? link(r.t.href, r.t.name) : r.t.name; }, asc: true },
      { k: "_sub", l: "Team / Level", t: "Player's JUCO, JUCO state, or four-year level", cls: "l", v: function (r) { return r.t.sub; }, asc: true },
      { k: "_text", l: "Note", t: "Note text", cls: "l ntext", nosort: true, v: function (r) { return r.text; }, cell: function (r) { return h("span", { class: "ntext" }, r.text); } },
      { k: "_at", l: "Edited", t: "Last edited (and by whom, when signed in)", cls: "l", v: function (r) { return r.at; }, asc: false }];
    var nLocal = Object.keys(LOCAL_NOTES).length;
    var search = h("input", { type: "search", class: "q", placeholder: "Search notes", value: nUI.q });
    search.addEventListener("input", function () { nUI.q = search.value; var pos = search.selectionStart; render(); var el = document.querySelector(".pagehead input.q"); if (el) { el.focus(); el.setSelectionRange(pos, pos); } });
    return [crumbs([["Home", "home"], ["Notes"]]),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Notes"),
        h("p", { class: "lede" }, CLOUD.on ? "Every note in one place, shared with every Cleary coach. Add notes from any player page, team page, or Where They Go school page." : "Every note in one place. Add notes from any player page, team page, or Where They Go school page. Signed out, notes are saved only in this browser; sign in with your Cleary PDP login (top right) to share them with the staff."),
        h("div", { class: "filters" }, search,
          h("div", { class: "chips" }, ["all", "Player", "JUCO", "Four-year"].map(function (x) { return h("button", { class: "chip", type: "button", "aria-pressed": nUI.kind === x ? "true" : "false", onclick: function () { nUI.kind = x; render(); } }, x === "all" ? "All" : x === "JUCO" ? "JUCOs" : x + "s"); })),
          nLocal && !CLOUD.on ? h("span", { class: "unq" }, nLocal + (nLocal === 1 ? " edit is" : " edits are") + " only in this browser. Sign in (top right) and use Upload them to share.") : null))),
      rows.length ? table({ id: "notes", title: rows.length + (rows.length === 1 ? " Note" : " Notes"), cols: cols, rows: rows, sort: { k: "_at", dir: -1 }, file: "juco-notes" })
        : h("p", { class: "unq" }, Object.keys(all).length ? "No notes match." : "No notes yet. Open a player or team and type in the Notes box.")];
  }
  function whereBox(jid) {
    var d = xSummary(jid, "D1"), n = xSummary(jid, "NAIA"), a = xSummary(jid, "all");
    return h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "Where They Go")),
      h("p", null, tierTag(jid, true), " · ", LVS.map(function (L, i) { var q = xSummary(jid, L); return [i ? " · " : "", L + ": ", h("b", null, q.n3), " (" + q.n + ")"]; }), " in the last three seasons (since " + XF.first + ") ", link("w-" + jid, "See every player")),
      a.top.length ? h("p", { class: "dests" }, a.top.slice(0, 10).map(function (id) { return d1Tag(id, a.dest[id], jid); })) : null);
  }

  function pageGlossary() {
    setNav("glossary"); document.title = "Glossary | " + SITE;
    var dl = h("dl", { class: "glossary" });
    BAT.concat(PIT).forEach(function (c) { add(dl, [h("dt", null, c.l), h("dd", null, c.t)]); });
    return [crumbs([["Home", "home"], ["Glossary"]]), h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Glossary & Methods"), badgeLegend())),
      h("div", { class: "grid2" },
        h("section", { class: "infobox" }, h("h3", null, "Freshman composite score"),
          h("ul", null,
            h("li", null, "Each stat is turned into a percentile against every qualified freshman in all five states, then weighted and scaled to 0-100."),
            h("li", null, "Hitters (min. 25 AB): OPS 40%, walks per strikeout 25%, ISO 20%, batting average 15%."),
            h("li", null, "Pitchers (min. 10 IP): ERA 35%, innings 25%, strikeouts per 9 IP 20%, walks per 9 IP 12% (fewer is better), BAA 8% (lower is better)."),
            h("li", null, "Ranks within a division, state or all five states sort that same score."))),
        h("section", { class: "infobox" }, h("h3", null, "Projector"),
          h("ul", null,
            h("li", null, "Projects a freshman's 2025-26 line to the four-year level (NAIA, D1, D2 or D3), using about 1,200 JUCO transfers from these five states, 2017-2026, who played on both sides."),
            h("li", null, "Hitters: four-year OPS+ from JUCO OPS+. Pitchers: four-year ERA+ from JUCO K-BB%. OPS+ and ERA+ are measured against the conference: 100 is average, and higher is better."),
            h("li", null, "Ranges come from how far past transfers actually landed from their projections. Comps are the 10 past transfers with the closest lines."),
            h("li", null, "Each projection's Details page has a Show the math button. The full method, a worked example and the accuracy test are on the ", link("research", "Research"), " page."))),
        h("section", { class: "infobox" }, h("h3", null, "Reading OPS+, ERA+ and K-BB%"),
          h("ul", null,
            h("li", null, h("b", null, "OPS+: "), "a hitter's OPS compared with his league or conference that season. 100 is average; 120 is 20% better; 85 is 15% worse. It puts hitters from high- and low-scoring leagues on the same scale."),
            h("li", null, h("b", null, "ERA+: "), "league ERA divided by his ERA, times 100. 100 is average and higher is better, so 125 means his ERA was 20% lower than the league's."),
            h("li", null, h("b", null, "K-BB%: "), "strikeouts minus walks, as a share of batters faced. The best single JUCO pitching number for what a pitcher does next."),
            h("li", null, h("b", null, "Regular: "), "60%+ of a lineup spot's at-bats, or 8%+ of team innings, in either of a player's first two four-year seasons."),
            h("li", null, h("b", null, "Colors: "), plusTag(118, "h"), " 110 and up, ", plusTag(100, "h"), " 90-109, ", plusTag(82, "h"), " under 90."))),
        h("section", { class: "infobox" }, h("h3", null, "Data notes"),
          h("ul", null,
            h("li", null, "Freshmen only (FR and redshirt FR), 2025-26 season."),
            h("li", null, "The Major filter on the Players page groups similar majors. A player with two listed majors can appear in both groups, and \"(planned)\" majors are included."),
            h("li", null, "Rate stats are recomputed from counting stats. BAA* is estimated as H / (H + outs recorded) because at-bats against aren't published."),
            h("li", null, "Stats: NJCAA Region XII and Region 24 stats pages, via The Baseball Cube. Ohio records: OCCAC standings. Divisions: MCCAA and OCCAC. Illinois and Wisconsin stats, class years, records and divisions: The Baseball Cube team and region pages for NJCAA Regions 4, 13 and 24."),
            h("li", null, "Roster details (position, B/T, high school, hometown) are filled for Delta, Henry Ford, Jackson and Mid Michigan; elsewhere they're blank until added. Illinois and Wisconsin players were filled in from each school's own roster page on November 14, 2026 (position, B/T, hometown, high school, and major where listed), with The Baseball Cube as the fallback.")))),
      h("section", { class: "section", style: "margin-top:20px" }, h("div", { class: "sechead" }, h("h2", null, "Stat definitions")), dl)];
  }

  function notFound() { setNav(""); return [h("h1", null, "Page not found"), h("p", null, link("home", "Back to the home page"))]; }
  // ---------- commitments page ----------
  var cUI = { lv: "all", state: "all", q: "" };
  function commitLevel(name) { var f = fourOf(name); return f ? f.div : "Other"; }
  function pageCommits() {
    setNav("commits"); document.title = "Commitments | " + SITE;
    var all = players.filter(function (p) { return commitOf(p); }).map(function (p) {
      var c = commitOf(p), f = fourOf(c), m = CLOUD.on ? ((CLOUD.cmeta || {})[p.id] || {}) : {};
      var sc = Math.max((B[p.id] && B[p.id].score != null) ? B[p.id].score : -1, (PI[p.id] && PI[p.id].score != null) ? PI[p.id].score : -1);
      return { p: p, c: c, f: f, lv: f ? f.div : "Other", at: String(m.at || "").slice(0, 10), by: m.by || "", sc: sc };
    });
    var q = cUI.q.trim().toLowerCase();
    var rows = all.filter(function (r) {
      return (cUI.lv === "all" || r.lv === cUI.lv) && (cUI.state === "all" || S[r.p.sid].state === cUI.state) &&
        (!q || (r.p.name + " " + r.c + " " + S[r.p.sid].name).toLowerCase().indexOf(q) >= 0);
    });
    var byLv = {}; all.forEach(function (r) { byLv[r.lv] = (byLv[r.lv] || 0) + 1; });
    var bySchool = {}; rows.forEach(function (r) { (bySchool[r.c] = bySchool[r.c] || []).push(r); });
    var schoolsTop = Object.keys(bySchool).sort(function (a, b) { return bySchool[b].length - bySchool[a].length || a.localeCompare(b); });
    var cols = [C.fname, C.school,
      { k: "_nj", l: "JUCO Div", t: "NJCAA division", cls: "l", v: function (r) { return njdOf(r.p.sid) || "?"; }, cell: function (r) { return njdTag(r.p.sid); }, asc: true },
      C.pos, C.cls,
      { k: "_to", l: "Committed to", t: "Four-year school", cls: "l", v: function (r) { return r.c; }, cell: function (r) { return commitTag(r.c); }, asc: true },
      { k: "_lv", l: "Level", t: "D1, D2, D3, NAIA or other", cls: "l", v: function (r) { return r.lv; }, asc: true },
      { k: "_sc", l: "Score", t: "Best freshman score (hitting or pitching)", v: function (r) { return r.sc < 0 ? "" : r.sc.toFixed(1); }, sortv: function (r) { return r.sc; } },
      C.home];
    if (CLOUD.on) cols.push({ k: "_at", l: "Added", t: "When it was entered and by whom", cls: "l", v: function (r) { return r.at + (r.by ? " · " + r.by : ""); }, sortv: function (r) { return r.at; } });
    var search = h("input", { type: "search", class: "q", placeholder: "Search player, school or JUCO", value: cUI.q });
    search.addEventListener("input", function () { cUI.q = search.value; var pos = search.selectionStart; render(); var el = document.querySelector(".pagehead input.q"); if (el) { el.focus(); el.setSelectionRange(pos, pos); } });
    var lvs = ["all", "D1", "D2", "D3", "NAIA", "Other"];
    return [crumbs([["Home", "home"], ["Commitments"]]),
      h("div", { class: "pagehead" }, h("div", { class: "meta" }, h("h1", null, "Commitments"),
        h("p", { class: "lede" }, all.length + " of " + players.length + " freshmen have a commitment on file. " + (CLOUD.on ? "Shared with every Cleary coach; add or change one from any player's page." : "Sign in (top right) to see the staff's shared commitments; add one from any player's page.")),
        h("dl", { class: "summary" }, ["D1", "D2", "D3", "NAIA", "Other"].map(function (L) { return h("div", null, h("dt", null, L), h("dd", null, byLv[L] || 0)); })),
        h("div", { class: "filters" }, search,
          h("div", { class: "chips" }, lvs.map(function (x) { return h("button", { class: "chip", type: "button", "aria-pressed": cUI.lv === x ? "true" : "false", onclick: function () { cUI.lv = x; render(); } }, x === "all" ? "All levels" : x); })),
          h("label", { for: "c-state" }, " JUCO state "), h("select", { id: "c-state", onchange: function (e) { cUI.state = e.target.value; render(); } }, [["all", "All"]].concat(STATES.map(function (x) { return [x, x]; })).map(function (o) { return h("option", { value: o[0], selected: cUI.state === o[0] }, o[1]); }))))),
      rows.length ? table({ id: "commits", title: rows.length + (rows.length === 1 ? " Committed Player" : " Committed Players"), cols: cols, rows: rows, sort: CLOUD.on ? { k: "_at", dir: -1 } : { k: "_to", dir: 1 }, file: "juco-commitments" })
        : h("p", { class: "unq" }, all.length ? "No commitments match." : "No commitments yet. Open a player and use Add commitment."),
      schoolsTop.length ? h("section", { class: "section" }, h("div", { class: "sechead" }, h("h2", null, "By school"), h("span", { class: "note" }, "Where these freshmen are headed")),
        h("div", { class: "bysch" }, schoolsTop.map(function (c) {
          return h("div", { class: "byrow" }, commitTag(c), h("b", null, " " + bySchool[c].length), h("span", { class: "dsub" }, bySchool[c].map(function (r) { return r.p.name; }).join(", ")));
        }))) : null];
  }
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
