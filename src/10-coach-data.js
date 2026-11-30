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

