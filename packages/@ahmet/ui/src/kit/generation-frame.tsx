// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { ImageOff, RotateCcw } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { TextShimmer } from "./text-shimmer";
import { cn } from "../utils";

/**
 * Üretim çerçevesi: yapay zekanın ürettiği görselin yeri. Üretim sürerken
 * çerçeve bir nokta ızgarasıdır; ortadan dışa doğru ışıklı bir halka dalga
 * gibi geçer, altta "Görsel üretiliyor" parıldar ve kalan süre geri sayar.
 * Görsel gelince ortadan dışa yumuşak kenarlı bir maskeyle açılır (birden
 * belirmez, ızgaradan doğar). Kaynak: Ajan Panosu turu (yalnız davranış ve
 * yapı; kod, metin, görsel alınmadı).
 *
 * NE ZAMAN: görsel üreten sohbet ve araçlarda üretilecek her görselin
 * yer tutucusu; galeride sıradaki kare. Oran baştan bilinir (`ratio`), sayfa
 * görsel gelince zıplamaz.
 * NE ZAMAN DEĞİL: süresi bilinmeyen genel kart beklemesi için
 * `pixel-loader`; içeriğin şeklini gösteren bekleme için `skeleton`; hazır
 * görselin sıradan yüklenmesi için `<img>`in kendisi (maskeyle açılış yalnız
 * ÜRETİLEN görselin anı içindir, her resimde kullanılmaz).
 *
 * SÜRE TAHMİNİ UYGULAMADAN: `eta` saniye; bileşen saniyede bir azaltır,
 * sıfıra inince "Az kaldı" der (sahte kesinlik yok, sıfırın altına
 * inmez). `eta` verilmezse sayaç çizilmez.
 *
 * TEKNİK: ızgara iki `radial-gradient` katmanı; dalga, ızgaranın vurgu
 * renkli kopyasının `@property --gf-r` ile büyüyen halka maskesi. Açılış
 * aynı yoldan: görselin maskesi `--gf-reveal` ile büyür. JavaScript yalnız
 * geri sayımda.
 *
 * Erişilebilirlik: `figure`; üretim sürerken `aria-busy` ve `role="status"`
 * ("Görsel üretiliyor, yaklaşık 8 saniye"; her saniye okunmaz, yalnız
 * başlangıç ve bitiş). Bitince görsel `alt` taşır. Hata ikon + metin + "Yeniden
 * Dene" (`onRetry`). Hareketi azaltan kullanıcıda dalga durur, görsel
 * maskesiz solarak gelir.
 *
 *   <GenerationFrame status={durum} src={url} alt="Sahilde eski bir bisiklet" eta={12} ratio="4/5" />
 */

const CSS = `
@property --gf-r { syntax: "<percentage>"; inherits: false; initial-value: 0%; }
@property --gf-reveal { syntax: "<percentage>"; inherits: false; initial-value: 0%; }
@keyframes ui-gf-wave { from { --gf-r: 0%; opacity: 1; } 85% { opacity: 1; } to { --gf-r: 95%; opacity: 0; } }
@keyframes ui-gf-reveal { to { --gf-reveal: 160%; } }
.ui-gf-dots {
  background-image: radial-gradient(circle, currentColor 1.1px, transparent 1.6px);
  background-size: 12px 12px;
  background-position: center;
}
.ui-gf-wave {
  -webkit-mask-image: radial-gradient(circle at center, transparent calc(var(--gf-r) - 14%), black var(--gf-r), transparent calc(var(--gf-r) + 10%));
  mask-image: radial-gradient(circle at center, transparent calc(var(--gf-r) - 14%), black var(--gf-r), transparent calc(var(--gf-r) + 10%));
  animation: ui-gf-wave 2.6s cubic-bezier(0.45, 0, 0.55, 1) infinite;
}
.ui-gf-img {
  -webkit-mask-image: radial-gradient(circle at center, black calc(var(--gf-reveal) - 30%), transparent var(--gf-reveal));
  mask-image: radial-gradient(circle at center, black calc(var(--gf-reveal) - 30%), transparent var(--gf-reveal));
  animation: ui-gf-reveal 1.2s var(--ease-brand) forwards;
}
@media (prefers-reduced-motion: reduce) {
  .ui-gf-wave { animation: none; opacity: 0; }
  .ui-gf-img { -webkit-mask-image: none; mask-image: none; animation: ui-gf-fade 0.3s ease-out both; }
  @keyframes ui-gf-fade { from { opacity: 0; } }
}`;

const integer = new Intl.NumberFormat("tr-TR");

export function GenerationFrame({
  status,
  src,
  alt,
  eta,
  ratio = "1/1",
  label = "Görsel üretiliyor",
  soonLabel = "Az kaldı",
  errorText = "Görsel üretilemedi.",
  onRetry,
  className,
}: {
  status: "generating" | "done" | "error";
  /** Üretilen görselin adresi; `done` ile. */
  src?: string;
  /** Görselin içeriğini anlatan metin (istemin kısa hali olabilir). */
  alt: string;
  /** Tahmini kalan süre (saniye). */
  eta?: number;
  /** CSS en-boy oranı: "1/1", "4/5", "16/9". */
  ratio?: string;
  label?: string;
  soonLabel?: string;
  errorText?: string;
  onRetry?: () => void;
  className?: string;
}) {
  const generating = status === "generating";
  const [left, setLeft] = useState(eta);
  // Yeni üretim (ya da yeni tahmin) gelince sayaç baştan: çizim sırasında, efektsiz.
  const [run, setRun] = useState({ eta, generating });
  if (run.eta !== eta || run.generating !== generating) {
    setRun({ eta, generating });
    setLeft(eta);
  }

  useEffect(() => {
    if (!generating || eta === undefined) return;
    const t = window.setInterval(() => setLeft((v) => (v === undefined ? v : Math.max(0, v - 1))), 1000);
    return () => window.clearInterval(t);
  }, [generating, eta]);

  const spoken = generating
    ? `${label}${eta !== undefined ? `, yaklaşık ${integer.format(eta)} saniye` : ""}`
    : status === "done"
      ? "Görsel hazır"
      : errorText;

  return (
    <figure
      aria-busy={generating}
      className={cn("relative w-full overflow-hidden rounded-xl bg-surface ring-1 ring-inset ring-line", className)}
      style={{ aspectRatio: ratio } as CSSProperties}
    >
      <style href="ui-generation-frame" precedence="default">
        {CSS}
      </style>

      {status !== "done" ? (
        <>
          <span aria-hidden className="ui-gf-dots absolute inset-0 text-line-strong" />
          {generating ? <span aria-hidden className="ui-gf-dots ui-gf-wave absolute inset-0 text-primary" /> : null}
        </>
      ) : null}

      {status === "done" && src ? (
        // Anahtar adres: yeni görsel gelince açılış baştan oynar. `picture` içinde
        // sade <img> (`shot-card` ile aynı): kit next/image'e bağlanmaz.
        <picture key={src} className="contents">
          <img src={src} alt={alt} className="ui-gf-img absolute inset-0 size-full object-cover" />
        </picture>
      ) : null}

      {generating ? (
        <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-2.5 text-small">
          <span className="min-w-0 truncate whitespace-nowrap rounded-full bg-overlay/90 px-2.5 py-1 shadow-raised">
            <TextShimmer duration={3.4}>{label}</TextShimmer>
          </span>
          {left !== undefined ? (
            <span aria-hidden className="shrink-0 whitespace-nowrap rounded-full bg-overlay/90 px-2 py-1 font-mono text-micro tabular-nums text-body shadow-raised">
              {left > 0 ? `~${integer.format(left)} sn` : soonLabel}
            </span>
          ) : null}
        </figcaption>
      ) : null}

      {status === "error" ? (
        <figcaption className="absolute inset-0 grid place-content-center justify-items-center gap-2 p-4 text-center">
          <ImageOff aria-hidden strokeWidth={1.75} className="size-6 text-danger" />
          <span className="text-small text-strong">{errorText}</span>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-overlay px-3.5 text-small font-medium text-strong shadow-raised transition-colors hover:bg-surface-raised pointer-fine:min-h-8"
            >
              <RotateCcw aria-hidden strokeWidth={2} className="size-3.5" />
              Yeniden Dene
            </button>
          ) : null}
        </figcaption>
      ) : null}

      <span role="status" className="sr-only">
        {spoken}
      </span>
    </figure>
  );
}
