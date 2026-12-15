// Microsoft Store desktop screenshots, 1920x1080, from the live site (the Windows app is this site in an Edge app window).
import { chromium } from "/workspace/work/kokoro-gen/node_modules/playwright/index.mjs";
const BASE = process.env.BASE || "https://bible-companion-nu.vercel.app";
const OUT = new URL("../screenshots/", import.meta.url).pathname;
const P = process.env.HTTPS_PROXY || process.env.https_proxy; let proxy; if (P) { const u = new URL(P); proxy = { server: u.protocol + "//" + u.host, username: decodeURIComponent(u.username) || undefined, password: decodeURIComponent(u.password) || undefined, bypass: "localhost" }; }
const browser = await chromium.launch(proxy ? { proxy } : {});
const errors = [];
async function shot(name, tab, theme, fn) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, serviceWorkers: "block", colorScheme: theme, reducedMotion: "reduce" });
  await ctx.addInitScript((t) => { localStorage.setItem("theme", JSON.stringify(t)); localStorage.setItem("welcomed", "1"); }, theme);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(name + ": " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(name + " console: " + m.text()); });
  await page.goto(BASE + "/" + (tab !== "home" ? "?tab=" + tab : ""), { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  if (fn) await fn(page);
  await page.waitForTimeout(600);
  await page.screenshot({ path: OUT + name + ".png" });
  await ctx.close();
}
await shot("desktop-01-home", "home", "light");
await shot("desktop-02-devotional", "home", "light", async (p) => { await p.evaluate(() => { const d = document.querySelector(".devo"); scrollTo(0, d.getBoundingClientRect().top + scrollY - 110); }); });
await shot("desktop-03-sleep", "sleep", "light");
await shot("desktop-04-pray", "pray", "light");
await shot("desktop-05-bible", "bible", "light", async (p) => { await p.click('[data-open$=",23"]'); await p.waitForTimeout(3000); });
await shot("desktop-06-voices", "more", "light", async (p) => { await p.locator("#vhdr").scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 330)); });
await shot("desktop-07-home-dark", "home", "dark");
await browser.close();
console.log(JSON.stringify(errors));
