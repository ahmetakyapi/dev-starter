import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Citations, CitationList, Cite, type CitationSource } from "@/components/ui/citations";
import { testOnly } from "../_lib/testOnly";

/* Uydurma kaynaklar: adresler örnek alan adında (example.com), gerçek bir siteye işaret etmez. */
const KAYNAKLAR: CitationSource[] = [
  {
    title: "Teslimat Süreleri ve Kargo Bölgeleri",
    url: "https://yardim.example.com/teslimat-sureleri",
    quote: "Hafta içi 14.00'e kadar verilen siparişler aynı gün kargoya teslim edilir.",
  },
  {
    title: "İade ve Değişim Koşulları",
    url: "https://yardim.example.com/iade-kosullari",
    quote: "Ürün, teslim tarihinden itibaren on dört gün içinde iade edilebilir.",
  },
  { title: "Kurumsal Müşteriler için Toplu Sipariş", url: "https://www.example.com/kurumsal/toplu-siparis" },
  {
    title: "Sipariş Takibi Nasıl Yapılır",
    url: "https://yardim.example.com/siparis-takibi",
    quote: "Takip numarası, kargoya verildiği anda e-posta ile gönderilir.",
  },
];

const meta = {
  title: "Bileşenler/Yapay Zeka/Kaynakça (Citations)",
  id: "citations",
  component: Citations,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Yanıt içi kaynak işaretleri: `Cite` üst simge butonu (fare ve odakta başlık, alan adı, alıntı önizlemesi), altta katlanabilir `CitationList`. İşarete basınca liste açılır, ilgili kaynağın bağlantısı odaklanır ve satır kısa süre vurgulanır. Kaynaklar akarken sırayla eklenebilir; kaynağı gelmemiş işaret bekler. Bağlantılar `rel=\"noreferrer\"`. Örnek kaynaklar uydurmadır.",
      },
    },
  },
  args: { sources: KAYNAKLAR, children: null },
  render: (args) => (
    <div className="mx-auto w-full max-w-xl rounded-xl bg-surface p-5">
      <Citations {...args}>
        <p className="text-base leading-relaxed text-strong">
          Hafta içi öğleden önce verdiğin sipariş aynı gün yola çıkar
          <Cite n={1} />. Beğenmezsen on dört gün içinde iade edebilirsin
          <Cite n={2} />; yirmi adedin üzerindeki siparişlerde ayrı bir teklif hazırlanır
          <Cite n={3} />. Kargonun nerede olduğunu takip numarasıyla görebilirsin
          <Cite n={4} />.
        </p>
        <CitationList />
      </Citations>
    </div>
  ),
} satisfies Meta<typeof Citations>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button", { name: "Kaynaklar (4)" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    // Odak önizlemeyi açar, Esc kapatır.
    const second = canvas.getByRole("button", { name: "Kaynak 2: İade ve Değişim Koşulları" });
    second.focus();
    const tip = await canvas.findByRole("tooltip");
    await expect(tip).toHaveTextContent("yardim.example.com");
    await expect(tip).toHaveTextContent("on dört gün içinde iade edilebilir");
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("tooltip")).toBeNull();

    // Basınca liste açılır, kaynağın bağlantısı odaklanır, satır vurgulanır.
    await userEvent.click(second);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const link = canvas.getByRole("link", { name: /İade ve Değişim Koşulları/ });
    await waitFor(() => expect(link).toHaveFocus());
    await expect(link).toHaveAttribute("rel", "noreferrer");
    await expect(link.closest("li")).toHaveAttribute("data-flash");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
    // `www.` atılır.
    await expect(canvas.getByText("example.com")).toBeInTheDocument();
    // Vurgu geçicidir: axe ölçmeden önce sönsün.
    await waitFor(() => expect(link.closest("li")).not.toHaveAttribute("data-flash"), { timeout: 3000 });
  }),
};

function Akan() {
  const [adet, setAdet] = useState(1);
  return (
    <div className="mx-auto grid w-full max-w-xl gap-4 rounded-xl bg-surface p-5">
      <Citations sources={KAYNAKLAR.slice(0, adet)} defaultOpen>
        <p className="text-base leading-relaxed text-strong">
          Sipariş aynı gün yola çıkar
          <Cite n={1} />, iade süresi on dört gündür
          <Cite n={2} /> ve toplu siparişte ayrı teklif verilir
          <Cite n={3} />.
        </p>
        <CitationList />
      </Citations>
      <button
        type="button"
        disabled={adet >= 3}
        onClick={() => setAdet((n) => n + 1)}
        className="min-h-11 justify-self-start rounded-md border border-line bg-overlay px-3 text-small font-semibold text-strong shadow-raised disabled:opacity-40"
      >
        Sonraki Kaynağı Getir
      </button>
    </div>
  );
}

export const Streaming: Story = {
  name: "Kaynaklar Akarken",
  render: () => <Akan />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Kaynaklar (1)" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("Kaynak 2 Bekleniyor")).toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: /^Kaynak 2:/ })).toBeNull();

    const next = canvas.getByRole("button", { name: "Sonraki Kaynağı Getir" });
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(canvas.getByRole("button", { name: "Kaynaklar (3)" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Kaynak 3: Kurumsal Müşteriler için Toplu Sipariş" })).toBeInTheDocument();
    await expect(canvas.queryByText(/Bekleniyor/)).toBeNull();
    await expect(next).toBeDisabled();
  },
};
