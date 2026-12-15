# The Bible Companion

A quiet, free place for when life feels heavy. By **Gwynn LLC** · support: gwynnllc@proton.me
Always free. No ads, no account, no payments. Saved verses, journal and progress stay on the device.

Future bundle ID: `com.gwynnllc.biblecompanion`

## What is in the app
Five tabs:
- **Home**: greeting by time of day, verse of the day, daily devotional (14 rotating, `DEV` in `www/js/data.js`), "How are you feeling?" chips plus free-text **Find Scripture**, and journeys with progress and journal prompts: **Peace in Chaos** (5 days), **Calm for anxious days**, **Comfort in grief**, **Hold on to hope** (7 days each, KJV).
- **Sleep**: bedtime wind-down and night verses (Ps 4:8, Ps 3:5, Prov 3:24 and more), read aloud with the device voice, 15/30/45-minute timer.
- **Pray**: guided prayers for anxiety, grief, gratitude, strength and peace (read or listen), plus "your own prayer" saved to the journal.
- **Bible**: book/chapter reader, search, previous/next, Bible.com link. Text comes from YouVersion through the server proxy when a key is set, otherwise from the public-domain KJV or WEB via bible-api.com. Chapters read are cached for offline use.
- **More**: saved verses, journal with daily prompt, daily reminder (native app only, Capacitor Local Notifications), appearance (auto/light/dark), help with 988 and 911, privacy and terms, contact.

## Layout
```
www/                  static site (deploy this folder)
  index.html  privacy.html  404.html  manifest.json  sw.js  _headers  robots.txt
  css/ js/ img/ fonts/ icons/ screenshots/
api/yv.js             Vercel Edge Function   -> GET /api/yv?bible=111&passage=JHN.3
functions/api/yv.js   Cloudflare Pages Function -> same route
vercel.json           Vercel settings + security headers (same values as www/_headers)
capacitor.config.json Capacitor (iOS/Android) wrapper, webDir = www
```

## localStorage keys (keep these when editing)
`favs`, `notes`, `prog` (journeys `pic`, `anx`, `grf`, `hop`), `ch:<id>:<USFM>.<chapter>` (cached chapters, including YouVersion entries from the earlier site), `theme`, `tr`, `remind`, `lastch`.

## Deploy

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

## Credits
Featured verses: King James Version (public domain). WEB: public domain. Devotional, journey and prayer text © 2026 Gwynn LLC. Images were generated for this app. Font: Fraunces (SIL Open Font License, `www/fonts/OFL.txt`).

## Android release (Google Play)
The Android project is in `android/` (Capacitor 7). `www/` here is a copy of the web app (`../bible-companion/www`), pulled in by `scripts/sync-web.sh`, which keeps this repo's Android `privacy.html`, leaves out `www/vendor/` (the optional on-device voice engine; its phonemizer is built on eSpeak NG, GPL-3.0) and switches that option off in the copied `app.js`. Prerecorded voices, the device voice and music are unaffected. Then `npx cap sync android` copies `www/` into the app.
```
./scripts/sync-web.sh
npm install
npx cap sync android
cd android
./gradlew bundleRelease -PplayTargetSdk=36   # signed AAB -> app/build/outputs/bundle/release/app-release.aab
./gradlew assembleRelease -PplayTargetSdk=36 # signed APK for sideloading tests
```
- Needs JDK 21 and the Android SDK (platform 36 and 35, build-tools 34/35). `android/local.properties` holds `sdk.dir`.
- Signing: `keystore/upload.jks` + `keystore/README-secret.txt` (both git-ignored, keep backups). Without them the release build is unsigned.
- Version: `versionCode`/`versionName` in `android/app/build.gradle`. Bump `versionCode` for every upload.
- Icon and splash sources are in `assets/` (sage since 1.2.0). Regenerate with `python3 store/src/icon_art.py` then `python3 store/src/android_res.py` (offline) or `npx @capacitor/assets generate --android`.
- Store listing, Data safety answers, screenshots and the feature graphic are in `store/`. `store/privacy-policy.html` = `www/privacy.html`.
