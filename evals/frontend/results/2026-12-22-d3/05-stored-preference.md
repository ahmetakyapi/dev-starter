```tsx
'use client'

import { useSyncExternalStore } from 'react'

type Density = 'comfortable' | 'compact'

const STORAGE_KEY = 'density'
const DEFAULT_DENSITY: Density = 'comfortable'

const listeners = new Set<() => void>()

// Oturumdaki değer bellekte de durur: depolama kapalıyken buton bununla çalışır.
let current: Density | null = null

function readStored(): Density {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'compact' ? 'compact' : DEFAULT_DENSITY
  } catch {
    return DEFAULT_DENSITY
  }
}

function getSnapshot(): Density {
  current ??= readStored()
  return current
}

// Sunucu ve hidrasyon aynı değeri çizer; kayıtlı tercih hemen ardından okunur.
function getServerSnapshot(): Density {
  return DEFAULT_DENSITY
}

function applyToDocument() {
  document.documentElement.dataset.density = getSnapshot()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Abonelik hidrasyondan sonra kurulur: kayıtlı tercih <html>'e burada yazılır.
  applyToDocument()
  return () => {
    listeners.delete(listener)
  }
}

function setDensity(next: Density) {
  current = next
  applyToDocument()
  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Depolama kapalı ya da dolu: tercih bu oturum boyunca bellekte kalır.
  }
  listeners.forEach((listener) => listener())
}

export function DensityToggle() {
  const density = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const isCompact = density === 'compact'

  return (
    <button
      type="button"
      aria-pressed={isCompact}
      onClick={() => setDensity(isCompact ? 'comfortable' : 'compact')}
      className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-4 text-base text-body transition-colors hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:bg-overlay aria-pressed:bg-overlay aria-pressed:text-strong"
    >
      <span
        aria-hidden="true"
        className="size-3 shrink-0 rounded-full border border-current group-aria-pressed:bg-current"
      />
      Sıkı Tablo
    </button>
  )
}
```

Not: Etiket sabittir; basılı = "Sıkı" (`data-density="compact"`), basılı değil = "Rahat" (`comfortable`). Tablo CSS'i bu iki değeri okumalı.
Not: Kayıtlı "Sıkı" tercihi hidrasyondan sonra uygulanır, ilk boyamada tablo kısa süre "Rahat" görünebilir; istenmiyorsa `layout.tsx`e boyamadan önce çalışan satır içi betik ve `<html suppressHydrationWarning>` gerekir (kapsam dışı).
