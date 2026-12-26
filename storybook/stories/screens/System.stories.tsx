import { testOnly } from "../_lib/testOnly";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CircleCheck, SearchX } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, fn, userEvent, within } from "storybook/test";
import ErrorBoundary from "@/app/error";
import GlobalError from "@/app/global-error";
import NotFound from "@/app/not-found";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Cell, Frame, Gallery } from "../_lib/Frame";

/* Şablonun 404 metni: boş durum örnekleri metin uydurmasın diye buradan. */
const NOT_FOUND = {
  title: "Sayfa Bulunamadı",
  hint: "Aradığın adres taşınmış ya da hiç var olmamış olabilir.",
  action: "Ana Sayfaya Dön",
} as const;

/** Next'in segment hata sınırına verdiği hata nesnesinin taklidi. */
function failure(digest?: string): Error & { digest?: string } {
  return Object.assign(new Error("Örnek hata"), digest ? { digest } : {});
}

const meta = {
  title: "Ekranlar/Sistem Sayfaları",
  id: "system-pages",
  component: ErrorBoundary,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Bulunamadı, hata ve kök hata sayfaları; hata mesajı yerine yalnız `digest` kimliği gösterilir.",
      },
    },
  },
  args: { error: failure("3170429855"), retry: fn() },
  argTypes: { error: { control: false } },
  decorators: [
    (Story) => (
      <div className="min-h-dvh bg-page text-body">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ErrorBoundary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotFoundPage: Story = {
  name: "Sayfa Bulunamadı (404)",
  render: () => <NotFound />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: NOT_FOUND.title })).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: NOT_FOUND.action })).toHaveAttribute("href", "/");
  },
};

/** The retry works here: the page comes back, and the error can be brought back to look again. */
function Recovering({ retry, ...args }: ComponentProps<typeof ErrorBoundary>) {
  const [fine, setFine] = useState(false);
  if (!fine) {
    return (
      <ErrorBoundary
        {...args}
        retry={() => {
          retry();
          // A real retry takes a moment; the page shows what it is doing meanwhile.
          setTimeout(() => setFine(true), 600);
        }}
      />
    );
  }
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <EmptyState
        icon={<CircleCheck />}
        title="Sayfa Yeniden Açıldı"
        hint="Hata geçiciydi. İkinci denemede de sürerse kimliğiyle destek ekibine yaz."
        action={
          <Button variant="secondary" onClick={() => setFine(false)}>
            Hatayı Geri Getir
          </Button>
        }
      />
    </main>
  );
}

export const ErrorPage: Story = {
  name: "Hata",
  render: (args) => <Recovering {...args} />,
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Hata Kimliği 3170429855")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Tekrar Dene" }));
    await expect(args.retry).toHaveBeenCalledOnce();
    await userEvent.click(await canvas.findByRole("button", { name: "Hatayı Geri Getir" }));
    await expect(canvas.getByText("Hata Kimliği 3170429855")).toBeInTheDocument();
  }),
};

export const ErrorPageWithoutDigest: Story = {
  name: "Hata, Kimlik Yok",
  args: { error: failure() },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByText(/Hata Kimliği/)).not.toBeInTheDocument();
  },
};

/*
 * global-error kendi <html> ve <body>sini basar ve stilleri satır içidir
 * (globals.css yüklenmemiş olabilir): Storybook kökünün içine çizilemez.
 * Statik HTML'i bir iframe'de gösterilir. Sayfa `prefers-color-scheme`
 * izler; iframe içinde bu sorgu çerçeve öğesinin `color-scheme`ine bakar,
 * o yüzden araç çubuğundaki tema oraya yazılır. Buton statik çıktıda tıklanmaz.
 */
export const GlobalErrorPage: Story = {
  name: "Genel Hata Sayfası",
  render: (args, { globals }) => (
    <main className="grid min-h-dvh place-items-center p-4">
      <iframe
        title="Genel Hata Sayfası"
        style={{ colorScheme: globals.theme === "dark" || globals.theme === "Koyu" ? "dark" : "light" }}
        className="h-[32rem] w-full max-w-3xl rounded-2xl border border-line bg-surface"
        srcDoc={`<!doctype html>${renderToStaticMarkup(<GlobalError {...args} />)}`}
      />
    </main>
  ),
};

export const EmptyStateExample: Story = {
  name: "Boş Durum",
  render: () => (
    <main className="grid min-h-dvh place-items-center p-4">
      <Frame>
        <EmptyState
          icon={<SearchX aria-hidden />}
          title={NOT_FOUND.title}
          titleAs="h1"
          hint={NOT_FOUND.hint}
          action={<ButtonLink href="/">{NOT_FOUND.action}</ButtonLink>}
        />
      </Frame>
    </main>
  ),
};

export const AllEmptyStates: Story = {
  name: "Bütün Boş Durumlar",
  render: () => (
    <main className="grid min-h-dvh place-items-center p-4">
      <h1 className="sr-only">Boş Durumlar</h1>
      <Gallery cols={2}>
        <Cell label="İkon, İpucu ve Eylem">
          <EmptyState
            className="w-full"
            icon={<SearchX aria-hidden />}
            title={NOT_FOUND.title}
            hint={NOT_FOUND.hint}
            action={<ButtonLink href="/">{NOT_FOUND.action}</ButtonLink>}
          />
        </Cell>
        <Cell label="Eylemsiz">
          <EmptyState className="w-full" icon={<SearchX aria-hidden />} title={NOT_FOUND.title} hint={NOT_FOUND.hint} />
        </Cell>
        <Cell label="İkonsuz">
          <EmptyState
            className="w-full"
            title={NOT_FOUND.title}
            hint={NOT_FOUND.hint}
            action={<ButtonLink href="/">{NOT_FOUND.action}</ButtonLink>}
          />
        </Cell>
        <Cell label="Yalnız Başlık">
          <EmptyState className="w-full" title={NOT_FOUND.title} />
        </Cell>
      </Gallery>
    </main>
  ),
};
