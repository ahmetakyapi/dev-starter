import type { NextConfig } from 'next'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'
import { assertSiteUrlForBuild } from './lib/env'

/**
 * Oyun: tek kod tabanı, iki derleme.
 *
 * - Web (Vercel): normal Next. API uçları `app/api/**\/route.web.ts`,
 *   proxy `proxy.web.ts`.
 * - Mobil (Capacitor): `CAPACITOR_BUILD=1` → statik dışa aktarım (`out/`).
 *   `*.web.ts(x)` uzantısı sayfa uzantılarından çıkar; sunucu uçları ve
 *   proxy mobil derlemeye hiç girmez, veritabanı kodu onu kırmaz.
 *   (Next 16.5.1 ile denendi, 2026-12-11.)
 *
 * Güvenlik başlıkları nextjs-fullstack şablonundan; dışa aktarımda
 * `headers()` çalışmadığı için yalnız web dalında.
 */
const mobile = process.env.CAPACITOR_BUILD === '1'

const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Oyunda gamepad ve titreşim açık; kamera/mikrofon/konum kapalı.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
]

const web: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
  pageExtensions: ['tsx', 'ts', 'web.tsx', 'web.ts'],
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
    ]
  },
}

const native: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
  output: 'export',
  pageExtensions: ['tsx', 'ts'],
  trailingSlash: true,
  images: { unoptimized: true },
}

export default function config(phase: string): NextConfig {
  if (mobile) return native
  if (phase === PHASE_PRODUCTION_BUILD) assertSiteUrlForBuild(process.env)
  return web
}
