// Play Store phone screenshots, 1080x1920 (360x640 CSS px @3x), from the Android copy of the web app.
// Run: (cd ../../www && python3 -m http.server 8091) then: node store/src/store-shots.mjs
import { chromium } from "/workspace/work/kokoro-gen/node_modules/playwright/index.mjs";
const BASE = process.env.BASE || "http://localhost:8091";
const OUT = new URL("../screenshots/", import.meta.url).pathname;
const P = process.env.HTTPS_PROXY || process.env.https_proxy; let proxy; if (P) { const u = new URL(P); proxy = { server: u.protocol + "//" + u.host, username: decodeURIComponent(u.username) || undefined, password: decodeURIComponent(u.password) || undefined, bypass: "localhost" }; }
const browser = await chromium.launch(proxy ? { proxy } : {});
const errors = [];
async function shot(name, tab, theme, fn) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, serviceWorkers: "block", colorScheme: theme, reducedMotion: "reduce" });
  await ctx.addInitScript((t) => { localStorage.setItem("theme", JSON.stringify(t)); localStorage.setItem("welcomed", "1"); }, theme);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(name + ": " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) errors.push(name + " console: " + m.text()); });
  await page.goto(BASE + "/" + (tab !== "home" ? "?tab=" + tab : ""), { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  if (fn) await fn(page);
  await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + name + ".png" });
  await ctx.close();
}
await shot("01-home", "home", "light");
await shot("02-devotional", "home", "light", async (p) => { await p.evaluate(() => { const d = document.querySelector(".devo"); scrollTo(0, d.getBoundingClientRect().top + scrollY - 110); }); });
await shot("03-sleep", "sleep", "light");
await shot("04-pray", "pray", "light");
await shot("05-bible", "bible", "light", async (p) => { await p.click('[data-open$=",23"]'); await p.waitForTimeout(3000); });
await shot("06-voices", "more", "light", async (p) => { await p.locator("#vhdr").scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 230)); });
await shot("07-home-dark", "home", "dark");
await browser.close();
console.log(JSON.stringify(errors));
