import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Search } from "lucide-react";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ProductTour, type TourStep } from "@/components/ui/product-tour";
import { Button } from "@/components/ui/Button";
import { testOnly } from "../_lib/testOnly";

const STEPS: TourStep[] = [
  { target: "arama", title: "Ara", body: "Talep, müşteri ya da sipariş numarasıyla ara." },
  { target: "ozet", title: "Özet", body: "Bugünün sayıları, dünkülerle karşılaştırmalı." },
  { target: "yeni", title: "Yeni Talep", body: "Telefonla gelen talebi buradan kaydet." },
];

const TICKETS = [
  ["Öğütücü ayarı kaydı", "Alsancak", "Bekliyor"],
  ["Şube stok aktarımı", "Bornova", "Yanıtlandı"],
] as const;

function Screen({ steps = STEPS, onFinish, startOpen = false }: { steps?: readonly TourStep[]; onFinish?: () => void; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [added, setAdded] = useState(0);
  return (
    <div className="grid min-h-dvh content-start gap-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <div data-tour="arama" className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md bg-surface-sunken px-3 text-base text-muted shadow-well sm:max-w-72">
          <Search aria-hidden className="size-4 shrink-0" /> Talep ya da Sipariş Ara
        </div>
        <Button onClick={() => setOpen(true)}>Turu Başlat</Button>
      </div>
      <div data-tour="ozet" className="grid grid-cols-3 gap-3">
        {[`Açık Talep ${8 + added}`, "Bugün Çözülen 5", "Ortalama Yanıt 6 dk"].map((t) => (
          <div key={t} className="rounded-xl bg-overlay p-3 text-read font-semibold text-strong shadow-raised sm:p-5 sm:text-title">
            {t}
          </div>
        ))}
      </div>
      <ul className="grid divide-y divide-line-soft rounded-xl bg-surface px-4">
        {TICKETS.map(([title, shop, state]) => (
          <li key={title} className="flex items-center gap-3 py-2.5 text-base">
            <span className="min-w-0 flex-1 truncate text-strong">{title}</span>
            <span className="text-small text-muted">{shop}</span>
            <span className="text-small text-body">{state}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-end gap-3">
        <p role="status" className="min-w-0 text-small text-muted">
          {added ? `Talep #${1042 + added} açıldı.` : ""}
        </p>
        <Button data-tour="yeni" variant="secondary" onClick={() => setAdded((n) => n + 1)}>
          Yeni Talep
        </Button>
      </div>
      <ProductTour label="Panel Turu" open={open} onOpenChange={setOpen} steps={steps} onFinish={onFinish} />
    </div>
  );
}

const meta = {
  title: "Bileşenler/Menü ve Pencereler/Ürün Turu",
  id: "product-tour",
  component: ProductTour,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Ekranın önemli parçalarını sırayla gösteren tur: sayfa kararır, hedef bir pencereyle açıkta kalır, yanında kısa başlık ve bir cümle. Hedef `data-tour` ya da seçici; bulunamayan adım atlanır. Kart diyalog: odak alır, Tab içinde döner, ← → adım, Escape kapatır ve odak açana döner. Telefonda kart alta yaslanır. Dört-beş adımı geçme.",
      },
    },
  },
  args: { steps: STEPS, open: false, onOpenChange: () => undefined, onFinish: fn() },
  render: ({ steps, onFinish }) => <Screen steps={steps} onFinish={onFinish} />,
} satisfies Meta<typeof ProductTour>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const start = canvas.getByRole("button", { name: "Turu Başlat" });
    await userEvent.click(start);
    const dialog = await page.findByRole("dialog", { name: "Ara" });
    await expect(dialog).toHaveTextContent("1 / 3");
    await userEvent.keyboard("{ArrowRight}");
    await expect(await page.findByRole("dialog", { name: "Özet" })).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Sırada: Yeni Talep" }));
    await expect(await page.findByRole("dialog", { name: "Yeni Talep" })).toHaveTextContent("3 / 3");
    await expect(page.getByRole("button", { name: "Turu Bitir" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    await expect(start).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "Yeni Talep" }));
    await expect(canvas.getByText("Açık Talep 9")).toBeVisible();
  }),
};

const WITH_MISSING: TourStep[] = [
  STEPS[0]!,
  { target: "kaldirilan-panel", title: "Kaldırılan Panel", body: "Bu hedef sayfada yok." },
  STEPS[1]!,
  { target: "yetkisiz-buton", title: "Yetkisiz Buton", body: "Bu hedef de yok." },
];

export const MissingTargets: Story = {
  tags: ["!autodocs"],
  name: "Hedefi Olmayan Adımlar",
  args: { steps: WITH_MISSING },
  play: async ({ canvasElement, args }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(page.getByRole("button", { name: "Turu Başlat" }));
    await page.findByRole("dialog", { name: "Ara" });
    // Geri gidilecek adım yok; buton atlanan adımı değil gerçekten gidileni söyler.
    await expect(page.queryByRole("button", { name: "Geri" })).toBeNull();
    await userEvent.keyboard("{ArrowRight}");
    await page.findByRole("dialog", { name: "Özet" });
    // Geri, hedefi olmayan 2. adımı aşar.
    await userEvent.keyboard("{ArrowLeft}");
    await expect(await page.findByRole("dialog", { name: "Ara" })).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Sırada: Özet" }));
    await page.findByRole("dialog", { name: "Özet" });
    // Son adımın hedefi yok: tur burada biter ve bitmiş sayılır.
    await userEvent.click(page.getByRole("button", { name: "Turu Bitir" }));
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    await expect(args.onFinish).toHaveBeenCalledTimes(1);
  },
};

export const LongTitles: Story = {
  tags: ["!autodocs"],
  name: "Uzun Adım Adı, Dar Ekran",
  globals: { viewport: { value: "mobile2", isRotated: false } },
  args: {
    steps: [
      STEPS[0]!,
      { ...STEPS[1]!, title: "Dönem Karşılaştırması" },
      { ...STEPS[2]!, title: "Kaydedilmiş Görünümler ve Ekiple Paylaşılan Süzgeçler" },
    ],
  },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(page.getByRole("button", { name: "Turu Başlat" }));
    await page.findByRole("dialog", { name: "Ara" });
    await userEvent.keyboard("{ArrowRight}");
    const dialog = await page.findByRole("dialog", { name: "Dönem Karşılaştırması" });
    const next = within(dialog).getByRole("button", { name: /^Sırada: Kaydedilmiş Görünümler/ });
    const box = dialog.getBoundingClientRect();
    const button = next.getBoundingClientRect();
    // Tek satır, kartın içinde; Geri tam okunur.
    await expect(button.height).toBeLessThanOrEqual(44);
    await expect(button.right).toBeLessThanOrEqual(box.right - 16);
    await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth);
    const back = within(dialog).getByRole("button", { name: "Geri" });
    await expect(back.scrollWidth).toBeLessThanOrEqual(back.clientWidth);
  },
};

/** The tour already on its way: what a new teammate sees on the first visit. */
export const Running: Story = {
  name: "Açık Tur",
  tags: ["!autodocs"],
  render: () => <Screen startOpen />,
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await expect(await page.findByRole("dialog", { name: "Ara" })).toBeInTheDocument();
  },
};
