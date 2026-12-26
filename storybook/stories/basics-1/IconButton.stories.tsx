import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bold, Italic, Link2, MoreHorizontal, Pencil, Settings, Share2, Trash2, Underline } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/switch";
import { IconButton } from "@/components/ui/icon-button";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const GLYPHS = { Settings, Pencil, Share2, Trash2, MoreHorizontal } as const;

/** The settings button opens the two settings it stands for. */
function SettingsDemo({ onClick, ...props }: ComponentProps<typeof IconButton>) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid min-h-48 w-64 content-start justify-items-center gap-3">
      <IconButton
        {...props}
        aria-expanded={open}
        onClick={(event) => {
          onClick?.(event);
          setOpen((v) => !v);
        }}
      />
      {open ? (
        <div role="group" aria-label="Bildirim Ayarları" className="w-full rounded-xl bg-overlay px-4 py-2 shadow-raised">
          <Switch label="E-posta Bildirimi" defaultChecked />
          <Switch label="Haftalık Özet" />
        </div>
      ) : null}
    </div>
  );
}

function DeleteDemo({ onClick, ...props }: ComponentProps<typeof IconButton>) {
  const [deleted, setDeleted] = useState(false);
  return (
    <Frame width="md">
      {deleted ? (
        <div role="status" className="flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-xl bg-overlay px-4 py-2 shadow-raised">
          <p className="text-base text-body">FTR-2026-1184 silindi.</p>
          <Button variant="secondary" size="sm" onClick={() => setDeleted(false)}>
            Geri Al
          </Button>
        </div>
      ) : (
        <div className="flex min-h-16 items-center justify-between gap-3 rounded-xl bg-overlay px-4 py-2 shadow-raised">
          <div className="min-w-0">
            <p className="truncate text-base font-medium text-strong">Ata Lojistik</p>
            <p className="text-small text-muted tabular-nums">FTR-2026-1184 · ₺18.420,00</p>
          </div>
          <IconButton
            {...props}
            onClick={(event) => {
              onClick?.(event);
              setDeleted(true);
            }}
          />
        </div>
      )}
    </Frame>
  );
}

const MARKS = [
  ["Kalın", Bold, "font-semibold"],
  ["İtalik", Italic, "italic"],
  ["Altı Çizili", Underline, "underline"],
] as const;

/** A toolbar that formats the text under it and adds a link to it. */
function ToolbarDemo() {
  const [on, setOn] = useState<readonly string[]>([]);
  const [linking, setLinking] = useState(false);
  const [url, setUrl] = useState("ozdemir.example/teklif");
  const [link, setLink] = useState("");
  return (
    <Frame width="md">
      <div className="grid justify-items-center gap-3">
        <div role="toolbar" aria-label="Metin biçimi" className="inline-flex items-center gap-0.5 rounded-lg bg-overlay p-1 shadow-raised">
          {MARKS.map(([name, icon]) => (
            <IconButton
              key={name}
              icon={icon}
              aria-label={name}
              aria-pressed={on.includes(name)}
              className="aria-pressed:bg-primary-wash aria-pressed:text-primary-ink"
              size="sm"
              onClick={() => setOn((list) => (list.includes(name) ? list.filter((n) => n !== name) : [...list, name]))}
            />
          ))}
          <span aria-hidden className="mx-1 h-5 w-px bg-line" />
          <IconButton icon={Link2} aria-label="Bağlantı Ekle" aria-expanded={linking} size="sm" onClick={() => setLinking((v) => !v)} />
        </div>
        {linking ? (
          <form
            className="flex w-full gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setLink(url.trim());
              setLinking(false);
            }}
          >
            <input
              aria-label="Bağlantı Adresi"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              className="min-h-11 min-w-0 flex-1 rounded-md border border-line-strong bg-surface-sunken px-3 text-base text-strong"
            />
            <Button type="submit" variant="secondary">
              Ekle
            </Button>
          </form>
        ) : null}
        <p data-sample className={["w-full rounded-xl bg-overlay p-4 text-base text-body shadow-raised", ...MARKS.filter(([n]) => on.includes(n)).map((m) => m[2])].join(" ")}>
          Teklifi cuma gününe kadar gönderiyoruz.
          {link ? <span className="block text-primary-ink underline">{link}</span> : null}
        </p>
      </div>
    </Frame>
  );
}

const meta = {
  title: "Bileşenler/Butonlar/İkon Butonu",
  id: "icon-button",
  component: IconButton,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Yalnızca ikon taşıyan buton; `aria-label` tipte zorunludur ve Title Case yazılır. Dokunmatikte her boy 44 piksel, `sm` yalnızca fareyle 36'ya iner. Daha zengin ipucu için `Tooltip` ile sar ve `showTitle={false}` ver.",
      },
    },
  },
  argTypes: {
    icon: { control: "select", options: Object.keys(GLYPHS), mapping: GLYPHS },
    variant: { control: "inline-radio", options: ["ghost", "secondary", "primary", "danger"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  args: { icon: Settings, "aria-label": "Ayarları Aç", variant: "secondary", size: "md", disabled: false, onClick: fn() },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  render: (args) => <SettingsDemo {...args} />,
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Ayarları Aç" }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("switch", { name: "Haftalık Özet" })).toBeVisible();
  }),
};

export const Destructive: Story = {
  name: "Yıkıcı Eylem",
  args: { icon: Trash2, "aria-label": "Kaydı Sil", variant: "danger" },
  render: (args) => <DeleteDemo {...args} />,
};

export const Disabled: Story = {
  name: "Devre Dışı",
  args: { disabled: true, icon: Share2, "aria-label": "Paylaş" },
};

export const Toolbar: Story = {
  name: "Araç Çubuğu",
  render: () => <ToolbarDemo />,
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <div data-specimen>
      <Gallery cols={4}>
        {(["ghost", "secondary", "primary", "danger"] as const).map((variant) => (
          <Cell key={variant} label={`${variant} · sm · md · lg`}>
            <div className="flex items-center gap-2">
              {(["sm", "md", "lg"] as const).map((size) => (
                <IconButton
                  key={size}
                  variant={variant}
                  size={size}
                  icon={variant === "danger" ? Trash2 : Pencil}
                  aria-label={variant === "danger" ? `Sil (${size})` : `Düzenle (${size})`}
                />
              ))}
            </div>
          </Cell>
        ))}
      </Gallery>
    </div>
  ),
};
