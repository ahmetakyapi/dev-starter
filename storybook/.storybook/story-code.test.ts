import { describe, expect, it } from "vitest";
import { allStoryCode } from "../scripts/story-code.mjs";

const { codes, skipped } = allStoryCode();

describe("the code copied from an example", () => {
  it("is the example itself, with its icons, data and state", () => {
    expect(codes["button--with-icon"]).toContain("<Plus aria-hidden />");
    expect(codes["data-table--comparison-bar"]).toMatch(/bar: \{ value/);
    expect(codes["date-picker--invalid"]).toContain('error="Teslim tarihi seçmelisin."');
    expect(codes["dialog--default"]).toMatch(/useState[\s\S]*<Dialog/);
  });

  it("carries nothing that exists only in the catalog", () => {
    for (const [id, code] of Object.entries(codes))
      expect(/^import .* from "(?:storybook|\.|@storybook)|<(?:Frame|Gallery|Cell|Sahne|GrafikHucre)[\s>]|useLocalArgs/m.exec(code)?.[0], id).toBeUndefined();
  });

  it("exists for nearly every example", () => {
    const all = Object.keys(codes).length + Object.keys(skipped).length;
    expect(all).toBeGreaterThan(1000);
    expect(Object.keys(skipped).length / all).toBeLessThan(0.02);
  });
});
