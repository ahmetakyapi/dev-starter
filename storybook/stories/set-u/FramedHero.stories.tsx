import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowRight } from "lucide-react";
import { expect, within } from "storybook/test";
import { FramedHero } from "@/components/ui/framed-hero";
import { Wallpaper } from "@/components/ui/wallpaper";
import { expectLinksLand, Targets } from "../_lib/Targets";

function PillNav() {
  return (
    <nav
      aria-label="Ana Menü"
      className="flex items-center gap-1 rounded-full p-1.5 pl-4 backdrop-blur-md"
      style={{ backgroundColor: "color-mix(in oklab, var(--color-horizon-dark) 35%, transparent)", boxShadow: "inset 0 0 0 1px color-mix(in oklab, currentColor 16%, transparent)" }}
    >
      <span className="mr-3 text-base font-semibold">Pusula</span>
      {["Ürün", "Fiyat", "Belgeler"].map((item) => (
        <a key={item} href={`#${item === "Ürün" ? "urun" : item === "Fiyat" ? "fiyat" : "belgeler"}`} className="hidden min-h-9 items-center rounded-full px-3 text-base opacity-85 hover:opacity-100 sm:inline-flex">
          {item}
        </a>
      ))}
      <a href="#giris" className="ml-2 inline-flex min-h-9 items-center rounded-full bg-horizon-light px-4 text-base font-medium text-horizon-dark">
        Giriş Yap
      </a>
    </nav>
  );
}

function Strip() {
  return (
    <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
      <p className="text-base opacity-80">Her Gün 4.200 Sipariş Pusula'dan Geçiyor</p>
      <ul role="list" aria-label="Kullananlar" className="flex flex-wrap items-center justify-start gap-x-8 gap-y-2 sm:justify-end">
        {["Kıyı Kahve", "Kargo", "Ada Fırın", "Liman", "Tezgah"].map((name) => (
          <li key={name} className="text-lead font-semibold tracking-tight opacity-75">
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Kahraman ve Zemin/Çerçeveli Hero",
  id: "framed-hero",
  component: FramedHero,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "İlk ekran sayfa kenarından birkaç piksel içeride, yuvarlak köşeli bir pencere: atmosferik zemin, ortada hap menü, ortalı başlık, altta logo ya da kanıt şeridi. Sayfa zemini kenarda çerçeve olarak görünür. Bir sayfada bir çerçeve; ilk ekranda `text-small` altı metin yok.",
      },
    },
  },
  render: (args) => (
    <div className="bg-page">
      <FramedHero {...args} />
      <Targets
        items={[
          ...(args.nav
            ? ([
                ["urun", "Ürün", "Mağaza, kargo ve kasa kayıtları tek sipariş satırında birleşir."],
                ["fiyat", "Fiyat", "Ayda 500 siparişe kadar ücretsiz. Sonrası aylık ₺749."],
                ["belgeler", "Belgeler", "Kurulum rehberi, veri aktarımı ve programlama arayüzü."],
                ["giris", "Giriş Yap", "Mağaza e-postanla gir; iki adımlı doğrulama açık."],
              ] as const)
            : []),
          ["basla", "Ücretsiz Dene", "14 gün, kart istemeden. İlk mağaza bağlantısı yaklaşık beş dakika."],
          ["demo", "Demo İzle", "Geciken bir paketin listenin başına çıkışını üç dakikada gör."],
        ]}
      />
    </div>
  ),
  args: {
    background: <div className="bg-horizon-midnight" />,
    nav: <PillNav />,
    strip: <Strip />,
    height: "content",
    children: (
      <>
        <h1 className="text-hero font-semibold tracking-tight text-balance">Bütün Siparişler Tek Ekranda</h1>
        <p className="mt-5 max-w-xl text-lead text-pretty opacity-85">
          Mağaza, kargo ve kasa aynı ekranda. Geciken paket, sen sormadan önce listenin başına çıkar.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#basla" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-horizon-light px-6 text-base font-medium text-horizon-dark">
            Ücretsiz Dene <ArrowRight aria-hidden className="size-4" />
          </a>
          <a href="#demo" className="inline-flex min-h-11 items-center rounded-full px-6 text-base font-medium ring-1 ring-current/30">
            Demo İzle
          </a>
        </div>
      </>
    ),
  },
} satisfies Meta<typeof FramedHero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Gece Ufku",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Bütün Siparişler Tek Ekranda" })).toBeVisible();
    await expect(canvas.getByRole("navigation", { name: "Ana Menü" })).toBeInTheDocument();
    await expect(canvas.getByRole("list", { name: "Kullananlar" }).children).toHaveLength(5);
    // İlk ekranda 13 px altı metin yok.
    for (const el of canvasElement.querySelectorAll("h1, p, a, li")) {
      await expect(parseFloat(getComputedStyle(el).fontSize)).toBeGreaterThanOrEqual(13);
    }
  },
};

export const Landscape: Story = {
  name: "Manzara Zemini",
  args: { background: <Wallpaper scene="summit" /> },
  play: async ({ canvasElement }) => {
    await expectLinksLand(canvasElement);
  },
};

export const Light: Story = {
  name: "Açık Zemin",
  args: { background: <div className="bg-horizon-sunrise" />, tone: "dark", nav: undefined, strip: undefined },
};
