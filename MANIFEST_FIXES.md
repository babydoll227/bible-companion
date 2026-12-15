# Manifest and service worker fixes for the Microsoft Store (PWABuilder)

Checked on 2026-12-14 against the live site https://bible-companion-nu.vercel.app/ (live `manifest.json` is byte-identical to `www/manifest.json` at commit 8af5630).

**2026-12-14 update:** applied to this repo's `www/` copy (manifest from the patch; the 7 icons regenerated in sage from the app icon instead of the old indigo art; `icon-96` added to the SW precache). `windows/manifest-fixes.patch` is kept for history, but its icons are the old indigo ones: use **`windows/web-manifest-fixes.patch`** for the live web repo (bible-companion at 731c902). Not deployed yet.

- Patch file: `windows/manifest-fixes.patch`. It is a `git diff --binary` against commit 8af5630, so it also adds the 7 new icon PNGs.
- If the redesign changed `manifest.json` or `sw.js` and `git apply` fails, use the list below and make the edits by hand. The icon PNGs are also in `windows/www-additions/icons/`.

```bash
git apply --check windows/manifest-fixes.patch && git apply windows/manifest-fixes.patch
# or by hand:
cp windows/www-additions/icons/icon-{48,72,96,128,144,256,384}.png www/icons/
```

After deploying, run the URL through https://www.pwabuilder.com/ to confirm it scores clean, then rebuild the MSIX (see `windows/README.md`).

## Audit result

| Requirement (PWABuilder / Store) | Live value | Status |
|---|---|---|
| `name` | The Bible Companion | OK |
| `short_name` | Bible Companion | OK. 15 characters, fits the Start menu and taskbar. |
| `id` | `/` | OK. **Never change it after the first Store release.** Edge uses it as the app's identity. |
| `start_url` / `scope` | `/` and `/` | OK |
| `display` | standalone | OK |
| `orientation` | **portrait** | **Fix: change to `any`.** On desktop a portrait lock makes no sense, and PWABuilder flags it. The Android app sets its own orientation in Capacitor, so this does not affect it. |
| `description` | "A quiet, **free** place…" | **Fix: remove "free".** Premium is planned. The new text is in the patch. |
| `categories` | lifestyle, books, education | **Fix: put `books` first.** It is the closest W3C category to Books & Reference, and there is no "reference" token. The real Store category is chosen in Partner Center. |
| Icons: 192, 512 `any`, 512 `maskable` | present | OK, but **add 48, 72, 96, 128, 144, 256, 384 and 1024** so Windows and Edge have sharp source sizes for taskbar, Start, jump-list and install dialogs. 1024 reuses the existing `/icons/store-icon-1024.png`. |
| Shortcut icons | 192 px, no `type` | **Fix: use a 96 px icon and add `"type": "image/png"`.** These show in the Windows jump list. |
| `screenshots` | 4 narrow at 780×1688, 1 wide at 1280×800 | OK for PWABuilder. **Retake all of them after the redesign.** Add a wide shot of 1920×1080 or larger. The Store listing screenshots are uploaded separately in Partner Center (see `store/MS_STORE_LISTING.md`). |
| `display_override` | none | **Add `["standalone","minimal-ui"]`.** PWABuilder recommends it. It is harmless, and `window-controls-overlay` was left out because it needs CSS work in the title-bar area. |
| `launch_handler` | none | **Add `{"client_mode":"focus-existing"}`.** Opening the app from Start then focuses the open window instead of starting a second one. |
| `edge_side_panel` | none | **Add `{"preferred_width":420}`.** This lets the app sit in the Edge sidebar, and PWABuilder lists it as a Windows enhancement. |
| `lang` / `dir` | en / ltr | OK |
| `prefer_related_applications` | false | OK. Once the Store listing is live you can add `related_applications: [{"platform":"windows","url":"https://apps.microsoft.com/detail/<StoreID>"}]`. |
| Manifest served | 200, `application/manifest+json`, `<link rel="manifest">` in index.html | OK |
| HTTPS | yes | OK |
| Service worker | `/sw.js`, registered on load, precaches the app shell, has a fetch handler, and falls back to cached `/index.html` when a navigation fails offline | OK. **This passes PWABuilder's offline check.** |
| Service worker change | – | **Precache `/icons/icon-96.png`** because the shortcuts now use it. **Bump `V`** (the patch sets `bc-v5-msstore`). Use the redesign's own version scheme if it has changed. |
| CSP / headers | `X-Frame-Options: DENY`, strict CSP | OK. The MSIX app runs the site in an Edge app window, not in an iframe, so these headers do not block it. |
| Privacy page | https://bible-companion-nu.vercel.app/privacy.html returns 200 today | OK. It is already deployed. Keep it at this URL after the redesign. |

## Exact `manifest.json` changes in the patch

```diff
- "description": "A quiet, free place for when life feels heavy. Verse of the day, daily devotional, journeys, sleep verses, guided prayer and the Bible.",
+ "description": "A quiet place for when life feels heavy. Verse of the day, daily devotional, journeys, sleep verses, guided prayer and the Bible. No ads, no account.",
  "display": "standalone",
+ "display_override": ["standalone", "minimal-ui"],
- "orientation": "portrait",
+ "orientation": "any",
- "categories": ["lifestyle", "books", "education"],
+ "categories": ["books", "education", "lifestyle"],
  "icons": [
+   {"src": "/icons/icon-48.png",  "sizes": "48x48",   "type": "image/png", "purpose": "any"},
+   {"src": "/icons/icon-72.png",  "sizes": "72x72",   "type": "image/png", "purpose": "any"},
+   {"src": "/icons/icon-96.png",  "sizes": "96x96",   "type": "image/png", "purpose": "any"},
+   {"src": "/icons/icon-128.png", "sizes": "128x128", "type": "image/png", "purpose": "any"},
+   {"src": "/icons/icon-144.png", "sizes": "144x144", "type": "image/png", "purpose": "any"},
    {"src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
+   {"src": "/icons/icon-256.png", "sizes": "256x256", "type": "image/png", "purpose": "any"},
+   {"src": "/icons/icon-384.png", "sizes": "384x384", "type": "image/png", "purpose": "any"},
    {"src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
+   {"src": "/icons/store-icon-1024.png", "sizes": "1024x1024", "type": "image/png", "purpose": "any"},
    {"src": "/icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
  ],
  shortcuts[*].icons:
-   [{"src": "/icons/icon-192.png", "sizes": "192x192"}]
+   [{"src": "/icons/icon-96.png", "sizes": "96x96", "type": "image/png"}]
+ "launch_handler": {"client_mode": "focus-existing"},
+ "edge_side_panel": {"preferred_width": 420}
```

`sw.js`: set `const V = "bc-v5-msstore";` and add `"/icons/icon-96.png"` to `FILES`.

## Windows tile and splash PNGs (from `store/icon-1024.png`)

PWABuilder builds every scaled MSIX image itself (Square44x44 at 16–256 targetsizes, Square150x150, Wide310x150, Square310x310, SmallTile 71, StoreLogo and SplashScreen at scales 100 to 400) from `baseImage`. These files are for Partner Center and for anyone who wants to hand-tune the package:

`store/windows-icons/`:
- `icon-44.png`, `icon-50.png`, `icon-71.png`, `icon-150.png`, `icon-256.png`, `icon-310.png`: square tiles and logos (44 = app list, 50 = StoreLogo 100%, 71 = small tile, 150 = medium tile, 310 = large tile)
- `StoreLogo-300.png`: the 300×300 "1:1 app tile icon" in Partner Center Store listing
- `Wide310x150.png`: wide tile. The icon sits on a top-to-bottom cream-to-lavender gradient that matches the icon's own background, so it has no visible box edge.
- `SplashScreen-620x300.png` and `SplashScreen-1240x600.png` (200% scale): same layout as the wide tile

`windows/www-additions/icons/icon-{48,72,96,128,144,256,384,1024}.png`: web manifest icons (the patch uses all but 1024, which already exists as `store-icon-1024.png`).
