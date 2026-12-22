# Desen Arşivi — Eski Projeler

> `knowledge/patterns.md` satır tavanını aşmasın diye 22 Aralık 2026'da buraya taşındı.
> İçerik değişmedi. Yalnız Next 15 ve öncesi ya da next-themes kullanan projelerde geçerli;
> yeni projenin karşılıkları `patterns.md`de (Tema çerezi, `proxy.ts`).

### next-themes Kurulumu (eski projeler — ahmetakyapi.com)
```tsx
// app/layout.tsx
import { ThemeProvider } from 'next-themes'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

### Mounted Guard (Hydration-Safe — yalnız next-themes kullanan projeler)
```tsx
'use client'
const [mounted, setMounted] = useState(false)
useEffect(() => setMounted(true), [])
const { resolvedTheme } = useTheme()
const isDark = mounted ? resolvedTheme === 'dark' : true
```

### next-auth v5 Middleware (Next 15 ve öncesi — eski projeler)

```ts
// middleware.ts
import { auth } from '@/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const isProtected = req.nextUrl.pathname.startsWith('/dashboard')
  const isAuthPage = req.nextUrl.pathname.startsWith('/auth')

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(new URL('/auth/login', req.url))
  }

  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }
})

export const config = {
  matcher: ['/dashboard/:path*', '/auth/:path*'],
}
```
