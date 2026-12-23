import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const label = process.argv[2] || "before";
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
await ctx.addInitScript(() => { try { localStorage.setItem("pyrlyn-theme", "dark"); } catch {} });
const p = await ctx.newPage();
await p.goto("http://localhost:4321/", { waitUntil: "networkidle" });
await p.addStyleTag({ content: "astro-dev-toolbar,[data-astro-dev-toolbar]{display:none!important}" });
const cat = p.locator("#catalog, [id='catalog'], section.catalog, #cat-ai").first();
await p.evaluate(() => { const e = document.querySelector("#catalog") || document.querySelector("[aria-label='Product categories']")?.closest("section"); if (e) e.scrollIntoView({block:"start"}); });
await p.waitForTimeout(800);
const box = await p.locator("#catalog").boundingBox().catch(()=>null) 
  || await p.locator("section").filter({ hasText: "AI & agents" }).first().boundingBox();
if (box) await p.screenshot({ path: `catalog-${label}.png`, clip: { x: Math.max(0,box.x-16), y: Math.max(0,box.y-16), width: Math.min(1408, box.width+32), height: Math.min(1400, box.height+32) } });
else await p.screenshot({ path: `catalog-${label}-full.png`, fullPage: true });
await p.screenshot({ path: `home-${label}.png`, fullPage: false });
await b.close();
console.log("done", label);
