import { describe, expect, it } from "vitest";
import { appAddress, missingPlace, ownSection } from "./example-links";

describe("appAddress", () => {
  it.each(["/", "/siparisler", "/ayarlar/profil", "/vitrin?bolum=pano"])("names the page of the imagined app: %s", (href) => {
    expect(appAddress({ href })).toBe(href);
  });

  it.each(["/?path=/docs/button--docs", "#bolum", "https://example.com", "//example.com/x", "mailto:a@example.com", "/iframe.html?id=x", "/r/button.json", "/thumbs/x.webp", null])("leaves %s to the browser", (href) => {
    expect(appAddress({ href })).toBeNull();
  });

  it("leaves catalog links, new tabs and downloads alone", () => {
    expect(appAddress({ href: "/heroes", target: "_top" })).toBeNull();
    expect(appAddress({ href: "/rapor", download: true })).toBeNull();
  });
});

describe("missingPlace", () => {
  const has = (id: string) => id === "sss";
  it.each(["#", "#fiyatlar"])("%s has nowhere to go", (href) => expect(missingPlace(href, has)).toBe(href));
  it.each(["#sss", "#top", "/kayit", null])("%s is left alone", (href) => expect(missingPlace(href, has)).toBeNull());
});

describe("ownSection", () => {
  // The two DOM calls the function makes, so the test needs no browser environment.
  const link = (href: string, inside?: string) => ({ getAttribute: () => href, closest: (q: string) => (q === `[id="${inside}"]` ? {} : null) }) as unknown as Element;
  globalThis.CSS ??= { escape: (v: string) => v } as typeof CSS;
  it("a link to the section around it goes nowhere", () => expect(ownSection(link("#fiyatlar", "fiyatlar"))).toBe("#"));
  it.each([["#sss", "fiyatlar"], ["#", "x"], ["/kayit", "x"]])("%s inside #%s is left alone", (href, inside) => expect(ownSection(link(href, inside))).toBeNull());
});
