import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { CopyButton } from "@/components/ui/copy-button";
import { PalettePoster } from "@/components/ui/swatch-list";
import { sheens } from "../../../packages/@ahmet/theme/tokens";
import { CodeBlock, DocPage, Note, PageHero, Section, Token } from "./_lib/doc";

/**
 * Işıltı Degradeleri: beş dört renkli yumuşak ağ (`bg-sheen-*`), Işıltı turu
 * (10 Aralık 2026). Köşeden yayılan ışık, ışığın kenarında kıvrım çizgisi,
 * karşı köşede dip. Kart afiş biçiminde: başlık sol altta (`ink`), renk
 * hapları sağ altta, tıklayınca hex kopyalanır. Değerler tokens.ts → `sheens`;
 * CSS üç dosyada aynı (tests/contract.test.ts).
 */

type Key = keyof typeof sheens;
const ENTRIES = Object.entries(sheens) as [Key, (typeof sheens)[Key]][];

function split(title: string) {
  const [first, ...rest] = title.split(" ");
  return (
    <>
      {first}
      <br />
      {rest.join(" ")}
    </>
  );
}

function IsiltiSayfasi() {
  return (
    <DocPage>
      <PageHero
        eyebrow="Tema · Işıltı Degradeleri"
        title="Köşeden Işıyan Beş Zemin"
        lead="Doğrusal paletlerin şeridi yerine yumuşak bir ağ: ışık bir köşeden yayılır, kenarında ince bir kıvrım çizgisi kalır, karşı köşe koyulaşır. Afiş, vitrin paneli, kapak kartı ve OG görseli için."
      />
      <Section title="Beş Palet" description="Başlık sol altta, künye sol üstte. Renk haplarına dokununca kod kopyalanır.">
        <ul role="list" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {ENTRIES.map(([key, s]) => (
            <li key={key} className="grid gap-3">
              <PalettePoster
                background={s.css}
                ink={s.ink}
                eyebrow={s.mood}
                title={split(s.title)}
                colors={s.stops.map((value) => ({ value }))}
                label={`${s.title} Renkleri`}
              />
              <Note className="px-1 text-body">{s.use}</Note>
              <div className="flex items-center justify-between gap-2 px-1">
                <Token className="truncate">{s.css}</Token>
                <CopyButton value={s.css} label={`${s.title} Sınıfını Kopyala`} />
              </div>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Kullanım" description="Değeri elle yazma; sınıfı ya da JS aynasını kullan. Tam sayfa zemin yapma: kıvrım çizgisi büyüyünce bulanık bir halkaya döner.">
        <CodeBlock label="Işıltı degradesi örneği">{`<article className="bg-sheen-lagoon text-horizon-light">…</article>

import { sheens } from "@ahmetakyapi/theme";
const { value, stops, ink } = sheens.lagoon;`}</CodeBlock>
      </Section>
    </DocPage>
  );
}

const meta = {
  title: "Tema/Işıltı Degradeleri",
  id: "sheen-gradients",
  component: IsiltiSayfasi,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Beş dört renkli yumuşak ağ degradesi: Kor Akşamı, Sis Sabahı, Lagün Işıltısı, Nane Esintisi, Pastel Şafak. `bg-sheen-*` sınıfı, `--sheen-*` değişkeni, `sheens` JS aynası; metin `text-horizon-light` / `text-horizon-dark`. Afiş kartı `PalettePoster` + `SwatchList`.",
      },
    },
  },
} satisfies Meta<typeof IsiltiSayfasi>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "Işıltı Degradeleri",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Köşeden Işıyan Beş Zemin");
    await expect(canvas.getByRole("heading", { name: /Lagün/ })).toBeInTheDocument();
    await expect(canvas.getAllByRole("article")).toHaveLength(5);
  },
};
