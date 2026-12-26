import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CalendarDays, Mail, MessageSquare, Truck, Wallet } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { expect, userEvent, within } from "storybook/test";
import { IntegrationCard, IntegrationGrid } from "@/components/ui/integration-card";
import { testOnly } from "../_lib/testOnly";

const APPS = [
  { id: "kargo", name: "Kargo", category: "Lojistik", description: "Siparişi kargo firmasına iletir, takip numarasını talebe yazar.", icon: <Truck />, connected: true, lastSync: "4 dk önce eşitlendi" },
  { id: "muhasebe", name: "Muhasebe", category: "Finans", description: "Faturaları ve tahsilatları muhasebe defterine aktarır.", icon: <Wallet />, connected: true, lastSync: "1 sa önce eşitlendi" },
  { id: "takvim", name: "Takvim", category: "Planlama", description: "Randevuları ve teslim tarihlerini ekip takvimine yansıtır.", icon: <CalendarDays />, connected: false },
  { id: "eposta", name: "E-posta", category: "İletişim", description: "Gelen kutusundaki yanıtları taleplerle eşleştirir.", icon: <Mail />, connected: false, setup: "Ücretsiz · 3 dk kurulum" },
  { id: "mesaj", name: "Mesajlaşma", category: "İletişim", description: "Yeni talepleri ekip kanalına bildirir, kanaldan yanıtlanır.", icon: <MessageSquare />, connected: false },
];

function Demo() {
  const [connected, setConnected] = useState<Record<string, boolean>>(Object.fromEntries(APPS.map((a) => [a.id, a.connected])));
  const [sync, setSync] = useState<Record<string, boolean>>({ kargo: true, muhasebe: true });
  return (
    <div className="w-[min(100vw-2rem,56rem)]">
      <h2 className="mb-3 text-read font-semibold text-strong">Entegrasyonlar</h2>
      <IntegrationGrid>
        {APPS.map((a) => (
          <IntegrationCard
            key={a.id}
            {...a}
            connected={connected[a.id]}
            lastSync={a.lastSync ?? "Az önce eşitlendi"}
            syncing={sync[a.id] ?? true}
            onToggle={(v) => setSync((s) => ({ ...s, [a.id]: v }))}
            onConnect={() => setConnected((c) => ({ ...c, [a.id]: true }))}
          />
        ))}
      </IntegrationGrid>
    </div>
  );
}

/** Sync, disconnect and connect again, all on the card. */
function Single(args: ComponentProps<typeof IntegrationCard>) {
  const [connected, setConnected] = useState(true);
  const [syncing, setSyncing] = useState(true);
  return (
    <div className="mx-auto max-w-sm p-6">
      <IntegrationCard
        {...args}
        connected={connected}
        syncing={syncing}
        onToggle={setSyncing}
        onConnect={() => setConnected(true)}
        action={
          connected ? (
            <button type="button" onClick={() => setConnected(false)} className="min-h-11 text-small font-semibold text-body underline-offset-4 hover:underline">
              Bağlantıyı Kes
            </button>
          ) : undefined
        }
      />
    </div>
  );
}

const meta = {
  title: "Bileşenler/Veri ve Listeler/Entegrasyon Kartı",
  id: "integration-card",
  component: IntegrationCard,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Bağlanabilir uygulamanın ızgara karosu. Bağlıysa yeşil \"Bağlı\" hapı, son eşitleme zamanı ve anında etki eden anahtar; değilse \"Bağla\" butonu ve kurulum maliyeti. Kartın tamamı tıklanmaz: bağla butonu ile anahtar ayrı iki hedef. Kebab menü `menu` yuvasında.",
      },
    },
  },
  args: { name: "Kargo", category: "Lojistik", description: "Siparişi kargo firmasına iletir.", icon: <Truck />, connected: true, lastSync: "4 dk önce eşitlendi" },
  render: () => <Demo />,
} satisfies Meta<typeof IntegrationCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Entegrasyon Izgarası",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("switch", { name: "Kargo: Eşitleme" });
    await expect(toggle).toBeChecked();
    await userEvent.click(toggle);
    await expect(toggle).not.toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Takvim Uygulamasını Bağla" }));
    await expect(canvas.getByRole("switch", { name: "Takvim: Eşitleme" })).toBeInTheDocument();
  }),
};

export const WithAction: Story = {
  name: "Kart İçi İşlem",
  parameters: { docs: { description: { story: "`action`: açıklamanın altındaki ikincil işlem (bağlantıyı kes, günlüğü aç). Anahtar eşitlemeyi durdurur, bu işlem bağlantının kendisine dokunur." } } },
  render: (args) => <Single {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Bağlantıyı Kes" }));
    await userEvent.click(canvas.getByRole("button", { name: "Kargo Uygulamasını Bağla" }));
    await expect(canvas.getByRole("button", { name: "Bağlantıyı Kes" })).toBeVisible();
  },
};
