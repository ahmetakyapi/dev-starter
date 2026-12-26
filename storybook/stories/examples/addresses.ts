import { DUPLICATE_STORIES, EXAMPLES, exampleById, KINDS, storiesOf } from "./catalog.ts";

/**
 * Where the pages that became gallery examples live now. Used by the published
 * shell to forward old addresses (.storybook/pretty-url.js, embedded by
 * scripts/seo-head.mjs) and by links inside stories (_lib/href.ts).
 */
export type AddressMap = {
  /** Page names of the galleries: heroes, sections… */
  galleries: string[];
  /** Old page → gallery, or the example when the page held only one: /landing-hero → heroes, /inbox-page → screens?example=screen-inbox. */
  groups: Record<string, string>;
  /** Old story id → [gallery, example, state]; state is empty for the default story. */
  stories: Record<string, [string, string, string]>;
};

/** Pages of their own that an example only points at. */
const KEEP = new Set(["demo-app", "portal"]);

/** Old pages whose stories went to one gallery; the page itself opens that gallery. */
const PAGES: Record<string, string> = {
  "landing-hero": "heroes",
  "sample-heroes": "heroes",
  "landing-sections": "sections",
  "sample-sections": "sections",
  // The template part had a page of its own; it is the library component now.
  "empty-state-template": "empty-state",
};

export function addressMap(): AddressMap {
  const stories: AddressMap["stories"] = {};
  const groups: AddressMap["groups"] = {};
  for (const example of EXAMPLES) {
    const slug = KINDS[example.kind].slug;
    storiesOf(example).forEach(({ storyId }, i) => {
      const group = storyId.split("--")[0];
      if (KEEP.has(group)) return;
      if (!stories[storyId] || i === 0) stories[storyId] = [slug, example.id, i ? storyId : ""];
      const own = `${slug}?example=${example.id}`;
      groups[group] = !groups[group] || groups[group] === own ? own : slug;
    });
  }
  for (const [storyId, id] of Object.entries(DUPLICATE_STORIES)) stories[storyId] = [KINDS[exampleById(id)!.kind].slug, id, ""];
  Object.assign(groups, PAGES);
  return { galleries: Object.values(KINDS).map((kind) => kind.slug), groups, stories };
}
