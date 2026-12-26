// Loads every *--docs page at 1440 and 390 px and fails when an example preview is
// narrower than the same story in story view or has content cut off by its clip box.
// Then clicks through the stories that keep their state with useLocalArgs.
//
//   node scripts/check-docs-previews.mjs [baseUrl] [--only=id,id] [--skip-previews] [--skip-clicks]
import { chromium } from "playwright";

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith("--")) ?? "http://localhost:6007").replace(/\/$/, "");
const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];
const WORKERS_PER_VIEWPORT = 2;
// The docs column is narrower than the story view, so responsive layouts legitimately
// shrink; a collapsed preview lands far below this.
const MIN_RATIO = 0.6;
const CLIP_TOLERANCE = 6;

const started = Date.now();
const index = await (await fetch(`${base}/index.json`)).json();
const pages = Object.values(index.entries)
  .filter((e) => e.type === "docs" && (!only || only.includes(e.id)))
  .map((e) => e.id);

const browser = await chromium.launch(process.env.SB_CHROMIUM ? { executablePath: process.env.SB_CHROMIUM } : {});

/** Switches the already booted preview to another entry and waits for it to render. */
async function show(page, storyId, viewMode) {
  const inPlace = page.evaluate(
    ([storyId, viewMode]) =>
      new Promise((resolve) => {
        const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
        const events = viewMode === "docs" ? ["docsRendered"] : ["storyRendered", "playFunctionThrewException"];
        const failures = ["storyThrewException", "storyErrored", "storyMissing"];
        let timer;
        const done = () => {
          clearTimeout(timer);
          [...events, ...failures].forEach((name) => channel.off(name, done));
          resolve();
        };
        [...events, ...failures].forEach((name) => channel.on(name, done));
        timer = setTimeout(done, 6000);
        channel.emit("setCurrentStory", { storyId, viewMode });
      }),
    [storyId, viewMode],
  );
  try {
    await inPlace;
  } catch {
    // The previous page navigated away on its own: boot a fresh preview instead.
    await boot(page, storyId, viewMode);
  }
}

async function boot(page, storyId, viewMode) {
  // Storybook may still be reloading itself (a story left mid play): retry once.
  const url = `${base}/iframe.html?id=${storyId}&viewMode=${viewMode}`;
  await page.goto(url).catch(async () => {
    await page.waitForLoadState("load");
    await page.goto(url);
  });
  await page.waitForFunction(
    (selector) => window.__STORYBOOK_ADDONS_CHANNEL__ && document.querySelector(selector),
    viewMode === "docs" ? ".sbdocs" : "#storybook-root > *",
    { timeout: 30_000 },
  );
}

/** Extent of what a reader actually sees: text, media and controls, not the wrappers. */
function measure(selector) {
  const PAINTED = "img,svg,canvas,video,input,textarea,select,button,table,progress,meter";
  const extent = (root, clipBox) => {
    let left = Infinity;
    let right = -Infinity;
    const cut = { x: 0, y: 0, what: "" };
    const box = clipBox?.getBoundingClientRect();
    // Intersects with every clipping ancestor below the preview box: content a component
    // scrolls or hides on purpose is not a defect of the preview.
    const clipped = (rect, el) => {
      const r = { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
      for (let p = el; p && p !== clipBox && p !== root.parentElement; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (s.overflowX === "visible" && s.overflowY === "visible") continue;
        const c = p.getBoundingClientRect();
        if (s.overflowX !== "visible") [r.left, r.right] = [Math.max(r.left, c.left), Math.min(r.right, c.right)];
        if (s.overflowY !== "visible") [r.top, r.bottom] = [Math.max(r.top, c.top), Math.min(r.bottom, c.bottom)];
      }
      return r;
    };
    const add = (rect, el, name) => {
      if (rect.width <= 2 || rect.height <= 2) return; // visually hidden inputs and labels
      const r = clipped(rect, el);
      if (r.right - r.left <= 2 || r.bottom - r.top <= 2) return;
      left = Math.min(left, r.left);
      right = Math.max(right, r.right);
      // Open dialogs live in the top layer: the preview box cannot clip them.
      if (!box || el.closest("[aria-hidden='true'],[inert],.sr-only,dialog")) return;
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
      const x = Math.max(r.right - box.right, box.left - r.left);
      const y = Math.max(r.bottom - box.bottom, box.top - r.top);
      if (x > cut.x || y > cut.y) Object.assign(cut, { x: Math.max(cut.x, x), y: Math.max(cut.y, y), what: name.slice(0, 40) });
    };
    for (const el of root.querySelectorAll("*")) {
      // Decorations (glows, watermarks) and screen reader copies are not content.
      if (!el.checkVisibility({ visibilityProperty: true }) || el.closest(".sr-only,[aria-hidden='true']")) continue;
      if (el.matches(PAINTED) && !el.parentElement.closest("svg")) add(el.getBoundingClientRect(), el, el.getAttribute("aria-label") || el.tagName);
      if (el.closest("svg")) continue;
      for (const node of el.childNodes) {
        if (node.nodeType !== 3 || !node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        add(range.getBoundingClientRect(), el, node.textContent.trim());
      }
      if (!el.firstElementChild && !el.textContent.trim()) {
        const s = getComputedStyle(el);
        if (s.backgroundColor !== "rgba(0, 0, 0, 0)" || s.backgroundImage !== "none" || s.borderTopWidth !== "0px")
          add(el.getBoundingClientRect(), el, el.tagName);
      }
    }
    return { width: right > left ? Math.round(right - left) : 0, cutX: Math.round(cut.x), cutY: Math.round(cut.y), what: cut.what };
  };
  return [...document.querySelectorAll(selector)]
    .filter((root) => root.getClientRects().length)
    .map((root) => {
      const frame = root.closest(".docs-story");
      const style = frame && getComputedStyle(frame);
      return {
        id: root.id.replace(/^story--/, "").replace(/(--primary)?-inner$/, ""),
        available: frame ? Math.round(frame.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)) : 0,
        ...extent(root, frame),
      };
    });
}

const settle = (page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 120));
  });

const failures = [];
const retried = new Set();
let checked = 0;

async function worker(viewport, queue, suspects) {
  const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
  const page = await context.newPage();
  await boot(page, queue[0] ?? pages[0], "docs");
  for (let id = queue.shift(); id; id = queue.shift()) {
    try {
      await show(page, id, "docs");
      // Off-screen examples are mounted lazily; print mounts them all.
      await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
      await page
        .waitForFunction(() => [...document.querySelectorAll('.docs-story [id$="-inner"]')].every((e) => e.childElementCount > 0), null, { timeout: 5000 })
        .catch(() => failures.push(`${viewport.width} ${id}: an example never rendered`));
      await settle(page);
      let measured = await page.evaluate(measure, '.docs-story [id$="-inner"]');
      // Streaming and timed examples start empty: give them one more second.
      if (measured.some((m) => m.width === 0)) {
        await page.waitForTimeout(1000);
        measured = await page.evaluate(measure, '.docs-story [id$="-inner"]');
      }
      for (const m of measured) {
        checked++;
        if (m.cutX > CLIP_TOLERANCE || m.cutY > CLIP_TOLERANCE)
          failures.push(`${viewport.width} ${id} :: ${m.id}: cut off by ${m.cutX}x${m.cutY}px ("${m.what}")`);
        if (m.width < m.available * MIN_RATIO) suspects.push({ page: id, ...m });
      }
    } catch (error) {
      // A page can reload itself once while the previous one is torn down: try it again.
      if (!retried.has(`${viewport.width} ${id}`)) {
        retried.add(`${viewport.width} ${id}`);
        queue.push(id);
        await boot(page, id, "docs").catch(() => {});
      } else failures.push(`${viewport.width} ${id}: ${error.message.split("\n")[0]}`);
    }
  }
  // Narrow previews are only a defect when the story itself is wider in story view.
  for (let s = suspects.shift(); s; s = suspects.shift()) {
    let story;
    try {
      // Docs do not run play functions; a played story would not be comparable.
      await page.evaluate(async (id) => {
        const story = await window.__STORYBOOK_PREVIEW__.storyStore.loadStory({ storyId: id });
        story.playFunction = undefined;
      }, s.id);
      await show(page, s.id, "story");
      await settle(page);
      [story] = await page.evaluate(measure, "#storybook-root");
    } catch (error) {
      failures.push(`${viewport.width} ${s.id} (story view): ${error.message.split("\n")[0]}`);
    }
    if (!story) continue;
    const expected = Math.min(story.width, s.available);
    if (s.width < expected * MIN_RATIO - 8)
      failures.push(`${viewport.width} ${s.page} :: ${s.id}: preview ${s.width}px, story view ${story.width}px (room ${s.available}px)`);
  }
  await context.close();
}

if (!args.includes("--skip-previews")) {
  await Promise.all(
    VIEWPORTS.flatMap((viewport) => {
      const queue = [...pages];
      const suspects = [];
      return Array.from({ length: WORKERS_PER_VIEWPORT }, () => worker(viewport, queue, suspects));
    }),
  );
  console.log(`previews: ${pages.length} docs pages x ${VIEWPORTS.length} widths, ${checked} previews measured`);
}

// ── Real clicks on the stories that hold state with useLocalArgs ────────────
const CLICKS = [
  {
    id: "dialog--default",
    run: async (page, root) => {
      await root.getByRole("button", { name: "Projeyi Sil" }).first().click();
      await page.getByRole("dialog").getByRole("button", { name: "Vazgeç" }).click();
      await page.getByRole("dialog").waitFor({ state: "hidden" });
    },
  },
  {
    id: "sheet--default",
    run: async (page, root) => {
      await root.getByRole("button", { name: "Filtreler" }).first().click();
      await page.getByRole("dialog").getByRole("button", { name: "Sonuçları Göster" }).click();
      await page.getByRole("dialog").waitFor({ state: "hidden" });
    },
  },
  {
    id: "segmented-control--small",
    run: async (page, root) => {
      const radio = root.getByRole("radio", { name: "Ay" }).first();
      await radio.click();
      await root.locator('[role="radio"][aria-checked="true"]', { hasText: "Ay" }).first().waitFor();
    },
  },
  {
    id: "notification-center--default",
    run: async (page, root) => {
      await root.getByRole("button", { name: "Bildirimler, 3 okunmamış" }).first().click();
      await page.getByRole("button", { name: "Tümünü Okundu Say" }).click();
      await root.getByRole("button", { name: "Bildirimler", exact: true }).first().waitFor();
    },
  },
  {
    id: "mention-textarea--filled",
    run: async (page, root) => {
      const field = root.getByLabel("Not").first();
      await field.click();
      await page.keyboard.press("End");
      await page.keyboard.type(" Tamam");
      await page.waitForFunction(() => [...document.querySelectorAll("textarea")].some((t) => t.value.endsWith(" Tamam")));
    },
  },
];

/** The error Storybook shows in place of a story, on the canvas or inside a docs block. */
const crashed = () =>
  /preview hooks can only be called|Rendered (fewer|more) hooks/.test(document.body.innerText) || document.body.classList.contains("sb-show-errordisplay")
    ? "story replaced by an error"
    : "";

if (!args.includes("--skip-clicks")) {
  let passed = 0;
  for (const viewMode of ["story", "docs"]) {
    for (const test of CLICKS) {
      const context = await browser.newContext({ viewport: VIEWPORTS[0], reducedMotion: "reduce" });
      const page = await context.newPage();
      page.setDefaultTimeout(5000);
      const id = viewMode === "docs" ? `${test.id.split("--")[0]}--docs` : test.id;
      try {
        await page.goto(`${base}/iframe.html?id=${id}&viewMode=${viewMode}`);
        const root = page.locator(viewMode === "docs" ? `[id="story--${test.id}-inner"], [id="story--${test.id}--primary-inner"]` : "#storybook-root");
        await root.first().locator("button, textarea").first().waitFor({ timeout: 30_000 });
        // The controls panel listens to this event: without it the two drift apart.
        await page.evaluate(() => {
          window.__argsUpdates = 0;
          window.__STORYBOOK_ADDONS_CHANNEL__.on("storyArgsUpdated", () => window.__argsUpdates++);
        });
        // Storybook drops the story context after the render settles; a visitor clicks later.
        await page.waitForTimeout(1500);
        await test.run(page, root);
        await page.waitForFunction(() => window.__argsUpdates > 0);
        // The hooks error lands one render after the click.
        await page.waitForTimeout(1000);
        const broken = await page.evaluate(crashed);
        if (broken) throw new Error(broken);
        passed++;
      } catch (error) {
        const broken = await page.evaluate(crashed).catch(() => "");
        failures.push(`click ${viewMode} ${test.id}: ${broken || error.message.split("\n")[0]}`);
      }
      await context.close();
    }
  }
  console.log(`clicks: ${passed}/${CLICKS.length * 2} passed`);
}

await browser.close();
failures.sort();
console.log(failures.join("\n"));
console.log(`${failures.length} failure(s) in ${Math.round((Date.now() - started) / 1000)}s against ${base}`);
process.exit(failures.length ? 1 : 0);
