/* The Bible Companion — entitlements groundwork. Gwynn LLC.
   NOTHING IS LOCKED TODAY. While PREMIUM_ENFORCED is false, isPremium() returns true for every feature, the
   paywall never shows, and no purchase code exists. Users see no difference.

   Free forever, never gated (do not add these to PREMIUM_FEATURES):
     the Bible text, Verse of the Day, devotionals, prayers, journeys, journal, the default voices
     (Heart and Michael), the device voice, and the Twilight music. */
(function (root) {
  "use strict";
  var PREMIUM_ENFORCED = false;

  /* Candidate Premium features (only consulted once PREMIUM_ENFORCED is true). */
  var PREMIUM_FEATURES = {
    "voices.extra": "Natural voices beyond the default Heart and Michael",
    "sleep.long": "Longer sleep sessions and stories (30 and 45 minute timers)",
    "music.extra": "Music soundscapes other than Twilight",
    "audio.offline": "Offline audio: the on-device natural voice download"
  };
  var FREE_VOICES = ["af_heart", "am_michael", "device"];
  var FREE_TRACKS = ["twilight"];

  /* TODO(billing): when Premium launches, wire the store SDK here (for example RevenueCat Purchases for
     Capacitor on iOS/Android, plus a web checkout). It should set ENT.active from the user's entitlement and
     call ENT.onChange listeners. No SDK, prices, trials or purchase calls are included yet. */
  var ENT = { active: false, listeners: [], onChange: function (fn) { this.listeners.push(fn); } };

  /* True when the user may use the feature. Always true while PREMIUM_ENFORCED is false. */
  function isPremium(feature) {
    if (!PREMIUM_ENFORCED) return true;
    if (!PREMIUM_FEATURES[feature]) return true;      /* anything not listed is free */
    return !!ENT.active;
  }
  function voiceAllowed(id) { return FREE_VOICES.indexOf(id) > -1 || isPremium("voices.extra"); }
  function trackAllowed(id) { return FREE_TRACKS.indexOf(id) > -1 || isPremium("music.extra"); }

  /* Hidden paywall. Never renders while PREMIUM_ENFORCED is false. Deliberately unstyled and copy-free. */
  function showPaywall(feature) {
    if (!PREMIUM_ENFORCED) return false;
    var el = document.getElementById("paywall");
    if (!el) {
      el = document.createElement("div");
      el.id = "paywall"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.hidden = true;
      el.innerHTML = '<p data-feature></p><button type="button" data-paywall-close>Close</button>';
      el.addEventListener("click", function (e) { if (e.target.closest("[data-paywall-close]")) el.hidden = true; });
      document.body.appendChild(el);
    }
    el.querySelector("[data-feature]").textContent = PREMIUM_FEATURES[feature] || "";
    el.hidden = false;
    return true;
  }

  root.PREMIUM = { PREMIUM_ENFORCED: PREMIUM_ENFORCED, FEATURES: PREMIUM_FEATURES, FREE_VOICES: FREE_VOICES, FREE_TRACKS: FREE_TRACKS,
    isPremium: isPremium, voiceAllowed: voiceAllowed, trackAllowed: trackAllowed, showPaywall: showPaywall, ENT: ENT };
  root.isPremium = isPremium;
})(window);
