import registry from "../../snippets/ui/registry.json";
import { createCopyCode, type CopyItem } from "./copy-code";

declare const __ICON_NAMES__: string[] | undefined;

export const { cleanSource, withImports, pageSource, withParts } = createCopyCode([...registry.items, ...registry.templateItems] as CopyItem[], typeof __ICON_NAMES__ === "undefined" ? [] : __ICON_NAMES__, registry.shadcnBase);

const pages = new Map<string, Promise<Record<string, string>>>();

/**
 * The example's own code, cut out of its story file at build time (scripts/story-code.mjs):
 * its data, icons and handlers included. The few that cannot stand alone fall back to `pageSource`.
 */
export async function exampleSource(code: string, story: { id?: string; componentId?: string; name?: string } | undefined): Promise<string> {
  const page = story?.componentId;
  if (page && story.id) {
    if (!pages.has(page)) pages.set(page, fetch(`/story-code/${page}.json`).then((res) => (res.ok ? res.json() : {}), () => ({})));
    const own = (await pages.get(page))?.[story.id];
    if (own) return withParts(own, page);
  }
  return withParts(pageSource(code, page, story?.name), page);
}
