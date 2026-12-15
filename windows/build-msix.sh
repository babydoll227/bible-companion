#!/usr/bin/env bash
# Build The Bible Companion MSIX via the PWABuilder packaging service (works headless from Linux/macOS).
#
#   Test / sideload build (placeholder identity):
#     ./windows/build-msix.sh test
#
#   Microsoft Store build (values from Partner Center > Product management > Product identity):
#     ./windows/build-msix.sh store "<Package/Identity/Name>" "<Package/Identity/Publisher>" "<Package/Properties/PublisherDisplayName>"
#   e.g.
#     ./windows/build-msix.sh store "12345JordanAlex.TheBibleCompanion" "CN=1A2B3C4D-5E6F-7A8B-9C0D-1E2F3A4B5C6D" "Jordan Alex"
#
# Bump "version" in the JSON (x.y.z, revision must be 0) for every new Store upload.
set -euo pipefail
cd "$(dirname "$0")"
API="${PWABUILDER_MSIX_API:-https://pwabuilder-windows-docker.azurewebsites.net/msix/generatezip}"
MODE="${1:-test}"
mkdir -p out
if [ "$MODE" = "store" ]; then
  [ $# -eq 4 ] || { echo "usage: $0 store <IdentityName> <PublisherCN> <PublisherDisplayName>"; exit 1; }
  case "$3" in CN=*) ;; *) echo "Publisher must start with CN= (copy it exactly from Partner Center)"; exit 1;; esac
  python3 - "$2" "$3" "$4" <<'PY'
import json,sys
o=json.load(open("pwabuilder-options.store.json"))
o["packageId"],o["publisher"]["commonName"],o["publisher"]["displayName"]=sys.argv[1:4]
json.dump(o,open("out/options.store.resolved.json","w"),indent=2)
PY
  BODY=out/options.store.resolved.json; ZIP="out/BibleCompanion-store.zip"
else
  BODY=pwabuilder-options.test.json; ZIP="out/BibleCompanion-test.zip"
fi
echo "POST $API ($MODE)"
code=$(curl -sS -m 300 -X POST -H 'Content-Type: application/json' --data @"$BODY" -o "$ZIP" -w '%{http_code}' "$API")
[ "$code" = "200" ] || { echo "PWABuilder returned HTTP $code:"; cat "$ZIP"; exit 1; }
rm -rf "out/$MODE" && mkdir -p "out/$MODE" && (cd "out/$MODE" && unzip -q -o "../$(basename "$ZIP")" 2>/dev/null || true)
ls -la "out/$MODE"
echo "Store upload file: out/$MODE/The Bible Companion.msixbundle"
