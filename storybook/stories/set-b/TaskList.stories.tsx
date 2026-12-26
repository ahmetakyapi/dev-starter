import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { TaskList, type Task } from "@/components/ui/task-list";
import { Gallery } from "../_lib/Frame";
import { GrafikHucre, Sahne } from "../charts/_stage";
import { BUGUN, GOREVLER } from "./_data";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Veri ve Listeler/Görev Listesi",
  id: "task-list",
  component: TaskList,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Tek kişinin ya da küçük ekibin yapılacakları: onay kutusu, öncelik, son tarih (geciken \"Gecikti\" diye yazılır), açılır alt görevler, tamamlananları gizle ve satır içi ekleme (yaz, Enter). İş kolonlar arasında akıyorsa kanban panosu. Kısmen biten görevin kutusu belirsiz çizgi gösterir.",
      },
    },
  },
  args: {
    title: "Bu Haftanın İşleri",
    defaultTasks: GOREVLER,
    today: BUGUN,
    defaultHideCompleted: false,
    onChange: fn(),
  },
  argTypes: {
    defaultTasks: { control: "object" },
  },
  render: (args) => (
    <Sahne width="md">
      <TaskList {...args} />
    </Sahne>
  ),
} satisfies Meta<typeof TaskList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const live = canvasElement.querySelector("[aria-live]")!;
    // Satır içi ekleme
    const giris = canvas.getByLabelText("Yeni görev");
    await userEvent.type(giris, "Yayın notlarını yaz{Enter}");
    await expect(canvas.getByText("Yayın notlarını yaz")).toBeInTheDocument();
    await expect(live).toHaveTextContent("Yayın notlarını yaz eklendi");
    await expect(giris).toHaveValue("");
    // İşaretle: başlık etiket, tıklayınca kutu değişir
    await userEvent.click(canvas.getByText("Sprint Gözden Geçirme Sunumunu Hazırla"));
    await expect(canvas.getByRole("checkbox", { name: "Sprint Gözden Geçirme Sunumunu Hazırla" })).toBeChecked();
    await expect(live).toHaveTextContent("tamamlandı");
    // Alt görevleri aç
    const ac = canvas.getByRole("button", { name: "Alt görevler, 2 / 3 tamamlandı" });
    await userEvent.click(ac);
    await expect(ac).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Kapak Yazısını Yaz" }));
    // Son alt görev bitince üst görev de tamamlanır
    await expect(canvas.getByRole("checkbox", { name: "Kuzey Lojistik Teklifini Gönder" })).toBeChecked();
    await expect(args.onChange).toHaveBeenCalled();
  }),
};

export const HideCompleted: Story = {
  name: "Tamamlananlar Gizli",
  args: { defaultHideCompleted: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Ekim Faturalarını Muhasebeye İlet")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Tamamlananları Gizle" }));
    await expect(canvas.getByText("Ekim Faturalarını Muhasebeye İlet")).toBeInTheDocument();
  },
};

export const Empty: Story = {
  name: "Boş",
  args: { defaultTasks: [] },
};

export const AllDone: Story = {
  name: "Hepsi Tamam, Gizli",
  args: {
    defaultHideCompleted: true,
    defaultTasks: GOREVLER.map((t) => ({ ...t, done: true, subtasks: t.subtasks?.map((s) => ({ ...s, done: true })) })),
  },
};

export const LongTitles: Story = {
  name: "Uzun Başlıklar",
  args: {
    defaultTasks: [
      {
        id: "u1",
        title: "Kurumsal Müşteriler için Tek Oturum Açma Yapılandırmasının Adım Adım Belgesini Hazırla ve Destek Ekibiyle Gözden Geçir",
        done: false,
        priority: "high",
        due: "2026-10-30",
        subtasks: [
          { id: "u1a", title: "Kimlik Sağlayıcı Ekran Görüntülerini Güncelle", done: true },
          { id: "u1b", title: "Sık Karşılaşılan Hata Kodlarının Açıklamalarını Ekle", done: false },
        ],
      },
      { id: "u2", title: "Çeyrek Sonu Raporundaki Dönüşüm Oranı Tablosunu Finans Ekibinin Yeni Tanımına Göre Yeniden Hesapla", done: true, priority: "medium", due: "2026-11-02" },
      ...GOREVLER.slice(0, 2),
    ],
  },
};

export const Mobile: Story = {
  name: "Telefon Genişliği",
  globals: { viewport: { value: "mobile2", isRotated: false } },
  parameters: { docs: { story: { inline: false, height: "760px" } } },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  render: () => (
    <Gallery cols={2}>
      <GrafikHucre label="Öncelik, gecikme, alt görev">
        <TaskList title="Bu Haftanın İşleri" defaultTasks={GOREVLER} today={BUGUN} />
      </GrafikHucre>
      <GrafikHucre label="Tamamlananlar gizli">
        <TaskList title="Açık İşler" defaultTasks={GOREVLER} today={BUGUN} defaultHideCompleted />
      </GrafikHucre>
      <GrafikHucre label="Öncelik ve tarih yok">
        <TaskList
          title="Alışveriş Öncesi Kontrol"
          today={BUGUN}
          defaultTasks={[
            { id: "a1", title: "Ödeme Sayfası Metinlerini Oku", done: true },
            { id: "a2", title: "Kargo Ücretini Kontrol Et", done: false },
            { id: "a3", title: "İndirim Kodunu Dene", done: false },
          ]}
        />
      </GrafikHucre>
      <GrafikHucre label="Boş">
        <TaskList title="Yeni Proje" defaultTasks={[]} today={BUGUN} />
      </GrafikHucre>
    </Gallery>
  ),
};

/** Sayfanın sunucudan gelip açılması: hidrasyonda `useId` her ziyarette aynı değeri verir. */
function visit(page: HTMLElement, tasks: readonly Task[], onChange: (tasks: Task[]) => void) {
  const app = <TaskList title="Kayıtlı İşler" defaultTasks={tasks} onChange={onChange} today={BUGUN} />;
  page.innerHTML = renderToString(app);
  return hydrateRoot(page, app);
}

export const AddAfterReload: Story = {
  name: "Yenilemeden Sonra Ekleme",
  tags: ["!autodocs"],
  render: () => (
    <Sahne width="md">
      <div data-testid="page" />
    </Sahne>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = canvas.getByTestId("page");
    let saved: Task[] = [];
    const save = (tasks: Task[]) => {
      saved = tasks;
    };
    const first = visit(page, saved, save);
    await userEvent.type(canvas.getByLabelText("Yeni görev"), "Teklifi gönder{Enter}");
    await waitFor(() => expect(saved).toHaveLength(1));
    first.unmount();
    const second = visit(page, saved, save);
    await userEvent.type(canvas.getByLabelText("Yeni görev"), "Faturayı kes{Enter}");
    // Kimlikler ayrı: yalnız işaretlenen görev tamamlanır.
    await userEvent.click(await canvas.findByRole("checkbox", { name: "Faturayı kes" }));
    await expect(canvas.getByRole("checkbox", { name: "Faturayı kes" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Teklifi gönder" })).not.toBeChecked();
    second.unmount();
  },
};
