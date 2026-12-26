"use client";

import { AlertCircle, Eye, EyeOff, MailCheck } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Spinner } from "@/components/ui/spinner";
import { useDelayedFlag } from "@/components/ui/use-delayed-flag";
import { cn } from "@/lib/utils";

/**
 * Giriş kartı: sosyal sağlayıcı butonları, "ya da" ayırıcı, e-posta + şifre
 * (göster/gizle), hata durumu, birincil CTA. `/giris`, `/kayit` sayfasının
 * ortası. Kayıt için aynı kart: `title`, `submitLabel`, `footer` değişir.
 *
 * SUNUCU EYLEMİ: `action` bir server action olabilir ve `useActionState`
 * imzasıyla çağrılır: `(önceki, formData) => Promise<AuthState>`. Dönüşteki
 * `error` kartın üstünde, `fieldErrors` alanın altında görünür; `email`
 * geri dönerse alan yeniden doldurulur (şifre ASLA geri dönmez). Yetki
 * kararı sunucuda: bu kart yalnız toplar ve gösterir.
 *
 *   async function signIn(_: AuthState, data: FormData): Promise<AuthState> {
 *     "use server";
 *     // auth.js / kendi doğrulaman; hata metni kullanıcıya hangi alanın
 *     // yanlış olduğunu SÖYLEMEZ ("e-posta ya da şifre hatalı").
 *   }
 *
 * Sosyal butonlar ayrı bir form: `socialAction` sağlayıcıyı `provider`
 * alanında alır. Marka logosu ve marka rengi YOK: logolar lisanslı varlık
 * ve rengi sakin kabuğu bozar; nötr bir harf karosu + sağlayıcı adı yeter,
 * kullanıcı adı okuyarak seçer.
 *
 * Erişilebilirlik: alan hataları `aria-invalid` + `aria-describedby`, genel
 * hata `role="alert"`; göster/gizle butonu `aria-pressed` taşır ve odağı
 * alandan çalmaz. Bekleme sırasında buton `aria-disabled` değil gerçekten
 * devre dışı, metni "Giriş Yapılıyor" olur. `autoComplete` doğru: tarayıcı
 * ve şifre yöneticisi alanları tanır.
 *
 * BAĞLANTIYLA GİRİŞ (`method="link"`): şifre alanı yok; e-postaya tek
 * kullanımlık giriş bağlantısı gider. Eylem başarıda `{ sentTo: email }`
 * döndürür, form yerini "Bağlantıyı Gönderdik" paneline bırakır (başlık
 * odak alır, `role="status"`); "Başka Adres Kullan" forma döner.
 * `sentAction` panelin eylem yuvası (ör. "E-postayı Aç"). Örnek uygulama ve
 * Storybook bunu kullanır: şifre alanı olmayan form gönderilip kaybolunca
 * tarayıcı "şifre kaydedilsin mi?" diye sormaz.
 *
 *   <AuthCard
 *     action={async (_, data) => ({ email: String(data.get("email")), error: "E-posta ya da şifre hatalı." })}
 *     forgotHref="/sifre"
 *   />
 */

export type AuthState = {
  error?: string;
  fieldErrors?: { email?: string; password?: string };
  email?: string;
  /** `method="link"`: bağlantının gönderildiği adres; varsa "gönderildi" paneli. */
  sentTo?: string;
};

/** `icon`: sağlayıcının kendi işareti (20 px SVG). Google ve GitHub hazır; ötekinde verilmezse yalnız ad yazılır. */
export type AuthProvider = { id: string; label: string; icon?: ReactNode };

type AuthCardProps = {
  action: (state: AuthState, formData: FormData) => Promise<AuthState>;
  /** İlk durum: sunucudan dönen hata ya da "gönderildi" paneli açık başlasın diye. */
  initialState?: AuthState;
  /** Sağlayıcıyla giriş; verilmezse sosyal satır çizilmez. */
  socialAction?: (formData: FormData) => void | Promise<void>;
  providers?: readonly AuthProvider[];
  title?: ReactNode;
  description?: ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
  forgotHref?: string;
  /** Kartın altında, kuyunun içinde: "Hesabın yok mu? Kaydol". */
  footer?: ReactNode;
  /** Kayıt formunda "new-password". */
  passwordAutoComplete?: "current-password" | "new-password";
  /** `password` (varsayılan) e-posta + şifre; `link` yalnız e-posta, giriş bağlantısı gider. */
  method?: "password" | "link";
  /** `method="link"`: "gönderildi" panelinin açıklaması. */
  sentNote?: (email: string) => ReactNode;
  /** `method="link"`: "gönderildi" panelinin eylem yuvası. */
  sentAction?: ReactNode;
  className?: string;
};

const mark = (d: string) => (
  <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-4.5 shrink-0">
    <path d={d} />
  </svg>
);

/** Tek renk işaretler: iki temada da metin rengiyle döner. */
const MARKS: Readonly<Record<string, ReactNode>> = {
  google: mark(
    "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z",
  ),
  github: mark(
    "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  ),
};

const DEFAULT_PROVIDERS: readonly AuthProvider[] = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
];

const FIELD =
  "min-h-11 w-full rounded-md border border-line-strong bg-surface-sunken shadow-well px-3 text-base text-strong transition-[color,background-color,border-color,box-shadow] placeholder:text-muted hover:border-primary-soft focus-visible:border-line-focus focus-visible:shadow-focus aria-invalid:border-danger";

/** Its own component: `useFormStatus` reads the pending state of the surrounding form. */
function SocialButtons({ providers }: { providers: readonly AuthProvider[] }) {
  const { pending, data } = useFormStatus();
  return providers.map((provider) => {
    const busy = pending && data?.get("provider") === provider.id;
    return (
      <button
        key={provider.id}
        type="submit"
        name="provider"
        value={provider.id}
        aria-busy={busy || undefined}
        aria-disabled={pending || undefined}
        onClick={(event) => pending && event.preventDefault()}
        className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-line bg-overlay px-3 text-base font-medium text-strong shadow-raised transition-[background-color,border-color] hover:border-line-strong hover:bg-surface active:translate-y-px"
      >
        {busy ? <Spinner size="sm" tone="current" label="Bağlanıyor" /> : (provider.icon ?? MARKS[provider.id])}
        {provider.label}
        <span className="sr-only"> ile devam et</span>
      </button>
    );
  });
}

export function AuthCard({
  action,
  initialState = {},
  socialAction,
  providers = DEFAULT_PROVIDERS,
  title = "Tekrar Hoş Geldin",
  description = "Hesabına e-posta ya da bir sağlayıcıyla gir.",
  submitLabel = "Giriş Yap",
  pendingLabel = "Giriş Yapılıyor",
  forgotHref,
  footer,
  passwordAutoComplete = "current-password",
  method = "password",
  sentNote = (email) => (
    <>
      <span className="font-semibold text-strong">{email}</span> adresine giriş bağlantısı gönderildi. Bağlantı 15
      dakika geçerli; gelmezse istenmeyen klasörüne bak.
    </>
  ),
  sentAction,
  className,
}: AuthCardProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  // Buton içi spinner 100 ms sonra, çıktıysa en az 500 ms.
  const spinning = useDelayedFlag(pending, 100, 500);
  const [reveal, setReveal] = useState(false);
  // "Başka Adres Kullan" bu yanıtı kapatır; aynı adrese yeniden gönderilince yeni yanıt nesnesi gelir, panel yine açılır.
  const [dismissed, setDismissed] = useState<AuthState | null>(null);
  const sent = method === "link" && state.sentTo && dismissed !== state ? state.sentTo : null;
  const sentHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (sent) sentHeading.current?.focus();
  }, [sent]);
  const id = useId();
  // The button was disabled while waiting, so the focus is gone: back to what needs an answer.
  const answered = useRef(initialState);
  useEffect(() => {
    if (answered.current === state) return;
    answered.current = state;
    const field = state.fieldErrors?.email ? "email" : state.fieldErrors?.password ? "password" : state.error ? "submit" : null;
    if (field && (!document.activeElement || document.activeElement === document.body)) document.getElementById(`${id}-${field}`)?.focus();
  }, [state, id]);
  const emailError = pending ? undefined : state.fieldErrors?.email;
  const passwordError = pending ? undefined : state.fieldErrors?.password;

  return (
    <section aria-labelledby={`${id}-title`} className={cn("w-full max-w-md rounded-2xl bg-surface p-2", className)}>
      <div className="rounded-xl bg-overlay p-6 shadow-raised sm:p-8">
        <header className="mb-6">
          <h2 id={`${id}-title`} className="text-heading font-semibold tracking-tight text-strong">
            {title}
          </h2>
          {description && !sent ? <p className="mt-1.5 text-base text-body">{description}</p> : null}
        </header>

        {sent ? (
          <div role="status" className="grid justify-items-start gap-3 rounded-lg bg-surface p-5">
            <span
              aria-hidden
              className="grid size-10 place-items-center rounded-full bg-success-wash text-success [&_svg]:size-5"
            >
              <MailCheck strokeWidth={1.9} />
            </span>
            <h3 ref={sentHeading} tabIndex={-1} className="text-title font-semibold text-strong outline-none">
              Bağlantıyı Gönderdik
            </h3>
            <p className="text-base text-body">{sentNote(sent)}</p>
            {sentAction ? <div className="mt-1 grid w-full gap-2">{sentAction}</div> : null}
            <button
              type="button"
              onClick={() => setDismissed(state)}
              className="min-h-11 text-small font-medium text-primary-ink underline-offset-4 hover:underline"
            >
              Başka Adres Kullan
            </button>
          </div>
        ) : null}

        {!sent && socialAction && providers.length > 0 ? (
          <>
            <form action={socialAction} className="grid grid-cols-2 gap-2">
              <SocialButtons providers={providers} />
            </form>
            <div className="my-5 flex items-center gap-3 text-small text-muted" role="separator" aria-label="ya da">
              <span aria-hidden className="h-px flex-1 bg-line" />
              <span aria-hidden>ya da</span>
              <span aria-hidden className="h-px flex-1 bg-line" />
            </div>
          </>
        ) : null}

        <form action={formAction} noValidate hidden={!!sent} className="grid gap-4">
          {/* Yeniden gönderirken eski hata kalkar: sonuç henüz belli değil. */}
          {state.error && !pending ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-md bg-danger-wash px-3 py-2.5 text-base text-danger [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0"
            >
              <AlertCircle aria-hidden strokeWidth={2} />
              {state.error}
            </p>
          ) : null}

          <div className="grid gap-1.5">
            <label htmlFor={`${id}-email`} className="text-small font-semibold text-strong">
              E-posta
            </label>
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              defaultValue={state.email}
              // Sunucudan dönen e-posta yeni bir değer: alan yeniden doldurulsun.
              key={state.email ?? ""}
              placeholder="ad@alanadi.example"
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? `${id}-email-error` : undefined}
              className={FIELD}
            />
            {emailError ? (
              <p id={`${id}-email-error`} className="text-small text-danger">
                {emailError}
              </p>
            ) : null}
          </div>

          {method === "password" ? (
            <div className="grid gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={`${id}-password`} className="text-small font-semibold text-strong">
                  Şifre
                </label>
                {forgotHref ? (
                  <Link
                    href={forgotHref}
                    className="relative text-small font-medium text-primary-ink underline-offset-4 before:absolute before:-inset-x-2 before:-inset-y-3.5 hover:underline pointer-fine:before:hidden"
                  >
                    Şifremi Unuttum
                  </Link>
                ) : null}
              </div>
              <div className="relative">
                <input
                  id={`${id}-password`}
                  name="password"
                  type={reveal ? "text" : "password"}
                  autoComplete={passwordAutoComplete}
                  required
                  aria-invalid={passwordError ? true : undefined}
                  aria-describedby={passwordError ? `${id}-password-error` : undefined}
                  className={cn(FIELD, "pr-12")}
                />
                <button
                  type="button"
                  onClick={() => setReveal((value) => !value)}
                  // Fareyle basınca odak alanda kalsın; klavyede buton yine odaklanır.
                  onMouseDown={(event) => event.preventDefault()}
                  aria-pressed={reveal}
                  aria-controls={`${id}-password`}
                  aria-label="Şifreyi Göster"
                  title={reveal ? "Şifreyi Gizle" : "Şifreyi Göster"}
                  className="absolute inset-y-0 right-0 inline-grid w-11 place-items-center rounded-r-md text-muted transition-colors hover:text-strong [&_svg]:size-[1.125rem]"
                >
                  {reveal ? <EyeOff aria-hidden strokeWidth={1.75} /> : <Eye aria-hidden strokeWidth={1.75} />}
                </button>
              </div>
              {passwordError ? (
                <p id={`${id}-password-error`} className="text-small text-danger">
                  {passwordError}
                </p>
              ) : null}
            </div>
          ) : null}

          <button
            id={`${id}-submit`}
            type="submit"
            disabled={pending}
            className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-md bg-cta px-4 text-base font-semibold text-on-brand shadow-cta transition-[opacity,scale] duration-150 hover:opacity-95 active:scale-[0.98] disabled:cursor-progress disabled:hover:opacity-100 disabled:active:scale-100"
          >
            {spinning ? <Spinner size="sm" label={null} className="text-current" /> : null}
            {pending ? pendingLabel : submitLabel}
          </button>
        </form>
      </div>
      {footer ? <div className="px-4 pt-3 pb-2 text-center text-base text-body">{footer}</div> : null}
    </section>
  );
}
