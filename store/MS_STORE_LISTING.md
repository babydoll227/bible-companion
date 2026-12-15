# Microsoft Store listing: The Bible Companion

Developer: Jordan Alex (Gwynn LLC) · Package: MSIX built by PWABuilder (see `windows/README.md`) · Version 1.2.0.0
Support email: gwynnllc@proton.me · Website: https://bible-companion-nu.vercel.app/
Privacy policy URL: **https://bible-companion-nu.vercel.app/privacy.html** (already returns 200; keep it at this path after the redesign)

> Items marked **[PLANNED: PREMIUM]** / **[PLANNED: ANALYTICS]** are not in the code yet. They match the Play listing (`PLAY_LISTING.md`).
> The Windows app is the website running in an Edge app window, so it has exactly the web feature set. The daily reminder is **phone-only**: the web app says "Available in the iPhone and Android app", so it is left out of this description.

---

## Store listing (Partner Center > Store listings > English (United States))

**Product name** (reserved in Partner Center; must match the package DisplayName): `The Bible Companion`

**Short description** (shown at the top of the listing on Windows 11, 1,000 max):
```
Verse of the day, a devotional for every day of the year, guided prayers and calm sleep verses read aloud in natural voices with soft music. No ads, no account.
```

**Description** (10,000 max; adapted from Play, no "always free" claim):
```
When life feels heavy, The Bible Companion gives you a quiet place to stop, breathe and hear God's Word.

No account, no ads and no sign-up. Open the app and start reading.

HOME
• A verse of the day and a new devotional for every day of the year (365 in all), each with a reflection, a prayer and a question to sit with
• "How are you feeling?" Choose anxiety, stress, fear, grief, loneliness, anger, hope, peace or gratitude, or write it in your own words, and find Scripture that speaks to it
• Gentle journeys: Peace in Chaos, Calm for Anxious Days, Comfort in Grief and Hold On to Hope, with a reading and a journal prompt each day

SLEEP
• A bedtime wind-down with calming night verses, read aloud in a warm, natural voice
• Soft background music underneath, which fades out with the sleep timer
• Sleep timer: stop when finished, or after 15, 30 or 45 minutes

PRAY
• Guided prayers for anxiety, grief, gratitude, strength and peace
• Read along, or listen in a natural voice
• Write your own prayer and keep it in your journal

BIBLE
• Read any book and chapter of the King James Version or the World English Bible
• Search, and move chapter by chapter
• Chapters you open are saved for reading offline

LISTEN YOUR WAY
• Eight natural reading voices to choose from (or your computer's own voice), each with a preview
• Four original soundscapes (Twilight, Still Waters, Gentle Rain, Morning Light) with volume control, or turn music off with one click

MORE
• Saved verses and a private journal with a daily prompt
• A calm sage design with Light, Dark or System appearance
• Share a verse with someone who needs it

YOUR WORDS STAY YOURS
Your journal, prayers and saved verses are stored only on this device. We never see them.

IF YOU ARE STRUGGLING
The Bible Companion is a place for encouragement, not a replacement for professional care. If you are in crisis in the US, call or text 988, or call 911. The app keeps these numbers one tap away.

Scripture quotations are from the King James Version and the World English Bible, both in the public domain. Devotionals, journeys and prayers © Gwynn LLC.
```
When Premium ships, add one line such as "Optional Premium adds …" that names exactly what it unlocks, and update the "What's new" text.

**What's new in this version:** `First release on Windows: a calm sage design, a devotional for every day of the year, eight natural reading voices and soft background music.`

**Product features** (up to 20, 200 characters each):
- Verse of the day and a devotional for every day of the year (365)
- Eight natural reading voices, or your device voice
- Soft background music with four original soundscapes
- Find Scripture for how you feel
- Guided journeys with daily journal prompts
- Bedtime verses read aloud with a sleep timer
- Guided prayers to read or listen to
- KJV and World English Bible, readable offline once opened
- Private journal and saved verses, kept on your device
- Calm sage design with Light, Dark or System appearance

**Search terms** (up to 7): Bible, KJV, devotional, prayer, Scripture, verse of the day, Christian

**Copyright and trademark info:** `© 2026 Gwynn LLC`
**Additional license terms:** leave blank (the standard Store license applies). Terms of use are on the privacy page.
**Developed by:** `Gwynn LLC`

### Graphics
- **Screenshots (required, 1 minimum, up to 10, desktop):** PNG, **1366×768 or larger** (1920×1080 recommended; up to 3840×2160), under 50 MB each. Take them in the installed app window on Windows, or with a 1920×1080 browser viewport in app mode: Home, Sleep, Pray, Bible, plus the "How are you feeling?" screen. Add a caption for each (up to 200 characters). Ready to upload (1920×1080, taken from the live sage site with `store/src/ms-shots.mjs`): `screenshots/desktop-01-home.png` (caption: "A verse of the day on a calm sunrise card"), `desktop-02-devotional.png` ("A short devotional for every day of the year"), `desktop-03-sleep.png` ("Bedtime verses read aloud, with soft music and a sleep timer"), `desktop-04-pray.png` ("Guided prayers to read or listen to"), `desktop-05-bible.png` ("Read the KJV or World English Bible"), `desktop-06-voices.png` ("Choose from eight natural reading voices"), `desktop-07-home-dark.png` ("Light, Dark or System appearance").
- **Store logos:** the app's icons come from the package. Optionally upload the **1:1 app tile icon 300×300**: `store/windows-icons/StoreLogo-300.png` (sage, from the app icon; regenerate all tiles with `store/src/windows_icons.py`). Box art (1080×1080) and poster art (720×1080) are optional; Windows uses them in some featured placements.
- Trailers: optional, skip.

---

## Properties (Partner Center > Properties)

- **Category: Books & Reference** (no subcategory). Same reasoning as on Play: Bible apps are listed and browsed there.
- **Privacy policy URL:** https://bible-companion-nu.vercel.app/privacy.html. It is required because the app connects to the internet (Bible text from bible-api.com and the /api/yv proxy). [PLANNED] Once analytics and Premium ship, the policy's planned sections must be live first.
- **Website:** https://bible-companion-nu.vercel.app/
- **Support contact info:** gwynnllc@proton.me
- **Product declarations:** leave "accessibility guidelines" unchecked until tested. "Customers can install to alternate drives" and "OneDrive backup" can stay at their defaults.
- **System requirements:** none special. Minimum OS is Windows 10 2004 (build 19041), set by the package. Touch and keyboard both work.
- **Display mode:** desktop only (the package targets `Windows.Desktop`).

## Pricing and availability

- **Price: Free.** [PLANNED: PREMIUM] Premium would be in-app. Microsoft allows non-game apps to use their own or a third-party payment system instead of Store commerce. Check the current Microsoft Store Policies (section 10.8) before Premium ships on Windows, and update the description and the age-rating answer at the same time.
- **Markets:** all, or the same list as Play.
- **Visibility:** Public. You can start with "Private audience" for a test.

## Age ratings (IARC questionnaire in Partner Center)

Choose the category **Reference, News, or Educational**, and give the same answers as on Play:
- Violence, sexuality, profanity, drugs/alcohol/tobacco, gambling, horror/fear: **No**. Scripture is quoted as-is and nothing graphic is shown.
- Users interact or exchange content: **No**. Share only opens the Windows share or copy function.
- Shares location: **No**. Digital purchases: **No** today. [PLANNED: PREMIUM] Change it to Yes when Premium ships.
- Unrestricted web access: **No**. The app only fetches fixed Bible text sources.
- Suicide/self-harm mentions: the app only shows the 988 and 911 crisis lines as help resources. If asked, describe the content as supportive and educational, not depictive.
- Expected result: **Everyone / PEGI 3 / USK 0** (or the local equivalent). IARC reuses the same certificate if you enter the Play rating ID, which saves re-answering.

## Packages

Upload `windows/out/store/The Bible Companion.msixbundle`, built with the Partner Center identity (see `windows/README.md`). Device family: Desktop.
Submission notes for certification (optional): "Hosted PWA packaged with PWABuilder. No sign-in is required; all features are available without an account."

---

## Developer account: free INDIVIDUAL registration

1. Go to **https://storedeveloper.microsoft.com** and click **Get started for free**. It is the only entry point for the free flow; starting from Partner Center, Visual Studio or Xbox shows the old flow.
2. Choose **Individual developer**.
3. Sign in with a **personal Microsoft account** (outlook.com/hotmail or an MSA made with any email). Work (Entra ID) accounts are not allowed for individuals.
4. **Verify your identity** with a government-issued photo ID and a selfie, captured on a phone in good light with the original document. If you started on a PC, the page shows a QR code to finish on the phone.
5. Review the auto-filled profile and set the **publisher display name**. The store shows the individual's name unless you set something else here, and the name has to be unique in the Store.
6. Click **Go to Partner Center dashboard**, pick the same Microsoft account, and wait up to about 5 minutes for the **Apps and games** tile.
7. In **Apps and games > New product > MSIX or PWA app**, reserve the name **The Bible Companion**, then copy the 3 Product identity values into `windows/build-msix.sh store …`.

**Know before choosing Individual:**
- An Individual account **can never be converted to a Company account.** To publish as Gwynn LLC later, you would open a new Company account and the app would be a new listing with new reviews.
- Microsoft describes Individual as for apps *not* distributed "in relation to their business, trade, or profession". Company registration is **also free now** (since May 2026). It needs a D-U-N-S number or business documents plus a **work email on the company's domain**. A gwynnllc@proton.me-style address is not accepted without extra domain-ownership proof, which is why Individual was chosen for now. If Premium makes this clearly a business product, think about getting a domain and opening a Company account before the first public release.

Sources: https://learn.microsoft.com/en-us/windows/apps/publish/partner-center/open-a-developer-account (updated 2026-10-29), https://learn.microsoft.com/en-us/windows/apps/publish/whats-new-individual-developer, https://learn.microsoft.com/en-us/windows/apps/publish/prepare-developer-account
