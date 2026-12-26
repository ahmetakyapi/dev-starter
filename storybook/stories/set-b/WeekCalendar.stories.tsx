import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ComponentProps } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { Code2, Palette, Rocket, Users, Video } from "lucide-react";
import { WeekCalendar, type CalendarEvent } from "@/components/ui/week-calendar";
import { Cell, Frame } from "../_lib/Frame";
import { HAFTA, SIMDI, TOPLANTILAR } from "./_data";
import { testOnly } from "../_lib/testOnly";

const dayName = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", weekday: "long" });
const pad = (n: number) => String(n).padStart(2, "0");
/** The same moment, `hours` later, in the component's local `YYYY-MM-DDTHH:mm` form. */
const later = (iso: string, hours: number) => {
  const d = new Date(iso);
  d.setHours(d.getHours() + hours);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** Pressing an event opens its details above the grid: move it, remove it, bring it back. @live WeekCalendar */
function LiveWeek({ events, onSelect, ...props }: ComponentProps<typeof WeekCalendar>) {
  const [list, setList] = useState(events);
  const [seen, setSeen] = useState(events);
  const [openId, setOpenId] = useState<string | null>(null);
  const [joined, setJoined] = useState<string | null>(null);
  const [removed, setRemoved] = useState<CalendarEvent | null>(null);
  if (seen !== events) {
    setSeen(events);
    setList(events);
  }
  const open = list.find((e) => e.id === openId);
  const call = list.find((e) => e.id === joined);
  const shown = list.map((e) =>
    e.action
      ? {
          ...e,
          action: {
            ...e.action,
            onClick: () => {
              e.action?.onClick();
              setJoined(e.id);
              setOpenId(null);
              setRemoved(null);
            },
          },
        }
      : e,
  );
  return (
    <div className="grid gap-3">
      <div aria-live="polite" className="flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-xl bg-overlay px-4 py-3 shadow-raised">
        {open ? (
          <>
            <div className="min-w-0">
              <h3 className="truncate text-read font-semibold text-strong">{open.title}</h3>
              <p className="text-small text-muted">
                {dayName.format(new Date(open.start))}, {open.start.slice(11)}–{open.end.slice(11)}
                {open.location ? ` · ${open.location}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => setList((l) => l.map((e) => (e.id === open.id ? { ...e, start: later(e.start, 1), end: later(e.end, 1) } : e)))}>
                Bir Saat Ertele
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setList((l) => l.filter((e) => e.id !== open.id));
                  setRemoved(open);
                  setOpenId(null);
                }}
              >
                Takvimden Kaldır
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setOpenId(null)}>
                Kapat
              </Button>
            </div>
          </>
        ) : call ? (
          <>
            <p className="text-small text-strong">{call.title} görüşmesine bağlandınız.</p>
            <Button variant="secondary" size="sm" onClick={() => setJoined(null)}>
              Görüşmeden Ayrıl
            </Button>
          </>
        ) : removed ? (
          <>
            <p className="text-small text-strong">{removed.title} takvimden kaldırıldı.</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setList((l) => [...l, removed]);
                setRemoved(null);
              }}
            >
              Geri Al
            </Button>
          </>
        ) : (
          <p className="text-small text-muted">Ayrıntı için bir etkinlik seçin.</p>
        )}
      </div>
      <WeekCalendar
        {...props}
        events={shown}
        onSelect={(event) => {
          setOpenId(event.id);
          setRemoved(null);
          onSelect?.(event);
        }}
      />
    </div>
  );
}

const meta = {
  title: "Bileşenler/Veri ve Listeler/Haftalık Takvim",
  id: "week-calendar",
  component: WeekCalendar,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Bir haftanın toplantı ve randevuları saat ızgarasında; çakışanlar yan yana şeritlere bölünür, başlangıçları yarım saat ve daha fazla aralıysa basamaklanır (üzerine gelinen öne çıkar), bugünün kolonunda şu an çizgisi. Tarih seçmek için değil (o tarih takvimi). Telefonda ızgara yerine gün gün liste: üstte gün hapları, altında seçili günün saat sıralı etkinlikleri.",
      },
    },
  },
  args: {
    week: HAFTA,
    events: TOPLANTILAR,
    now: SIMDI,
    startHour: 8,
    endHour: 18,
    hourHeight: 52,
    label: "Ürün ekibinin haftası",
  },
  argTypes: {
    events: { control: "object" },
    startHour: { control: { type: "range", min: 0, max: 12, step: 1 } },
    endHour: { control: { type: "range", min: 13, max: 24, step: 1 } },
    hourHeight: { control: { type: "range", min: 36, max: 80, step: 4 } },
  },
  render: (args) => (
    <Frame width="full">
      <LiveWeek {...args} />
    </Frame>
  ),
} satisfies Meta<typeof WeekCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  args: { onSelect: fn() },
  play: testOnly(async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // Etkinlik butonunun adı görünen metinden (başlık, saat, yer); tıklayınca onSelect gelir.
    // Hem ızgarada hem (telefonda) listede aynı ad var: görünür olanı seç.
    const blok = canvas.getAllByRole("button", { name: /Ödeme Akışı Atölyesi/ })[0];
    await userEvent.click(blok);
    await expect(args.onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "t7" }));
    await expect(canvas.getByRole("heading", { name: "Ödeme Akışı Atölyesi" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Bir Saat Ertele" }));
    await expect(canvas.getByRole("heading", { name: "Ödeme Akışı Atölyesi" }).nextElementSibling).toHaveTextContent("11:00–13:00");
    await userEvent.click(canvas.getByRole("button", { name: "Takvimden Kaldır" }));
    await userEvent.click(canvas.getByRole("button", { name: "Geri Al" }));
  }),
};

/** Kart görünümü için zenginleştirilmiş veri: ikon, katılımcı, eylem; son tarihler tüm gün. */
const KART: CalendarEvent[] = [
  ...TOPLANTILAR.map((e) => ({
    ...e,
    icon: e.id === "t2" ? <Palette /> : e.id === "t14" ? <Rocket /> : e.id === "t4" ? <Code2 /> : <Users />,
    attendees: ["Elif Şahin", "Burak Öztürk", "Selin Arslan", "Mert Aksoy", "Can Demir"].slice(0, (Number(e.id.slice(1)) % 5) + 1),
    action: e.location === "Çevrim İçi" ? { label: "Görüşmeye Katıl", icon: <Video />, onClick: fn() } : undefined,
  })),
  { id: "s1", title: "Ödeme Sağlayıcı Sözleşmesi", start: "2026-11-03T00:00", end: "2026-11-03T23:59", allDay: true, series: 6 },
  { id: "s2", title: "Sürüm 2.4 Kod Kilidi", start: "2026-11-05T00:00", end: "2026-11-05T23:59", allDay: true, series: 2 },
];

export const CardVariant: Story = {
  name: "Kart Görünümü",
  args: { variant: "card", events: KART, timeZone: "GMT+3", allDayLabel: "Son Tarih", hourHeight: 112, startHour: 9, endHour: 18, weekdaysOnly: true },
  parameters: {
    docs: {
      description: {
        story:
          "Sade gri kart; süre uzadıkça kart daha çok şey söyler: başlık + saat → iki satır başlık → ikon → katılımcılar → \"Görüşmeye Katıl\" (kısa kartta sağ üstte ikon butonu). Büyük gün numarası ve bugünün altında çizgi, sol üstte saat dilimi, ızgaranın üstünde Tüm Gün satırı. `weekdaysOnly` ile Pazartesi–Cuma.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Son Tarih" })).toBeInTheDocument();
    await expect(canvas.getAllByRole("button", { name: /Görüşmeye Katıl/ }).length).toBeGreaterThan(0);
  },
};

export const Overlaps: Story = {
  name: "Yoğun Çakışma",
  args: {
    events: [
      ...TOPLANTILAR,
      { id: "c1", title: "Yatırımcı Görüşmesi", start: "2026-11-04T10:30", end: "2026-11-04T11:30", location: "Çevrim İçi", series: 4 },
      { id: "c2", title: "Fiyatlandırma Kararı", start: "2026-11-05T13:30", end: "2026-11-05T15:00", series: 2 },
      { id: "c3", title: "Altyapı Bakımı", start: "2026-11-05T13:00", end: "2026-11-05T13:45", series: 6 },
    ],
  },
};

/** Etkinliği bir hafta geriye alır (saat aynı). */
const geri = (iso: string) => {
  const d = new Date(iso);
  d.setDate(d.getDate() - 7);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${iso.slice(11)}`;
};

export const NotThisWeek: Story = {
  name: "Geçmiş Hafta (Şu An Yok)",
  args: { week: "2026-10-26", events: TOPLANTILAR.map((e) => ({ ...e, start: geri(e.start), end: geri(e.end) })) },
};

export const Empty: Story = {
  name: "Boş Hafta",
  args: { events: [] },
};

export const LongTitles: Story = {
  name: "Uzun Başlıklar",
  args: {
    events: [
      { id: "u1", title: "Kurumsal Müşteri Danışma Kurulu Üç Aylık Değerlendirme Toplantısı", start: "2026-11-02T10:00", end: "2026-11-02T12:00", location: "Genel Müdürlük, Büyük Toplantı Salonu", series: 1 },
      { id: "u2", title: "Erişilebilirlik Denetimi Sonuçlarının Ekiplerle Paylaşılması", start: "2026-11-03T09:00", end: "2026-11-03T09:30", series: 5 },
      { id: "u3", title: "Yeni Fiyatlandırma Sayfası için Kullanıcı Görüşmeleri", start: "2026-11-04T13:00", end: "2026-11-04T16:00", location: "Kullanıcı Araştırma Odası", series: 3 },
      { id: "u4", title: "Çeyrek Sonu Finansal Raporun Yönetim Kuruluna Sunumu", start: "2026-11-04T14:00", end: "2026-11-04T15:00", series: 4 },
    ],
  },
};

export const Mobile: Story = {
  name: "Telefon (Gün Gün Liste)",
  globals: { viewport: { value: "mobile2", isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Gün hapları yalnız md altında var; geniş önizlemede (ızgara) sınanacak bir şey yok.
    const persembe = canvas.queryByRole("button", { name: /^5 Kasım Perşembe/ });
    if (!persembe) return;
    await userEvent.click(persembe);
    await expect(persembe).toHaveAttribute("aria-pressed", "true");
  },
};

const join = fn();

export const MobileAction: Story = {
  tags: ["!autodocs"],
  name: "Telefonda Eylem",
  globals: { viewport: { value: "mobile2", isRotated: false } },
  args: {
    variant: "card",
    events: [{ id: "m1", title: "Haftalık Eşitleme", start: "2026-11-05T10:00", end: "2026-11-05T11:00", action: { label: "Görüşmeye Katıl", icon: <Video />, onClick: join } }],
    onSelect: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const persembe = canvas.queryByRole("button", { name: /^5 Kasım Perşembe/ });
    if (!persembe) return;
    join.mockClear();
    await userEvent.click(persembe);
    await userEvent.click(canvas.getByRole("button", { name: /^Görüşmeye Katıl.*Haftalık Eşitleme$/ }));
    await expect(join).toHaveBeenCalledTimes(1);
    await expect(args.onSelect).not.toHaveBeenCalled();
  },
};

export const EndsAtMidnight: Story = {
  tags: ["!autodocs"],
  name: "Gece Yarısında Biten",
  args: {
    startHour: 12,
    endHour: 24,
    events: [{ id: "g1", title: "Gece Bakımı", start: "2026-11-04T22:00", end: "2026-11-05T00:00", series: 2 }],
  },
  play: async ({ canvasElement }) => {
    const block = within(within(canvasElement).getByRole("region")).getByText("Gece Bakımı").closest("li")!;
    // 12 saatlik ızgarada iki saat.
    await expect(parseFloat(block.style.height)).toBeCloseTo((2 / 12) * 100, 1);
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  render: () => (
    <div data-specimen className="grid w-[min(100vw-2rem,60rem)] gap-6">
      <Cell label="Sabah odaklı, sık ızgara (08–13)" className="block p-4">
        <WeekCalendar week={HAFTA} events={TOPLANTILAR} now={SIMDI} startHour={8} endHour={13} hourHeight={72} label="Sabah toplantıları" />
      </Cell>
      <Cell label="Öğleden sonra (12–18)" className="block p-4">
        <WeekCalendar week={HAFTA} events={TOPLANTILAR} now={SIMDI} startHour={12} endHour={18} hourHeight={44} label="Öğleden sonra toplantıları" />
      </Cell>
      <Cell label="Boş hafta" className="block p-4">
        <WeekCalendar week={HAFTA} events={[]} now={SIMDI} startHour={9} endHour={13} hourHeight={44} label="Boş hafta" />
      </Cell>
      <Cell label="Şu an çizgisi olmayan hafta" className="block p-4">
        <WeekCalendar week="2026-11-09" events={[{ id: "s1", title: "Yayın Sonrası Değerlendirme", start: "2026-11-10T10:00", end: "2026-11-10T11:00", series: 2 }]} now={SIMDI} startHour={9} endHour={13} hourHeight={44} label="Gelecek hafta" />
      </Cell>
    </div>
  ),
};
