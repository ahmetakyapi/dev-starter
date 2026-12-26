"use client";

import { RotateCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

/** How long the picture keeps rebuilding if the retry neither lands nor fails. */
const PATIENCE = 4000;

/**
 * A screen with one block fallen out. While retrying, the blocks are stacked
 * again in turn, so the wait has something to watch.
 */
function BrokenScreen({ trying }: { trying: boolean }) {
  return (
    <svg viewBox="0 0 400 300" aria-hidden data-trying={trying || undefined} className="err block w-full max-w-md">
      <style href="error-screen" precedence="default">{`
        .err-block { transform-box: fill-box; transform-origin: center; transition: transform 500ms var(--ease-brand); }
        .err-fallen { transform: translate(26px, 48px) rotate(10deg); }
        .err[data-trying] .err-fallen { transform: none; }
        .err[data-trying] .err-block { animation: err-build 1.2s var(--ease-loop) infinite; }
        .err[data-trying] .err-b2 { animation-delay: 0.15s; }
        .err[data-trying] .err-fallen { animation-delay: 0.3s; }
        @keyframes err-build { 50% { opacity: 0.45; } }
        @media (prefers-reduced-motion: reduce) { .err * { animation: none !important; transition: none !important; } }
      `}</style>
      <ellipse cx="200" cy="282" rx="170" ry="10" fill="var(--text-strong)" opacity="0.06" />
      <rect x="30" y="20" width="340" height="232" rx="18" fill="var(--surface-solid)" />
      <path d="M30 56h340" stroke="var(--line-strong)" />
      {[52, 68, 84].map((x) => (
        <circle key={x} cx={x} cy="38" r="5" fill="var(--line-strong)" />
      ))}
      <rect className="err-block" x="52" y="76" width="296" height="54" rx="10" fill="color-mix(in oklab, var(--primary) 24%, var(--page-bg))" />
      <rect className="err-block err-b2" x="52" y="144" width="140" height="88" rx="10" fill="color-mix(in oklab, var(--chart-3) 34%, var(--page-bg))" />
      <rect x="208" y="144" width="140" height="88" rx="10" fill="none" stroke="var(--line-strong)" strokeWidth="2" strokeDasharray="6 8" />
      <g className="err-block err-fallen">
        <rect x="208" y="144" width="140" height="88" rx="10" fill="var(--primary)" />
        <path d="M228 170h70M228 190h98M228 210h48" stroke="var(--on-primary)" strokeWidth="7" strokeLinecap="round" opacity="0.8" />
      </g>
    </svg>
  );
}

/**
 * Segment hata sınırı.
 *
 * `retry` (Next 16.3'te kararlı) `reset`ten farklıdır: segmenti sunucudan
 * YENİDEN İSTER ve sonra çizer. Eski kalıp `startTransition(() => {
 * router.refresh(); reset(); })` aynı işi elle yapıyordu; yalnızca `reset()`
 * ağa çıkmaz ve sunucuda doğan hata aynı yükle anında geri gelir.
 *
 * Hata MESAJI gösterilmez: sunucu hatası dosya yolu, sorgu ya da sağlayıcı
 * yanıtı taşıyabilir. Kullanıcının iletebileceği tek şey `digest`; aynı
 * kimlik `instrumentation.ts` kaydında da var.
 */
export default function ErrorBoundary({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const [trying, setTrying] = useState(false);
  useEffect(() => {
    if (!trying) return;
    const timer = window.setTimeout(() => setTrying(false), PATIENCE);
    return () => window.clearTimeout(timer);
  }, [trying]);

  return (
    <main id="icerik" className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-6 py-20">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-2/3 bg-linear-to-b from-primary-wash to-transparent" />
      <div className="grid w-full max-w-5xl items-center justify-items-center gap-10 lg:grid-cols-2 lg:justify-items-start">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <p className="font-mono text-small tracking-wide text-muted">Geçici Sorun</p>
          <h1 className="mt-2 text-hero font-bold text-balance text-strong">Bu Ekran Yüklenemedi</h1>
          <p className="mx-auto mt-4 max-w-md text-lead text-pretty text-soft lg:mx-0">
            Çoğu zaman geçici bir sorundur; tekrar denemek genellikle yeter.
          </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
          <Button
            aria-busy={trying || undefined}
            onClick={() => {
              setTrying(true);
              retry();
            }}
          >
            <RotateCw aria-hidden className={trying ? "motion-safe:animate-spin" : undefined} />
            Tekrar Dene
          </Button>
          {/* TAM yükleme: aynı adrese yumuşak gezinme (Link) hata sınırını
              sıfırlamaz; hata ana sayfadaysa (tek sayfalık sitede hep) buton
              hiçbir şey yapmazdı. Eski dağıtımın parçası (ChunkLoadError) da
              ancak böyle tazelenir. */}
          <Button variant="ghost" onClick={() => window.location.assign(new URL("/", window.location.origin))}>
            Ana Sayfaya Dön
          </Button>
        </div>
        <p role="status" className="mt-3 min-h-6 text-small text-muted">
          {trying ? "Ekran yeniden isteniyor, parçalar tek tek geliyor." : ""}
        </p>
        {error.digest ? (
          <p className="mx-auto mt-6 max-w-md border-t border-line pt-6 text-small text-muted lg:mx-0">
            Sorun sürerse destekle paylaş
            <span className="mt-1 block font-mono whitespace-nowrap text-soft">Hata Kimliği {error.digest}</span>
          </p>
        ) : null}
        </div>
        <div className="order-1 flex w-full justify-center lg:order-2">
          <BrokenScreen trying={trying} />
        </div>
      </div>
    </main>
  );
}
