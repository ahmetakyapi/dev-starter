/**
 * Web ile Capacitor kabuğu arasındaki tek köprü. Oyun kodu `@capacitor/*`
 * paketlerini doğrudan içe aktarmaz; buradan geçer. Eklentiler dinamik
 * yüklenir: web paketine girmezler, eksikse web yedeğine düşülür.
 */
import { Capacitor } from '@capacitor/core'

export const isNative = (): boolean => Capacitor.isNativePlatform()
export const platform = (): 'ios' | 'android' | 'web' =>
  Capacitor.getPlatform() as 'ios' | 'android' | 'web'

/** Mobilde API uzak Vercel adresinde; webde aynı köken. */
export function apiUrl(path: string): string {
  const base = isNative() ? (process.env.NEXT_PUBLIC_API_BASE ?? '') : ''
  return `${base}${path}`
}

export type HapticKind = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error'

let hapticsOn = true
export const setHaptics = (on: boolean) => {
  hapticsOn = on
}

/** Oyun olayından titreşim. Yerelde Taptic/Vibrator, webde `navigator.vibrate`. */
export async function haptic(kind: HapticKind): Promise<void> {
  if (!hapticsOn) return
  if (isNative()) {
    const { Haptics, ImpactStyle, NotificationType } = await import('@capacitor/haptics')
    if (kind === 'success' || kind === 'warning' || kind === 'error') {
      const type = { success: NotificationType.Success, warning: NotificationType.Warning, error: NotificationType.Error }[kind]
      await Haptics.notification({ type })
    } else {
      const style = { light: ImpactStyle.Light, medium: ImpactStyle.Medium, heavy: ImpactStyle.Heavy }[kind]
      await Haptics.impact({ style })
    }
    return
  }
  const ms = { light: 8, medium: 15, heavy: 30, success: 20, warning: 25, error: 40 }[kind]
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(ms)
}

/**
 * Kalıcı kayıt. iOS WebView'da localStorage sistem tarafından silinebilir;
 * yerelde Preferences kullanılır.
 */
export const storage = {
  async get(key: string): Promise<string | null> {
    if (isNative()) {
      const { Preferences } = await import('@capacitor/preferences')
      return (await Preferences.get({ key })).value
    }
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key)
  },
  async set(key: string, value: string): Promise<void> {
    if (isNative()) {
      const { Preferences } = await import('@capacitor/preferences')
      await Preferences.set({ key, value })
      return
    }
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value)
  },
}

/**
 * Android geri tuşu: önce açık menüyü kapat, sonra duraklat; ana menüdeyse
 * uygulamadan çık. Dönen fonksiyon dinleyiciyi kaldırır.
 */
export async function onBackButton(handler: () => boolean): Promise<() => void> {
  if (platform() !== 'android') return () => {}
  const { App } = await import('@capacitor/app')
  const sub = await App.addListener('backButton', () => {
    if (!handler()) void App.exitApp()
  })
  return () => void sub.remove()
}

/** Uygulama arka plana geçince oyunu duraklat (ses de susar). */
export async function onPause(handler: () => void): Promise<() => void> {
  if (isNative()) {
    const { App } = await import('@capacitor/app')
    const sub = await App.addListener('pause', handler)
    return () => void sub.remove()
  }
  const fn = () => {
    if (document.visibilityState === 'hidden') handler()
  }
  document.addEventListener('visibilitychange', fn)
  return () => document.removeEventListener('visibilitychange', fn)
}
