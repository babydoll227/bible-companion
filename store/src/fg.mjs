import { chromium } from "/workspace/work/kokoro-gen/node_modules/playwright/index.mjs";
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 500 } });
await p.goto("file://" + new URL("feature-graphic.html", import.meta.url).pathname); await p.waitForTimeout(500);
await p.screenshot({ path: new URL("../feature-graphic-1024x500.png", import.meta.url).pathname }); await b.close();
