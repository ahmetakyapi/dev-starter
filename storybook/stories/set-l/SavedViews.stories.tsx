import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { expect, userEvent, within } from "storybook/test";
import { SavedViews, type SavedView } from "@/components/ui/saved-views";
import { testOnly } from "../_lib/testOnly";

const START: SavedView[] = [
  { id: "hepsi", label: "Hepsi", builtin: true, count: 360 },
  { id: "bugun", label: "Bugün Aranacaklar", count: 14 },
  { id: "sorunlu", label: "Sorunlu Sayaçlar", count: 32 },
];

const METERS = [
  { no: "KV-20418", place: "Liman Cad. 14", state: "Okundu", bad: false, today: true },
  { no: "KV-20533", place: "Çınar Sok. 3/2", state: "Sinyal Yok", bad: true, today: true },
  { no: "KV-21007", place: "İskele Meydanı 7", state: "Okundu", bad: false, today: false },
  { no: "KV-21190", place: "Yamaç Evleri B4", state: "Kapak Açık", bad: true, today: false },
];

function Demo() {
  const [views, setViews] = useState<SavedView[]>(START);
  const [value, setValue] = useState("hepsi");
  return (
    <div className="mx-auto w-[min(100vw-2rem,32rem)] rounded-2xl bg-surface p-4">
      <SavedViews
        views={views}
        value={value}
        onValueChange={setValue}
        onSave={(name) => {
          const id = `v-${views.length}`;
          setViews((list) => [...list, { id, label: name }]);
          setValue(id);
        }}
        onDelete={(id) => {
          setViews((list) => list.filter((v) => v.id !== id));
          setValue("hepsi");
        }}
      />
      <ul className="mt-3 grid divide-y divide-line-soft rounded-xl bg-overlay px-4 shadow-raised">
        {METERS.filter((m) => (value === "bugun" ? m.today : value === "sorunlu" ? m.bad : true)).map((m) => (
          <li key={m.no} className="flex items-center gap-3 py-2.5 text-base">
            <span className="font-mono text-small text-muted tabular-nums">{m.no}</span>
            <span className="min-w-0 flex-1 truncate text-strong">{m.place}</span>
            <Badge tone={m.bad ? "warning" : "success"}>{m.state}</Badge>
          </li>
        ))}
      </ul>
      <p className="mt-3 px-1 text-small text-muted">Seçili görünüm: {views.find((v) => v.id === value)?.label}</p>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Gezinme/Kayıtlı Görünümler",
  id: "saved-views",
  component: SavedViews,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Sık kullanılan süzgeç + sıralama birleşimi tek tıkla çip. Sabit görünüm kaldırılamaz; kullanıcının kaydettiği × ile silinir; \"Görünümü Kaydet\" satır içinde ad alanı açar (Enter kaydeder, Esc vazgeçer). Ad boş, çok uzun ya da mevcut bir görünümle aynı olamaz (Türkçe büyük/küçük harf farkı yok sayılır). Neyi içerdiğini bilmez: süzgeçleri görünüme çevirmek çağıranın işi. Kuzeyova portalı UX denetiminden.",
      },
    },
  },
  args: { views: START, value: "hepsi", onValueChange: () => {} },
  render: () => <Demo />,
} satisfies Meta<typeof SavedViews>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Kaydet ve Sil",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Görünümü Kaydet" }));
    const input = canvas.getByRole("textbox", { name: "Görünüm adı" });
    await userEvent.type(input, "bugün aranacaklar{Enter}");
    await expect(canvas.getByRole("alert")).toHaveTextContent("zaten var");
    await userEvent.clear(input);
    await userEvent.type(input, "Işıklı Hat{Enter}");
    await expect(canvas.getByRole("button", { name: "Işıklı Hat" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Sil: Işıklı Hat" }));
    await expect(canvas.queryByRole("button", { name: "Işıklı Hat" })).not.toBeInTheDocument();
  }),
};
