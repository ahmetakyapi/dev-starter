let index: Promise<{ entries: Record<string, unknown> }> | undefined;

/** `index.json` once for the whole manager: the tree filter and the search both read it. */
export const storyIndex = <Entry>() => {
  index ??= fetch("./index.json").then((r) => r.json());
  return index as Promise<{ entries: Record<string, Entry> }>;
};
