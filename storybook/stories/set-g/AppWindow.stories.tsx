import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Compass, Mail, NotebookPen, SquareTerminal } from "lucide-react";
import { AppWindow, WindowStrip } from "@/components/ui/app-window";
import { Cell, Frame, Gallery } from "../_lib/Frame";

const NOTES: Record<string, readonly string[]> = {
  Notlar: ["Pazartesi Toplantısı", "Kış kataloğu cuma günü basılacak.", "Kapak fotoğrafını Zeynep seçiyor.", "Fiyat listesi Mert'te."],
  Tarayıcı: ["ozdemir.example/katalog", "Kış Koleksiyonu", "24 ürün · 3 yeni renk"],
  Terminal: ["Kurulum tamam", "Testler geçti", "Yayında"],
};

const Lines = ({ of = "Notlar" }: { of?: string }) => (
  <div className="space-y-1.5 p-3 text-small text-body">
    {NOTES[of].map((line, i) => (
      <p key={line} className={i === 0 ? "font-semibold text-strong" : undefined}>
        {line}
      </p>
    ))}
  </div>
);

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Uygulama Penceresi",
  id: "app-window",
  component: AppWindow,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Üç pencere butonlu masaüstü penceresi maketi. Ürünü ekran görüntüsü yerine token'la çizilmiş canlı parçalarla anlatır: iki temada doğru, metni seçilebilir, bayatlamaz. `focused` tek pencerede, `ghost` henüz açılmamış pencere. `WindowStrip` pencereleri ekranın dışına taşarak dizer.",
      },
    },
  },
  args: { title: "Notlar", focused: true },
  render: (args) => (
    <Frame>
      <AppWindow {...args} icon={<NotebookPen />} className="h-36 w-64">
        <Lines />
      </AppWindow>
    </Frame>
  ),
} satisfies Meta<typeof AppWindow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Odakta" };

export const States: Story = {
  name: "Durumlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={4}>
      <Cell label="varsayılan">
        <AppWindow title="Tarayıcı" icon={<Compass />} className="h-36 w-full">
          <Lines of="Tarayıcı" />
        </AppWindow>
      </Cell>
      <Cell label="focused">
        <AppWindow title="Notlar" icon={<NotebookPen />} focused className="h-36 w-full">
          <Lines />
        </AppWindow>
      </Cell>
      <Cell label="ghost">
        <AppWindow title="Posta" icon={<Mail />} ghost className="h-36 w-full" />
      </Cell>
      <Cell label='tone="inverse"'>
        <AppWindow title="Terminal" icon={<SquareTerminal />} tone="inverse" className="h-36 w-full">
          <pre className="p-3 font-mono text-micro text-page/80">$ npm test{"\n"}tamam.</pre>
        </AppWindow>
      </Cell>
    </Gallery>
  ),
};

export const Strip: Story = {
  name: "Pencere Şeridi",
  render: () => (
    <Frame width="xl">
      <WindowStrip role="img" aria-label="Dört pencere yan yana, Notlar odakta" className="h-48 w-full">
        <AppWindow title="Tarayıcı" icon={<Compass />} className="w-56">
          <Lines of="Tarayıcı" />
        </AppWindow>
        <AppWindow title="Notlar" icon={<NotebookPen />} focused className="w-64">
          <Lines />
        </AppWindow>
        <AppWindow title="Posta" icon={<Mail />} ghost className="w-56" />
        <AppWindow title="Terminal" icon={<SquareTerminal />} className="w-56">
          <Lines of="Terminal" />
        </AppWindow>
      </WindowStrip>
    </Frame>
  ),
};
