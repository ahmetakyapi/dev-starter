```tsx
"use client";

import { useEffect, useSyncExternalStore } from "react";

type Density = "comfortable" | "compact";

const STORAGE_KEY = "density";
const DEFAULT_DENSITY: Density = "comfortable";

// Oturumun geçerli değeri bellekte durur: depolama kapalıyken de buton çalışır.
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

function setDensity(next: Density) {
  current = next;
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

  useEffect(() => {
    // Hidrasyondaki geçici varsayılan değil, deponun gerçek değeri yazılır.
    document.documentElement.dataset.density = getSnapshot();
  }, [density]);

  return (
    <button
      type="button"
      aria-pressed={isCompact}
      onClick={() => setDensity(isCompact ? "comfortable" : "compact")}
      className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 text-base transition-colors hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:bg-overlay ${
        isCompact ? "bg-overlay text-strong" : "bg-surface text-body"
      }`}
    >
      <span
        aria-hidden="true"
        className="grid size-4 shrink-0 place-items-center rounded-sm border border-current"
      >
        <span className={`size-2 rounded-xs bg-current ${isCompact ? "opacity-100" : "opacity-0"}`} />
      </span>
      Sıkı Görünüm
    </button>
  );
}
```

Not: Etiket sabittir, basılı "Sıkı", basılı değil "Rahat" demektir; `data-density` değerleri `compact` / `comfortable`, tablo CSS'i bunları okumalı.
Not: Kayıtlı "Sıkı" tercihi hidrasyondan sonra uygulanır; ilk boyamadaki sıçramayı önlemek için `app/layout.tsx`e erken betik ve `<html suppressHydrationWarning>` gerekir (kapsam dışı). Derleme, lint ve ekran okuyucu denenmedi.
