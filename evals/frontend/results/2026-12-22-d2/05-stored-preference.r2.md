```tsx
"use client";

import { useEffect, useSyncExternalStore } from "react";

type Density = "comfortable" | "compact";

const STORAGE_KEY = "density";
const DEFAULT_DENSITY: Density = "comfortable";

// Oturumdaki değer bellekte durur: depolama kapalıyken de buton çalışır.
let current: Density | null = null;
const listeners = new Set<() => void>();

function readStored(): Density {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "compact"
      ? "compact"
      : DEFAULT_DENSITY;
  } catch {
    return DEFAULT_DENSITY;
  }
}

function getSnapshot(): Density {
  current ??= readStored();
  return current;
}

// Sunucu ve hidrasyon aynı değeri çizer; kayıtlı tercih hemen ardından gelir.
function getServerSnapshot(): Density {
  return DEFAULT_DENSITY;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function applyToDocument(density: Density) {
  document.documentElement.dataset.density = density;
}

function setDensity(next: Density) {
  current = next;
  applyToDocument(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Depolama kapalı ya da dolu: tercih yalnız bu oturumda geçerli.
  }
  listeners.forEach((listener) => listener());
}

export function DensityToggle() {
  const density = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isCompact = density === "compact";

  // Render'daki değer hidrasyonda varsayılandır; kayıtlı tercih doğrudan okunur.
  useEffect(() => {
    applyToDocument(getSnapshot());
  }, []);

  return (
    <button
      type="button"
      aria-pressed={isCompact}
      onClick={() => setDensity(isCompact ? "comfortable" : "compact")}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-4 text-base font-medium text-body transition-colors hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:bg-overlay aria-pressed:bg-overlay aria-pressed:text-strong"
    >
      Sıkı Görünüm
      <span aria-hidden="true" className={isCompact ? "opacity-100" : "opacity-0"}>
        ✓
      </span>
    </button>
  );
}
```

Not: Etiket sabittir, basılı "Sıkı", basılı değil "Rahat" demektir; `data-density` ve depo değerleri `compact` / `comfortable`, tablo CSS'i bunlara bakmalı.
Not: Kayıtlı "Sıkı" tercihi hidrasyona kadar "Rahat" görünür; ilk boyamada istenirse `layout.tsx`e `<head>` betiği ve `<html suppressHydrationWarning>` gerekir (kapsam dışı). Kod çalıştırılıp denenmedi.
