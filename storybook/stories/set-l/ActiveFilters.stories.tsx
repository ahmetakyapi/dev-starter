import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { ActiveFilters, type ActiveFilter } from "@/components/ui/active-filters";
import { testOnly } from "../_lib/testOnly";

const ALL: ActiveFilter[] = [
  { id: "status", label: "Durum", value: "Geciken" },
  { id: "region", label: "Bölge", value: "Kıyı" },
  { id: "kind", label: "Tür", value: "Ticarethane" },
];

function Demo() {
  const [filters, setFilters] = useState<ActiveFilter[]>(ALL);
  return (
    <div className="mx-auto max-w-2xl p-6">
      <ActiveFilters
        filters={filters}
        onRemove={(id) => setFilters((list) => list.filter((f) => f.id !== id))}
        onClear={() => setFilters([])}
        summary={`${filters.length === 0 ? 360 : 37 - filters.length * 8} fatura`}
      />
      {filters.length === 0 ? <p className="text-small text-muted">Etkin süzgeç yok: satır hiçbir şey çizmez.</p> : null}
    </div>
  );
}

const meta = {
  title: "Bileşenler/Gezinme/Etkin Filtreler",
  id: "active-filters",
  component: ActiveFilters,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Listenin üstünde \"şu an neye bakıyorum\" satırı: her etkin süzgeç kaldırılabilir bir çip, sonda tek \"Temizle\". Süzgeç yığını (açılır listeler, sekmeler) tek satıra iner, liste neden kısaldığı gözün önünde kalır. Süzgeç yoksa hiçbir şey çizmez. Kaldırılan çipten sonra odağı çağıran taşır. Kuzeyova portalı UX denetiminden (süzgeç yığını).",
      },
    },
  },
  args: { filters: ALL },
  render: () => <Demo />,
} satisfies Meta<typeof ActiveFilters>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Çipleri Kaldır ve Temizle",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Kaldır: Bölge, Kıyı" }));
    await expect(canvas.queryByText("Kıyı")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Temizle" }));
    await expect(canvas.queryByRole("group", { name: "Etkin Süzgeçler" })).not.toBeInTheDocument();
  }),
};

const INVOICES = [
  { name: "Ada Fırın", region: "Kıyı", status: "Geciken", kind: "Ticarethane", total: "₺4.820" },
  { name: "Yıldız Apartmanı", region: "Kıyı", status: "Geciken", kind: "Mesken", total: "₺1.265" },
  { name: "Deniz Balık", region: "Kıyı", status: "Geciken", kind: "Ticarethane", total: "₺3.310" },
  { name: "Koç Market", region: "Merkez", status: "Geciken", kind: "Ticarethane", total: "₺7.140" },
  { name: "Liman Kafe", region: "Kıyı", status: "Ödendi", kind: "Ticarethane", total: "₺2.390" },
] as const;

/** The chips narrow a real list, so removing one is seen at once. */
function FilteredList() {
  const [filters, setFilters] = useState<ActiveFilter[]>(ALL);
  const rows = INVOICES.filter((row) => filters.every((f) => row[f.id as "status" | "region" | "kind"] === f.value));
  return (
    <div className="grid w-[min(100vw-2rem,22rem)] gap-3">
      <ActiveFilters filters={filters} onRemove={(id) => setFilters((list) => list.filter((f) => f.id !== id))} onClear={() => setFilters([])} />
      <ul className="divide-y divide-line-soft rounded-xl bg-overlay px-4 shadow-raised">
        {rows.map((row) => (
          <li key={row.name} className="flex items-center justify-between gap-3 py-2.5 text-base">
            <span className="text-strong">{row.name}</span>
            <span className="text-body tabular-nums">{row.total}</span>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="flex items-center justify-between gap-3 text-small text-muted">
        {rows.length} fatura
        {filters.length < ALL.length ? (
          <button type="button" onClick={() => setFilters(ALL)} className="min-h-11 cursor-pointer font-medium text-primary-ink hover:underline">
            Süzgeçleri Geri Getir
          </button>
        ) : null}
      </p>
    </div>
  );
}

export const InUse: Story = { name: "Listeyi Süzerken", render: () => <FilteredList /> };
