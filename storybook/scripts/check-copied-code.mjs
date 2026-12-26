// Presses "Kodu Kopyala" on every docs page of the build and type checks what lands on
// the clipboard (scripts/verify-usages.mjs). A copy that starts with an import can still be
// broken: undeclared names, printed React objects, cut-off values. It can also compile here
// and not in a project: every import must be installed by a command shown with the code, on
// all examples of a page (public/story-code), not only the pressed ones.
//
//   node scripts/check-copied-code.mjs [baseUrl] [--only=id,id] [--per-page=6] [--shard=1/3] [--save=dir]
//
// Without a baseUrl it serves storybook-static itself.
import { mkdirSync, writeFileSync } from "node:fs";
import { importChecker, withParts } from "./shown-imports.mjs";
import { chromium } from "playwright";
import { compileTexts } from "../../scripts/verify-usages.mjs";
import { serveBuild } from "./serve-build.mjs";

const args = process.argv.slice(2);
const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const base = (args.find((a) => !a.startsWith("--")) ?? (await serveBuild())).replace(/\/$/, "");
const only = flag("only")?.split(",");
const perPage = Number(flag("per-page") ?? 6);
const [shard, shards] = (flag("shard") ?? "1/1").split("/").map(Number);

const { entries } = await (await fetch(`${base}/index.json`)).json();
const pages = Object.values(entries)
  .filter((e) => e.type === "docs" && /^(Bileşenler|Grafikler|Bloklar)\//.test(e.title) && (!only || only.includes(e.id.replace(/--docs$/, ""))))
  .map((e) => e.id)
  .filter((_, i) => i % shards === shard - 1);

const browser = await chromium.launch(process.env.SB_CHROMIUM ? { executablePath: process.env.SB_CHROMIUM } : {});
const texts = {};
const silent = [];
const empty = [];
let next = 0;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, reducedMotion: "reduce" });
    await page.addInitScript(() => {
      window.__copied = [];
      Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text) => void window.__copied.push(text) } });
    });
    while (next < pages.length) {
      const id = pages[next++];
      await page.goto(`${base}/iframe.html?viewMode=docs&id=${id}`);
      const copied = await page.evaluate(async (limit) => {
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const buttons = () => [...document.querySelectorAll("#panel-ornekler button, .sbdocs-content button")].filter((b) => b.textContent.trim() === "Kodu Kopyala" && b.offsetParent);
        for (let t = 0; t < 80 && !buttons().length; t++) await wait(100);
        dispatchEvent(new Event("beforeprint")); // mounts the examples further down
        await wait(700);
        for (const button of buttons().slice(0, limit)) {
          button.click();
          await wait(60);
          // Storybook hands out this word until the page's code file has arrived; on a slow
          // machine the press came first. Asks again for five seconds, then lets it fail.
          for (let t = 0; t < 25 && window.__copied.at(-1) === "Transforming..."; t++) {
            window.__copied.pop();
            await wait(200);
            button.click();
            await wait(60);
          }
        }
        await wait(100);
        const code = window.__copied;
        // The install box: its command must never be empty (a single tab once copied "").
        window.__copied = [];
        for (const button of document.querySelectorAll("button"))
          if (/Komutunu Kopyala$/.test(button.getAttribute("aria-label") ?? button.textContent.trim())) {
            button.click();
            await wait(30);
          }
        return { code, commands: window.__copied };
      }, perPage);
      if (!copied.commands.length || copied.commands.some((text) => !text.trim())) empty.push(id);
      if (!copied.code.length) silent.push(id);
      copied.code.forEach((text, i) => (texts[`${id.replace(/--docs$/, "")}__${i}`] = text));
    }
    await page.close();
  }),
);
await browser.close();

if (flag("save")) {
  mkdirSync(flag("save"), { recursive: true });
  for (const [name, text] of Object.entries(texts)) writeFileSync(`${flag("save")}/${name}.tsx`, text);
}
const uncovered = importChecker(base);
const unshipped = [];
for (const id of pages.map((page) => page.replace(/--docs$/, ""))) {
  const res = await fetch(`${base}/story-code/${id}.json`);
  if (!res.ok || !res.headers.get("content-type")?.includes("json")) continue;
  for (const [story, code] of Object.entries(await res.json())) unshipped.push(...(await uncovered(id, story, withParts(code, id))));
}
for (const [name, text] of Object.entries(texts)) {
  const [id, i] = name.split("__");
  unshipped.push(...(await uncovered(id, `copy ${i}`, text)));
}
for (const line of unshipped) console.log(line);
console.log(`${unshipped.length ? "✗" : "✓"} imports covered by the shown commands (${unshipped.length} missing)`);

const failed = compileTexts(texts);
for (const [name, problems] of Object.entries(failed)) console.log(`✗ ${name}\n    ${problems.slice(0, 4).join("\n    ")}`);
if (silent.length) console.log(`· no copy button: ${silent.join(", ")}`);
const total = Object.keys(texts).length;
const bad = Object.keys(failed).length;
console.log(`${bad || !total ? "✗" : "✓"} ${total - bad}/${total} copies compile (${pages.length} pages)`);
if (empty.length) console.log(`✗ install command missing or empty: ${empty.join(", ")}`);
process.exit(bad || !total || empty.length || unshipped.length ? 1 : 0);
