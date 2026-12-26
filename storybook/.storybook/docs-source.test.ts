import { describe, expect, it } from "vitest";
import { cleanSource, pageSource, withImports } from "./docs-source";

describe("cleanSource", () => {
  it("drops the catalog frame, writes local dates and adds the import", () => {
    const iso = new Date(2026, 10, 21).toISOString();
    const out = cleanSource(`<Frame width="sm">\n  <DatePicker\n    defaultValue={new Date("${iso}")}\n    disabled={false}\n    label="Teslim Tarihi"\n  />\n</Frame>`);
    expect(out).toBe('import { DatePicker } from "@/components/ui/date-picker";\n\n<DatePicker\n  defaultValue={new Date(2026, 10, 21)}\n  label="Teslim Tarihi"\n/>');
  });

  it("keeps the label of a gallery cell as a comment and wraps siblings in a fragment", () => {
    const out = cleanSource('<Gallery cols={2}>\n  <Cell label="Birincil">\n    <Button>Kaydet</Button>\n  </Cell>\n  <Cell label="İkincil">\n    <Button variant="secondary">Vazgeç</Button>\n  </Cell>\n</Gallery>');
    expect(out).not.toMatch(/Gallery|Cell/);
    expect(out).toContain("  {/* Birincil */}\n  <Button>Kaydet</Button>");
    expect(out).toMatch(/^import \{ Button \} from "@\/components\/ui\/ds-button";\n\n<>\n[\s\S]*\n<\/>$/);
  });

  it("is not confused by a > inside an attribute", () => {
    const out = cleanSource("<Frame onClick={() => a > b}>\n  <Button>Kaydet</Button>\n</Frame>");
    expect(out.endsWith("<Button>Kaydet</Button>")).toBe(true);
  });

  it("writes handlers as empty arrows and fragments without keys", () => {
    const out = cleanSource('<Tabs onValueChange={function YY(){}}>\n  <React.Fragment key=".0">\n    <Button>Kaydet</Button>\n  </React.Fragment>\n</Tabs>');
    expect(out).toContain("onValueChange={() => {}}");
    expect(out).toContain("<>\n    <Button>Kaydet</Button>\n  </>");
  });

  it("shows the usage from the component file when the story is not code to paste", () => {
    expect(pageSource("<Demo />", "saved-views")).toMatch(/^import [\s\S]*\bSavedViews\b[^\n]* from "@\/components\/ui\/saved-views";\n[\s\S]*<SavedViews/);
    expect(pageSource('<DataTable columns={[{ render: function YY(){} }]} />', "data-table")).not.toContain("function YY");
  });

  it("falls back when a value could not be printed, and says so", () => {
    for (const lost of ["icon={{ $$typeof: Symbol(react.forward_ref) }}", "isDateDisabled={() => {}}", "items={[{ id: 1 }, …]}", "icon={<Demo />}"])
      expect(pageSource(`<DatePicker label="Tarih" ${lost} />`, "date-picker", "Kapalı Günler"), lost).toMatch(/^\/\/ "Kapalı Günler" [^\n]+\nimport \{[^}]*DatePicker/);
    expect(pageSource('<DatePicker label="Tarih" onValueChange={function a(){}} />', "date-picker", "Kapalı Günler")).toContain("onValueChange={() => {}}");
  });

  it("merges import lines and adds hooks and icons that are used", () => {
    const out = withImports('import type { SelectItem } from "@/components/ui/select";\n\nexport function Picker() {\n  const [value, setValue] = useState<Readonly<Record<string, string>>>({});\n  return <Select items={[]} value={value.a} onValueChange={(a) => setValue({ a })} />;\n}');
    expect(out).toMatch(/^import \{ useState \} from "react";\nimport \{ type SelectItem, Select \} from "@\/components\/ui\/select";\n\nexport function Picker/);
  });

  it("keeps a false that is not a default, and raw code as written", () => {
    expect(cleanSource("<PaletteSwitcher floating={false} />")).toContain("floating={false}");
    expect(cleanSource("() => {\n  return <Frame />;\n}")).toBe("() => {\n  return <Frame />;\n}");
  });
});
