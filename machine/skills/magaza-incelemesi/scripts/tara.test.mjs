// Mağaza İncelemesi tarayıcısı: hatalı ve temiz iki sahte Capacitor projesiyle sınanır.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { scan } from './tara.mjs'

const plist = (extra) => `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>com.example.app</string>
<key>CFBundleDisplayName</key><string>My App</string>
${extra}
</dict></plist>`

function write(root, files) {
  for (const [rel, text] of Object.entries(files)) {
    const p = path.join(root, rel)
    fs.mkdirSync(path.dirname(p), { recursive: true })
    fs.writeFileSync(p, text)
  }
}

let bad, good
beforeAll(() => {
  bad = fs.mkdtempSync(path.join(os.tmpdir(), 'magaza-bad-'))
  write(bad, {
    'package.json': JSON.stringify({ dependencies: { '@capacitor/ios': '8.0.0', '@capacitor/camera': '8.0.0', '@revenuecat/purchases-capacitor': '10.0.0' } }),
    'capacitor.config.ts': "export default { appId: 'io.ionic.starter', appName: 'My App', webDir: 'out', server: { url: 'https://oyun.vercel.app', cleartext: true } }",
    'ios/App/App/Info.plist': plist('<key>NSAllowsArbitraryLoads</key><true/><key>NSMicrophoneUsageDescription</key><string>mic</string>'),
    'app/profil/page.tsx': "import { Camera } from '@capacitor/camera'\nexport const x = () => Camera.getPhoto({})",
    'app/giris/page.tsx': "await signIn('google')\nexport const kayit = () => auth.signUp({ email })",
    'app/premium/paywall.tsx': "import { Purchases } from '@revenuecat/purchases-capacitor'\nawait Purchases.purchase({ pkg }) // aylık abonelik",
    'app/onboarding/page.tsx': "import { InAppReview } from '@capacitor-community/in-app-review'\nInAppReview.requestReview()",
    'out/.env': 'SECRET=1',
  })

  good = fs.mkdtempSync(path.join(os.tmpdir(), 'magaza-good-'))
  write(good, {
    'package.json': JSON.stringify({ dependencies: { '@capacitor/ios': '8.0.0', '@capacitor/camera': '8.0.0', '@revenuecat/purchases-capacitor': '10.0.0' } }),
    'capacitor.config.ts': "export default { appId: 'app.akyapi.oyun', appName: 'Parkizane', webDir: 'out' }",
    'ios/App/App/Info.plist': plist('<key>UILaunchStoryboardName</key><string>LaunchScreen</string><key>ITSAppUsesNonExemptEncryption</key><false/><key>NSCameraUsageDescription</key><string>Profil fotoğrafını çekmek için kameraya erişir.</string><key>NSPhotoLibraryUsageDescription</key><string>Profil fotoğrafını arşivden seçmek için kullanılır.</string>').replace('com.example.app', 'app.akyapi.oyun').replace('My App', 'Parkizane'),
    'ios/App/App/PrivacyInfo.xcprivacy': '<plist><dict><key>NSPrivacyTracking</key><false/></dict></plist>',
    'app/profil/page.tsx': "import { Camera } from '@capacitor/camera'\nexport const x = () => Camera.getPhoto({})",
    'app/giris/page.tsx': "await signIn('google')\nawait signIn('apple')\nexport const kayit = () => auth.signUp({ email })\nexport const sil = () => deleteAccount()",
    'app/premium/paywall.tsx': "import { Purchases } from '@revenuecat/purchases-capacitor'\nawait Purchases.purchase({ pkg }) // aylık abonelik\nawait Purchases.restorePurchases()\nconst a = <a href='/terms'>Kullanım Koşulları</a>\nconst b = <a href='/privacy'>Gizlilik</a>",
  })
})
afterAll(() => { fs.rmSync(bad, { recursive: true, force: true }); fs.rmSync(good, { recursive: true, force: true }) })

const rules = (r, level) => r.findings.filter((f) => f.level === level).map((f) => `${f.rule} ${f.title}`)

describe('magaza-incelemesi/tara.mjs', () => {
  it('hatalı projede beklenen engelleri bulur', () => {
    const r = scan(bad)
    const engel = rules(r, 'ENGEL').join('\n')
    expect(engel).toMatch(/5\.1\.1 kamera kullanılıyor ama NSCameraUsageDescription yok/)
    expect(engel).toMatch(/5\.1\.1\(v\)/)
    expect(engel).toMatch(/4\.8/)
    expect(engel).toMatch(/3\.1\.1 Satın alma var/)
    expect(engel).toMatch(/3\.1\.2 .*Kullanım Koşulları/)
    expect(engel).toMatch(/4\.2 capacitor\.config uzak adres/)
    expect(engel).toMatch(/PrivacyInfo\.xcprivacy yok/)
    expect(engel).toMatch(/5\.6\.1/)
    expect(engel).toMatch(/sır dosyası/)
    expect(engel).toMatch(/Açılış ekranı/)
    const uyari = rules(r, 'UYARI').join('\n')
    expect(uyari).toMatch(/NSMicrophoneUsageDescription metni belirsiz/)
    expect(uyari).toMatch(/NSAllowsArbitraryLoads/)
    expect(uyari).toMatch(/Şablon paket kimliği/)
    expect(uyari).toMatch(/cleartext/)
  })

  it('her bulgu yer ve çözüm taşır', () => {
    for (const f of scan(bad).findings) {
      expect(f.fix.length).toBeGreaterThan(20)
      expect(['ENGEL', 'UYARI', 'ELLE']).toContain(f.level)
    }
  })

  it('düzeltilmiş projede engel yok', () => {
    const r = scan(good)
    expect(rules(r, 'ENGEL')).toEqual([])
    expect(rules(r, 'UYARI').join('\n')).not.toMatch(/Şablon|belirsiz/)
    expect(r.findings.some((f) => f.level === 'ELLE' && f.rule === '4.3')).toBe(true)
  })
})
