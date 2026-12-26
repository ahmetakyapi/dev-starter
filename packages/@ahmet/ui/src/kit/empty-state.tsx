// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { ReactNode } from "react";
import { cn } from "../utils";

/**
 * Boş durum, üç biçim. Şablonların `components/ui/EmptyState.tsx`i bu
 * dosyanın aynısı (health-check karşılaştırır).
 *
 * `variant="icon"` (varsayılan): panel içinde, ikonlu kutu. "Henüz Kayıt
 * Yok" + ne yapılacağını söyleyen bir cümle + tek eylem.
 * `variant="scene"`: SAYFA düzeyinde boşluk (arama sonucu yok, ilk kurulum,
 * 404). `scene` yuvasına bir çizim gelir: SVG, canvas sahnesi ya da
 * marka işareti. Sahne dekoratiftir (`aria-hidden`); anlam başlıkta.
 * `variant="inline"`: tek satırlık, kutusuz. Panel içindeki küçük listeler
 * için ("Bu hafta etkinlik yok."). Panel içine sahne konmaz: dar bir
 * kutuda çizim, boşluğun kendisinden büyük bir olay olur.
 *
 * GÖRÜNÜŞ ("board" dili, 2026-11): `icon` biçimi gri kuyu (`bg-surface`,
 * `rounded-xl`), ikon kuyunun üstünde beyaz bir karoda (`bg-overlay` +
 * `shadow-raised`, `rounded-lg`); kesikli çizgi kalktı (kesik kenar
 * "buraya bırak" der, boş liste bir bırakma alanı değil). Kuyunun içine
 * kart konmaz; eylem tek buton.
 *
 * Başlık Title Case; `hint` cümle düzeninde ve bir sonraki adımı söyler
 * ("İlk kaydı eklediğinde burada listelenecek."), suçlamaz ("Hiç kaydınız
 * yok!" değil).
 *
 * Kullanım:
 *
 *   <EmptyState
 *     title="Henüz Kayıt Yok"
 *     hint="İlk kaydı eklediğinde burada listelenecek."
 *     icon={<Inbox />}
 *     action={<Button variant="secondary">Kayıt Ekle</Button>}
 *   />
 */

type EmptyStateProps = {
  title: ReactNode;
  hint?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  scene?: ReactNode;
  variant?: "icon" | "scene" | "inline";
  /**
   * Başlığın düzeyi: sayfa düzeyinde boş durum h1 ya da h2 olabilir. Ad
   * şablondaki `EmptyState` ile aynı; bu dosya onun yerine geçince çağrılar
   * değişmez.
   */
  titleAs?: "p" | "h1" | "h2" | "h3";
  className?: string;
};

export function EmptyState({ title, hint, action, icon, scene, variant = "icon", titleAs: Title = "p", className }: EmptyStateProps) {
  if (variant === "inline") {
    return (
      <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3", className)}>
        <p className="text-base text-muted">
          <span className="font-medium text-body">{title}</span>
          {hint ? <span className="block">{hint}</span> : null}
        </p>
        {action}
      </div>
    );
  }

  const isScene = variant === "scene";
  return (
    <div
      className={cn(
        "flex flex-col items-center text-center",
        isScene ? "px-4 py-16 sm:py-24" : "rounded-xl bg-surface px-6 py-10 sm:py-12",
        className,
      )}
    >
      {isScene && scene ? (
        <div aria-hidden className="mb-6 w-full max-w-60">
          {scene}
        </div>
      ) : icon ? (
        <div aria-hidden className="mb-4 grid size-12 place-items-center rounded-lg bg-overlay text-strong shadow-raised [&_svg]:size-5 [&_svg]:stroke-[1.75]">
          {icon}
        </div>
      ) : null}
      <Title className={cn("font-semibold tracking-tight text-strong", isScene ? "text-heading" : "text-read")}>{title}</Title>
      {hint ? <p className={cn("mt-2 max-w-sm text-muted", isScene ? "text-read" : "text-base")}>{hint}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
