// Visual QA v2: Home (Sunday featured + artists), Playlist, Now Playing
// at 1440x900, 1137x748, 390x844. Usage: BASE=http://localhost:3220 node scripts/qa-v2.mjs
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE || "http://localhost:3220";
const OUT = new URL("../../qa-light/", import.meta.url).pathname;
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

const SIZES = [
  ["1440", 1440, 900],
  ["1137", 1137, 748],
  ["390", 390, 844],
];

async function page(w, h) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  p.on("pageerror", (e) => console.log("PAGEERROR", String(e)));
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForTimeout(1300);
  return p;
}
async function shot(p, name) {
  await p.screenshot({ path: `${OUT}${name}.png` });
  const overflow = await p.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  console.log(`${name}: overflowX=${overflow}px`);
}

for (const [label, w, h] of SIZES) {
  // HOME top, Sunday in Agadir featured (polish checks 1-6)
  let p = await page(w, h);
  await p.getByRole("button", { name: /Play Sunday Tajine/ }).click();
  await p.waitForTimeout(700);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(300);
  await shot(p, `v2-home-${label}`);
  // HOME artists row (+ toast on desktop)
  await p.locator('section[aria-label="Popular artists"]').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(600);
  if (label === "1440") {
    await p.locator('section[aria-label="Popular artists"] button').first().click();
    await p.waitForTimeout(400);
    await shot(p, `v2-home-artists-toast-${label}`);
  } else {
    await shot(p, `v2-home-artists-${label}`);
  }
  await p.close();

  // PLAYLIST (Sunday)
  p = await page(w, h);
  await p.locator('section[aria-label="Mood playlists"] button', { hasText: "Sunday in Agadir" }).click();
  await p.waitForTimeout(800);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(300);
  await shot(p, `v2-playlist-${label}`);
  await p.close();

  // NOW PLAYING
  p = await page(w, h);
  await p.locator("footer").getByRole("button", { name: "Open now playing" }).click();
  await p.waitForTimeout(800);
  await shot(p, `v2-now-${label}`);
  await p.close();
}

await browser.close();
console.log("done ->", OUT);
