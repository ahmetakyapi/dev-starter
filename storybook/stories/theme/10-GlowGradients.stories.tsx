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

/** Kullanımda: aynı degrade afiş dışında da çalışır (kapak, boş durum, bilet). */
function InUse() {
  const lagoon = sheens.lagoon;
  const dawn = sheens.dawn;
  const ember = sheens.ember;
  const ink = (k: "light" | "dark") => (k === "light" ? "text-horizon-light" : "text-horizon-dark");
  return (
    <ul role="list" className="grid gap-5 lg:grid-cols-3">
      <li className="grid gap-3">
        <div className={`sheen-grain flex aspect-[1200/630] flex-col justify-between overflow-hidden rounded-2xl p-6 ${lagoon.css}`}>
          <p className={`text-small font-medium ${ink(lagoon.inkTop)}`}>Kıyı Notları · Bülten</p>
          <p className={`text-heading leading-tight font-semibold tracking-tight text-balance ${ink(lagoon.ink)}`}>Sakin Suda Hızlı Teslim</p>
        </div>
        <Note className="px-1 text-body">Kapak ve OG görseli: başlık dip köşede, künye ışık köşesinde.</Note>
      </li>
      <li className="grid gap-3">
        <div className={`sheen-grain grid aspect-[1200/630] place-items-center overflow-hidden rounded-2xl p-6 text-center ${dawn.css}`}>
          <div className={`grid max-w-xs gap-1.5 ${ink(dawn.ink)}`}>
            <p className={`text-title font-semibold ${ink(dawn.ink)}`}>Henüz Kayıt Yok</p>
            <p className={`text-base ${ink(dawn.ink)}`}>İlk kaydı eklediğinde burada görünecek.</p>
          </div>
        </div>
        <Note className="px-1 text-body">Boş durum: pastel aile, koyu mürekkep, tek kısa cümle.</Note>
      </li>
      <li className="grid gap-3">
        <div className={`sheen-grain flex aspect-[1200/630] items-end justify-between gap-4 overflow-hidden rounded-2xl p-6 ${ember.css}`}>
          <div className={`grid gap-1 ${ink(ember.ink)}`}>
            <p className={`text-small font-medium opacity-85 ${ink(ember.ink)}`}>14 Mart · Kadıköy</p>
            <p className={`text-heading leading-tight font-semibold tracking-tight ${ink(ember.ink)}`}>Gece Atölyesi</p>
          </div>
          <p className={`font-mono text-small tabular-nums ${ink(ember.ink)}`}>Bilet 0214</p>
        </div>
        <Note className="px-1 text-body">Etkinlik ve bilet: koyu dip, açık mürekkep, sayılar eşit genişlikte.</Note>
      </li>
    </ul>
  );
}

function IsiltiSayfasi() {
  const total = String(ENTRIES.length).padStart(2, "0");
  return (
    <DocPage>
      <PageHero
        eyebrow="Tema · Işıltı Degradeleri"
        title="Köşeden Işıyan Beş Zemin"
        lead="Doğrusal şerit yerine ipek gibi bir yüzey: ışık bir köşeden yayılır, iki yumuşak kıvrım ışık ve gölge çifti bırakır, karşı köşe derinleşir; ince bir film greni bantlaşmayı kırar. Afiş, vitrin paneli, kapak kartı ve OG görseli için."
      />
      <Section title="Beş Palet" description="Künye ve sıra ışık köşesinde, başlık ve haplar dipte; iki bölgenin mürekkebi ayrı. Renk haplarına dokununca kod kopyalanır.">
        <ul role="list" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {ENTRIES.map(([key, s], i) => (
            <li key={key} className={`grid content-start gap-3 ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}>
              <PalettePoster
                background={s.css}
                ink={s.ink}
                inkTop={s.inkTop}
                eyebrow={s.mood.replace(", ", " · ")}
                index={`${String(i + 1).padStart(2, "0")} / ${total}`}
                title={split(s.title)}
                colors={s.stops.map((value) => ({ value }))}
                label={`${s.title} Renkleri`}
                shape={i < 2 ? "landscape" : "portrait"}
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
      <Section title="Kullanımda" description="Afişin dışında da aynı kural: künye ışık köşesinde, başlık dipte, tek kısa cümle.">
        <InUse />
      </Section>
      <Section title="Kullanım" description="Değeri elle yazma; sınıfı ya da JS aynasını kullan. Tam sayfa zemin yapma: kıvrımlar büyüyünce bulanık halkalara döner. Gren için `sheen-grain` ekle.">
        <CodeBlock label="Işıltı degradesi örneği">{`<article className="bg-sheen-lagoon sheen-grain text-horizon-light">…</article>

import { sheens } from "@ahmetakyapi/theme";
const { value, stops, ink, inkTop } = sheens.lagoon;`}</CodeBlock>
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
