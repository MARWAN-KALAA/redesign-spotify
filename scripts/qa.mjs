// Visual QA: real Playwright screenshots of the HOME screen.
// Usage: BASE=http://localhost:3220 node scripts/qa.mjs
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE || "http://localhost:3220";
const OUT = new URL("../../qa-light/", import.meta.url).pathname;

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

async function shot(name, width, height, act) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1400); // entrance + fonts
  if (act) await act(page);
  await page.screenshot({ path: `${OUT}${name}.png` });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  console.log(`${name}: overflowX=${overflow}px errors=${errors.length ? errors.join(" | ") : "none"}`);
  await page.close();
}

await shot("desktop-1440-home", 1440, 900);
await shot("desktop-1137-home", 1137, 800);
await shot("mobile-390-home", 390, 844);

// Interaction proof: click a different trending track, then pause.
await shot("desktop-1440-interaction", 1440, 900, async (page) => {
  await page.getByRole("button", { name: /Play 3AM Rewind/ }).click();
  await page.waitForTimeout(900);
  await page.locator("footer").getByRole("button", { name: "Pause", exact: true }).click();
  await page.waitForTimeout(400);
});

await browser.close();
console.log("done ->", OUT);
