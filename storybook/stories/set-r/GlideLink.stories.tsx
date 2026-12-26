import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { GlideLink } from "@/components/ui/glide-link";
import { Frame } from "../_lib/Frame";
import { Targets } from "../_lib/Targets";

const meta = {
  title: "Bileşenler/Başlık ve Metin/Animasyonlu Bağlantı",
  id: "glide-link",
  component: GlideLink,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Metin içi bağlantı: dinlenmede ince kıl alt çizgi, üzerine gelince ya da odakta metin rengindeki çizgi soldan sağa süpürülür (450 ms, `--ease-brand`). Dış bağlantı kendiliğinden yeni sekmede açılır ve bunu ekran okuyucuya söyler. Logo duvarı yerine altı çizili düz müşteri listesi için. Sakin Akış turu.",
      },
    },
  },
  args: { href: "https://ornek.example", children: "Kıyı Stüdyo" },
  render: (args) => (
    <Frame width="md">
      <p className="text-base leading-relaxed text-body">
        İzmir&apos;de doğdum, şu an <GlideLink {...args} /> ekibinde ürün tasarımı yürütüyorum. Ürünleri bazen sıfırdan, bazen büyüme
        aşamasında tasarlayıp kuruyorum.
      </p>
    </Frame>
  ),
} satisfies Meta<typeof GlideLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: /Kıyı Stüdyo/ });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link).toHaveTextContent("(yeni sekmede açılır)");
  },
};

export const ClientList: Story = {
  name: "Seçili İşler Listesi",
  render: () => (
    <Frame width="md">
      <p className="text-base leading-relaxed text-body">
        Seçili işler:
        <br />
        {["Kıyı Kahve", "Pusula", "Ada Lojistik", "Mavi Defter", "Nokta Sağlık"].map((name, i, all) => (
          <span key={name}>
            <GlideLink href={`#is-${i}`}>{name}</GlideLink>
            {i < all.length - 1 ? ", " : ""}
          </span>
        ))}
      </p>
      <Targets
        className="px-0 pb-0 sm:grid-cols-1"
        items={[
          ["is-0", "Kıyı Kahve", "Abonelik akışı ve sipariş takibi, 2025."],
          ["is-1", "Pusula", "Destek panosunun sıfırdan tasarımı, 2024."],
          ["is-2", "Ada Lojistik", "Sürücü uygulaması ve teslimat onayı, 2024."],
          ["is-3", "Mavi Defter", "Ön muhasebe arayüzünün sadeleştirilmesi, 2023."],
          ["is-4", "Nokta Sağlık", "Randevu ve hatırlatma akışı, 2023."],
        ]}
      />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Pusula" });
    // Every link of the list lands on a section of this page.
    for (const a of within(canvasElement).getAllByRole("link")) {
      await expect(canvasElement.querySelector(a.getAttribute("href")!)).not.toBeNull();
    }
    await expect(link).not.toHaveAttribute("target");
  },
};
