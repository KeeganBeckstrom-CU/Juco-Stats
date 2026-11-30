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

