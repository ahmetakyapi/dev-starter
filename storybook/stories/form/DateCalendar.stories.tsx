import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ComponentProps, type ReactNode } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { DateCalendar, type DateRange } from "@/components/ui/date-calendar";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { hydrateReduced } from "../_lib/hydrate";
import { useTask } from "../_lib/useTask";
import { settle } from "./_a11y";
import { NOV, dayLabel, isSunday } from "./_data";
import { testOnly } from "../_lib/testOnly";

const range = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long" });

/** Takvim kendi kartında durur: gri kuyu içinde beyaz karo. */
function Card({ children }: { children: ReactNode }) {
  return <div className="w-full max-w-[22rem] rounded-lg bg-overlay p-3 shadow-raised">{children}</div>;
}

/** The day picked in the calendar is read out under it, and can be booked. */
function Booking(props: ComponentProps<typeof DateCalendar>) {
  const [day, setDay] = useState<Date | null>(props.mode === "range" ? null : ((props.defaultValue as Date | null | undefined) ?? null));
  const [booked, setBooked] = useState<Date | null>(null);
  const { busy, run } = useTask();
  if (props.mode === "range")
    return (
      <Card>
        <DateCalendar {...props} />
      </Card>
    );
  const saved = day !== null && booked?.getTime() === day.getTime();
  return (
    <div className="grid justify-items-center gap-3">
      <Card>
        <DateCalendar
          {...props}
          onValueChange={(next) => {
            setDay(next);
            props.onValueChange?.(next);
          }}
        />
      </Card>
      <p role="status" className="text-center text-small text-muted">
        {day ? (saved ? `${dayLabel.format(day)} için randevu alındı.` : dayLabel.format(day)) : "Bir gün seçin."}
      </p>
      <Button aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined} disabled={!day || saved} onClick={() => day && run("book", () => setBooked(day))}>
        {busy ? "Kaydediliyor" : saved ? "Randevu Alındı" : "Randevu Al"}
      </Button>
    </div>
  );
}

function RangeDemo() {
  const [value, setValue] = useState<DateRange | null>({ start: NOV(16), end: NOV(21) });
  return (
    <div className="grid justify-items-center gap-3">
      <Card>
        <DateCalendar mode="range" label="Konaklama" value={value} onValueChange={setValue} defaultMonth={NOV(1)} isDateDisabled={isSunday} />
      </Card>
      <p className="text-small text-muted" aria-live="polite">
        {value ? (value.end ? range.formatRange(value.start, value.end) : `${range.format(value.start)}, çıkış günü seçin`) : "Giriş günü seçin"}
      </p>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Form/Takvim",
  id: "date-calendar",
  component: DateCalendar,
  tags: ["autodocs"],
  // Geçişler otursun, a11y denetimi yarım renk yakalamasın (bkz. _a11y.ts).
  afterEach: settle,
  parameters: {
    docs: {
      description: {
        component:
          "Satır içi ay takvimi: tek gün ya da tarih aralığı (rezervasyon paneli, filtre kenar çubuğu). Açılır kutu gerekiyorsa Tarih Seçici kullanın; doğum tarihi gibi yıllar öncesi değerler için takvim yanlış araçtır. Hafta pazartesi başlar; ←/→ gün, ↑/↓ hafta, PageUp/PageDown ay gezer.",
      },
    },
  },
  args: {
    label: "Randevu Günü",
    defaultMonth: NOV(1),
    defaultValue: NOV(5),
  },
  argTypes: {
    // The two modes are a union type, which the documentation tool cannot read: the table is written here.
    mode: { control: false, description: "Tek gün ya da tarih aralığı. Verilmezse tek gün.", table: { type: { summary: '"single" | "range"' } } },
    value: { control: false, description: "Seçim dışarıda tutuluyorsa. Aralıkta `{ start, end }`.", table: { type: { summary: "Date | null · DateRange | null" } } },
    defaultValue: { control: "date", description: "Seçim bileşende tutuluyorsa ilk değer.", table: { type: { summary: "Date | null · DateRange | null" } } },
    onValueChange: { control: false, description: "Gün seçilince çağrılır; aralıkta her iki tıkta.", table: { type: { summary: "(value: Date | DateRange) => void" } } },
    min: { control: false, description: "Bundan önceki günler seçilemez.", table: { type: { summary: "Date" } } },
    max: { control: false, description: "Bundan sonraki günler seçilemez.", table: { type: { summary: "Date" } } },
    isDateDisabled: { control: false, description: "Tek tek kapalı günler: hafta sonu, dolu gün.", table: { type: { summary: "(date: Date) => boolean" } } },
    defaultMonth: { control: "date", description: "İlk görünen ay; verilmezse seçim ya da bugün.", table: { type: { summary: "Date" } } },
    markedDates: { control: false, description: "Altında nokta görünen günler: etkinlik, son tarih.", table: { type: { summary: "(date: Date) => boolean" } } },
    markedLabel: { control: false, description: "İşaretli günün ekran okuyucu metni.", table: { type: { summary: "string" } } },
    autoFocus: { control: false, description: "Açılınca seçili güne odaklanır.", table: { type: { summary: "boolean" } } },
    className: { control: false, description: "Kapsayıcının sınıfı.", table: { type: { summary: "string" } } },
  },
  render: (args) => (
    <Frame width="sm">
      <Booking key={String(args.mode)} {...args} />
    </Frame>
  ),
} satisfies Meta<typeof DateCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: dayLabel.format(NOV(5)) }));
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("button", { name: dayLabel.format(NOV(6)) })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("button", { name: dayLabel.format(NOV(13)) })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("button", { name: dayLabel.format(NOV(13)) }).closest("td")).toHaveAttribute("aria-selected", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Randevu Al" }));
    await expect(await canvas.findByText(`${dayLabel.format(NOV(13))} için randevu alındı.`, undefined, { timeout: 3000 })).toBeVisible();
  }),
};

export const SingleDay: Story = {
  name: "Tek Gün",
  args: { label: "Teslim Günü", defaultValue: NOV(21) },
};

export const Range: Story = {
  name: "Aralık",
  render: () => (
    <Frame width="sm">
      <RangeDemo />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: dayLabel.format(NOV(3)) }));
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{Enter}");
    await expect(canvas.getByText(range.formatRange(NOV(3), NOV(6)))).toBeInTheDocument();
  },
};

export const DisabledDays: Story = {
  name: "Devre Dışı Günler",
  render: () => (
    <Frame width="sm">
      <Card>
        <DateCalendar label="Randevu Günü" defaultMonth={NOV(1)} min={NOV(4)} max={NOV(27)} isDateDisabled={isSunday} />
      </Card>
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const sunday = canvas.getByRole("button", { name: dayLabel.format(NOV(8)) });
    await expect(sunday).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(sunday);
    await expect(sunday.closest("td")).toHaveAttribute("aria-selected", "false");
  },
};

/** Etkinlikli günler: 3, 4, 10, 17, 24 Kasım. */
const BUSY = new Set([3, 4, 10, 17, 24]);

export const MarkedDays: Story = {
  name: "Etkinlik Noktaları",
  parameters: { docs: { description: { story: "`markedDates`: etkinlik olan günlerin altında soluk nokta; ekran okuyucu \"…, etkinlik var\" der. Bugünün noktası vurgu renginde kalır." } } },
  render: () => (
    <Frame width="sm">
      <Card>
        <DateCalendar label="Randevu Günü" defaultMonth={NOV(1)} markedDates={(d) => d.getMonth() === 10 && BUSY.has(d.getDate())} />
      </Card>
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: `${dayLabel.format(NOV(10))}, etkinlik var` })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: dayLabel.format(NOV(11)) })).toBeInTheDocument();
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={3}>
      <Cell label="Tek Gün">
        <Card>
          <DateCalendar label="Randevu Günü" defaultValue={NOV(5)} defaultMonth={NOV(1)} />
        </Card>
      </Cell>
      <Cell label="Aralık, Haftayı Aşan">
        <Card>
          <DateCalendar mode="range" label="Konaklama" defaultValue={{ start: NOV(16), end: NOV(21) }} defaultMonth={NOV(1)} />
        </Card>
      </Cell>
      <Cell label="Pazar Kapalı, Sınırlı">
        <Card>
          <DateCalendar label="Teslim Günü" defaultMonth={NOV(1)} min={NOV(4)} max={NOV(27)} isDateDisabled={isSunday} />
        </Card>
      </Cell>
    </Gallery>
  ),
};

function PresetDemo() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 11, 10));
  return (
    <Frame width="sm">
      <Card>
        <button
          type="button"
          aria-pressed={value?.getTime() === new Date(2027, 2, 5).getTime()}
          onClick={() => setValue(new Date(2027, 2, 5))}
          className="mb-2 min-h-11 rounded-md bg-surface px-3 text-small font-medium text-strong aria-pressed:bg-primary-wash aria-pressed:text-primary-ink"
        >
          5 Mart 2027
        </button>
        <DateCalendar label="Teslim Günü" value={value} onValueChange={setValue} />
      </Card>
    </Frame>
  );
}

export const ChangedFromOutside: Story = {
  tags: ["!autodocs"],
  name: "Dışarıdan Değişen Tarih",
  render: () => <PresetDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const preset = canvas.getByRole("button", { name: "5 Mart 2027" });
    await userEvent.click(preset);
    await expect(canvas.getByRole("grid", { name: "Teslim Günü, Mart 2027" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: dayLabel.format(new Date(2027, 2, 5)) }).closest("td")).toHaveAttribute("aria-selected", "true");
    await expect(preset).toHaveFocus();
    // Ay gezmek seçimi değiştirmez ve geri zıplamaz.
    await userEvent.click(canvas.getByRole("button", { name: "Sonraki Ay" }));
    await expect(canvas.getByRole("grid", { name: "Teslim Günü, Nisan 2027" })).toBeInTheDocument();
  },
};

/** Seçilen günü haftanın pazartesisine çeken hafta seçici. */
function WeekDemo() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 11, 16));
  // A regression fixture: pressing another day of the chosen week is meant to change nothing.
  return (
    <div data-specimen>
    <Card>
      <DateCalendar
        label="Hafta"
        value={value}
        onValueChange={(d) => setValue(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)))}
      />
    </Card>
    </div>
  );
}

export const RoundedByParent: Story = {
  tags: ["!autodocs"],
  name: "Haftaya Yuvarlanan Seçim",
  render: () => <WeekDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const clicked = canvas.getByRole("button", { name: dayLabel.format(new Date(2026, 11, 3)) });
    await userEvent.click(clicked);
    // Üst bileşen 30 Kasım yazar: gün aralık görünümünde durur, ay atlamaz, odak kaybolmaz.
    await expect(canvas.getByRole("grid", { name: "Hafta, Aralık 2026" })).toBeInTheDocument();
    await expect(clicked).toHaveFocus();
  },
};

export const BuiltInAnotherMonth: Story = {
  tags: ["!autodocs"],
  name: "Başka Ayda Derlenen Sayfa",
  play: async ({ canvasElement }) => {
    const { page, errors, cleanup } = await hydrateReduced(canvasElement, <DateCalendar label="Statik" />, new Date(2020, 11, 15));
    await expect(errors).toEqual([]);
    const now = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric" }).format(new Date());
    await expect(within(page).getByRole("grid", { name: `Statik, ${now}` })).toBeVisible();
    cleanup();
  },
};
