"use client";

import { RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";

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
  return (
    <main id="icerik" className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-6 py-20">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-2/3 bg-linear-to-b from-primary-wash to-transparent" />
      <div className="w-full max-w-2xl text-center">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-overlay text-primary-ink shadow-raised [&_svg]:size-6">
          <TriangleAlert aria-hidden />
        </span>
        <p className="mt-6 font-mono text-small tracking-wide text-muted">Geçici Sorun</p>
        <h1 className="mt-2 text-hero font-bold text-balance text-strong">Bir Şeyler Ters Gitti</h1>
        <p className="mx-auto mt-4 max-w-md text-lead text-pretty text-soft">
          Bu ekran yüklenemedi. Çoğu zaman geçici bir sorundur; tekrar denemek genellikle yeter.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={() => retry()}>
            <RotateCw aria-hidden />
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
        {error.digest ? (
          <p className="mx-auto mt-14 max-w-md border-t border-line pt-6 text-small text-muted">
            Sorun sürerse destekle paylaş
            <span className="mt-1 block font-mono whitespace-nowrap text-soft">Hata Kimliği {error.digest}</span>
          </p>
        ) : null}
      </div>
    </main>
  );
}
