/* The Bible Companion — app logic. Gwynn LLC. Always free, no account, data stays on device.
   localStorage keys (kept compatible with earlier versions):
     favs   [{r,t}]            saved verses
     notes  [{d,t}]            journal entries
     prog   {journeyKey:[dayIndex]}  journey progress (anx, grf, hop, pic)
     ch:<bibleId|kjv|web>:<USFM>.<chapter>  {text,copy,verses?} cached chapters (YouVersion entries from the earlier site still load)
     theme  "system"|"light"|"dark"
     remind {on,time}         daily reminder (native app only)
     lastch {b,c}             last chapter read
*/
"use strict";

/* YouVersion settings. Leave APP_KEY empty: the key belongs on the server as the env var YOUVERSION_APP_KEY,
   used by /api/yv (Vercel) and /functions/api/yv.js (Cloudflare Pages). Without it, chapters load from the
   public-domain KJV or WEB through bible-api.com. */
var CFG = {
  APP_KEY: "",
  BIBLE_ID: 111,
  PROXY: "/api/yv",
  ATTRIBUTION: "Scripture text provided via YouVersion. See the translation's copyright notice on Bible.com."
};

var ALL = []; for (var k_ in E) E[k_].v.forEach(function (x) { ALL.push(x); });
var TABS = ["home", "sleep", "pray", "bible", "more"];

/* ---------- helpers ---------- */
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function ld(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function sv(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast("Could not save on this device."); return false; } }
var toastT;
function toast(m) { var t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 2000); }
function cap() { return window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? window.Capacitor : null; }
function haptic() { try { var c = cap(); if (c && c.Plugins.Haptics) c.Plugins.Haptics.impact({ style: "LIGHT" }); } catch (e) {} }

var now = new Date(), HR = now.getHours();
var DN = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 864e5);
var TODAY = DEV[DN % DEV.length];
var VOTD = ALL[(DN * 5) % ALL.length];

var I = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  sleep: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
  pray: '<path d="M12 3c2.2 2.6 3.5 4.6 3.5 6.6A3.5 3.5 0 0 1 12 13a3.5 3.5 0 0 1-3.5-3.4C8.5 7.6 9.8 5.6 12 3Z"/><path d="M6 21h12"/><path d="M9 21v-5.5h6V21"/>',
  bible: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M12 7v6M9 10h6"/>',
  more: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20.5c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  share: '<path d="M12 3v12"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/><path d="M5 13v6.5h14V13"/>',
  play: '<path d="M8 5.5v13l11-6.5Z" fill="currentColor"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/>',
  listen: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  chev: '<path d="m9 5 7 7-7 7"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z"/>',
  msg: '<path d="M4 5h16v11H9l-5 4Z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>'
};
function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>'; }
function bg(img) { return 'style="background-image:url(\'' + img + '\')"'; }

/* verse actions */
function acts(r, t, light) {
  var cls = light ? "btn light" : "mini", cls2 = light ? "btn clear" : "mini";
  return '<div class="row' + (light ? " mt" : "") + '">' +
    '<button class="' + cls + '" data-save="' + esc(r) + '" data-text="' + esc(t) + '">' + ic("heart") + 'Save</button>' +
    '<button class="' + cls2 + '" data-share="' + esc(r) + '" data-text="' + esc(t) + '">' + ic("share") + 'Share</button>' +
    '<button class="' + cls2 + '" data-say="' + esc(t + " " + r) + '" aria-pressed="false">' + ic("listen") + '<span>Listen</span></button></div>';
}
function vcard(v, ver) {
  return '<div class="card"><p class="vref">' + esc(v[0]) + ' (' + (ver || "KJV") + ')</p><p class="verse">\u201C' + esc(v[1]) + '\u201D</p>' + acts(v[0], v[1]) + '</div>';
}
function greetWord() { return HR < 5 ? "evening" : HR < 12 ? "morning" : HR < 18 ? "afternoon" : "evening"; }
function dateLine() { return now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }); }
function topbar() {
  return '<div class="top"><div class="brand"><img src="icons/icon-192.png" alt="" width="34" height="34"><span>The Bible Companion</span></div>' +
    '<button class="iconbtn" data-t="more" data-focus="help" aria-label="Get help now">' + ic("phone") + '</button></div>';
}
function jprog(k) { var p = ld("prog", {}); return (p[k] || []).filter(function (i) { return i < J[k].d.length; }); }

/* ---------- HOME ---------- */
function rHome() {
  var h = topbar() +
    '<p class="eyebrow">' + esc(dateLine()) + '</p><h1>Good <em>' + greetWord() + '</em></h1><p class="lead">You are not alone today. Take a quiet moment here.</p>' +
    '<div class="photo hero" style="margin-top:22px;background-image:url(\'img/hero-sunrise.webp\')"><div class="in">' +
    '<span class="tag">' + ic("sun").replace('aria-hidden="true"', 'aria-hidden="true" width="14" height="14"') + 'Verse of the day</span>' +
    '<blockquote>\u201C' + esc(VOTD[1]) + '\u201D</blockquote><div class="ref">' + esc(VOTD[0]) + ' \u00B7 KJV</div>' + acts(VOTD[0], VOTD[1], true) + '</div></div>' +

    '<div class="sec"><h2>Today\u2019s <em>devotional</em></h2></div>' +
    '<article class="card devo"><div class="pic" ' + bg("img/bible-light.webp") + ' role="img" aria-label="An open Bible in morning light"></div><div class="body">' +
    '<p class="vref">One minute \u00B7 ' + esc(TODAY.r) + '</p><h3 style="margin-top:6px">' + esc(TODAY.t) + '</h3>' +
    '<p class="verse">\u201C' + esc(TODAY.v) + '\u201D</p>' +
    '<p class="lbl">Reflection</p><p style="margin:0">' + esc(TODAY.x) + '</p>' +
    '<p class="lbl">Prayer</p><p class="enc" style="margin:4px 0 0">' + esc(TODAY.p) + '</p>' +
    '<p class="lbl">Ask yourself</p><p style="margin:0">' + esc(TODAY.q) + '</p>' +
    '<div class="row mt"><button class="mini" data-save="' + esc(TODAY.r) + '" data-text="' + esc(TODAY.v) + '">' + ic("heart") + 'Save</button>' +
    '<button class="mini" data-share="' + esc(TODAY.r) + '" data-text="' + esc(TODAY.v) + '">' + ic("share") + 'Share</button>' +
    '<button class="mini" data-say="' + esc(TODAY.t + ". " + TODAY.v + " " + TODAY.r + ". " + TODAY.x + " " + TODAY.p) + '" aria-pressed="false">' + ic("listen") + '<span>Listen</span></button>' +
    '<button class="mini" data-t="more" data-focus="note">' + ic("pen") + 'Journal</button></div></div></article>' +

    '<div class="sec"><h2>How are you <em>feeling</em>?</h2></div>' +
    '<p class="small" style="margin-top:-6px">Choose a feeling, or write in your own words.</p>' +
    '<div class="chips" id="chips">' + Object.keys(E).map(function (n) { return '<button class="chip" data-mood="' + n + '" aria-pressed="false">' + n + '</button>'; }).join("") + '</div>' +
    '<label class="sr" for="feel">How are you feeling today?</label><textarea id="feel" placeholder="For example: I feel anxious and overwhelmed"></textarea>' +
    '<div class="row mt"><button class="btn" id="go">Find Scripture</button></div><div id="out" aria-live="polite"></div>' +

    '<div class="sec"><h2>Your <em>journeys</em></h2></div>' +
    '<div class="scroller" role="list">' + JORDER.map(function (k) {
      var j = J[k], n = jprog(k).length, L = j.d.length;
      return '<div role="listitem"><button class="photo jcard" data-j="' + k + '" ' + bg(j.img) + '><span class="in">' +
        '<span class="tag">' + L + ' days</span><span style="flex:1"></span>' +
        '<h3>' + esc(j.n) + '</h3><span class="small" style="color:#f1ede3">' + (n ? n + " of " + L + " days complete" : esc(j.s)) + '</span>' +
        '<span class="bar" aria-hidden="true"><i style="width:' + Math.round(n / L * 100) + '%"></i></span></span></button></div>';
    }).join("") + '</div>' +

    '<div class="card help" style="margin-top:26px"><h3>Need someone <em>now</em>?</h3><p class="small" style="margin:6px 0 12px">You can call or text 988 any time in the US to reach the Suicide &amp; Crisis Lifeline.</p>' +
    '<div class="row"><a class="btn" href="tel:988">' + ic("phone") + 'Call 988</a><a class="btn ghost" href="sms:988">' + ic("msg") + 'Text 988</a></div></div>' +
    '<footer class="note">Featured verses are King James Version (public domain). Chapter text comes from YouVersion when available, with each translation\u2019s copyright shown, or from the public-domain KJV and WEB. This app does not sell Scripture or charge anyone.</footer>';
  $("#home").innerHTML = h;
  $("#go").onclick = respond;
}

function respond() {
  var t = $("#feel").value.toLowerCase().trim();
  if (!t) { $("#out").innerHTML = '<p class="small">Write a few words or choose a feeling above.</p>'; return; }
  var sc = [];
  for (var n in E) { var s = 0; E[n].k.split(" ").forEach(function (w) { if (t.indexOf(w) > -1) s++; }); if (t.indexOf(n.toLowerCase()) > -1) s += 2; sc.push([n, s]); }
  sc.sort(function (a, b) { return b[1] - a[1]; });
  var top = sc[0][1] > 0 ? sc[0][0] : "Peace", e = E[top], lead = sc[0][1] > 0 ? "" : "I hold your words gently. Here is some Scripture for a heavy day.";
  var extra = sc[0][1] > 0 && sc[1][1] > 0 ? E[sc[1][0]].v[0] : null;
  var vs = e.v.slice(); if (extra && vs.length < 5) vs.push(extra); if (!extra && sc[0][1] === 0) vs.push(E.Hope.v[2]);
  $$("#chips .chip").forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.mood === top && sc[0][1] > 0)); });
  $("#out").innerHTML = '<h3 style="margin-top:22px">For when you feel <em>' + esc(top.toLowerCase()) + '</em></h3>' + (lead ? '<p class="small">' + lead + '</p>' : '') +
    vs.map(function (v) { return vcard(v); }).join("") + '<div class="card mint"><p style="margin:0">' + esc(e.r) + '</p></div><p class="enc">' + esc(e.e) + '</p>';
  $("#out").scrollIntoView({ block: "start" });
}

/* ---------- JOURNEYS ---------- */
function rJ(k, n) {
  var j = J[k], pr = jprog(k), L = j.d.length, s = n;
  if (s == null) { s = j.d.findIndex(function (_, i) { return pr.indexOf(i) < 0; }); if (s < 0) s = 0; }
  var x = j.d[s], done = pr.indexOf(s) > -1;
  $("#home").innerHTML = '<button class="back" data-back>' + ic("back") + 'Home</button>' +
    '<div class="photo jhero" ' + bg(j.img) + '><div class="in"><span class="tag">' + L + '-day journey</span><span style="flex:1"></span><h1 style="color:#fff;font-size:32px">' + esc(j.n) + '</h1>' +
    '<p style="margin:6px 0 0">' + esc(j.s) + '</p><div class="bar" role="progressbar" aria-label="Journey progress" aria-valuemin="0" aria-valuemax="' + L + '" aria-valuenow="' + pr.length + '"><i style="width:' + Math.round(pr.length / L * 100) + '%"></i></div>' +
    '<p class="small" style="color:#f1ede3;margin:8px 0 0">' + pr.length + ' of ' + L + ' days complete</p></div></div>' +
    '<div class="dots" role="list">' + j.d.map(function (d, i) {
      var c = pr.indexOf(i) > -1;
      return '<button role="listitem" class="dot' + (c ? " done" : "") + '" data-d="' + k + ',' + i + '" aria-label="Day ' + (i + 1) + (c ? ", complete" : "") + '"' + (i === s ? ' aria-current="step"' : '') + '>' + (c && i !== s ? "\u2713" : i + 1) + '</button>';
    }).join("") + '</div>' +
    '<article class="card"><p class="vref">Day ' + (s + 1) + ' \u00B7 ' + esc(x[4]) + '</p><p class="verse">\u201C' + esc(x[1]) + '\u201D</p><p class="small" style="margin:0 0 4px;font-weight:600">' + esc(x[0]) + ' (KJV)</p>' +
    '<p class="lbl">Reflection</p><p style="margin:0">' + esc(x[2]) + '</p>' +
    '<p class="lbl">Journal prompt</p><p class="enc" style="margin:6px 0 12px">' + esc(x[3]) + '</p>' +
    '<label class="sr" for="ans">Your answer</label><textarea id="ans" placeholder="Write here. It stays on this device."></textarea>' +
    '<div class="row mt"><button class="btn" data-done="' + k + ',' + s + '">' + ic("check") + (done ? "Save again" : "Complete day " + (s + 1)) + '</button>' +
    '<button class="mini" data-share="' + esc(x[0]) + '" data-text="' + esc(x[1]) + '">' + ic("share") + 'Share</button>' +
    '<button class="mini" data-say="' + esc("Day " + (s + 1) + ". " + x[4] + ". " + x[1] + " " + x[0] + ". " + x[2] + " " + x[3]) + '" aria-pressed="false">' + ic("listen") + '<span>Listen</span></button></div></article>' +
    '<p class="small">Go at your own pace. There is no wrong way to do this.</p>';
  scrollTo(0, 0);
}

/* ---------- SPEECH (device voice) ---------- */
var SP = { id: 0, end: 0, timer: null, tick: null };
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function sayOne(text) {
  return new Promise(function (res) {
    var done = false, fin = function () { if (!done) { done = true; res(); } };
    try {
      var u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = .85; u.pitch = .95;
      var vs = speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang); });
      var pick = vs.find(function (v) { return /Samantha|Ava|Allison|Serena|Google UK English Female|Karen|Moira/i.test(v.name); }) || vs[0];
      if (pick) u.voice = pick;
      u.onend = fin; u.onerror = fin; speechSynthesis.speak(u);
    } catch (e) { fin(); }
    setTimeout(fin, Math.max(5000, text.length * 110));
  });
}
function playLines(lines, opt, btn) {
  opt = opt || {};
  if (!("speechSynthesis" in window)) { toast("Read-aloud isn\u2019t available on this device."); return; }
  stopSpeech(true);
  var id = ++SP.id;
  if (btn) { btn.setAttribute("aria-pressed", "true"); var sp = $("span", btn); if (sp) sp.textContent = "Stop"; }
  if (opt.mins) {
    SP.end = Date.now() + opt.mins * 6e4;
    SP.timer = setTimeout(function () { stopSpeech(); toast("Sleep well."); }, opt.mins * 6e4);
    SP.tick = setInterval(tickTimer, 1000); tickTimer();
  } else SP.end = 0;
  (async function () {
    do {
      for (var i = 0; i < lines.length; i++) {
        if (id !== SP.id) return;
        await sayOne(lines[i]);
        if (id !== SP.id) return;
        await wait(opt.gap || 900);
      }
    } while (opt.loop && SP.end && Date.now() < SP.end && id === SP.id);
    if (id === SP.id) stopSpeech();
  })();
}
function tickTimer() {
  var el = $("#tleft"); if (!el) return;
  var ms = Math.max(0, SP.end - Date.now()), m = Math.floor(ms / 6e4), s = Math.floor(ms % 6e4 / 1e3);
  el.textContent = SP.end ? m + ":" + (s < 10 ? "0" : "") + s + " left" : "";
}
function stopSpeech(quiet) {
  SP.id++; clearTimeout(SP.timer); clearInterval(SP.tick); SP.end = 0;
  try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) {}
  $$('[aria-pressed="true"][data-say],[aria-pressed="true"][data-speak]').forEach(function (b) { b.setAttribute("aria-pressed", "false"); var sp = $("span", b); if (sp) sp.textContent = b.dataset.label || "Listen"; });
  var p = $("#sleepPlay"); if (p) { p.innerHTML = ic("play"); p.setAttribute("aria-label", "Play bedtime wind-down"); }
  var el = $("#tleft"); if (el) el.textContent = "";
}

/* ---------- SLEEP ---------- */
var sleepMins = 0;
function rSleep() {
  $("#sleep").innerHTML = topbar() +
    '<p class="eyebrow">Tonight</p><h1>Rest <em>easy</em></h1><p class="lead">Slow down, breathe, and let Scripture be the last thing you hear today.</p>' +
    '<div class="photo hero" style="margin-top:22px;background-image:url(\'img/sleep-night.webp\')"><div class="in">' +
    '<span class="tag">Bedtime wind-down</span><span style="flex:1"></span><h2>A quiet <em style="color:#d9eadf">goodnight</em></h2>' +
    '<p style="margin:6px 0 0">A short wind-down, then calming verses read slowly in your phone\u2019s own voice.</p>' +
    '<p class="small" style="color:#f1ede3;margin:14px 0 4px" id="tlabel">Stop after</p>' +
    '<div class="seg" role="group" aria-labelledby="tlabel">' + [[0, "When finished"], [15, "15 min"], [30, "30 min"], [45, "45 min"]].map(function (o) {
      return '<button class="btn clear" data-mins="' + o[0] + '" aria-pressed="' + (o[0] === sleepMins) + '" style="min-height:40px;padding:0 14px">' + o[1] + '</button>';
    }).join("") + '</div>' +
    '<div class="player"><button class="play" id="sleepPlay" aria-label="Play bedtime wind-down">' + ic("play") + '</button><div><div class="timer" id="tleft" aria-live="off"></div><div class="small" style="color:#e9efe9">Uses your device\u2019s built-in voice.</div></div></div>' +
    '</div></div>' +
    '<div class="sec"><h2>Verses for the <em>night</em></h2></div>' +
    SL.map(function (v) { return vcard(v); }).join("") +
    '<div class="card mint"><h3>Before you sleep</h3><ul style="margin:10px 0 0;padding-left:20px">' + WIND.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join("") + '</ul></div>';
  styleSeg();
}
function styleSeg() { $$("[data-mins]").forEach(function (b) { var on = +b.dataset.mins === sleepMins; b.setAttribute("aria-pressed", String(on)); b.className = on ? "btn light" : "btn clear"; b.style.minHeight = "40px"; b.style.padding = "0 14px"; }); }
function sleepLines() { return WIND.concat(SL.map(function (v) { return v[1] + " " + v[0].replace(":", ", verse "); }), ["Goodnight. Rest well."]); }

/* ---------- PRAY ---------- */
function rPray(i) {
  if (i == null) {
    $("#pray").innerHTML = topbar() +
      '<p class="eyebrow">Guided prayer</p><h1>Talk with <em>God</em></h1><p class="lead">Two quiet minutes. Read along or listen. Your own words are always welcome.</p>' +
      '<button class="photo hero jcard" style="margin-top:22px;background-image:url(\'img/pray-candle.webp\')" data-p="4"><span class="in"><span class="tag">A quiet minute</span><span style="flex:1"></span>' +
      '<h2>When everything feels <em style="color:#f3e2bf">unsettled</em></h2><span style="display:block;margin-top:6px;color:#f4f1ea">Breathe, read one verse, and receive peace.</span>' +
      '<span class="row mt"><span class="btn light">' + ic("play") + 'Begin</span></span></span></button>' +
      '<div class="sec"><h2>Prayers for <em>today</em></h2></div><div class="list">' +
      P.map(function (p, k) { return '<button class="li" data-p="' + k + '"><span class="thumb" ' + bg(p.img) + '></span><span class="t"><b>' + esc(p.n) + '</b><span>' + esc(p.d) + '</span></span>' + ic("chev").replace("<svg", '<svg class="chev"') + '</button>'; }).join("") + '</div>' +
      '<div class="card"><h3>Your own <em>prayer</em></h3><p class="small" style="margin:6px 0 10px">Write to God in your own words. It is saved to your journal on this device.</p>' +
      '<label class="sr" for="myprayer">Your prayer</label><textarea id="myprayer" placeholder="Dear God\u2026"></textarea><div class="row mt"><button class="btn" id="savePrayer">' + ic("pen") + 'Save prayer</button></div></div>';
    $("#savePrayer").onclick = function () { var v = $("#myprayer").value.trim(); if (!v) return toast("Write something first."); addNote("Prayer\n\n" + v); $("#myprayer").value = ""; toast("Prayer saved to your journal"); };
    return;
  }
  var p = P[i];
  $("#pray").innerHTML = '<button class="back" data-pback>' + ic("back") + 'Prayers</button>' +
    '<div class="photo jhero" ' + bg(p.img) + '><div class="in"><span class="tag">Guided prayer \u00B7 2 min</span><span style="flex:1"></span><h1 style="color:#fff;font-size:32px">' + esc(p.n) + '</h1><p style="margin:6px 0 0">' + esc(p.d) + '</p>' +
    '<div class="row mt"><button class="btn light" data-speak="' + i + '" data-label="Listen" aria-pressed="false">' + ic("listen") + '<span>Listen</span></button></div></div></div>' +
    '<article class="card"><ol style="margin:0;padding-left:22px;display:grid;gap:14px">' + p.s.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ol></article>' +
    vcard([p.r, p.v]) +
    '<div class="row"><button class="mini" data-t="more" data-focus="note">' + ic("pen") + 'Write in my journal</button></div>';
  scrollTo(0, 0);
}
function prayerSpeech(p) { return p.s.map(function (x) { return x.replace(/\u201C|\u201D/g, ""); }).map(function (x, k) { return k === 1 ? x + " " + p.vr : x; }); }

/* ---------- BIBLE ---------- */
var cur = { b: ld("lastch", { b: 42, c: 1 }).b, c: 0 };
function trPref() { var t = ld("tr", "kjv"); return t === "web" ? "web" : "kjv"; }
function rBible() {
  var opts = BK.map(function (b, i) { return '<option value="' + i + '">' + (i < 39 ? "OT \u2013 " : "NT \u2013 ") + esc(b.n) + '</option>'; }).join("");
  var last = ld("lastch", null);
  $("#bible").innerHTML = topbar() +
    '<p class="eyebrow">Read</p><h1>The <em>Bible</em></h1><p class="lead">Choose a book and chapter, or search a word.</p>' +
    (last && BK[last.b] ? '<button class="photo jcard" style="margin-top:20px;min-height:170px;background-image:url(\'img/bible-light.webp\')" data-open="' + last.b + ',' + last.c + '"><span class="in" style="min-height:170px"><span class="tag">Continue reading</span><span style="flex:1"></span><h3>' + esc(BK[last.b].n + " " + last.c) + '</h3></span></button>' : '') +
    '<div class="card" style="margin-top:18px"><div class="two"><div><label class="f" for="book">Book</label><select id="book">' + opts + '</select></div>' +
    '<div><label class="f" for="tr">Version</label><select id="tr"><option value="kjv">KJV</option><option value="web">WEB</option></select></div></div>' +
    '<div class="grid" id="chaps" aria-label="Chapters"></div>' +
    '<div class="row">' + [["Psalms", 23], ["Psalms", 91], ["John", 3], ["Romans", 8], ["Matthew", 5], ["1 Corinthians", 13]].map(function (x) {
      var bi = BK.findIndex(function (b) { return b.n === x[0]; }); return '<button class="mini" data-open="' + bi + ',' + x[1] + '">' + (x[0] === "Psalms" ? "Psalm" : x[0]) + ' ' + x[1] + '</button>';
    }).join("") + '</div></div>' +
    '<div id="chapview"></div>' +
    '<div class="sec"><h2><em>Search</em></h2></div><label class="sr" for="q">Search</label><input id="q" placeholder="Search a word, a book, or a passage like John 3:16" autocomplete="off"><div id="res" aria-live="polite"></div>' +
    '<footer class="note">KJV and WEB are public domain. Chapters you have read are saved on this device for offline reading.</footer>';
  $("#book").value = cur.b; $("#tr").value = trPref();
  $("#book").onchange = function () { cur.b = +$("#book").value; chaps(); $("#chapview").innerHTML = ""; };
  $("#tr").onchange = function () { sv("tr", $("#tr").value); if (cur.c) open_(cur.b, cur.c); };
  $("#q").oninput = search;
  chaps();
}
function chaps() {
  var b = BK[+$("#book").value], h = "";
  for (var c = 1; c <= b.ch; c++) h += '<button data-open="' + $("#book").value + ',' + c + '" aria-label="' + esc(b.n) + ' chapter ' + c + '"' + (+$("#book").value === cur.b && c === cur.c ? ' aria-current="true"' : '') + '>' + c + '</button>';
  $("#chaps").innerHTML = h;
}
function open_(bi, c, verse) {
  cur = { b: bi, c: c }; sv("lastch", cur);
  if ($("#book")) { $("#book").value = bi; chaps(); }
  var b = BK[bi], pre = b.n + " " + c + ":";
  var m = ALL.filter(function (v) { return v[0].indexOf(pre) === 0; });
  var url = "https://www.bible.com/bible/1/" + b.c + "." + c + ".KJV";
  $("#chapview").innerHTML = '<article class="card" id="chapcard"><p class="vref" id="cver">Loading</p><h2 style="margin:4px 0 6px">' + esc(b.n + " " + c) + '</h2><div id="ctext" class="ctext small">Loading\u2026</div>' +
    '<div class="row" style="justify-content:space-between;margin-top:14px"><button class="mini" id="pv">' + ic("back") + 'Previous</button><button class="mini" id="cl" data-label="Listen" aria-pressed="false">' + ic("listen") + '<span>Listen</span></button><button class="mini" id="nx">Next' + ic("chev") + '</button></div>' +
    '<p class="small" style="margin:16px 0 6px">Also available on Bible.com</p><a class="btn ghost" target="_blank" rel="noopener" href="' + url + '">Open chapter</a>' +
    (m.length ? '<p class="lbl">Verses from this chapter in the app</p>' + m.map(function (v) { return vcard(v); }).join("") : "") + '</article>';
  $("#pv").onclick = function () { step(-1); }; $("#nx").onclick = function () { step(1); };
  $("#cl").onclick = function () {
    if (this.getAttribute("aria-pressed") === "true") return stopSpeech();
    var t = ($("#ctext").dataset.plain || "").trim(); if (!t) return toast("The chapter is still loading.");
    var parts = t.match(/[^.;:!?]+[.;:!?]+["\u201D\u2019']?|[^.;:!?]+$/g) || [t];
    playLines([b.n + ", chapter " + c + "."].concat(parts), { gap: 250 }, this);
  };
  loadText(b, c, verse);
  $("#chapview").scrollIntoView({ block: "start" });
}
function step(d) { var b = cur.b, c = cur.c + d; if (c < 1) { if (b === 0) return; b--; c = BK[b].ch; } else if (c > BK[b].ch) { if (b === 65) return; b++; c = 1; } open_(b, c); }

function putText(o, label, verse) {
  var el = $("#ctext"); if (!el) return;
  el.className = "ctext";
  if (o.verses && o.verses.length) el.innerHTML = o.verses.map(function (v) { return '<span id="v' + v[0] + '"><sup>' + v[0] + '</sup>' + esc(v[1]) + '</span>'; }).join(" ");
  else el.textContent = o.text;
  el.dataset.plain = o.verses && o.verses.length ? o.verses.map(function (v) { return v[1]; }).join(" ") : o.text;
  var a = document.createElement("p"); a.className = "copy"; a.textContent = o.copy || CFG.ATTRIBUTION; el.appendChild(a);
  $("#cver").textContent = label;
  if (verse && $("#v" + verse)) { var s = $("#v" + verse); s.style.background = "var(--mint)"; s.style.borderRadius = "6px"; s.scrollIntoView({ block: "center" }); }
}
async function loadText(b, c, verse) {
  var id = b.c + "." + c, yvKey = "ch:" + CFG.BIBLE_ID + ":" + id, want = id;
  var stillHere = function () { return cur.c === c && BK[cur.b] === b && want === id; };
  /* 1) YouVersion text saved by this or the earlier site */
  var hit = ld(yvKey, null);
  if (hit && hit.text) { putText(hit, "YouVersion", verse); return; }
  /* 2) YouVersion: direct key (legacy) or server proxy with the key in an env var */
  var yvOff = false; try { yvOff = sessionStorage.getItem("yv") === "off"; } catch (e) {}
  if (CFG.APP_KEY || (!yvOff && location.protocol.indexOf("http") === 0)) {
    try {
      var r = CFG.APP_KEY
        ? await fetch("https://api.youversion.com/v1/bibles/" + CFG.BIBLE_ID + "/passages/" + id + "?format=text", { headers: { "X-YVP-App-Key": CFG.APP_KEY, "Accept": "application/json" } })
        : await fetch(CFG.PROXY + "?bible=" + CFG.BIBLE_ID + "&passage=" + encodeURIComponent(id), { headers: { "Accept": "application/json" } });
      var ct = r.headers.get("content-type") || "";
      if (r.ok && ct.indexOf("json") > -1) {
        var j = await r.json();
        if (j && j.content) { var o = { text: j.content, copy: j.copyright || CFG.ATTRIBUTION }; sv(yvKey, o); if (stillHere()) putText(o, "YouVersion", verse); return; }
        if (j && j.configured === false) { try { sessionStorage.setItem("yv", "off"); } catch (e) {} }
      }
      if (!CFG.APP_KEY && (r.status === 503 || r.status === 404 || r.status === 405 || ct.indexOf("json") < 0)) { try { sessionStorage.setItem("yv", "off"); } catch (e) {} }
    } catch (e) { try { sessionStorage.setItem("yv", "off"); } catch (e2) {} }
  }
  /* 3) Public-domain fallback: KJV or WEB from bible-api.com */
  var tr = trPref(), fk = "ch:" + tr + ":" + id, NAMES = { kjv: "King James Version", web: "World English Bible" };
  var label = NAMES[tr] + " (" + tr.toUpperCase() + ")";
  var cached = ld(fk, null);
  if (cached && (cached.text || cached.verses)) { if (stillHere()) putText(cached, label, verse); return; }
  try {
    var q = (b.n + " " + c).toLowerCase().replace(/ /g, "+");
    var res = await fetch("https://bible-api.com/" + q + "?translation=" + tr);
    if (!res.ok) throw 0;
    var d = await res.json(); if (!d || !d.text) throw 0;
    var o2 = { text: d.text.trim(), verses: (d.verses || []).map(function (v) { return [v.verse, String(v.text).replace(/\s+/g, " ").trim()]; }), copy: NAMES[tr] + ", public domain. Text via bible-api.com." };
    sv(fk, o2); if (stillHere()) putText(o2, label, verse);
  } catch (e) {
    var el = $("#ctext"); if (!el || !stillHere()) return;
    el.className = "ctext small"; el.textContent = navigator.onLine ? "This chapter could not load right now. Use the Bible.com link below, or try again in a moment." : "You are offline. Chapters you have read before are saved on this device.";
    $("#cver").textContent = "Not available";
  }
}
function search() {
  var raw = $("#q").value.trim(), q = raw.toLowerCase(), h = "";
  if (q.length < 2) { $("#res").innerHTML = ""; return; }
  var m = raw.match(/^((?:[1-3]\s*)?[A-Za-z][A-Za-z ]*?)\s+(\d{1,3})(?::(\d{1,3}))?/);
  if (m) {
    var nm = m[1].toLowerCase().replace(/\s+/g, " ").replace(/^psalm$/, "psalms");
    var bi = BK.findIndex(function (b) { return b.n.toLowerCase() === nm || b.n.toLowerCase().indexOf(nm) === 0; });
    if (bi > -1 && +m[2] >= 1 && +m[2] <= BK[bi].ch) h += '<div class="row" style="margin:12px 0"><button class="btn" data-open="' + bi + ',' + m[2] + (m[3] ? "," + m[3] : "") + '">Read ' + esc(BK[bi].n + " " + m[2] + (m[3] ? ":" + m[3] : "")) + '</button></div>';
  }
  var books = BK.map(function (b, i) { return b.n.toLowerCase().indexOf(q) > -1 ? '<button class="mini" style="margin:4px 4px 0 0" data-open="' + i + ',1">' + esc(b.n) + '</button>' : ""; }).join("");
  if (books) h += '<div style="margin:12px 0">' + books + '</div>';
  var vs = ALL.concat(SL.map(function (v) { return [v[0], v[1]]; })).filter(function (v) { return v[1].toLowerCase().indexOf(q) > -1 || v[0].toLowerCase().indexOf(q) > -1; });
  var seen = {}; vs = vs.filter(function (v) { if (seen[v[0]]) return false; seen[v[0]] = 1; return true; });
  h += vs.map(function (v) { return vcard(v); }).join("");
  $("#res").innerHTML = h || '<p class="small">No match yet. Try another word, a book name, or a passage like Psalm 23.</p>';
}

/* ---------- MORE ---------- */
function addNote(t) { var n = ld("notes", []); n.unshift({ d: new Date().toLocaleDateString(), t: t }); sv("notes", n); }
function rMore() {
  var rem = ld("remind", { on: false, time: "08:00" }), native = !!(cap() && cap().Plugins && cap().Plugins.LocalNotifications);
  var th = ld("theme", "system");
  $("#more").innerHTML = topbar() +
    '<p class="eyebrow">Your space</p><h1>Kept <em>close</em></h1><p class="lead">Everything here stays on this device. No account needed.</p>' +
    '<div class="sec"><h2>Saved <em>verses</em></h2></div><div id="favs"></div>' +
    '<div class="sec"><h2>Journal</h2></div>' +
    '<div class="card mint"><p class="lbl" style="margin-top:0">Today\u2019s prompt</p><p class="enc" style="margin:4px 0 12px">' + esc(TODAY.q) + '</p>' +
    '<label class="sr" for="note">Journal entry</label><textarea id="note" placeholder="Write freely. Only you can see this."></textarea><div class="row mt"><button class="btn" id="addNote">' + ic("pen") + 'Save entry</button></div></div><div id="notes"></div>' +
    '<div class="sec"><h2>Settings</h2></div><div class="list">' +
    '<div class="li" style="cursor:default"><span class="ic">' + ic("bell") + '</span><span class="t"><b id="remlbl">Daily verse reminder</b><span>' + (native ? "A gentle reminder each day." : "Available in the iPhone and Android app.") + '</span></span>' +
    '<label class="switch"><input type="checkbox" id="remOn" aria-labelledby="remlbl"' + (rem.on && native ? " checked" : "") + (native ? "" : " disabled") + '><span></span></label></div>' +
    '<div class="li" style="cursor:default"><span class="ic">' + ic("sun") + '</span><span class="t"><b><label for="remTime">Reminder time</label></b></span><input id="remTime" type="time" value="' + esc(rem.time || "08:00") + '" style="width:130px"' + (native ? "" : " disabled") + '></div>' +
    '<div class="li wrap" style="cursor:default"><span class="ic">' + ic("sleep") + '</span><span class="t"><b id="aplbl">Appearance</b></span><div class="row" role="group" aria-labelledby="aplbl">' +
    [["system", "Auto"], ["light", "Light"], ["dark", "Dark"]].map(function (o) { return '<button class="mini" data-theme="' + o[0] + '" aria-pressed="' + (th === o[0]) + '">' + o[1] + '</button>'; }).join("") + '</div></div></div>' +

    '<div class="sec" id="help"><h2>If you need <em>someone</em> now</h2></div>' +
    '<div class="card help"><p style="margin-top:0">If you are thinking about harming yourself, or you are in danger, please reach out right away. You deserve support.</p>' +
    '<div class="row"><a class="btn" href="tel:988">' + ic("phone") + 'Call 988</a><a class="btn ghost" href="sms:988">' + ic("msg") + 'Text 988</a><a class="btn ghost" href="tel:911">' + ic("phone") + 'Call 911</a></div>' +
    '<p class="small" style="margin-bottom:0">988 is the Suicide &amp; Crisis Lifeline in the US, free and open 24 hours a day. For an emergency, call 911. Outside the US, contact your local emergency number or crisis line.</p></div>' +

    '<div class="sec"><h2>About</h2></div><div class="list">' +
    '<a class="li" href="privacy.html"><span class="ic">' + ic("shield") + '</span><span class="t"><b>Privacy &amp; terms</b><span>No account, no ads, no tracking</span></span>' + ic("chev").replace("<svg", '<svg class="chev"') + '</a>' +
    '<a class="li" href="mailto:gwynnllc@proton.me?subject=The%20Bible%20Companion"><span class="ic">' + ic("mail") + '</span><span class="t"><b>Contact support</b><span>gwynnllc@proton.me</span></span>' + ic("chev").replace("<svg", '<svg class="chev"') + '</a></div>' +
    '<p class="small" style="text-align:center;margin-top:18px">The Bible Companion is always free, with no ads and no account. It offers Scripture and encouragement, and is not medical, mental health, or professional counseling. Featured verses are King James Version (public domain).<br>\u00A9 2026 Gwynn LLC</p>';
  $("#addNote").onclick = function () { var v = $("#note").value.trim(); if (!v) return toast("Write something first."); addNote(v); $("#note").value = ""; draw(); toast("Entry saved"); };
  $("#remOn").onchange = function () { remind(this.checked); };
  $("#remTime").onchange = function () { var r = ld("remind", { on: false, time: "08:00" }); r.time = this.value || "08:00"; sv("remind", r); if (r.on) remind(true); };
  draw();
}
function draw() {
  if (!$("#favs")) return;
  var f = ld("favs", []);
  $("#favs").innerHTML = f.length ? f.map(function (x) {
    return '<div class="card"><p class="vref">' + esc(x.r) + '</p><p class="verse">\u201C' + esc(x.t) + '\u201D</p><div class="row"><button class="mini" data-share="' + esc(x.r) + '" data-text="' + esc(x.t) + '">' + ic("share") + 'Share</button><button class="mini" data-rm="' + esc(x.r) + '">Remove</button></div></div>';
  }).join("") : '<div class="card"><p class="small" style="margin:0">No saved verses yet. Tap Save on any verse to keep it here.</p></div>';
  var n = ld("notes", []);
  $("#notes").innerHTML = n.map(function (x, i) {
    return '<div class="card"><p class="vref">' + esc(x.d) + '</p><p style="white-space:pre-wrap;margin:8px 0 12px">' + esc(x.t) + '</p><button class="mini" data-dn="' + i + '">Delete</button></div>';
  }).join("");
}
async function remind(on) {
  var c = cap(), LN = c && c.Plugins && c.Plugins.LocalNotifications, r = ld("remind", { on: false, time: "08:00" });
  if (!LN) { toast("Daily reminders work in the app version."); var el = $("#remOn"); if (el) el.checked = false; return; }
  try {
    await LN.cancel({ notifications: [{ id: 1 }] });
    if (!on) { r.on = false; sv("remind", r); toast("Reminder turned off"); return; }
    var p = await LN.requestPermissions();
    if (p.display !== "granted") { toast("Notifications are turned off in Settings."); $("#remOn").checked = false; return; }
    var hm = (r.time || "08:00").split(":"), v = DEV[(DN + 1) % DEV.length];
    await LN.schedule({ notifications: [{ id: 1, title: "A quiet minute", body: "\u201C" + v.v.slice(0, 90) + (v.v.length > 90 ? "\u2026" : "") + "\u201D " + v.r, schedule: { on: { hour: +hm[0], minute: +hm[1] }, repeats: true, allowWhileIdle: true } }] });
    r.on = true; sv("remind", r); toast("Reminder set for " + r.time);
  } catch (e) { toast("Could not set the reminder."); }
}
function setTheme(t) {
  sv("theme", t);
  if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme");
  $$("[data-theme]").forEach(function (b) { if (b.tagName === "BUTTON") b.setAttribute("aria-pressed", String(b.dataset.theme === t)); });
}

/* ---------- ROUTER ---------- */
var R = { home: rHome, sleep: rSleep, pray: function () { rPray(); }, bible: rBible, more: rMore }, curTab = null;
function show(t, focus) {
  if (TABS.indexOf(t) < 0) t = "home";
  if (t !== curTab) stopSpeech(true);
  curTab = t;
  TABS.forEach(function (s) { $("#" + s).hidden = s !== t; });
  $$(".tabbar button").forEach(function (n) { if (n.dataset.t === t) n.setAttribute("aria-current", "page"); else n.removeAttribute("aria-current"); });
  document.body.classList.toggle("night", t === "sleep");
  var meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", t === "sleep" ? "#0f1d22" : "#dbe9de");
  R[t]();
  try { history.replaceState(null, "", t === "home" ? location.pathname : location.pathname + "?tab=" + t); } catch (e) {}
  if (focus && $("#" + focus)) { var f = $("#" + focus); f.scrollIntoView({ block: "center" }); if (f.focus) f.focus({ preventScroll: true }); }
  else scrollTo(0, 0);
}

document.addEventListener("click", function (e) {
  var b = e.target.closest("button"); if (!b) return; var D = b.dataset;
  if (D.t && !b.closest(".li")) { show(D.t, D.focus); return; }
  if (D.j) { rJ(D.j); return; }
  if (D.d) { var a = D.d.split(","); rJ(a[0], +a[1]); return; }
  if (D.back !== undefined) { rHome(); scrollTo(0, 0); return; }
  if (D.done) {
    var p = D.done.split(","), k = p[0], n = +p[1], pr = ld("prog", {});
    pr[k] = pr[k] || []; if (pr[k].indexOf(n) < 0) pr[k].push(n); sv("prog", pr);
    var ans = ($("#ans").value || "").trim();
    if (ans) addNote(J[k].n + ", day " + (n + 1) + " prompt: " + J[k].d[n][3] + "\n\n" + ans);
    haptic(); toast("Day " + (n + 1) + " complete" + (ans ? ", saved to journal" : ""));
    rJ(k, n < J[k].d.length - 1 ? n + 1 : n); return;
  }
  if (D.mood) { $("#feel").value = D.mood; respond(); return; }
  if (D.save) { var f = ld("favs", []); if (!f.some(function (x) { return x.r === D.save; })) { f.push({ r: D.save, t: D.text }); sv("favs", f); } haptic(); toast("Saved to your verses"); return; }
  if (D.share) {
    var s = "\u201C" + D.text + "\u201D \u2014 " + D.share + "\nShared from The Bible Companion";
    var c = cap();
    if (c && c.Plugins.Share) c.Plugins.Share.share({ text: s }).catch(function () {});
    else if (navigator.share) navigator.share({ text: s }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(s).then(function () { toast("Copied"); }, function () { toast("Could not copy"); });
    return;
  }
  if (D.rm) { sv("favs", ld("favs", []).filter(function (x) { return x.r !== D.rm; })); draw(); toast("Removed"); return; }
  if (D.dn !== undefined) { if (!confirm("Delete this journal entry?")) return; var nt = ld("notes", []); nt.splice(+D.dn, 1); sv("notes", nt); draw(); return; }
  if (D.say) { if (b.getAttribute("aria-pressed") === "true") return stopSpeech(); playLines([D.say], {}, b); return; }
  if (D.speak) { if (b.getAttribute("aria-pressed") === "true") return stopSpeech(); playLines(prayerSpeech(P[+D.speak]), { gap: 1600 }, b); return; }
  if (D.p) { rPray(+D.p); return; }
  if (D.pback !== undefined) { stopSpeech(); rPray(); scrollTo(0, 0); return; }
  if (D.mins !== undefined) { sleepMins = +D.mins; styleSeg(); return; }
  if (b.id === "sleepPlay") {
    if (SP.id && b.getAttribute("aria-label") === "Stop") { stopSpeech(); return; }
    playLines(sleepLines(), { loop: sleepMins > 0, mins: sleepMins, gap: 2200 });
    b.innerHTML = ic("stop"); b.setAttribute("aria-label", "Stop"); return;
  }
  if (D.open) { var o = D.open.split(","); if (curTab !== "bible") show("bible"); open_(+o[0], +o[1], o[2] ? +o[2] : 0); return; }
  if (D.theme) { setTheme(D.theme); return; }
});

/* ---------- START ---------- */
(function init() {
  var nav = $("#tabs");
  nav.innerHTML = [["home", "Home"], ["sleep", "Sleep"], ["pray", "Pray"], ["bible", "Bible"], ["more", "More"]].map(function (t) {
    return '<li><button data-t="' + t[0] + '">' + ic(t[0]) + '<span>' + t[1] + '</span></button></li>';
  }).join("");
  if ("speechSynthesis" in window) { try { speechSynthesis.getVoices(); } catch (e) {} }
  var q0 = new URLSearchParams(location.search).get("tab") || location.hash.replace("#", "");
  if (q0 === "peace") { show("home"); rJ("pic"); } else show(TABS.indexOf(q0) > -1 ? q0 : "home");
  if ("serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "localhost") {
    if ("serviceWorker" in navigator) addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
  }
})();
