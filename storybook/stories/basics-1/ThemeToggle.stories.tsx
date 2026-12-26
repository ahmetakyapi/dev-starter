import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Cell, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const SECTIONS = [
  ["ozellikler", "Özellikler", "Pano, takvim ve raporlar tek çalışma alanında."],
  ["fiyatlar", "Fiyatlar", "5 kişiye kadar ücretsiz; sonrası kişi başı aylık ₺120."],
  ["sss", "SSS", "Verilerinizi istediğiniz an CSV olarak dışa aktarabilirsiniz."],
] as const;

const meta = {
  title: "Bileşenler/Temel/Tema Butonu",
  id: "theme-toggle",
  component: ThemeToggle,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Açık/koyu tema butonu. Tema `<html data-theme>` özniteliğinde yaşar; buton onu dinler, kendi durumunu tutmaz, böylece sayfadaki iki buton hep aynı şeyi gösterir. Seçim çerezde saklanır; hareketi azaltmayan kullanıcıda geçiş tıklanan noktadan açılan bir görünüm geçişiyle olur.",
      },
    },
  },
  argTypes: { initialTheme: { control: "inline-radio", options: ["light", "dark"] } },
  args: { initialTheme: "light" },
} satisfies Meta<typeof ThemeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  /* Tıklar ve geri alır: hikaye bittiğinde tema araç çubuğundaki seçimde kalır. */
  play: testOnly(async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button");
    const label = button.getAttribute("aria-label");
    await userEvent.click(button);
    await waitFor(() => expect(button).not.toHaveAttribute("aria-label", label ?? ""));
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("aria-label", label ?? ""));
  }),
};

export const InHeaderBar: Story = {
  name: "Başlık Çubuğunda",
  render: (args) => (
    <div className="w-[min(100vw-2rem,48rem)]">
    <header className="flex items-center justify-between gap-4 rounded-2xl bg-surface px-5 py-3">
      <span className="inline-flex items-center gap-2 text-base font-semibold text-strong">
        <span aria-hidden className="size-6 rounded-sm bg-brand" />
        Pusula
      </span>
      <nav aria-label="Ana menü" className="hidden gap-5 text-small font-medium text-body sm:flex">
        {SECTIONS.map(([id, title]) => (
          <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center hover:text-strong">
            {title}
          </a>
        ))}
      </nav>
      <ThemeToggle {...args} />
    </header>
    <div className="mt-3 grid gap-3">
      {SECTIONS.map(([id, title, body]) => (
        <section key={id} id={id} className="scroll-mt-4 rounded-xl bg-overlay px-5 py-4 shadow-raised target:ring-2 target:ring-primary">
          <h2 className="text-read font-semibold text-strong">{title}</h2>
          <p className="mt-1 text-base text-muted">{body}</p>
        </section>
      ))}
    </div>
    </div>
  ),
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={3}>
      <Cell label="Gri Kuyuda">
        <ThemeToggle initialTheme="light" />
      </Cell>
      <Cell label="Beyaz Karoda" className="bg-overlay">
        <ThemeToggle initialTheme="light" />
      </Cell>
      <Cell label="Sayfa Zemininde" className="bg-page">
        <ThemeToggle initialTheme="light" />
      </Cell>
    </Gallery>
  ),
};
