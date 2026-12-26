import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { AuthCard, type AuthState } from "@/components/ui/auth-card";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

/** Sahte sunucu eylemi: e-postada @ yoksa alan hatası, şifre 8'den kısaysa genel hata. */
async function demoSignIn(_: AuthState, data: FormData): Promise<AuthState> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  if (!email.includes("@")) return { email, fieldErrors: { email: "Geçerli bir e-posta adresi yaz." } };
  if (!password) return { email, fieldErrors: { password: "Şifreni yaz." } };
  if (password.length < 8) return { email, error: "E-posta ya da şifre hatalı." };
  return { email };
}

/** Hiç dönmeyen eylem: bekleme halini sabit göstermek için. */
function neverResolves(): Promise<AuthState> {
  return new Promise<AuthState>(() => undefined);
}

async function demoSocial() {
  await new Promise((resolve) => setTimeout(resolve, 900));
}

const SIGN_IN_FOOTER = (
  <>
    Hesabın yok mu?{" "}
    <Link href="/kayit" className="font-semibold text-strong underline-offset-4 hover:underline">
      Kaydol
    </Link>
  </>
);

const SIGN_UP_FOOTER = (
  <>
    Zaten hesabın var mı?{" "}
    <Link href="/giris" className="font-semibold text-strong underline-offset-4 hover:underline">
      Giriş Yap
    </Link>
  </>
);

const SIGN_UP = {
  title: "Hesap Oluştur",
  description: "Ekibinle birlikte çalışmaya iki dakikada başla.",
  submitLabel: "Kaydol",
  pendingLabel: "Hesap Oluşturuluyor",
  passwordAutoComplete: "new-password" as const,
  footer: SIGN_UP_FOOTER,
};

/** The card with a visible end to the provider path: who signed in, and the way back. @live AuthCard */
function LiveAuthCard(props: ComponentProps<typeof AuthCard>) {
  const [provider, setProvider] = useState<string | null>(null);
  const social = props.socialAction;
  return (
    <div className="grid w-full gap-3">
      <AuthCard
        {...props}
        socialAction={
          social &&
          (async (data: FormData) => {
            const picked = data.get("provider") === "github" ? "GitHub" : "Google";
            setProvider(null);
            await social(data);
            setProvider(picked);
          })
        }
      />
      <div role="status" className="grid justify-items-center gap-2 text-base text-body empty:hidden">
        {provider ? (
          <>
            <p>{provider} hesabınla giriş yapıldı.</p>
            <Button size="sm" variant="ghost" onClick={() => setProvider(null)}>
              Başka Hesapla Gir
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}

const meta = {
  title: "Bloklar/Giriş Kartı",
  id: "auth-card",
  component: AuthCard,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Giriş ve kayıt kartı: sağlayıcı butonları, e-posta, göster/gizle şifre ve sunucu eylemine bağlanan hata durumu. Yetki kararı sunucuda; hata metni hangi alanın yanlış olduğunu söylemez. Marka logosu ve marka rengi yok, sağlayıcı adı okunarak seçilir.",
      },
    },
  },
  args: {
    action: demoSignIn,
    socialAction: demoSocial,
    title: "Tekrar Hoş Geldin",
    description: "Hesabına e-posta ya da bir sağlayıcıyla gir.",
    submitLabel: "Giriş Yap",
    pendingLabel: "Giriş Yapılıyor",
    forgotHref: "/sifremi-unuttum",
    footer: SIGN_IN_FOOTER,
    passwordAutoComplete: "current-password",
  },
  argTypes: {
    action: { control: false },
    socialAction: { control: false },
    footer: { control: false },
    providers: { control: false },
  },
  render: (args) => (
    <Frame width="md" className="bg-page ring-1 ring-line">
      <LiveAuthCard {...args} />
    </Frame>
  ),
} satisfies Meta<typeof AuthCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignIn: Story = {
  name: "Giriş",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button", { name: "Şifreyi Göster" });
    const password = canvas.getByLabelText("Şifre");
    await expect(password).toHaveAttribute("type", "password");
    await userEvent.click(toggle);
    await expect(password).toHaveAttribute("type", "text");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(toggle);
    await userEvent.click(canvas.getByRole("button", { name: /GitHub/ }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("GitHub hesabınla giriş yapıldı"), { timeout: 4000 });
  }),
};

export const SignUp: Story = {
  name: "Kayıt",
  args: SIGN_UP,
};

export const Error: Story = {
  tags: ["!autodocs"],
  name: "Hata",
  parameters: { docs: { description: { story: "Sunucu genel hata döndürdü: kartın üstünde `role=\"alert\"`, e-posta yeniden dolu, şifre boş." } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("E-posta"), "deniz@lidyatekstil.example");
    await userEvent.type(canvas.getByLabelText("Şifre"), "1234");
    await userEvent.click(canvas.getByRole("button", { name: "Giriş Yap" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("E-posta ya da şifre hatalı.");
    await expect(canvas.getByLabelText("E-posta")).toHaveValue("deniz@lidyatekstil.example");
  },
};

export const FieldError: Story = {
  tags: ["!autodocs"],
  name: "Alan Hatası",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("E-posta"), "ahmet.pusula");
    await userEvent.type(canvas.getByLabelText("Şifre"), "uzunbirsifre");
    await userEvent.click(canvas.getByRole("button", { name: "Giriş Yap" }));
    await expect(await canvas.findByText("Geçerli bir e-posta adresi yaz.")).toBeVisible();
    await expect(canvas.getByLabelText("E-posta")).toHaveAttribute("aria-invalid", "true");
    // The keyboard goes on where the answer is needed.
    await waitFor(() => expect(canvas.getByLabelText("E-posta")).toHaveFocus());
  },
};

export const Submitting: Story = {
  tags: ["!autodocs"],
  name: "Gönderiliyor",
  args: { action: neverResolves },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("E-posta"), "deniz@lidyatekstil.example");
    await userEvent.type(canvas.getByLabelText("Şifre"), "guclu-sifre-2026");
    await userEvent.click(canvas.getByRole("button", { name: "Giriş Yap" }));
    const pending = await canvas.findByRole("button", { name: /Giriş Yapılıyor/ });
    await expect(pending).toBeDisabled();
  },
};

export const SignUpWithoutProviders: Story = {
  name: "Sağlayıcısız Kayıt",
  args: { ...SIGN_UP, socialAction: undefined },
};

/** Bağlantı eylemi: geçerli adreste `sentTo` döner, kart "gönderildi" paneline geçer. */
async function demoSendLink(_: AuthState, data: FormData): Promise<AuthState> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const email = String(data.get("email") ?? "").trim();
  if (!email.includes("@")) return { email, fieldErrors: { email: "Geçerli bir e-posta adresi yaz." } };
  return { email, sentTo: email };
}

export const MagicLink: Story = {
  name: "Bağlantıyla Giriş",
  // Vitest'te form eylemi (React 19 `action`) sonuç döndürmüyor: gerçek tarayıcıda Storybook'ta çalışıyor.
  tags: ["!test"],
  args: {
    method: "link",
    action: demoSendLink,
    socialAction: undefined,
    title: "E-postayla Gir",
    description: "Şifre yok: adresine tek kullanımlık giriş bağlantısı gelir.",
    submitLabel: "Giriş Bağlantısı Gönder",
    pendingLabel: "Gönderiliyor",
    forgotHref: undefined,
  },
  parameters: {
    docs: {
      description: {
        story:
          "`method=\"link\"`: şifre alanı yok. Eylem `{ sentTo }` döndürünce form “Bağlantıyı Gönderdik” paneline döner, başlık odak alır; “Başka Adres Kullan” forma geri getirir. Şifre alanı olmadığı için tarayıcı şifre kaydetmeyi sormaz.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('input[type="password"]')).toBeNull();
    await userEvent.type(canvas.getByLabelText("E-posta"), "deniz@ornek.example");
    await userEvent.click(canvas.getByRole("button", { name: "Giriş Bağlantısı Gönder" }));
    const heading = await canvas.findByRole("heading", { name: "Bağlantıyı Gönderdik" }, { timeout: 5000 });
    await waitFor(() => expect(heading).toHaveFocus());
    await expect(canvas.getByText("deniz@ornek.example")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Başka Adres Kullan" }));
    await expect(canvas.getByLabelText("E-posta")).toBeVisible();
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  render: (args) => (
    <Gallery cols={2}>
      <Cell label="Giriş · Sağlayıcılarla">
        <LiveAuthCard {...args} />
      </Cell>
      <Cell label="Kayıt · Yeni Şifre">
        <LiveAuthCard {...args} {...SIGN_UP} />
      </Cell>
      <Cell label="Yalnız E-posta">
        <AuthCard {...args} socialAction={undefined} title="E-postayla Gir" description={undefined} />
      </Cell>
      <Cell label="Bağlantıyla · Şifresiz">
        <AuthCard {...args} method="link" action={demoSendLink} socialAction={undefined} title="E-postayla Gir" description={undefined} submitLabel="Giriş Bağlantısı Gönder" forgotHref={undefined} />
      </Cell>
    </Gallery>
  ),
};
