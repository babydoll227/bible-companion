/* The Bible Companion — the exact spoken lines for every fixed piece of audio.
   Shared by the app (www/js/app.js) and by the audio generator (tools/gen-audio.mjs), so a line the app asks
   for always matches the file that was recorded for it. Change a line here and re-run the generator. */
(function (root) {
  "use strict";
  /* FNV-1a 32-bit, 8 hex chars. The file for a line is /audio/<voice>/<hash>.mp3 */
  function hash(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ("0000000" + h.toString(16)).slice(-8);
  }
  /* How a line should be pronounced: verse references read as "Psalm 23, verse 1", LORD as Lord. */
  function speakable(s) {
    return String(s)
      .replace(/\u201C|\u201D|"/g, "")
      .replace(/\bPsalms (\d+)(?=:)/g, "Psalm $1")
      .replace(/(\d+):(\d+)\s*[-\u2013]\s*(\d+)/g, "$1, verses $2 to $3")
      .replace(/(\d+):(\d+)/g, "$1, verse $2")
      .replace(/\bLORD\b/g, "Lord").replace(/\bGOD\b/g, "God")
      .replace(/\s+/g, " ").trim();
  }
  var L = {
    hash: hash,
    speakable: speakable,
    verse: function (r, t) { return t + " " + r; },
    devo: function (d) { return d.t + ". " + d.v + " " + d.r + ". " + d.x + " " + d.p; },
    journey: function (x, s) { return "Day " + (s + 1) + ". " + x[4] + ". " + x[1] + " " + x[0] + ". " + x[2] + " " + x[3]; },
    sleep: function (WIND, SL) { return WIND.concat(SL.map(function (v) { return v[1] + " " + v[0].replace(":", ", verse "); }), ["Goodnight. Rest well."]); },
    prayer: function (p) { return p.s.map(function (x) { return x.replace(/\u201C|\u201D/g, ""); }).map(function (x, k) { return k === 1 ? x + " " + p.vr : x; }); },
    preview: "Peace I leave with you, my peace I give unto you. Let not your heart be troubled, neither let it be afraid. John 14:27",
    /* Every fixed line, grouped: core, journeys, and daily (the 365 daily devotionals, when devotionals.js is loaded). */
    all: function (D) {
      var core = [L.preview], seen = {};
      var add = function (s) { if (!seen[s]) { seen[s] = 1; core.push(s); } };
      for (var k in D.E) D.E[k].v.forEach(function (v) { add(L.verse(v[0], v[1])); });
      D.SL.forEach(function (v) { add(L.verse(v[0], v[1])); });
      D.P.forEach(function (p) { add(L.verse(p.r, p.v)); L.prayer(p).forEach(add); });
      D.DEV.forEach(function (d) { add(L.devo(d)); });
      var daily = [];
      (D.DEV365 || []).forEach(function (d) { var l = L.devo(d); if (!seen[l]) { seen[l] = 1; daily.push(l); } });
      L.sleep(D.WIND, D.SL).forEach(add);
      var journeys = [];
      D.JORDER.forEach(function (k) { D.J[k].d.forEach(function (x, s) { var l = L.journey(x, s); if (!seen[l]) { seen[l] = 1; journeys.push(l); } }); });
      return { core: core, journeys: journeys, daily: daily };
    }
  };
  root.LINES = L;
  if (typeof module !== "undefined" && module.exports) module.exports = L;
})(typeof window !== "undefined" ? window : globalThis);
