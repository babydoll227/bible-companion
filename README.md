# The Bible Companion

A quiet, free place for when life feels heavy. By **Gwynn LLC** · support: gwynnllc@proton.me
Always free. No ads, no account, no payments. Saved verses, journal and progress stay on the device.

Future bundle ID: `com.gwynnllc.biblecompanion`

## What is in the app
Five tabs:
- **Home**: greeting by time of day, verse of the day on a twilight card, daily devotional (365, one per day: `DEV365` in `www/js/devotionals.js`, indexed by day of year on a non-leap calendar so Dec 25 is always index 358; falls back to the 14 in `DEV` in `www/js/data.js`), "How are you feeling?" chips plus free-text **Find Scripture**, and journeys with progress and journal prompts: **Peace in Chaos** (5 days), **Calm for anxious days**, **Comfort in grief**, **Hold on to hope** (7 days each, KJV).
- **Sleep**: bedtime wind-down and night verses (Ps 4:8, Ps 3:5, Prov 3:24 and more) on a twilight sky, read aloud in a natural voice with soft music, 15/30/45-minute timer (music fades out over the last minute).
- **Pray**: guided prayers for anxiety, grief, gratitude, strength and peace (read or listen), plus "your own prayer" saved to the journal.
- **Bible**: book/chapter reader, search, previous/next, Bible.com link. Text comes from YouVersion through the server proxy when a key is set, otherwise from the public-domain KJV or WEB via bible-api.com. Chapters read are cached for offline use.
- **More**: saved verses, journal with daily prompt, Appearance (Light, Dark, System), Voice (8 natural voices plus Device voice, each with Preview), the optional on-device voice for Bible chapters, Music (on/off, volume, soundscape), daily reminder (native app only, Capacitor Local Notifications), help with 988 and 911, privacy and terms, contact.

## Layout
```
www/                  static site (deploy this folder)
  index.html  privacy.html  404.html  manifest.json  sw.js  _headers  robots.txt
  css/ js/ img/ fonts/ icons/ screenshots/
  js/lines.js         the exact spoken lines (shared by the app and tools/gen-audio.mjs)
  js/premium.js       entitlements groundwork (PREMIUM_ENFORCED = false: everything unlocked)
  js/devotionals.js   DEV365, 365 daily devotionals
  audio/<voice>/*.mp3 pre-recorded natural-voice clips + audio/manifest.json
  music/*.m4a         original ambient loops (Gwynn LLC)
  vendor/kokoro.web.js  on-device voice engine, loaded only after the user downloads it
tools/                offline generators (not deployed): gen-audio.mjs (voices), gen-music.py (music)
review/               design screenshots (not deployed)
api/yv.js             Vercel Edge Function   -> GET /api/yv?bible=111&passage=JHN.3
functions/api/yv.js   Cloudflare Pages Function -> same route
vercel.json           Vercel settings + security headers (same values as www/_headers)
capacitor.config.json Capacitor (iOS/Android) wrapper, webDir = www
```

## localStorage keys (keep these when editing)
`favs`, `notes`, `prog` (journeys `pic`, `anx`, `grf`, `hop`), `ch:<id>:<USFM>.<chapter>` (cached chapters, including YouVersion entries from the earlier site), `theme`, `tr`, `remind`, `lastch`, `voice`, `music` ({on, vol, track}), `kokoro` ("on" once the on-device voice is downloaded), `welcomed`, `nvnote`, `kohint`.

## Deploy

No environment variables are needed for the natural voices or the music: both are static files.

### Vercel
1. Import the GitHub repo. Framework preset: **Other**. `vercel.json` already sets output directory `www`, no build and no install.
2. Optional: add env var `YOUVERSION_APP_KEY` (and `YOUVERSION_BIBLE_ID`, default 111) under Settings > Environment Variables, then redeploy.

### Cloudflare Pages
1. Create a Pages project from the GitHub repo. Build command: *(none)*. Build output directory: `www`. Root directory: `/`.
   Functions are picked up from `/functions` automatically. Add env var `SKIP_DEPENDENCY_INSTALL=1` so it does not install the Capacitor packages.
2. Optional: add `YOUVERSION_APP_KEY` as a Secret (and `YOUVERSION_BIBLE_ID`).

Without a key, `/api/yv` answers `{"configured":false}` and the app quietly uses KJV/WEB from bible-api.com. Before turning YouVersion on, confirm their developer terms allow use in a published store app and show each translation's copyright.

### After you pick a domain
- Add `Sitemap: https://YOUR-DOMAIN/sitemap.xml` to `www/robots.txt` and create `www/sitemap.xml` with `/` and `/privacy.html`.
- In the native app the page is not served from your domain, so set `CFG.PROXY` in `www/js/app.js` to `https://YOUR-DOMAIN/api/yv` if you want YouVersion there.

## Natural voices (free, no API, no per-use cost)
Voices come from the open-source **Kokoro-82M** model (Apache-2.0, `hexgrad/Kokoro-82M`). There is no server function and no key.

| Voice | Kokoro id | Description | Recorded |
|---|---|---|---|
| Heart (default) | `af_heart` | Warm, female, calm | everything: preview, verse cards / verse of the day, sleep wind-down, prayers, the 14 original devotionals, 26 journey days, DEV365 days 347-364 and 0-3 |
| Bella | `af_bella` | Bright, female, expressive | preview, sleep wind-down, guided prayers |
| Nicole | `af_nicole` | Soft, female, hushed | same |
| Sarah | `af_sarah` | Gentle, female, steady | same |
| Michael | `am_michael` | Warm, male, reassuring | same |
| Puck | `am_puck` | Friendly, male, conversational | same |
| Emma | `bf_emma` | Calm, female, British | same |
| George | `bm_george` | Deep, male, British storyteller | same |
| Device voice | - | the phone's built-in voice | - |

How a line is played: the recording in the chosen voice, else the on-device model (if downloaded), else Heart's recording, else the device voice.
- **Pre-recorded clips**: `www/audio/<voice>/<hash>.mp3` (mono, 48 kbps). The hash is FNV-1a of the line from `www/js/lines.js`.
  Regenerate after changing text: `cd tools && npm i && node gen-audio.mjs` (ffmpeg needed; `BUDGET=100` runs in resumable slices;
  `FULL=af_heart,am_michael` records everything for more voices; `DAILY=all` or `DAILY=0-30` records the 365 daily devotionals, about 135k characters per voice).
- **On-device voice for Bible chapters**: More > Natural voice for Bible chapters downloads kokoro-js (`www/vendor/kokoro.web.js`, 2 MB) plus the q8 model (about 92 MB from huggingface.co, ONNX Runtime WebAssembly from cdn.jsdelivr.net) once; the browser caches it. It runs on WebAssembly (WebGPU needs a 163-325 MB model, too big for phones). The CSP in `vercel.json` and `www/_headers` allows those hosts plus `'wasm-unsafe-eval'`.
- OpenAI's usage rules do not apply (no OpenAI). The voices are AI-generated, which More says next to the picker.

## Background music
Four original loops, synthesized from scratch by `tools/gen-music.py` (no samples, no third-party audio): **Twilight**, **Still Waters**, **Gentle Rain**, **Morning Light** (72 s seamless loops, AAC 48 kbps, about 440 KB each). **The music is original and owned outright by Gwynn LLC.**
On first open a short Welcome screen asks for one tap, which starts Twilight with a 3-second fade to 25% volume (browsers block sound before a tap). Later opens start the music on the first tap if it was left on. The note button in the top bar mutes and unmutes; More has the switch, volume and soundscape. Music ducks under the voice, follows the iPhone silent switch (Web Audio), and pauses when the app goes to the background.

## Premium groundwork (nothing locked)
`www/js/premium.js` has `PREMIUM_ENFORCED = false`. While false, `isPremium(feature)` returns true for every feature, the hidden paywall never renders, and there is no billing code (a `TODO(billing)` marks where RevenueCat or another SDK would go). Candidate features: `voices.extra` (voices other than Heart, Michael and Device), `sleep.long` (30/45-minute sleep sessions), `music.extra` (soundscapes other than Twilight), `audio.offline` (the on-device voice download). Never gated: Bible text, verse of the day, devotionals, prayers, journeys, journal, Heart/Michael/Device voices, Twilight.

## Native app (Capacitor)
```
npm install            # check for the newest Capacitor major first
npx cap add ios        # and/or: npx cap add android
npx cap sync
npx cap open ios
```
The daily reminder uses `@capacitor/local-notifications`; sharing and haptics use `@capacitor/share` and `@capacitor/haptics`.

## Releasing an update
Bump `V` in `www/sw.js` and the `?v=` numbers in `index.html` and `sw.js` so phones pick up the new files.
The service worker precaches the app shell, `devotionals.js`, the voice manifest and the Twilight loop. Other voice clips, soundscapes and the on-device voice engine are cached the first time they play (cache `bc-media-v1`, kept across releases).

## Credits
Featured verses: King James Version (public domain). WEB: public domain. Devotional, journey and prayer text © 2026 Gwynn LLC. Images were generated for this app. Font: Fraunces (SIL Open Font License, `www/fonts/OFL.txt`), used for Scripture text; everything else uses the system font. Voices: Kokoro-82M (Apache-2.0). On-device engine: kokoro-js and Transformers.js (Apache-2.0); see `www/vendor/README.txt` (its phonemizer is built on eSpeak NG, GPL-3.0, so review before shipping that part in a store build). Music © 2026 Gwynn LLC.
