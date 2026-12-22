```tsx
"use client";

import { useEffect, useSyncExternalStore } from "react";

type Density = "comfortable" | "compact";

const STORAGE_KEY = "density";
const DEFAULT_DENSITY: Density = "comfortable";

// Oturumun geçerli değeri burada durur; depolama yalnız kalıcılık içindir.
// Böylece depolama kapalıyken de buton çalışır.
let current: Density | null = null;
const listeners = new Set<() => void>();

function readStored(): Density {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "compact" ? "compact" : DEFAULT_DENSITY;
  } catch {
    return DEFAULT_DENSITY;
  }
}

function getSnapshot(): Density {
  current ??= readStored();
  return current;
}

function getServerSnapshot(): Density {
  return DEFAULT_DENSITY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setDensity(next: Density): void {
  current = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Depolama kapalı ya da dolu: tercih bu oturumda bellekte kalır.
  }
  listeners.forEach((listener) => listener());
}

export function DensityToggle() {
  const density = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isCompact = density === "compact";

  useEffect(() => {
    // Hidrasyonun ilk geçişinde `density` sunucu varsayılanıdır; kayıtlı değeri
    // bir an ezmemek için gerçek değer depodan okunur.
    document.documentElement.dataset.density = getSnapshot();
  }, [density]);

  return (
    <button
      type="button"
      aria-pressed={isCompact}
      onClick={() => setDensity(isCompact ? "comfortable" : "compact")}
      className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-base transition-colors hover:bg-overlay hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:bg-overlay ${
        isCompact ? "border-current bg-overlay text-strong" : "border-line bg-surface text-body"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-2 rounded-full border border-current ${isCompact ? "bg-current" : ""}`}
      />
      Sıkı Görünüm
    </button>
  );
}
```

Not: Etiket sabittir, durum `aria-pressed`tedir: basılı = Sıkı, basılı değil = Rahat; `data-density` değerleri `compact` / `comfortable`, tablo CSS'i bunlara bakmalı.
Not: Kayıtlı tercih hidrasyondan sonra uygulanır, "Sıkı" seçiliyse ilk boyamada kısa bir sıçrama görülebilir; önlemek `app/layout.tsx`te satır içi betik + `<html suppressHydrationWarning>` ister, kapsam dışı bıraktım.
