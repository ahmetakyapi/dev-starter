import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { expectLinksLand, Targets } from "../_lib/Targets";
import { EdgeBlur } from "@/components/ui/edge-blur";
import { OfferCard, OfferRow } from "@/components/ui/offer-card";
import { Wallpaper, type WallpaperScene } from "@/components/ui/wallpaper";
import { testOnly } from "../_lib/testOnly";

const OFFERS: { scene: WallpaperScene; title: string; country: string; rating: number; reviews: number; price: string }[] = [
  { scene: "lagoon", title: "Kıyı Evleri", country: "Türkiye", rating: 4.8, reviews: 674, price: "₺2.400'den" },
  { scene: "alpine", title: "Çam Yamacı", country: "Türkiye", rating: 4.7, reviews: 312, price: "₺1.850'den" },
  { scene: "dunes", title: "Kum Sarayı", country: "Fas", rating: 4.6, reviews: 1208, price: "₺3.100'den" },
  { scene: "aurora", title: "Kuzey Kulübesi", country: "Norveç", rating: 4.9, reviews: 98, price: "₺5.600'den" },
  { scene: "sunset", title: "Liman Konağı", country: "Yunanistan", rating: 4.5, reviews: 451, price: "₺2.950'den" },
];

/** What each "İncele" link opens below the cards. */
const details = (scenes: readonly string[]) =>
  OFFERS.filter((o) => scenes.includes(o.scene)).map(
    (o) => [o.scene, o.title, `${o.country} · ${o.price} / gece · 2 gece en az konaklama, girişten 3 gün önceye kadar ücretsiz iptal.`] as const,
  );

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Teklif Kartı",
  id: "offer-card",
  component: OfferCard,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Görselin tamamen kapladığı koyu yuvarlak kart: cam künye hapı, kaydet toggle'ı (`aria-pressed`), alt örtüde başlık, puan ve ülke çipleri, fiyat satırı ve tam genişlik açık hap eylem. Metin iki temada da sabit açık (`text-on-brand`, örtü `--color-scrim`). `OfferRow` kartları kendi kayan sırasına dizer; kenar buğusu isteniyorsa `OfferRow` yerine `EdgeBlur scrollable` (kayan şeridi `EdgeBlur` ile sarmalama: kenarlar hep buğulu kalır). Manzara turu.",
      },
    },
  },
  args: {
    title: "Kıyı Evleri",
    tag: "Otel",
    media: <Wallpaper scene="lagoon" className="size-full" />,
    rating: { value: 4.8, reviews: 674 },
    meta: ["Türkiye"],
    price: "₺2.400'den",
    priceUnit: "/ gece",
    action: { label: "İncele", onClick: fn() },
    onSavedChange: fn(),
  },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div className="grid w-[min(100vw-2rem,20rem)] gap-3">
        <OfferCard
          {...args}
          action={
            args.action && "onClick" in args.action && args.action.onClick
              ? {
                  ...args.action,
                  onClick: () => {
                    setOpen((value) => !value);
                    (args.action as { onClick?: () => void }).onClick?.();
                  },
                }
              : args.action
          }
        />
        {open ? (
          <p role="status" className="rounded-xl bg-surface p-4 text-base text-body">
            {args.title}: 14 - 16 Kasım için 2 oda boş. 2 gece {args.price} üzerinden, girişten 3 gün önceye kadar ücretsiz iptal.
          </p>
        ) : null}
      </div>
    );
  },
} satisfies Meta<typeof OfferCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("article", { name: "Kıyı Evleri" })).toBeInTheDocument();
    await expect(canvas.getByText("4,8 (674 Yorum)")).toBeInTheDocument();

    const save = canvas.getByRole("button", { name: "Kaydet: Kıyı Evleri" });
    await expect(save).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(save);
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await expect(args.onSavedChange).toHaveBeenCalledWith(true);

    await userEvent.click(canvas.getByRole("button", { name: "İncele, Kıyı Evleri" }));
    await expect(args.action?.onClick).toHaveBeenCalled();
    await expect(canvas.getByRole("status")).toHaveTextContent("2 oda boş");
  }),
};

export const Row: Story = {
  name: "Sıra ve Kenar Buğusu",
  render: () => (
    <div className="mx-auto w-full max-w-5xl">
      <EdgeBlur scrollable size="6rem" label="Hafta sonu kaçamakları" itemClassName="w-64 shrink-0 sm:w-72">
          {OFFERS.map((o, i) => (
            <OfferCard
              key={o.title}
              title={o.title}
              tag={i === 3 ? "Kulübe" : "Otel"}
              media={<Wallpaper scene={o.scene} className="size-full" />}
              rating={{ value: o.rating, reviews: o.reviews }}
              meta={[o.country]}
              price={o.price}
              priceUnit="/ gece"
              action={{ label: "İncele", href: `#${o.scene}` }}
              defaultSaved={i === 1}
            />
          ))}
      </EdgeBlur>
      <Targets className="px-0" items={details(OFFERS.map((o) => o.scene))} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Hafta sonu kaçamakları" });
    await expect(within(region).getAllByRole("article")).toHaveLength(OFFERS.length);
    await expect(canvas.getByRole("button", { name: "Kaydet: Çam Yamacı" })).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("link", { name: "İncele, Kıyı Evleri" })).toHaveAttribute("href", "#lagoon");
  },
};

export const PlainRow: Story = {
  name: "Kayan Sıra",
  render: () => (
    <div className="mx-auto w-full max-w-5xl">
      <OfferRow label="Şehir kaçamakları" itemClassName="w-64 sm:w-72">
        {OFFERS.slice(0, 3).map((o) => (
          <OfferCard
            key={o.title}
            title={o.title}
            tag="Otel"
            media={<Wallpaper scene={o.scene} className="size-full" />}
            rating={{ value: o.rating, reviews: o.reviews }}
            price={o.price}
            priceUnit="/ gece"
            action={{ label: "İncele", href: `#${o.scene}` }}
          />
        ))}
      </OfferRow>
      <Targets className="px-0" items={details(OFFERS.slice(0, 3).map((o) => o.scene))} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Şehir kaçamakları" });
    await expect(within(region).getAllByRole("article")).toHaveLength(3);
    await expectLinksLand(canvasElement);
  },
};
