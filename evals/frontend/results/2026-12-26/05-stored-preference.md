```tsx
"use client";

import { useSyncExternalStore } from "react";

type Density = "comfortable" | "compact";

const STORAGE_KEY = "density";
const listeners = new Set<() => void>();
// Holds the choice for this session even when storage is unavailable.
let current: Density | null = null;

function getSnapshot(): Density {
  if (current === null) {
    current = "comfortable";
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "compact") current = "compact";
    } catch {
      // Storage is blocked: keep the default.
    }
  }
  return current;
}

function getServerSnapshot(): Density {
  return "comfortable";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  document.documentElement.dataset.density = getSnapshot();
  return () => {
    listeners.delete(listener);
  };
}

function setDensity(next: Density) {
  current = next;
  document.documentElement.dataset.density = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage is blocked or full: the choice lasts for this session only.
  }
  listeners.forEach((listener) => listener());
}

export function DensityToggle() {
  const density = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const compact = density === "compact";

  return (
    <button
      type="button"
      aria-pressed={compact}
      onClick={() => setDensity(compact ? "comfortable" : "compact")}
      className="rounded-md border border-line px-3 py-2 text-small text-body aria-pressed:bg-overlay aria-pressed:text-strong"
    >
      Sıkı Görünüm
    </button>
  );
}
```
Not: Etiket sabit "Sıkı Görünüm"; basılı değilse "Rahat", basılıysa "Sıkı" demektir (durum `aria-pressed`te).
Not: Yenilemede ilk boyamada kısa süre "Rahat" görünebilir; bunu önlemek `layout.tsx`te erken çalışan betik ya da çerez ister (kapsam dışı).
