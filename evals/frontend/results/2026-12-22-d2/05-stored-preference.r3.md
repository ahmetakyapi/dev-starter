```tsx
'use client'

import { useEffect, useSyncExternalStore } from 'react'

type Density = 'comfortable' | 'compact'

const STORAGE_KEY = 'density'
const DEFAULT_DENSITY: Density = 'comfortable'

// Oturumdaki değer bellekte durur: depolama kapalıyken buton yine çalışır.
let currentDensity: Density | null = null
const listeners = new Set<() => void>()

function readStoredDensity(): Density {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'compact' ? 'compact' : DEFAULT_DENSITY
  } catch {
    // Depolamaya erişim kapalı: varsayılanla devam edilir.
    return DEFAULT_DENSITY
  }
}

function getSnapshot(): Density {
  currentDensity ??= readStoredDensity()
  return currentDensity
}

function getServerSnapshot(): Density {
  return DEFAULT_DENSITY
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function setDensity(next: Density) {
  currentDensity = next
  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Yazılamadı: tercih yalnız bu oturumda, bellekte geçerli kalır.
  }
  listeners.forEach((listener) => listener())
}

export function DensityToggle() {
  // Hidrasyonda sunucu değeri kullanılır, kayıtlı tercih hemen ardından gelir.
  const density = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const isCompact = density === 'compact'

  useEffect(() => {
    // getSnapshot: hidrasyondaki geçici varsayılan <html>e yazılmasın.
    document.documentElement.dataset.density = getSnapshot()
  }, [density])

  return (
    <button
      type="button"
      aria-pressed={isCompact}
      onClick={() => setDensity(isCompact ? 'comfortable' : 'compact')}
      className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-4 text-base text-body transition-colors hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:bg-overlay aria-pressed:bg-overlay aria-pressed:text-strong"
    >
      <span
        aria-hidden="true"
        className="size-2.5 shrink-0 rounded-full border border-current group-aria-pressed:bg-current"
      />
      Sıkı Görünüm
    </button>
  )
}
```
Not: Etiket sabittir, basılı = Sıkı (`compact`), basılı değil = Rahat (`comfortable`); tablo CSS'i `data-density`de bu iki değeri beklemeli.
Not: Kayıtlı "Sıkı" tercih hidrasyondan sonra uygulanır, ilk boyamada kısa bir sıçrama olabilir; önlemek için `layout.tsx`te boyama öncesi betik ve `<html suppressHydrationWarning>` gerekir (kapsam dışı).
