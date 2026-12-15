#!/usr/bin/env bash
# Pull the web app (../bible-companion/www) into this Android project's www/, then let `npx cap sync android`
# copy it into the APK/AAB. Android-specific differences:
#  - privacy.html is kept from this repo (it carries the Android app ID and the PLANNED Premium/analytics sections).
#  - www/vendor/ (kokoro.web.js, the optional on-device voice engine) is NOT shipped: its phonemizer is built on
#    eSpeak NG (GPL-3.0). The app's on-device voice option is switched off in the copied app.js. The prerecorded
#    MP3 voices (www/audio) and the device voice (Android TTS via speechSynthesis) are unaffected.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC="${1:-../bible-companion/www}"
cp www/privacy.html /tmp/bc-android-privacy.html
rm -rf www && mkdir www
(cd "$SRC" && tar --exclude='./vendor' --exclude='./privacy.html' --exclude='.DS_Store' -cf - .) | tar -xf - -C www
cp /tmp/bc-android-privacy.html www/privacy.html
rm -rf www/vendor
# Turn off the on-device (eSpeak-based) voice engine in the Android copy only.
python3 - <<'PY'
import re, sys
p = "www/js/app.js"; s = open(p).read()
old = "function koSupported() { return "
if old not in s: sys.exit("sync-web: koSupported() not found, update scripts/sync-web.sh")
s = s.replace(old, "function koSupported() { return false && /* Android build: on-device engine not shipped (eSpeak NG is GPL-3.0) */ ", 1)
s = s.replace("This device can\\u2019t run the voice model. Chapters use the device voice.", "In this app, chapters use your phone\\u2019s voice. Daily verses, devotionals and prayers use the recorded voices.")
k = "function kokoroWanted() { return "
if k not in s: sys.exit("sync-web: kokoroWanted() not found, update scripts/sync-web.sh")
s = s.replace(k, "function kokoroWanted() { return false && ", 1)
open(p, "w").write(s)
PY
grep -q 'return false && ' www/js/app.js
echo "web assets synced from $SRC (vendor/ excluded, privacy.html kept)"
