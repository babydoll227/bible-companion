// Pre-generates the natural-voice audio for every fixed spoken line in the app with Kokoro-82M (Apache-2.0),
// so phones play real recordings instead of the robotic device voice, at no per-use cost.
//
//   cd tools && npm i kokoro-js@1.2.1 && node gen-audio.mjs            (needs ffmpeg on PATH)
//   BUDGET=100 node gen-audio.mjs     stop after ~100 s and resume on the next run (existing files are skipped)
//   VOICES=af_heart node gen-audio.mjs   limit to some voices
//
// Output: www/audio/<voice>/<hash>.mp3 (mono, 24 kHz, 48 kbps) and www/audio/manifest.json.
// The lines come from www/js/lines.js, which the app uses too, so names always match.
import { KokoroTTS } from "kokoro-js";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WWW = path.join(ROOT, "www");
const OUT = path.join(WWW, "audio");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(WWW, "js/lines.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(WWW, "js/data.js"), "utf8") + ";this.D={E,DEV,J,JORDER,P,SL,WIND};", ctx);
// The 365 daily devotionals (www/js/devotionals.js) are recorded only on request (about 135k characters per voice):
//   DAILY=all            every day          DAILY=347-364,0-3   a range of day-of-year indexes (0 = Jan 1)
if (process.env.DAILY && fs.existsSync(path.join(WWW, "js/devotionals.js"))) {
  vm.runInContext(fs.readFileSync(path.join(WWW, "js/devotionals.js"), "utf8") + ";this.D.DEV365=DEV365;", ctx);
  if (process.env.DAILY !== "all") {
    const keep = new Set();
    for (const part of process.env.DAILY.split(",")) { const [a, b] = part.split("-").map(Number); for (let i = a; i <= (isNaN(b) ? a : b); i++) keep.add(i); }
    ctx.D.DEV365 = ctx.D.DEV365.filter((_, i) => keep.has(i));
  }
}
const L = ctx.LINES, D = ctx.D, ALL = L.all(D);

// Voice plan (CPU time is the limit: Kokoro runs about 2x real time on a 2-core machine).
// Every voice: the preview line, the sleep wind-down and the guided prayers (with their verses).
// Voices in FULL (default af_heart) also get every verse card / verse of the day, the 14 devotionals and the
// 26 journey days. Other voices read those through the in-browser Kokoro model when it is downloaded, else
// the app plays the default voice's recording.
const VOICES = ["af_heart", "af_bella", "af_nicole", "af_sarah", "am_michael", "am_puck", "bf_emma", "bm_george"];
const FULL = (process.env.FULL || "af_heart").split(",");
const pick = process.env.VOICES ? process.env.VOICES.split(",") : VOICES;
const BUDGET = +(process.env.BUDGET || 0) * 1000, T0 = Date.now();

const sleepLines = L.sleep(D.WIND, D.SL);
const short = [L.preview, ...sleepLines, ...D.P.flatMap((p) => [L.verse(p.r, p.v), ...L.prayer(p)])];
const shortSet = new Set(short);
const rest = ALL.core.filter((l) => !shortSet.has(l)).concat(ALL.journeys, ALL.daily || []);
const plan = (v) => (FULL.includes(v) ? short.concat(rest) : short);
// Work order: the default voice's short set, then every other voice's short set, then the rest of the default.
const queue = [];
for (const v of pick) if (FULL.includes(v)) queue.push([v, short]);
for (const v of pick) if (!FULL.includes(v)) queue.push([v, short]);
for (const v of pick) if (FULL.includes(v)) queue.push([v, rest]);
const sleepSet = new Set(sleepLines);

function chunks(text) {
  const parts = text.match(/[^.!?;:]+[.!?;:]+["\u201D\u2019')]*\s*|[^.!?;:]+$/g) || [text];
  const out = []; let cur = "";
  for (const p of parts) { if ((cur + p).length > 260 && cur) { out.push(cur.trim()); cur = p; } else cur += p; }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function wav(samples, rate) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return b;
}

let tts = null;
let made = 0, stopped = false;
outer: for (const [v, lines] of queue) {
  fs.mkdirSync(path.join(OUT, v), { recursive: true });
  for (const line of lines) {
    const file = path.join(OUT, v, L.hash(line) + ".mp3");
    if (fs.existsSync(file)) continue;
    if (BUDGET && Date.now() - T0 > BUDGET) { stopped = true; break outer; }
    if (!tts) tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });
    const speed = sleepSet.has(line) ? 0.84 : 0.9, rate = 24000, gap = new Float32Array(Math.round(rate * 0.32));
    const pieces = [];
    for (const c of chunks(L.speakable(line))) { const a = await tts.generate(c, { voice: v, speed }); pieces.push(a.audio, gap); }
    const n = pieces.reduce((s, p) => s + p.length, 0), all = new Float32Array(n); let o = 0;
    for (const p of pieces) { all.set(p, o); o += p.length; }
    const tmp = file + ".wav";
    fs.writeFileSync(tmp, wav(all, rate));
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", tmp, "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "48k", file]);
    fs.unlinkSync(tmp); made++;
  }
}
// Manifest: which line hashes exist for each voice.
const manifest = { v: 1, voices: {} };
for (const v of VOICES) {
  const dir = path.join(OUT, v);
  if (fs.existsSync(dir)) manifest.voices[v] = fs.readdirSync(dir).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, 8)).sort();
}
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest));
const left = pick.reduce((s, v) => s + plan(v).filter((l) => !fs.existsSync(path.join(OUT, v, L.hash(l) + ".mp3"))).length, 0);
console.log(JSON.stringify({ made, left, stopped, secs: Math.round((Date.now() - T0) / 1000) }));
