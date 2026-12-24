// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Clock, KeyRound, Plus } from "lucide-react";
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
 * İPTAL `inline-confirm` ile yerinde sorulur; soru sonucu söyler: bu anahtarı
 * kullanan uygulamalar durur. Promise düşerse satırda "Yeniden Dene" çıkar.
 * Satır gidince odak boşa düşmez, başlığa döner; iptal ayrıca duyurulur.
 * Liste kimliği doğrulamaz: iptal eden Server Action `auth()` + sahiplik bakar.
 *
 *   <ApiKeyList keys={keys} fresh={fresh} onFreshDone={clear} onCreate={open} onRevoke={revoke} />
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
};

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

  async function revoke(key: ApiKey) {
    await onRevoke(key.id);
    setSaid(`${key.name} anahtarı iptal edildi`);
    heading.current?.focus();
  }

  return (
    <section aria-labelledby={id} className={cn("min-w-0 rounded-xl bg-surface p-2", className)}>
      <header className="flex flex-wrap items-center justify-between gap-2 px-2 pt-1 pb-3">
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

      <div className="grid gap-1.5">
        <div role="status">
          {fresh ? (
            <div className="grid gap-3 rounded-lg bg-overlay p-3 shadow-raised ring-1 ring-primary-soft">
              <div>
                <p className="text-base font-semibold text-strong">{fresh.name} Anahtarı Hazır</p>
                <p className="text-small text-body">Şimdi kopyala ve güvenli bir yere kaydet. Bir daha gösterilmez.</p>
              </div>
              <code className="block rounded-md bg-surface-sunken px-3 py-2 font-mono text-small break-all text-strong select-all">{fresh.secret}</code>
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
          <ul aria-labelledby={id} className="grid gap-1.5">
            {keys.map((key) => {
              const stale = key.idleDays !== undefined && key.idleDays >= staleAfterDays;
              return (
                <li key={key.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-overlay py-2 pr-2 pl-3 shadow-raised">
                  <div className="min-w-0 flex-1 basis-36">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-base font-medium text-strong">{key.name}</span>
                      <span
                        className={cn(
                          "rounded-sm px-1.5 py-0.5 text-micro font-semibold",
                          key.env === "live" ? "bg-primary-wash text-primary-ink" : "bg-surface-raised text-body",
                        )}
                      >
                        {ENV[key.env]}
                      </span>
                      <span className="font-mono text-small text-body">
                        <span aria-hidden>
                          {key.prefix}_••••{key.lastFour}
                        </span>
                        <span className="sr-only">son dört hanesi {key.lastFour}</span>
                      </span>
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-small text-body">
                      {stale ? (
                        <span className="inline-flex items-center gap-1 font-medium text-warning">
                          <Clock aria-hidden className="size-3.5" strokeWidth={2.25} />
                          {key.idleDays} gündür kullanılmadı
                        </span>
                      ) : (
                        <span>{key.lastUsed ? `Son kullanım ${key.lastUsed}` : "Hiç kullanılmadı"}</span>
                      )}
                      <span>{key.created}</span>
                    </p>
                    {key.scopes?.length ? (
                      <p className="mt-0.5 text-small text-body">
                        <span className="sr-only">Yetkiler: </span>
                        {key.scopes.join(", ")}
                      </p>
                    ) : null}
                  </div>
                  <InlineConfirm
                    label={`İptal Et: ${key.name}`}
                    question="Bu anahtarı kullanan uygulamalar durur."
                    confirmLabel="İptal Et"
                    doneLabel="İptal Edildi"
                    onConfirm={() => revoke(key)}
                  >
                    İptal Et
                  </InlineConfirm>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="flex items-center gap-2.5 rounded-lg bg-overlay p-4 text-base text-body shadow-raised">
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
