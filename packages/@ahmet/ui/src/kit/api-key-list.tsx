// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { ChevronDown, Clock, KeyRound, Plus, Trash2 } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { CopyButton } from "./copy-button";
import { InlineConfirm } from "./inline-confirm";
import { cn } from "../utils";

/**
 * Senin VERDİĞİN API anahtarlarının listesi: ad, ortam (Canlı / Deneme), yetki,
 * son kullanım, iptal. Geliştirici ayarları, bağlantı sayfası.
 *
 * NE ZAMAN DEĞİL: uygulamanın okuduğu ortam değişkenleri (barındırma panelinin
 * işi); kullanıcının kendi şifresi `password-field.tsx`; uygulamanın istediği
 * izinlerin dökümü `permission-list.tsx`.
 *
 * TAM ANAHTAR YALNIZ BİR KEZ: liste `lastFour`u alır, gerisini hiç istemez;
 * tarayıcıya gelmeyen şey sızmaz. Yeni anahtar `fresh` ile en üstte görünür,
 * kopyalanır, "Kaydettim" deyince gider. Sunucu yalnız özetini (hash) saklar.
 *
 * UNUTULAN ANAHTAR kendini belli eder: `idleDays` 90'ı geçince saat ikonu ve
 * "96 gündür kullanılmadı". Renk tek işaret değil; ortam da rozette kelimeyle.
 *
 * SATIR AÇILIR: ad, ortam, yetkiler kapalıyken görünür; kimin oluşturduğu,
 * istek grafiği (`requests`, günlük, eskiden yeniye) ve iptal içeridedir.
 * Kırmızı buton her satırda bağırmaz ve kaydırırken yanlışlıkla basılmaz.
 *
 * İPTAL `inline-confirm` ile yerinde sorulur; soru sonucu söyler: bu anahtarı
 * kullanan uygulamalar durur. Promise düşerse satırda "Yeniden Dene" çıkar.
 * Satır gidince odak boşa düşmez, başlığa döner; iptal ayrıca duyurulur.
 * Liste kimliği doğrulamaz: iptal eden Server Action `auth()` + sahiplik bakar.
 *
 *   export function ApiKeys() {
 *     const [keys, setKeys] = useState([
 *       { id: "1", name: "Web Sitesi", prefix: "sk_live_", lastFour: "8f2a", env: "live" as const, lastUsed: "2 saat önce", created: "12 Eki 2026" },
 *       { id: "2", name: "Deneme Ortamı", prefix: "sk_test_", lastFour: "41cd", env: "test" as const, idleDays: 120, created: "3 Mar 2026" },
 *     ]);
 *     return <ApiKeyList keys={keys} onRevoke={(id) => setKeys((list) => list.filter((key) => key.id !== id))} />;
 *   }
 */

export type ApiKey = {
  id: string;
  name: string;
  /** Anahtarın görünen başı: "pus_canli". */
  prefix: string;
  lastFour: string;
  env: "live" | "test";
  scopes?: readonly string[];
  /** Hazır metin: "2 dk önce". Hiç kullanılmadıysa boş bırak. */
  lastUsed?: string;
  /** Son kullanımdan bu yana gün; eşiği geçince uyarır. */
  idleDays?: number;
  /** "Deniz, 4 Mart 2026". */
  created: string;
  /** Günlük istek sayısı, eskiden yeniye (30 gün). Verilirse satır içinde çizilir. */
  requests?: readonly number[];
};

const count = new Intl.NumberFormat("tr-TR");

function Requests({ days }: { days: readonly number[] }) {
  const top = Math.max(...days, 1);
  return (
    <div>
      <p className="flex items-baseline justify-between gap-3 text-small text-body">
        Son {days.length} Günde İstek
        <span className="text-base font-semibold text-strong tabular-nums">{count.format(days.reduce((sum, n) => sum + n, 0))}</span>
      </p>
      <div aria-hidden className="mt-2 flex h-14 items-end gap-0.5 sm:gap-1">
        {days.map((n, i) => (
          <span key={i} className={cn("min-h-0.5 flex-1 rounded-t-[2px]", i === days.length - 1 ? "bg-primary" : "bg-primary/30")} style={{ height: `${(n / top) * 100}%` }} />
        ))}
      </div>
      <p aria-hidden className="mt-1 flex justify-between border-t border-line pt-1 text-micro text-muted">
        <span>{days.length} gün önce</span>
        <span>Bugün</span>
      </p>
    </div>
  );
}

const ENV = { live: "Canlı", test: "Deneme" } as const;

type ApiKeyListProps = {
  title?: string;
  titleAs?: "h2" | "h3" | "h4";
  keys: readonly ApiKey[];
  /** Az önce oluşturulan anahtarın TAMAMI; yalnız bir kez gösterilir. */
  fresh?: { name: string; secret: string } | null;
  onFreshDone?: () => void;
  onCreate?: () => void;
  onRevoke: (id: string) => void | Promise<unknown>;
  staleAfterDays?: number;
  empty?: ReactNode;
  className?: string;
};

export function ApiKeyList({
  title = "API Anahtarları",
  titleAs: Title = "h3",
  keys,
  fresh,
  onFreshDone,
  onCreate,
  onRevoke,
  staleAfterDays = 90,
  empty = "Henüz anahtar yok. Uygulamanı bağlamak için ilk anahtarını oluştur.",
  className,
}: ApiKeyListProps) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [said, setSaid] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  async function revoke(key: ApiKey) {
    await onRevoke(key.id);
    setSaid(`${key.name} anahtarı iptal edildi`);
    heading.current?.focus();
  }

  return (
    <section aria-labelledby={id} className={cn("min-w-0", className)}>
      <style href="ui-api-key-list" precedence="default">
        {"@keyframes ui-api-key { from { opacity: 0; translate: 0 -6px; } }"}
      </style>
      <header className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="min-w-0">
          <Title ref={heading} id={id} tabIndex={-1} className="text-base font-semibold text-strong">
            {title}
          </Title>
          <p className="text-small text-body">{keys.length ? `${keys.length} etkin anahtar` : "Etkin anahtar yok"}</p>
        </div>
        {onCreate ? (
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-cta px-3.5 text-small font-semibold text-on-brand transition-[scale] duration-150 active:scale-[0.97] pointer-fine:min-h-9"
          >
            <Plus aria-hidden className="size-4" strokeWidth={2.25} />
            Anahtar Oluştur
          </button>
        ) : null}
      </header>

      <div>
        <div role="status">
          {fresh ? (
            <div className="mb-3 grid gap-3 rounded-xl bg-primary-wash p-4 ring-1 ring-primary-soft">
              <div>
                <p className="text-base font-semibold text-strong">{fresh.name} Anahtarı Hazır</p>
                <p className="text-small text-body">Şimdi kopyala ve güvenli bir yere kaydet. Bir daha gösterilmez.</p>
              </div>
              <code className="block rounded-md bg-overlay px-3 py-2.5 font-mono text-small break-all text-strong select-all">{fresh.secret}</code>
              <div className="flex flex-wrap items-center gap-2">
                <CopyButton value={fresh.secret}>Anahtarı Kopyala</CopyButton>
                <button
                  type="button"
                  onClick={onFreshDone}
                  className="inline-flex min-h-11 items-center rounded-md px-3 text-small font-medium text-body transition-colors hover:bg-surface-raised hover:text-strong pointer-fine:min-h-9"
                >
                  Kaydettim
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {keys.length ? (
          <ul aria-labelledby={id} className="divide-y divide-line-soft overflow-hidden rounded-xl bg-overlay shadow-raised ring-1 ring-line-soft">
            {keys.map((key) => {
              const stale = key.idleDays !== undefined && key.idleDays >= staleAfterDays;
              const shown = open === key.id;
              const used = key.lastUsed ?? (key.idleDays === undefined ? "Hiç kullanılmadı" : `${key.idleDays} gün önce`);
              return (
                <li key={key.id}>
                  <div className="relative flex items-start gap-3 p-3 transition-colors hover:bg-surface sm:p-4">
                    <span
                      aria-hidden
                      className={cn("grid size-10 shrink-0 place-items-center rounded-lg", key.env === "live" ? "bg-primary-wash text-primary-ink" : "bg-surface-raised text-body")}
                    >
                      <KeyRound className="size-4.5" strokeWidth={2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        {/* Satırın tamamı tıklanır (`after`), adı yalnız anahtarın adı kalır. */}
                        <button
                          type="button"
                          aria-expanded={shown}
                          aria-controls={shown ? `${id}-${key.id}` : undefined}
                          onClick={() => setOpen(shown ? null : key.id)}
                          className="text-left text-base font-semibold text-strong outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-line-focus"
                        >
                          {key.name}
                        </button>
                        <span className={cn("rounded-sm px-1.5 py-0.5 text-micro font-semibold", key.env === "live" ? "bg-primary-wash text-primary-ink" : "bg-surface-raised text-body")}>{ENV[key.env]}</span>
                      </div>
                      <p className="font-mono text-small text-body">
                        <span aria-hidden>
                          {key.prefix}_••••{key.lastFour}
                        </span>
                        <span className="sr-only">son dört hanesi {key.lastFour}</span>
                      </p>
                      {stale || key.scopes?.length ? (
                        <ul aria-label="Yetkiler ve uyarılar" className="mt-2 flex flex-wrap gap-1.5">
                          {stale ? (
                            <li className="inline-flex items-center gap-1 rounded-md bg-warning-wash px-2 py-0.5 text-small font-medium text-warning">
                              <Clock aria-hidden className="size-3.5" strokeWidth={2.25} />
                              {key.idleDays} gündür kullanılmadı
                            </li>
                          ) : null}
                          {key.scopes?.map((scope) => (
                            <li key={scope} className="rounded-md px-2 py-0.5 text-small text-body ring-1 ring-line ring-inset">
                              {scope}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                    <span className="hidden shrink-0 pt-0.5 text-right text-small text-body sm:block">
                      <span className="block text-muted">Son Kullanım</span>
                      <span className="font-medium text-strong">{used}</span>
                    </span>
                    <ChevronDown aria-hidden className={cn("mt-2.5 size-4 shrink-0 text-muted transition-transform duration-200", shown && "rotate-180")} strokeWidth={2.25} />
                  </div>
                  {shown ? (
                    <div id={`${id}-${key.id}`} className="grid gap-4 border-t border-line-soft bg-surface p-3 motion-safe:animate-[ui-api-key_220ms_var(--ease-brand)] sm:p-4">
                      {key.requests?.length ? <Requests days={key.requests} /> : null}
                      <dl className="grid grid-cols-2 gap-3 text-small">
                        <div className="sm:hidden">
                          <dt className="text-muted">Son Kullanım</dt>
                          <dd className="font-medium text-strong">{used}</dd>
                        </div>
                        <div>
                          <dt className="text-muted">Oluşturan</dt>
                          <dd className="font-medium text-strong">{key.created}</dd>
                        </div>
                      </dl>
                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <p className="min-w-0 flex-1 basis-48 text-small text-body">İptal edince bu anahtarı kullanan uygulamalar hemen durur.</p>
                        <InlineConfirm
                          label={`İptal Et: ${key.name}`}
                          icon={Trash2}
                          question="Anahtar İptal Edilsin mi?"
                          confirmLabel="İptal Et"
                          doneLabel="İptal Edildi"
                          onConfirm={() => revoke(key)}
                        >
                          İptal Et
                        </InlineConfirm>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="flex items-center gap-2.5 rounded-xl bg-overlay p-4 text-base text-body shadow-raised ring-1 ring-line-soft">
            <KeyRound aria-hidden className="size-5 shrink-0 text-muted" strokeWidth={1.75} />
            {empty}
          </p>
        )}
      </div>
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}
