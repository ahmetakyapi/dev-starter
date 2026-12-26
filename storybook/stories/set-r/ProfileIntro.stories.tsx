import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { AtSign, CodeXml, PenLine } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import { ProfileIntro } from "@/components/ui/profile-intro";
import { Targets } from "../_lib/Targets";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/textarea";

const LINKS = [
  { label: "@denizaydin Sosyal Ağda", href: "https://ornek.example/denizaydin", icon: AtSign, motion: "bounce" as const },
  { label: "Kod Deposu", href: "https://ornek.example/kod", icon: CodeXml, motion: "spin" as const },
  { label: "Yazılar", href: "/yazilar", icon: PenLine, motion: "wiggle" as const },
];

const meta = {
  title: "Bileşenler/Kahraman ve Zemin/Profil Açılışı",
  id: "profile-intro",
  component: ProfileIntro,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Kişisel sitenin, ekip ya da yazar sayfasının sakin girişi: dar sütunda avatar, ad, \"Güncellendi\" tazelik satırı, koyu hap eylem + anlamına göre oynayan ikon bağlantıları ve kısa biyografi. Açılış yalnız CSS (ad hiç gizlenmez); e-posta ikonu adresi kopyalar, balon \"Panoya kopyalandı\" olur (canlı bölge). Sakin Akış turu.",
      },
    },
  },
  args: {
    name: "Deniz Aydın",
    updated: "2026-11-22",
    cta: { label: "Görüşme Planla", href: "#gorusme" },
    links: LINKS,
    email: "deniz@ornek.example",
  },
  render: (args) => (
    <div className="min-h-[36rem] bg-page px-5 py-14">
      <ProfileIntro {...args}>
        <p>İzmir'de doğdum, büyüdüm; şu an bir sağlık girişiminde ürün tasarımına liderlik ediyorum.</p>
        <p>Ürünleri ve siteleri hem tasarlıyor hem kuruyorum: bazen sıfırdan, bazen şirket büyümeye hazır olduğunda.</p>
        <p>Dokuz yılda kurucu tasarımcılıktan tasarım yöneticiliğine her rolde çalıştım.</p>
      </ProfileIntro>
      <Targets
        className="max-w-xl px-0 sm:grid-cols-1"
        items={[["gorusme", "Görüşme Planla", "30 dakikalık tanışma görüşmesi. Salı ve perşembe 14.00 - 17.00 arası açık."]]}
      />
    </div>
  ),
} satisfies Meta<typeof ProfileIntro>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Deniz Aydın");
    await expect(canvas.getByText("22 Kas 2026")).toHaveAttribute("dateTime", "2026-11-22");
    await expect(canvas.getByRole("link", { name: "Kod Deposu" })).toHaveAttribute("target", "_blank");
    await expect(canvas.getByRole("link", { name: "Yazılar" })).not.toHaveAttribute("target");
    await expect(canvas.getByRole("button", { name: "E-postayı Kopyala: deniz@ornek.example" })).toBeInTheDocument();
  },
};

export const CopyEmail: Story = {
  tags: ["!autodocs"],
  name: "E-postayı Kopyala",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: /E-postayı Kopyala/ });
    await userEvent.click(button);
    // Pano izni yoksa hata da canlı bölgede söylenir: iki sonuçtan biri.
    await expect(await canvas.findByText(/Panoya kopyalandı|E-posta kopyalanamadı/, { selector: "[role=status]" })).toBeInTheDocument();
  },
};

export const Minimal: Story = {
  name: "Yalnız Ad ve Eylem",
  args: { links: [], email: undefined, updated: undefined, cta: { label: "Yazı Gönder", onClick: () => {} } },
  render: function Render(args) {
    const [writing, setWriting] = useState(false);
    const [sent, setSent] = useState(false);
    return (
      <div className="bg-page px-5 py-14">
        <ProfileIntro {...args} cta={{ label: "Yazı Gönder", onClick: () => (setWriting(true), setSent(false)) }} />
        <div className="mx-auto mt-6 max-w-xl">
          {writing ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setWriting(false);
                setSent(true);
              }}
              className="grid gap-3"
            >
              <Textarea label="Yazın" name="yazi" required minRows={4} autoFocus />
              <div className="flex gap-2">
                <Button type="submit">Gönder</Button>
                <Button variant="ghost" onClick={() => setWriting(false)}>
                  Vazgeç
                </Button>
              </div>
            </form>
          ) : null}
          <p role="status" className="text-base text-body">
            {sent ? "Yazın ulaştı. Bir hafta içinde döneceğim." : ""}
          </p>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Yazı Gönder" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Yazın" }), "Merhaba");
    await userEvent.click(canvas.getByRole("button", { name: "Gönder" }));
    await expect(canvas.getByText(/Yazın ulaştı/)).toBeVisible();
  },
};
