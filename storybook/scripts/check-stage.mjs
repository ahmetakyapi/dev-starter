// The example stage in a real browser with a fake clock: a drawn preview must stay on
// screen however long it is left open, and after stepping to the next example.
// (2026-12-26: a timer that was never cleared covered every preview after 20 seconds.)
//
//   node scripts/check-stage.mjs [baseUrl]
import { chromium } from "playwright";
import { serveBuild } from "./serve-build.mjs";

const base = (process.argv[2] ?? (await serveBuild())).replace(/\/$/, "");
const browser = await chromium.launch(process.env.SB_CHROMIUM ? { executablePath: process.env.SB_CHROMIUM } : {});
let bad = 0;
for (const [gallery, width] of [["heroes", 1440], ["sections", 390], ["screens", 834]]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto(`${base}/iframe.html?id=${gallery}--overview&viewMode=story`);
  await page.locator("li h2 button").first().click();
  for (const when of ["open", "next"]) {
    if (when === "next") await page.getByRole("button", { name: "Sonraki Örnek" }).click();
    const drawn = page.locator('[aria-busy="false"] iframe');
    await drawn.waitFor({ timeout: 25_000 }).catch(() => undefined);
    const shown = await drawn.count();
    await page.clock.fastForward(120_000);
    await page.waitForTimeout(300);
    const covered = await page.getByRole("alert").count();
    if (!shown || covered) bad++;
    console.log(`${shown && !covered ? "✓" : "✗"} /${gallery} ${width} ${when}: ${shown ? "drawn" : "never drawn"}${covered ? ", covered by the error after two minutes" : ""}`);
  }
  await page.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
