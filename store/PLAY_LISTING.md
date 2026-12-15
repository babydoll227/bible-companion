# Google Play listing: The Bible Companion

Publisher: **Gwynn LLC** · Package: `com.gwynnllc.biblecompanion` · Version 1.1.0 (versionCode 1)
Support email: gwynnllc@proton.me · Privacy policy URL: `https://YOUR-DOMAIN/privacy.html` (host `store/privacy-policy.html`, already copied to `www/privacy.html`)

> Sections marked **[PLANNED: PREMIUM]** or **[PLANNED: ANALYTICS]** describe features that are not in the code yet
> (Google Play Billing via RevenueCat, and anonymous Mixpanel analytics). Delete them if the plan changes,
> and delete the matching `<!-- PLANNED-... -->` blocks in `privacy-policy.html` at the same time.
> Play lets you declare data an app does not collect yet, but never the other way round: do not ship
> analytics or billing before these answers are live.

---

## Store listing

**App name** (30 max): `The Bible Companion` (19)

**Short description** (80 max):
`Verse of the day, Scripture for how you feel, prayers and calm sleep verses.` (76)

**Full description** (4,000 max, ~1,750 used):

```
When life feels heavy, The Bible Companion gives you a quiet place to stop, breathe and hear God's Word.

No account, no ads and no sign-up. Open the app and start reading.

HOME
• A verse of the day and a short daily devotional
• "How are you feeling?" Choose anxiety, stress, fear, grief, loneliness, anger, hope, peace or gratitude, or write it in your own words, and find Scripture that speaks to it
• Gentle journeys: Peace in Chaos, Calm for Anxious Days, Comfort in Grief and Hold On to Hope, with a reading and a journal prompt each day

SLEEP
• A bedtime wind-down with calming night verses, read aloud
• Sleep timer: stop when finished, or after 15, 30 or 45 minutes

PRAY
• Guided prayers for anxiety, grief, gratitude, strength and peace
• Read along or listen
• Write your own prayer and keep it in your journal

BIBLE
• Read any book and chapter of the King James Version or the World English Bible
• Search, and move chapter by chapter
• Chapters you open are saved for reading offline

MORE
• Saved verses and a private journal with a daily prompt
• An optional daily reminder at the time you choose
• Light, dark or automatic appearance
• Share a verse with someone who needs it

YOUR WORDS STAY YOURS
Your journal, prayers and saved verses are stored only on your phone. We never see them.

IF YOU ARE STRUGGLING
The Bible Companion is a place for encouragement, not a replacement for professional care. If you are in crisis in the US, call or text 988, or call 911. The app keeps these numbers one tap away.

Scripture quotations are from the King James Version and the World English Bible, both in the public domain. Devotionals, journeys and prayers © Gwynn LLC.
```

(Kept "no ads, no account" but deliberately **not** "always free", because a Premium tier is planned. When Premium ships, add one line such as "Optional Premium adds …" describing exactly what it unlocks.)

**App category: Books & Reference.**
Why: the app's core is reading Scripture, and the established Bible apps (for example YouVersion's Bible App) are listed under Books & Reference, so that is where people browse for a Bible app and where this one is compared with its real peers. Lifestyle would fit the devotional and sleep parts but buries the app among horoscope, fashion and home apps and suggests a weaker match to "Bible" searches. Tags to pick in Store settings: Bible, Religion, Devotional/Prayer (whatever the closest available tags are).

**Contains ads:** No
**In-app purchases:** **Yes** [PLANNED: PREMIUM] (left on deliberately: it shows "In-app purchases" on the listing. Turn it off if Premium is dropped.)
**Price:** Free

**Graphics** (in `store/`):
- App icon 512×512: `play-icon-512.png` (32-bit PNG, no transparency needed; Play applies the rounded mask)
- Feature graphic 1024×500: `feature-graphic-1024x500.png`
- Phone screenshots 1080×1920 (9:16): `screenshots/01-home.png`, `02-sleep.png`, `03-pray.png`, `04-bible.png` (from the current web app; redo after the redesign. Play needs 2 to 8 phone screenshots. Tablets: optional, but 7"/10" screenshots are needed to be featured for tablets.)

---

## App content (Policy > App content)

| Item | Answer |
|---|---|
| Privacy policy | URL of the hosted `privacy.html` |
| Ads | No ads |
| App access | All functionality is available without special access (no login). [PLANNED: PREMIUM] Premium content is unlocked by purchase only, which does not need reviewer credentials. |
| Content rating | IARC questionnaire, see below |
| Target audience | 13–15, 16–17 and 18+ (do **not** select under-13 age groups: that puts the app under the Families policy and limits which analytics/billing SDKs it may use). "Appeals to children": No. |
| News app | No |
| Government app | No |
| Financial features | None |
| Health apps declaration | Not a health app: no health or medical features. (It links to the 988 crisis line, which is a referral, not a health feature.) |
| Data safety | See below |
| Advertising ID | Not used. Answer "No". Neither Capacitor nor the planned Mixpanel/RevenueCat setup needs it; if a future SDK adds `com.google.android.gms.permission.AD_ID`, change this. |
| Permissions | INTERNET, POST_NOTIFICATIONS (daily reminder, asked only when turned on), RECEIVE_BOOT_COMPLETED and WAKE_LOCK (restore the reminder after reboot), VIBRATE (haptics). No exact alarms, no location, no foreground service, no sensitive permissions needing a declaration. [PLANNED: PREMIUM] RevenueCat/Play Billing will add `com.android.vending.BILLING`. |

### Content rating notes (IARC questionnaire)
Category: **Reference, News, or Educational**. Answers:
- Violence, sexuality, profanity, drugs/alcohol/tobacco, gambling, horror/fear: **No**. (Scripture text is quoted as-is; nothing graphic is depicted.)
- Users interact or exchange content with each other: **No** (Share only opens the phone's own share sheet).
- Shares the user's location: **No**. Allows purchases of digital goods: **Yes** [PLANNED: PREMIUM] (answer No if Premium is dropped).
- Unrestricted internet / web browser: **No** (fixed Bible text sources only).
- Mentions suicide/self-harm: the app only shows crisis-line numbers (988/911) as help resources; no depiction. If the questionnaire asks, answer that the content is supportive/educational, not depictive.
Expected result: **Everyone / PEGI 3 / USK 0** or similar.

---

## Data safety form

### What the code does today (checked in `www/js/app.js`, `www/sw.js`, `capacitor.config.json`, Android manifest)
- No analytics, ads, crash reporting or tracking SDK; no account; no Advertising ID.
- `localStorage` only (`favs`, `notes`, `prog`, `ch:*`, `theme`, `tr`, `remind`, `lastch`, plus `sessionStorage` `yv`): stays on the device.
- Network calls: Bible chapter text from `bible-api.com` (KJV/WEB) and optionally the app's own `/api/yv` proxy or YouVersion; requests carry only a passage reference such as `JHN.3`. An outbound link to bible.com opens in the browser. Bundled audio files are local; an on-device voice model may be downloaded (a plain file download, no user data).
- Read-aloud uses bundled audio or the device's own text-to-speech. Reminders are local notifications.
- Android Auto Backup (`allowBackup=true`) may include app data in the user's own Google backup. Data in the user's own Android backup is generally not treated as developer-collected; confirm against Play's Data safety help if unsure.

**So, without the planned features, the honest answer is: "Does your app collect or share any of the required user data types?" → No.**

### Answers to submit, including the planned features

**Does your app collect or share any of the required user data types?** Yes [PLANNED] (would be "No" without them)
**Is all user data collected by your app encrypted in transit?** Yes (HTTPS only)
**Do you provide a way for users to request that their data is deleted?** Yes: by email to gwynnllc@proton.me (no account exists, so there is no in-app deletion; Play requires a web link only for apps with accounts).

| Data type | Collected | Shared | Ephemeral | Required/optional | Purpose | Tag |
|---|---|---|---|---|---|---|
| App activity > **App interactions** (screens/features used, onboarding steps, paywall shown) | Yes | No (Mixpanel is a service provider) | No | Required (or Optional if you add an in-app opt-out switch, which I recommend) | Analytics | [PLANNED: ANALYTICS] |
| Device or other IDs (random Mixpanel distinct ID; RevenueCat anonymous app user ID) | Yes | No | No | Required | Analytics; App functionality | [PLANNED: ANALYTICS] [PLANNED: PREMIUM] |
| Financial info > **Purchase history** (product, dates, price, store transaction token, via RevenueCat) | Yes | No (RevenueCat is a service provider; Google Play is the payment processor) | No | Optional (only if the user buys) | App functionality (entitlement/restore); Analytics (conversion) | [PLANNED: PREMIUM] |
| App info and performance > Diagnostics | No (unless a crash reporter is added later) | – | – | – | – | |
| Location | No. **Configure Mixpanel to not store city/IP-based geolocation** (`ip: false` / disable geolocation in project settings). Otherwise you must declare Approximate location. | | | | | [PLANNED: ANALYTICS] |
| Personal info, messages, photos, contacts, health, calendar, web history, files | No | | | | | |

Notes for the form:
- Payment info (card numbers) is handled entirely by Google Play Billing and is **not** declared by the developer. Purchase history recorded by RevenueCat **is** declared.
- "Shared" means transferred to a third party for its own use; data sent to Mixpanel and RevenueCat under a processor agreement counts as **collected, not shared** (Play's service-provider exception). Sign their DPAs.
- Keep the data anonymous: never send a name or email to Mixpanel or RevenueCat (use their anonymous IDs).
- Journal entries, prayers and saved verses are never sent anywhere: keep it that way when adding analytics (no free-text in event properties).

---

## Release checklist (what still has to be done in Play Console)
1. Upload `release/the-bible-companion-1.1.0-api36.aab` (see main report on the target-API rule). Enroll in Play App Signing (default).
2. Fill App content items above, the store listing, and countries.
3. Testing track per account type (see report): a personal account needs a closed test with 12 testers for 14 days first; an organization account (Gwynn LLC with a D-U-N-S number) does not.
