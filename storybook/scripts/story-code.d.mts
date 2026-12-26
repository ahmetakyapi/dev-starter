export function storyCode(file: string, exportName: string, name: string): string;
/** `codes`: story id → code; `skipped`: story id → why it has none. */
export function allStoryCode(options?: { only?: string }): { codes: Record<string, string>; skipped: Record<string, string> };
