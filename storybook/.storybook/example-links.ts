/**
 * Examples link to the pages of an imagined app ("/siparisler"). In the catalog those
 * addresses do not exist: a press led to an empty frame, or did nothing at all. The link
 * stays as it is written, because that is the code people copy; a short note says where
 * it leads. An example that handles its own link (the screen changes) gets no note.
 */
const OWN = /^\/(iframe\.html|index\.html|assets\/|r\/|thumbs\/|llms|[^/]*\.(png|jpe?g|svg|webp|pdf|csv|json|txt)$)/;

/** The app address a link leads to, or null when the catalog or the browser can open it. */
export function appAddress(link: { href: string | null; target?: string | null; download?: boolean }): string | null {
  const { href, target, download } = link;
  if (!href || download || (target && target !== "_self")) return null;
  // In a frame "/" would load the catalog inside itself.
  if (href === "/") return href;
  // `/?path=…` is the catalog itself; `//host` is another site.
  if (!/^\/[^/?]/.test(href) || OWN.test(href)) return null;
  return href;
}

/** A `#place` link whose place is not on this page: an example shows one part of a page. */
export function missingPlace(href: string | null, has: (id: string) => boolean): string | null {
  if (!href?.startsWith("#") || href === "#top") return null;
  return href === "#" || !has(decodeURIComponent(href.slice(1))) ? href : null;
}

/** A link to the very section it stands in (a plan's button before the sign-up page exists) goes nowhere either. */
export const ownSection = (link: Element): string | null => {
  const href = link.getAttribute("href");
  return href && /^#./.test(href) && link.closest(`[id="${CSS.escape(decodeURIComponent(href.slice(1)))}"]`) ? "#" : null;
};

type Kind = "link" | "form";
const says = (address: string, kind: Kind): [string, string, string] =>
  kind === "form" ? ["Projende bu form ", address, " adresine gönderilir."] :
  address === "/" ? ["Projende ana sayfanı açar.", "", ""] :
  address === "#" ? ["Projende kendi sayfana bağlanır.", "", ""] : ["Projende ", address, address.startsWith("#") ? " bölümüne iner." : " sayfasını açar."];

let note: HTMLElement | null = null;
let timer = 0;

function show(address: string, kind: Kind = "link") {
  note?.remove();
  window.clearTimeout(timer);
  const box = document.createElement("div");
  box.setAttribute("role", "status");
  box.className = "ds-link-note";
  const [before, name, after] = says(address, kind);
  const code = document.createElement("code");
  code.textContent = name;
  box.append(before, ...(name ? [code, after] : []));
  document.body.append(box);
  note = box;
  timer = window.setTimeout(() => {
    box.remove();
    note = null;
  }, 3200);
}

/** Dialogs and text of the example around a link: did the press change anything? */
const look = (link: Element) => `${document.querySelectorAll("dialog[open], [role=dialog]").length}|${(link.closest<HTMLElement>(".docs-story") ?? document.body).innerText}`;

export function watchExampleLinks() {
  // A form without a handler loads its address: the frame, or the whole catalog page, was replaced.
  window.addEventListener("submit", (event) => {
    const form = event.target as HTMLFormElement;
    const address = form.getAttribute("action");
    if (event.defaultPrevented || form.method === "dialog" || !address || /^javascript:/.test(address)) return;
    event.preventDefault();
    show(address, "form");
  });
  // Read before the example's own handler runs: React draws the result before the event gets to us.
  let before = "";
  window.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest?.("a[href]");
    if (link) before = look(link);
  }, true);
  window.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest?.("a[href]");
    // The page already open has nowhere to go.
    if (!link || link.matches('[aria-current]:not([aria-current="false"])')) return;
    const address = ownSection(link) ?? missingPlace(link.getAttribute("href"), (id) => !!document.getElementById(id)) ?? appAddress({ href: link.getAttribute("href"), target: link.getAttribute("target"), download: link.hasAttribute("download") });
    // The router stand-in prevents the jump inside the page too: do what the real link does.
    const id = decodeURIComponent(/^#(.+)/.exec(link.getAttribute("href") ?? "")?.[1] ?? "");
    const place = address || link.getAttribute("target") ? null : id === "top" ? document.documentElement : document.getElementById(id);
    if (place) {
      // Storybook's `<base target="_parent">` sends a bare "#place" to the window around the frame:
      // the visitor was thrown out of the catalog. The jump stays inside this page.
      event.preventDefault();
      const from = window.scrollY;
      const was = before;
      window.setTimeout(() => {
        if (window.scrollY !== from || look(link) !== was) return; // The example went there itself.
        place.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }, 60);
    }
    if (!address) return;
    if (!event.defaultPrevented) {
      event.preventDefault();
      show(address);
      return;
    }
    // The router stand-in and an example's own handler both prevent the default: tell them
    // apart by the result. Only this example counts: the rest of a docs page may still be loading.
    const was = before;
    window.setTimeout(() => {
      if (link.isConnected && look(link) === was) show(address);
    }, 250);
  });
}
