```tsx
"use client";

import { useSyncExternalStore } from "react";

type Density = "comfortable" | "compact";

const STORAGE_KEY = "density";
const DEFAULT_DENSITY: Density = "comfortable";

const listeners = new Set<() => void>();

// Yalnız depolamaya yazılamadığında dolar; tercih o oturumda buradan okunur.
let sessionDensity: Density | null = null;

function readDensity(): Density {
  if (sessionDensity) return sessionDensity;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "compact" ? "compact" : DEFAULT_DENSITY;
  } catch {
    return DEFAULT_DENSITY;
  }
}

function getServerDensity(): Density {
  return DEFAULT_DENSITY;
}

function applyDensity() {
  document.documentElement.dataset.density = readDensity();
}

function saveDensity(next: Density) {
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
    sessionDensity = null;
  } catch {
    sessionDensity = next;
  }
  applyDensity();
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  // Başka sekmedeki değişiklik; clear() çağrısında key null gelir.
  function handleStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    applyDensity();
    notify();
  }

  applyDensity();
  listeners.add(notify);
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", handleStorage);
  };
}

function toggleDensity() {
  saveDensity(readDensity() === "compact" ? "comfortable" : "compact");
}

const SEGMENT = "rounded-md border px-3 py-1 transition-colors";
const SEGMENT_ON = `${SEGMENT} border-line bg-surface text-strong`;
const SEGMENT_OFF = `${SEGMENT} border-transparent text-muted`;

export function DensityToggle() {
  // Hidrasyonda sunucu değeri kullanılır, kayıtlı tercih hemen ardından gelir.
  const density = useSyncExternalStore(subscribe, readDensity, getServerDensity);
  const isCompact = density === "compact";

  // Erişilebilir ad sabittir ("Sıkı Tablo Görünümü"), durumu aria-pressed söyler.
  return (
    <button
      type="button"
      aria-pressed={isCompact}
      onClick={toggleDensity}
      className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg border border-line bg-overlay p-1 text-small font-medium text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:opacity-80"
    >
      <span aria-hidden="true" className={isCompact ? SEGMENT_OFF : SEGMENT_ON}>
        Rahat
      </span>
      <span className={isCompact ? SEGMENT_ON : SEGMENT_OFF}>Sıkı</span>
      <span className="sr-only"> Tablo Görünümü</span>
    </button>
  );
}
```

Not: `data-density` hidrasyondan sonra yazılır; "Sıkı" kayıtlıyken ilk boyamada tablo kısa süre "Rahat" görünebilir. Bunu önlemek ve butonun olmadığı sayfalarda da uygulamak için `app/layout.tsx`e boyama öncesi küçük bir betik ve `<html suppressHydrationWarning>` gerekir (kapsam dışı).
Not: Masa başı yazıldı; build, typecheck, lint ve ekran okuyucu denemesi çalıştırılmadı.
