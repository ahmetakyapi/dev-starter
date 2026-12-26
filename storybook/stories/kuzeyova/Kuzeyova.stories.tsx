import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { testOnly } from "../_lib/testOnly";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { CUSTOMERS } from "./_data";
import { MapOptions } from "./_map-options";
import { KuzeyovaApp } from "./_app";
import { KitGallery } from "./_kit-demo";
import { settle } from "./_settle";
import { advanceWorkOrder, cutStatus, getWorkOrders } from "./_store";

/** Telefonda masaüstü öğeleri gizli: yalnızca görüneni tıkla. */
function visible(el: Element | null | undefined): el is HTMLElement {
  return !!el && (el as HTMLElement).offsetParent !== null;
}

/** Kenar çubuğundan (telefonda çekmeceden) bir sayfaya git ve başlığını bekle. */
async function go(root: HTMLElement, label: string) {
  const canvas = within(root);
  const pick = () =>
    canvas
      .queryAllByRole("navigation", { name: "Ana Gezinme" })
      .filter(visible)
      .flatMap((nav) => within(nav).queryAllByRole("link"))
      .find((a) => a.textContent?.startsWith(label));
  let link = pick();
  if (!link) {
    await userEvent.click(canvas.getByRole("button", { name: "Gezinmeyi Aç" }));
    await waitFor(() => expect(pick()).toBeTruthy());
    link = pick();
  }
  await userEvent.click(link!);
  await canvas.findByRole("heading", { level: 1, name: label }, { timeout: 3000 });
}

/** Adresten derin bağlantıyla (yenileme, geri tuşu) açıldıysa ilk-sayfa varsayımlı oynatma testleri atlanır. */
const deepLinked = () => {
  const q = new URLSearchParams(window.location.search);
  return q.has("e_view") && q.get("e_story") === q.get("id");
};

async function command(root: HTMLElement, query: string) {
  await userEvent.keyboard("{Control>}k{/Control}");
  const box = await within(root.ownerDocument.body).findByPlaceholderText("Abone, sayaç, sayfa ya da komut ara");
  await userEvent.type(box, query);
  await userEvent.keyboard("{Enter}");
}

const meta = {
  title: "Portal",
  id: "portal",
  component: KuzeyovaApp,
  // autodocs YOK: kenar çubuğundan açınca açıklama sayfası değil doğrudan uygulama (Overview) açılır.
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Elektrik dağıtım şirketi operasyon portalı: tıklanabilir, tek kurgusal şirketin (Kuzeyova, 360 abone) tek sahte verisiyle çalışan bir demo. Sol menü: Pano; Aboneler, Başvurular, Abone Kaydı; Sayaçlar, Envanter, Okumalar, Saha Okuma, Ham Veri, Üreticiler; Faturalar, Ödemeler, İtirazlar ve Mahsup; Arıza ve Kesintiler, Çağrı Merkezi, Kaçak Vakaları, İş Emirleri, Şebeke ve Trafo; Tedarikçiler; Raporlar; Uyum Merkezi, Ayarlar. Tek depo: bir sayfada yapılan işlem (ödeme, onay, ekip ataması) rozetleri, panoyu ve abone bakiyesini aynı anda günceller; adres çubuğu ve geri tuşu çalışır. Abone, sayaç, okuma, fatura ve ödeme listeleri tek kaynaktan türer: panodaki her toplam listelerin toplamıdır. ⌘K ile abone adı, tesisat no ya da sayaç seri no aranır; açık ve koyu temada aynı kalitede. Bütün veri ÖRNEKTİR.",
      },
    },
  },
  args: { initialPage: "dashboard", initialParams: {}, initialPeriod: "3" },
  argTypes: {
    initialPage: {
      control: "select",
      options: ["dashboard", "customers", "register", "meters", "readings", "rawdata", "invoices", "payments", "suppliers", "outages", "reports", "settings", "applications", "stock", "field", "producers", "disputes", "calls", "leaks", "workorders", "grid", "compliance"],
    },
    initialPeriod: { control: "inline-radio", options: ["1", "3", "6"] },
    initialParams: { control: false },
  },
} satisfies Meta<typeof KuzeyovaApp>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "Uygulama (Gezinmeli)",
  parameters: { docs: { description: { story: "Bütün portal: kenar çubuğundan, ⌘K komut paletinden ve sayfa içi bağlantılardan gezilir; geçişte üstte gezinme çubuğu ve iskelet." } } },
  play: testOnly(async ({ canvasElement, globals }) => {
    if (deepLinked()) return;
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { level: 1, name: "Pano" });
    await go(canvasElement, "Faturalar");
    await go(canvasElement, "Sayaçlar");
    await command(canvasElement, CUSTOMERS[0].id);
    await canvas.findByRole("heading", { level: 1, name: `${CUSTOMERS[0].id} · ${CUSTOMERS[0].name}` }, { timeout: 3000 });
    await go(canvasElement, "Pano");
    await settle(globals);
  }),
};

export const Dashboard: Story = {
  name: "Pano",
  parameters: { docs: { description: { story: "Altı hücreli ölçü şeridi (aktif abone, tüketim, tahsilat oranı, kayıp/kaçak, açık arıza, okunamayan sayaç), günlük yük eğrisi, tahakkuk ve tahsilat, bölgeye göre kayıp/kaçak, sıradaki işler, sistem durumu ve dikkat gerektirenler. Dönem seçimi hepsini birlikte değiştirir." } } },
  play: testOnly(async ({ canvasElement, globals }) => {
    if (deepLinked()) return;
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("radio", { name: "6 Ay" }));
    await waitFor(() => expect(canvas.getByRole("radio", { name: "6 Ay" })).toHaveAttribute("aria-checked", "true"));
    await userEvent.click(canvas.getByRole("radio", { name: "3 Ay" }));
    await expect(canvas.getByRole("heading", { name: "Dikkat Gerektirenler" })).toBeInTheDocument();
    await settle(globals);
  }),
};

export const DashboardLastMonth: Story = {
  name: "Pano (Son Ay)",
  args: { initialPeriod: "1" },
  play: async ({ globals }) => settle(globals),
};

export const Customers: Story = { name: "Aboneler", args: { initialPage: "customers" }, play: async ({ globals }) => settle(globals) };
export const Register: Story = { name: "Abone Kaydı", args: { initialPage: "register" }, play: async ({ globals }) => settle(globals) };
export const Meters: Story = { name: "Sayaçlar", args: { initialPage: "meters" }, play: async ({ globals }) => settle(globals) };
export const Readings: Story = { name: "Okumalar", args: { initialPage: "readings" }, play: async ({ globals }) => settle(globals) };
export const RawData: Story = { name: "Ham Veri", args: { initialPage: "rawdata" }, play: async ({ globals }) => settle(globals) };
export const Invoices: Story = {
  name: "Faturalar",
  args: { initialPage: "invoices" },
  play: testOnly(async ({ canvasElement, globals }) => {
    await settle(globals);
    const canvas = within(canvasElement);
    // A month of the ledger filters the list, and the way back is visible.
    await userEvent.click(await canvas.findByRole("button", { name: /^Temmuz 2026: tahakkuk/ }));
    await userEvent.click(await canvas.findByRole("button", { name: /Temmuz 2026 Seçili/ }));
    await expect(canvas.getByRole("button", { name: /^Temmuz 2026: tahakkuk/ })).toHaveAttribute("aria-pressed", "false");
    // An invoice opened from far down the list starts at its own top; back returns to the row.
    const place = () => Math.max(window.scrollY, document.getElementById("icerik")?.scrollTop ?? 0);
    const row = (await canvas.findAllByRole("link", { name: /^F-/ })).at(-1)!;
    row.scrollIntoView({ block: "center" });
    const before = place();
    await expect(before).toBeGreaterThan(200);
    await userEvent.click(row);
    await waitFor(() => expect(place()).toBe(0));
    window.history.back();
    await waitFor(() => expect(Math.abs(place() - before)).toBeLessThan(4));
  }),
};
export const Payments: Story = { name: "Ödemeler", args: { initialPage: "payments" }, play: async ({ globals }) => settle(globals) };
export const Suppliers: Story = { name: "Tedarikçiler", args: { initialPage: "suppliers" }, play: async ({ globals }) => settle(globals) };
export const Outages: Story = { name: "Arıza ve Kesintiler", args: { initialPage: "outages" }, play: async ({ globals }) => settle(globals) };
export const Reports: Story = { name: "Raporlar", args: { initialPage: "reports" }, play: async ({ globals }) => settle(globals) };
export const Settings: Story = { name: "Ayarlar", args: { initialPage: "settings" }, play: async ({ globals }) => settle(globals) };

/** Açık iş emrinde "Atandı Olarak İşaretle" tek adım ilerler; bir adımı atlayıp "Yolda"ya geçmez. */
export const WorkOrders: Story = {
  name: "İş Emirleri",
  args: { initialPage: "workorders" },
  play: testOnly(async ({ canvasElement, globals }) => {
    if (deepLinked()) return;
    await settle(globals);
    const cut = getWorkOrders().find((w) => w.type === "kesme" && w.status === "acik" && w.customerId);
    expect(cut).toBeTruthy();
    // Açık kesme emri olan aboneye ikinci emir verilemez.
    expect(cutStatus(cut!.customerId!)).toMatchObject({ eligible: false, inProgress: true });
    const body = within(canvasElement.ownerDocument.body);
    const name = CUSTOMERS.find((c) => c.id === cut!.customerId)!.name;
    await userEvent.click(within(canvasElement).getAllByText(new RegExp(name)).filter(visible)[0]);
    await userEvent.click(await body.findByRole("button", { name: /Atandı Olarak İşaretle/ }));
    await waitFor(() => expect(getWorkOrders().find((w) => w.id === cut!.id)).toMatchObject({ status: "atandi" }));
    expect(getWorkOrders().find((w) => w.id === cut!.id)?.assignee).toBeTruthy();
    // Bugün Cumartesi, emir Pazartesiye planlı: kesme günü gelmeden sahaya çıkmaz.
    advanceWorkOrder(cut!.id);
    expect(getWorkOrders().find((w) => w.id === cut!.id)?.status).toBe("atandi");
    // Form da kesme kurallarından geçer: borcu olmayan aboneye kesme emri açılmaz. Liste diyaloğun içinde açılır.
    await userEvent.click(within(canvasElement.ownerDocument.querySelector<HTMLElement>("dialog[open]")!).getAllByRole("button", { name: "Kapat" })[0]);
    const free = CUSTOMERS.find((c) => c.status === "aktif" && cutStatus(c.id).overdueDays === 0)!;
    await waitFor(() => expect(canvasElement.ownerDocument.querySelector("dialog[open]")).toBeNull());
    await userEvent.click(within(canvasElement).getAllByRole("button", { name: /İş Emri Aç/ }).filter(visible)[0]);
    const form = within(await body.findByRole("dialog", { name: "İş Emri Aç" }));
    await userEvent.click(form.getByRole("combobox", { name: "İş Türü" }));
    await userEvent.click(await form.findByRole("option", { name: "Enerji Kesme" }));
    await userEvent.type(form.getByRole("combobox", { name: "Abone" }), free.installation);
    await userEvent.click(await form.findByRole("option", { name: new RegExp(free.installation) }));
    await userEvent.type(form.getByRole("textbox", { name: "Neden" }), "Deneme");
    await expect(form.getByText("Bu İş Emri Şimdilik Açılamaz")).toBeVisible();
    await expect(form.getByRole("button", { name: "İş Emri Aç" })).toBeDisabled();
  }),
};

export const Kit: Story = {
  name: "Kit (Ortak Parçalar)",
  parameters: {
    docs: { description: { story: "Sayfaların ortak dili: sayı biçimi, PageHero ve Metric, role göre TodayBand, BarTarget, StepCountChart, RowLink ve j/k, FilterBar, boş/hata/yetkisiz durumlar. Rolü değiştirince Bugün Senin İşin bandı değişir." } },
  },
  render: () => <KitGallery />,
  play: testOnly(async ({ canvasElement, globals }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("radio", { name: "Tahsilat" }));
    await waitFor(() => expect(canvas.getByRole("radio", { name: "Tahsilat" })).toHaveAttribute("aria-checked", "true"));
    await expect(canvas.getByRole("heading", { name: "Bugün Senin İşin" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "Yönetici" }));
    await settle(globals);
  }),
};

export const MapLooks: Story = {
  name: "Harita Seçenekleri",
  render: () => <MapOptions />,
  play: async ({ globals }) => settle(globals),
};
