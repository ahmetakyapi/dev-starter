import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowRight, BadgeCheck, Lock } from "lucide-react";
import { expect, within } from "storybook/test";
import { AskAiRow } from "@/components/ui/ask-ai-row";
import { DuotoneImage } from "@/components/ui/duotone-image";
import { SiteFooter } from "@/components/ui/site-footer";
import { Wallpaper } from "@/components/ui/wallpaper";
import { BRIDGE } from "./_scenes";
import { COLUMNS, Logo, SOCIAL } from "./_footer-data";

const meta = {
  title: "Bileşenler/Gezinme/Alt Bilgi (Footer)",
  id: "site-footer",
  component: SiteFooter,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Sitenin alt bilgisi: solda marka, tek cümle ve sosyal bağlantılar; sağda üç-dört bağlantı sütunu; en altta telif ve emek satırı. İsteğe kapanış cümlesi + iki eylem (`lead`), kesik çizgili ızgara (`ruled`) ve sayfa zeminine solan tam genişlik sahne (`scene`). Sahne bir sayfada bir kez.",
      },
    },
  },
  render: (args) => (
    <div className="bg-page">
      <SiteFooter {...args} />
    </div>
  ),
  args: {
    brand: <Logo />,
    tagline: "Ege kıyısında, küçük partilerle kavrulan kahve. Her paket kavrulduğu günün tarihini taşır.",
    social: SOCIAL,
    columns: COLUMNS,
    legal: "© 2026 Kıyı Kahve",
    credit: "İzmir'de kavruldu, İzmir'de yazıldı",
    legalLinks: [
      { label: "Gizlilik", href: "#gizlilik" },
      { label: "Koşullar", href: "#kosullar" },
    ],
    scene: <Wallpaper scene="valley" />,
  },
} satisfies Meta<typeof SiteFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Manzaralı",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Alt Bilgi" });
    await expect(within(nav).getAllByRole("heading", { level: 2 })).toHaveLength(3);
    await expect(within(nav).getByRole("list", { name: "Ürün" })).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "Bülten, yeni sekmede açılır" })).toHaveAttribute("target", "_blank");
    await expect(canvas.getByRole("link", { name: /Durum Sayfası.*yeni sekmede/ })).toHaveAttribute("rel", "noopener noreferrer");
    // Sahne süs: erişilebilirlik ağacında yok.
    await expect(canvasElement.querySelector(".ui-footer-scene")).toHaveAttribute("aria-hidden", "true");
  },
};

export const Closing: Story = {
  name: "Kapanış ve Kesik Çizgi",
  args: {
    ruled: true,
    scene: undefined,
    lead: {
      title: "İlk Paketin Bu Cuma Kavruluyor",
      description: "Aboneliği istediğin hafta dondur, istediğin an bırak.",
      actions: (
        <>
          <a href="#abonelik" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cta px-6 text-base font-medium text-on-brand shadow-cta">
            Aboneliği Başlat <ArrowRight aria-hidden className="size-4" />
          </a>
          <a href="#toptan" className="inline-flex min-h-11 items-center rounded-full px-6 text-base font-medium text-strong ring-1 ring-line">
            Toptan Satışla Konuş
          </a>
        </>
      ),
    },
    columns: [...COLUMNS, { title: "Yasal", links: [{ label: "KVKK", href: "#kvkk" }, { label: "Çerezler", href: "#cerez" }, { label: "Mesafeli Satış", href: "#satis" }] }],
    extra: (
      <>
        <AskAiRow subject="Kıyı Kahve" url="https://example.com" />
        <ul role="list" aria-label="Belgeler" className="flex flex-wrap gap-2">
          <li className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-base text-body ring-1 ring-line-soft">
            <BadgeCheck aria-hidden className="size-4 text-success" /> Organik Sertifikalı
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-base text-body ring-1 ring-line-soft">
            <Lock aria-hidden className="size-4 text-muted" /> 3D Secure Ödeme
          </li>
        </ul>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Kapanış başlığı h2, sütunlar bir alt düzey.
    await expect(canvas.getByRole("heading", { level: 2, name: "İlk Paketin Bu Cuma Kavruluyor" })).toBeInTheDocument();
    await expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(4);
    const ask = canvas.getByRole("link", { name: "Claude'da Kıyı Kahve hakkında sor, yeni sekmede açılır" });
    await expect(ask.getAttribute("href")).toContain("claude.ai/new?q=");
    await expect(decodeURIComponent(ask.getAttribute("href")!)).toContain("Kaynak olarak https://example.com");
  },
};

export const Engraved: Story = {
  name: "Gravür Sahnesi",
  args: {
    scene: <DuotoneImage src={BRIDGE} alt="" tone="cream" engrave contrast={1.3} loading="eager" imgClassName="object-bottom" />,
    sceneHeight: "lg",
  },
};

export const Plain: Story = {
  name: "Düz",
  args: { scene: undefined, social: undefined, legalLinks: undefined },
};
