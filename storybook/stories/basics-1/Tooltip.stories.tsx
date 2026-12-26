import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell, Download, Pencil, Settings, Share2 } from "lucide-react";
import { cloneElement, useState, type ComponentProps, type ReactElement } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { IconButton } from "@/components/ui/icon-button";
import { Switch } from "@/components/ui/switch";
import { InfoTip, Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import { settle } from "./_settle";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

/** The tip names the button; pressing it does what the name says. @live Tooltip */
function Live(args: ComponentProps<typeof Tooltip>) {
  const [open, setOpen] = useState(false);
  const trigger = args.children as ReactElement<ComponentProps<typeof IconButton>>;
  return (
    <div className="grid justify-items-center gap-3">
      <Tooltip {...args}>{cloneElement(trigger, { "aria-expanded": open, onClick: () => setOpen((v) => !v) })}</Tooltip>
      {open ? (
        <div role="group" aria-label="Ayarlar" className="w-full rounded-xl bg-overlay px-4 py-2 shadow-raised">
          <Switch label="Sessiz Saatler" />
          <Switch label="Haftalık Özet" defaultChecked />
        </div>
      ) : null}
    </div>
  );
}

const meta = {
  title: "Bileşenler/Menü ve Pencereler/İpucu (Tooltip)",
  id: "tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "`Tooltip` görsel etikettir: ikon butonun adını fareyle gelene ve klavyeyle odaklanana gösterir, dokunmatikte bilerek açılmaz; içine önemli bilgi konmaz. Okunması gereken açıklama için `InfoTip`: farede üzerine gelince, dokunmatikte tıklayınca açılır.",
      },
    },
  },
  argTypes: {
    side: { control: "inline-radio", options: ["top", "right", "bottom", "left"] },
    children: { control: false },
  },
  args: {
    label: "Ayarları Aç",
    side: "top",
    delay: 500,
    children: <IconButton icon={Settings} aria-label="Ayarları Aç" variant="secondary" showTitle={false} />,
  },
  render: (args) => (
    <Frame width="sm" className="min-h-56">
      <div className="pt-12">
        <Live {...args} />
      </div>
    </Frame>
  ),
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan (Kapalı)",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Ayarları Aç" }));
    await expect(canvas.getByRole("switch", { name: "Sessiz Saatler" })).toBeVisible();
  }),
};

export const OpensOnFocus: Story = {
  name: "Klavyeyle Odaklanınca Açılır",
  tags: ["!autodocs"],
  args: { delay: 0 },
  play: async ({ canvasElement, globals }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button", { name: "Ayarları Aç" })).toHaveFocus();
    const tip = await screen.findByText("Ayarları Aç");
    await waitFor(() => expect(tip).toBeVisible());
    await settle(globals);
  },
};

export const InfoTipClosed: Story = {
  name: "Bilgi İpucu (Kapalı)",
  render: () => (
    <Frame width="sm" className="min-h-64">
      <div className="pt-24">
        <p className="flex items-center gap-2 text-small font-medium text-muted">
          F/K Oranı
          <InfoTip label="F/K Nedir">Hisse fiyatının hisse başına yıllık kara oranı. Düşük değer, kara göre ucuz demektir.</InfoTip>
        </p>
        <p className="mt-1 text-display font-bold text-strong tabular-nums">14,2</p>
      </div>
    </Frame>
  ),
};

export const InfoTipOpen: Story = {
  name: "Bilgi İpucu (Tıklayınca Açık)",
  tags: ["!autodocs"],
  render: InfoTipClosed.render,
  play: async ({ canvasElement, globals }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "F/K Nedir" }));
    const popup = await screen.findByRole("dialog", { name: "F/K Nedir" });
    await waitFor(() => expect(popup).toBeVisible());
    await settle(globals);
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <div data-specimen>
      <Gallery cols={2}>
        <Cell label="Araç Çubuğu: TooltipProvider ile Komşular Beklemeden Açılır">
          <TooltipProvider>
            <div className="flex gap-1 rounded-lg bg-overlay p-1 shadow-raised">
              <Tooltip label="Düzenle">
                <IconButton icon={Pencil} aria-label="Düzenle" showTitle={false} size="sm" />
              </Tooltip>
              <Tooltip label="Paylaş">
                <IconButton icon={Share2} aria-label="Paylaş" showTitle={false} size="sm" />
              </Tooltip>
              <Tooltip label="İndir">
                <IconButton icon={Download} aria-label="İndir" showTitle={false} size="sm" />
              </Tooltip>
              <Tooltip label="Bildirimler" side="bottom">
                <IconButton icon={Bell} aria-label="Bildirimler" showTitle={false} size="sm" />
              </Tooltip>
            </div>
          </TooltipProvider>
        </Cell>
        <Cell label="InfoTip: Sayının Yanında Açıklama">
          <p className="flex items-center gap-2 text-base font-medium text-body">
            Aktif Kullanıcı
            <InfoTip label="Aktif Kullanıcı Nedir">Son 30 günde en az bir kez oturum açan kişi sayısı.</InfoTip>
          </p>
        </Cell>
      </Gallery>
    </div>
  ),
};

/** The bubble open over an editor toolbar; the others still open on hover and focus. */
export const Toolbar: Story = {
  name: "Araç Çubuğunda",
  render: () => (
    <div className="grid w-[min(100vw-2rem,22rem)] gap-3 pt-10">
      <TooltipProvider>
        <div role="toolbar" aria-label="Metin Araçları" className="flex justify-center gap-1 justify-self-center rounded-full bg-overlay p-1.5 shadow-floating">
          <Tooltip label="Düzenle">
            <IconButton aria-label="Düzenle" icon={Pencil} />
          </Tooltip>
          <Tooltip label="Ekiple Paylaş" defaultOpen>
            <IconButton aria-label="Ekiple Paylaş" icon={Share2} />
          </Tooltip>
          <Tooltip label="PDF İndir">
            <IconButton aria-label="PDF İndir" icon={Download} />
          </Tooltip>
          <Tooltip label="Hatırlat">
            <IconButton aria-label="Hatırlat" icon={Bell} />
          </Tooltip>
        </div>
      </TooltipProvider>
      <div className="rounded-2xl bg-surface p-5">
        <p className="text-read font-semibold text-strong">Ekim Kavrum Planı</p>
        <p className="mt-1 text-base text-muted">Salı ve cuma kavrum, perşembe tadım. Şube siparişleri pazartesi 12.00 sonrasında bir sonraki haftaya kalır.</p>
      </div>
    </div>
  ),
  play: async () => {
    // The button has only an aria-label, so this text is the open bubble.
    await expect(await screen.findByText("Ekiple Paylaş")).toBeInTheDocument();
  },
};
