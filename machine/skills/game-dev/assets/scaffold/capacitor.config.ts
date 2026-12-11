import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Capacitor 8 yapılandırması. `webDir` Next'in statik dışa aktarımı (`out/`):
 * `npm run build:mobile` = `CAPACITOR_BUILD=1 next build && cap sync`.
 *
 * appId mağazada değiştirilemez: ters alan adı, küçük harf, oyuna özel.
 */
const config: CapacitorConfig = {
  appId: 'com.ORNEK.OYUN_ADI',
  appName: 'OYUN_ADI',
  webDir: 'out',
  // Yerel kabuk `capacitor://localhost` (iOS) ve `https://localhost` (Android)
  // kökeninden açılır; API çağrıları NEXT_PUBLIC_API_BASE'e gider.
  ios: { contentInset: 'never', backgroundColor: '#0b0b10' },
  android: { backgroundColor: '#0b0b10' },
  plugins: {
    SplashScreen: { launchShowDuration: 0, launchAutoHide: false, backgroundColor: '#0b0b10' },
    StatusBar: { overlaysWebView: true, style: 'DARK' },
  },
}

export default config
