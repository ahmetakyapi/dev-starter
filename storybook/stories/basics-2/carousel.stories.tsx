import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Carousel } from "@/components/ui/carousel";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const SLIDES = [
  { tag: "Grafikler", title: "Huni ve Sütun Grafikleri Panoya Geldi", body: "Kayıttan ödemeye her aşamayı tek kartta karşılaştırın.", art: "funnel" as const },
  { tag: "Ekip", title: "Panoya Misafir Davet Edin", body: "Düzenleme yetkisi vermeden yalnızca okuma bağlantısı paylaşın.", art: "guest" as const },
  { tag: "Dışa Aktarma", title: "CSV ve PDF Tek Tıkla", body: "Filtrelenmiş görünüm neyse dosyaya o yazılır.", art: "file" as const },
  { tag: "Bildirimler", title: "Günlük Özet E-postası", body: "Her sabah 09.00'da yalnızca değişenler.", art: "digest" as const },
  { tag: "Mobil", title: "Telefondan Onay Verin", body: "Bekleyen harcamalar tek ekranda, iki dokunuşla.", art: "approve" as const },
];

const tint = (n: number, share: number) => ({ fill: `color-mix(in oklab, var(--chart-${n}) ${share}%, var(--overlay))` });

/** Each slide's picture shows what it announces. */
function Art({ kind }: { kind: (typeof SLIDES)[number]["art"] }) {
  const n = SLIDES.findIndex((slide) => slide.art === kind) + 1;
  const solid = tint(n, 85);
  const soft = tint(n, 40);
  const card = { fill: "var(--overlay)" };
  return (
    <svg viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice" aria-hidden className="mb-3 block h-16 w-full rounded-lg">
      <rect width="240" height="96" style={tint(n, 16)} />
      {kind === "funnel" && [64, 48, 36, 22].map((h, i) => <rect key={h} x={58 + i * 34} y={82 - h} width="22" height={h} rx="6" style={i ? soft : solid} />)}
      {kind === "guest" && [88, 120, 152].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="48" r="23" style={card} />
          <circle cx={x} cy="42" r="8" style={i === 2 ? solid : soft} />
          <path d={`M${x - 14} 63 q14 -20 28 0`} style={i === 2 ? solid : soft} />
        </g>
      ))}
      {kind === "file" && [["CSV", 70], ["PDF", 128]].map(([name, x]) => (
        <g key={name} transform={`translate(${x} 16)`}>
          <path d="M0 6 q0-6 6-6 h24 l12 12 v46 q0 6-6 6 h-30 q-6 0-6-6Z" style={card} />
          <rect x="6" y="36" width="30" height="18" rx="5" style={solid} />
          <text x="21" y="49" textAnchor="middle" fontSize="10" fontWeight="700" style={card}>{name}</text>
        </g>
      ))}
      {kind === "digest" && (
        <g>
          <rect x="66" y="20" width="108" height="62" rx="10" style={card} />
          <path d="M70 26 L120 56 L170 26" fill="none" style={{ stroke: "var(--chart-4)", strokeWidth: 4, strokeLinecap: "round" }} />
          <rect x="146" y="10" width="44" height="22" rx="11" style={solid} />
          <text x="168" y="25" textAnchor="middle" fontSize="11" fontWeight="700" style={card}>09.00</text>
        </g>
      )}
      {kind === "approve" && (
        <g>
          <rect x="94" y="8" width="52" height="96" rx="12" style={card} />
          <rect x="102" y="24" width="36" height="14" rx="5" style={soft} />
          <circle cx="120" cy="64" r="17" style={solid} />
          <path d="M112 64 l6 6 l11 -12" fill="none" style={{ stroke: "var(--overlay)", strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" }} />
        </g>
      )}
    </svg>
  );
}

const cards = (list = SLIDES) =>
  list.map((slide) => (
    <article key={slide.title} className="h-full rounded-xl bg-overlay p-4 shadow-raised">
      <Art kind={slide.art} />
      <p className="text-micro font-semibold text-muted">{slide.tag}</p>
      <h3 className="mt-1 text-title font-semibold text-strong">{slide.title}</h3>
      <p className="mt-1 text-base text-body">{slide.body}</p>
    </article>
  ));

const QUOTES = [
  ["Stok sayımı yarım günden yirmi dakikaya indi.", "Elif Karaca, Karaca Kırtasiye"],
  ["Şubeler arası transferi artık tek ekrandan izliyoruz.", "Mert Aydın, Aydın Yapı Market"],
  ["Haftalık rapor pazartesi sabahı hazır geliyor.", "Zeynep Öztürk, Öztürk Eczanesi"],
] as const;

const meta = {
  title: "Bileşenler/Gezinme/Kart Kaydırıcı (Carousel)",
  id: "carousel",
  component: Carousel,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Yan yana kaydırılan kartlar (yorumlar, \"Yeni Neler Var\"). Kaydırma JS'siz `scroll-snap`; JavaScript yalnızca okları, noktaları ve klavyeyi bağlar, görünen slaytı `IntersectionObserver` söyler. Asıl mesaj ikinci slayta konmaz: çoğu kullanıcı oraya gelmez.",
      },
    },
  },
  args: { label: "Yeni Neler Var", slides: cards() },
  argTypes: { slides: { control: false } },
  decorators: [
    (Story, { parameters }) =>
      parameters.bare ? (
        <Story />
      ) : (
      <Frame width="full">
        <Story />
      </Frame>
    ),
  ],
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const prev = canvas.getByRole("button", { name: "Önceki Slayt" });
    await expect(prev).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Sonraki Slayt" }));
    await waitFor(() => expect(prev).toHaveAttribute("aria-disabled", "false"));
  }),
};

export const FullWidthSlide: Story = {
  name: "Tam Genişlik Slayt",
  args: { label: "Müşteri Yorumları", slideClassName: "basis-full" },
};

export const Testimonials: Story = {
  name: "Müşteri Yorumları",
  args: {
    label: "Müşteri Yorumları",
    slides: QUOTES.map(([quote, who]) => (
      <figure key={who} className="flex h-full flex-col justify-between gap-6 rounded-xl bg-overlay p-6 shadow-raised">
        <blockquote className="text-title font-medium text-strong">“{quote}”</blockquote>
        <figcaption className="text-small text-muted">{who}</figcaption>
      </figure>
    )),
  },
};

export const TwoSlides: Story = { name: "İki Slayt", args: { slides: cards(SLIDES.slice(0, 2)) } };

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { bare: true },
  render: () => (
    <Gallery cols={2}>
      <Cell label="Varsayılan Genişlik" className="place-items-stretch">
        <Carousel label="Yeni Neler Var, galeri" slides={cards()} slideClassName="basis-[85%]" />
      </Cell>
      <Cell label="Tam Genişlik Slayt" className="place-items-stretch">
        <Carousel label="Tam genişlik, galeri" slides={cards()} slideClassName="basis-full" />
      </Cell>
    </Gallery>
  ),
};
