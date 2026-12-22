```tsx
"use client";

import { useEffect, useSyncExternalStore } from "react";

type Density = "comfortable" | "compact";

const KEY = "density";
const listeners = new Set<() => void>();
let memory: Density | null = null;

function read(): Density {
  if (memory) return memory;
  try {
    return window.localStorage.getItem(KEY) === "compact" ? "compact" : "comfortable";
  } catch {
    return "comfortable";
  }
}

function write(next: Density) {
  memory = next;
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    // Depolama kapalı: tercih bu oturumda bellekte kalır.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function DensityToggle() {
  const density = useSyncExternalStore<Density>(subscribe, read, () => "comfortable");
  const compact = density === "compact";

  useEffect(() => {
    document.documentElement.dataset.density = density;
  }, [density]);

  return (
    <button
      type="button"
      aria-pressed={compact}
      onClick={() => write(compact ? "comfortable" : "compact")}
      className="min-h-11 rounded-md border border-line bg-surface px-3 text-small text-strong"
    >
      Sıkı Görünüm
    </button>
  );
}
```
