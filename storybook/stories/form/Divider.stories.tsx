import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { Divider } from "@/components/ui/divider";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { useTask } from "../_lib/useTask";
import { settle } from "./_a11y";
import { testOnly } from "../_lib/testOnly";

/** A sign-in card: the divider separates two ways in, and both work. */
function SignIn() {
  const { busy, run } = useTask();
  const [step, setStep] = useState<"choose" | "email" | "google" | "sent">("choose");
  const [email, setEmail] = useState("mert.aksoy@ozdemir.example");
  if (step === "google" || step === "sent")
    return (
      <div className="grid justify-items-center gap-3 text-center">
        <p role="status" className="text-base text-body">
          {step === "google" ? "Google hesabınızla giriş yapıldı." : `Giriş bağlantısı ${email} adresine gönderildi.`}
        </p>
        <Button variant="ghost" onClick={() => setStep("choose")}>
          Başka Yolla Giriş Yap
        </Button>
      </div>
    );
  return (
    <div className="grid gap-4">
      <Button variant="secondary" aria-busy={busy === "google" || undefined} aria-disabled={busy === "google" || undefined} onClick={() => run("google", () => setStep("google"))}>
        {busy === "google" ? "Google Bekleniyor" : "Google ile Giriş Yap"}
      </Button>
      <Divider label="Ya da" />
      {step === "email" ? (
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            run("email", () => setStep("sent"));
          }}
        >
          <input
            type="email"
            required
            autoFocus
            aria-label="E-posta"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-h-11 rounded-md border border-line-strong bg-surface-sunken px-3 text-base text-strong"
          />
          <Button type="submit" aria-busy={busy === "email" || undefined} aria-disabled={busy === "email" || undefined}>
            {busy === "email" ? "Gönderiliyor" : "Giriş Bağlantısı Gönder"}
          </Button>
        </form>
      ) : (
        <Button variant="secondary" onClick={() => setStep("email")}>
          E-postayla Devam Et
        </Button>
      )}
    </div>
  );
}

const meta = {
  title: "Bileşenler/Temel/Ayırıcı (Divider)",
  id: "divider",
  component: Divider,
  tags: ["autodocs"],
  // Geçişler otursun, a11y denetimi yarım renk yakalamasın (bkz. _a11y.ts).
  afterEach: settle,
  parameters: {
    docs: {
      description: {
        component:
          "İçeriği iki parçaya bölen ince çizgi; kart içinde ikinci kart açmak yerine bölümler bununla ayrılır. Dikey ayırıcı `aria-orientation` taşır; etiketli olan (\"ya da\") separator değildir ki etiket ekran okuyucuda kaybolmasın. Yalnızca görsel ritimse `decorative`.",
      },
    },
  },
  args: {
    orientation: "horizontal",
    tone: "default",
    align: "center",
    decorative: false,
  },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    tone: { control: "inline-radio", options: ["soft", "default", "strong"] },
    align: { control: "inline-radio", options: ["start", "center"] },
    label: { control: "text" },
  },
  render: (args) => (
    <Frame width="sm">
      <div className={args.orientation === "vertical" ? "flex h-10 items-center justify-center gap-4 text-small text-muted" : "grid gap-4"}>
        <p className="text-base text-body">Fatura Bilgileri</p>
        <Divider {...args} />
        <p className="text-base text-body">Teslimat Bilgileri</p>
      </div>
    </Frame>
  ),
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Labeled: Story = {
  name: "Etiketli",
  render: () => (
    <Frame width="sm">
      <SignIn />
    </Frame>
  ),
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Ya da")).toBeVisible();
    await expect(canvas.queryByRole("separator")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Google ile Giriş Yap" }));
    await expect(await canvas.findByText("Google hesabınızla giriş yapıldı.", undefined, { timeout: 3000 })).toBeVisible();
  }),
};

export const Default: Story = {
  name: "Varsayılan",
};

export const Horizontal: Story = {
  name: "Yatay",
  render: () => (
    <Frame width="sm">
      <div className="rounded-lg bg-overlay p-5 shadow-raised">
        <p className="text-base font-semibold text-strong">Sipariş #10482</p>
        <p className="mt-0.5 text-small text-muted">3 ürün, 1.240 TL</p>
        <Divider className="my-4" />
        <p className="text-base font-semibold text-strong">Teslimat</p>
        <p className="mt-0.5 text-small text-muted">Moda Cad. No 18, Kadıköy</p>
      </div>
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("separator")).toBeInTheDocument();
  },
};

export const Vertical: Story = {
  name: "Dikey",
  render: () => (
    <Frame width="sm">
      <div className="flex h-9 items-center justify-center gap-3 text-small text-muted">
        <span>Taslak</span>
        <Divider orientation="vertical" />
        <span>12 Eki</span>
        <Divider orientation="vertical" />
        <span>3 düzenleyen</span>
      </div>
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const [first] = within(canvasElement).getAllByRole("separator");
    await expect(first).toHaveAttribute("aria-orientation", "vertical");
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={3}>
      <Cell label="Yatay, soft">
        <Divider tone="soft" />
      </Cell>
      <Cell label="Yatay, default">
        <Divider />
      </Cell>
      <Cell label="Yatay, strong">
        <Divider tone="strong" />
      </Cell>
      <Cell label="Etiketli, Ortada">
        <Divider label="Ya da" className="w-full" />
      </Cell>
      <Cell label="Etiketli, Başta">
        <Divider label="Dün" align="start" className="w-full" />
      </Cell>
      <Cell label="Dikey">
        <div className="flex h-9 items-center gap-3 text-small text-muted">
          <span>Taslak</span>
          <Divider orientation="vertical" />
          <span>12 Eki</span>
          <Divider orientation="vertical" decorative />
          <span>3 düzenleyen</span>
        </div>
      </Cell>
    </Gallery>
  ),
};
