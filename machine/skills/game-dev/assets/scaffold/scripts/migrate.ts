/**
 * `drizzle/*.sql` göçlerini sırayla ve bir kez uygular. Uygulananlar
 * `_migrations` tablosunda tutulur; aynı dosya ikinci kez koşmaz.
 *
 * Kullanım:
 *   npm run db:migrate            elle: hata çıkış kodu 1
 *   tsx scripts/migrate.ts --derleme   Vercel `vercel-build`: yalnız ekleyen göçler, hata yalnız uyarı
 *
 * Derlemede silen ya da değiştiren bir dosyaya gelince durur (`migrate-guard.ts`):
 * o dosya ve sonrakiler onaydan sonra elle koşar.
 *
 * Neden derlemede: Vercel'de DATABASE_URL "sensitive" olduğundan dışarıdan
 * okunamaz, derleme ortamında vardır. Derlemede bir göç hatası dağıtımı
 * durdurmaz; oyun tablo yokken yerel kayda düşecek şekilde yazılmalıdır.
 *
 * Kaynak: sek-sek `scripts/migrate.ts` (+ izleme tablosu).
 */
import { neon } from '@neondatabase/serverless'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { isAdditive } from './migrate-guard'

const build = process.argv.includes('--derleme')

/** drizzle-kit çıktısı `--> statement-breakpoint` ile böler; elle yazılan dosya `;` ile. */
function statements(text: string): string[] {
  const parts = text.includes('--> statement-breakpoint')
    ? text.split('--> statement-breakpoint')
    : text.split(/;\s*\n/)
  return parts.map((s) => s.trim()).filter(Boolean)
}

async function main() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL tanımlı değil')
  const sql = neon(url)
  await sql.query(
    'CREATE TABLE IF NOT EXISTS _migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())',
  )
  const done = new Set(
    ((await sql.query('SELECT name FROM _migrations')) as { name: string }[]).map((r) => r.name),
  )
  const dir = join(process.cwd(), 'drizzle')
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()
  for (const f of files) {
    if (done.has(f)) continue
    const stmts = statements(readFileSync(join(dir, f), 'utf8'))
    if (build && !stmts.every(isAdditive)) {
      console.warn(`göç onay bekliyor: ${f} siliyor ya da değiştiriyor; elle koş: npm run db:migrate`)
      return
    }
    for (const stmt of stmts) await sql.query(stmt)
    await sql.query('INSERT INTO _migrations (name) VALUES ($1)', [f])
    console.log('uygulandı:', f)
  }
}

main().catch((e: unknown) => {
  const msg = e instanceof Error ? e.message : String(e)
  if (build) console.warn(`göç atlandı (dağıtım sürüyor): ${msg}`)
  else {
    console.error(msg)
    process.exit(1)
  }
})
