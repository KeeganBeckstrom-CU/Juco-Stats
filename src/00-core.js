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
