# Menüler, HUD ve Oyun Akışı

Kaynak: sek-sek (menüler, `lib/i18n.tsx`, `scripts/audit-menus.cjs`),
Parkizane (`lib/hud.ts`, `lib/store.ts`, ekranlar), Mimio
(`src/components/game/GameArena.tsx`), Emberbane (tanıtım sitesi dili).
Ekosistemin tasarım kuralları (token, iki tema, slop yasakları) oyun
menülerinde de geçerli: `~/dev-starter/rules/design-tokens.md`.

## Ekran Haritası

```text
Açılış (logo + "Dokun / Başla", ses kilidi burada açılır)
 └ Ana Menü: Oyna · Bölümler/Mod · Ayarlar · (Profil/Skor) · (Mağaza)
    ├ Bölüm Seçimi: kilitli/açık, madalya, en iyi süre
    ├ Oyun ⇄ Duraklat (Devam · Yeniden · Ayarlar · Menü)
    │   └ Sonuç: süre, madalya, rekor, "Bir Daha", "Sonraki", paylaş
    └ Ayarlar: Ses (müzik/efekt, karesel kaydırıcı) · Titreşim · Kontroller
       (tuş atama, dokunmatik boyutu) · Görüntü (kalite kademesi, sarsıntı,
       hareket azaltma, renk körlüğü) · Dil · Hesap (giriş, verileri sil)
```

- Durum makinesi tek yerde (`screen: 'title' | 'menu' | 'play' | 'pause' | 'result'`),
  ekranlar ondan türetilir. Oyun döngüsü yalnız `play`de adım atar.
- Menüye dönüşte sim donar ama dünya arkada çizilmeye devam edebilir
  (canlı arka plan).
- Geri tuşu (Android, tarayıcı) ekran yığınında bir geri gider; oyundayken
  duraklatır, çıkmaz. Capacitor: `App.addListener('backButton', …)`.

## HUD

- Az ve tutarlı: süre, toplanan/kalan, can. Her şeyi aynı anda gösterme
  (Ret Günlüğü 2026-12-06: kalabalık HUD).
- DOM katmanında, canvas'ın üstünde; dünya ile aynı karede değil ~12 Hz
  güncellenir (zustand mağazası, Parkizane `lib/hud.ts`).
- Sayılar yuvarlanarak değişir; sabit genişlikli rakam (`tabular-nums`).
- Kısa bildirim (toast): "Eşya bulundu 3/5" gibi; üst üste binmez, kuyruk.
- Güvenli alan içinde; dokunmatik düğmelerle çakışmaz.

## Ölçü Kuralları

- Her menü 1440×900 ve 844×390 (yatay telefon) ekrana kaydırmasız sığar.
  Kontrol betiği: Playwright ile her ekranı iki boyutta aç, taşma ve kesilen
  metni ölç (sek-sek `scripts/audit-menus.cjs`).
- 44 px dokunma hedefi; birincil eylem her ekranda aynı renkte.
- Başlıklar Title Case, Türkçe önce. Dize anahtarı Türkçe cümlenin kendisi,
  çeviri sözlüğü ona bakar (sek-sek `lib/i18n.tsx`). `toLocaleUpperCase('tr')`
  ile İ/ı doğru (Emberbane `lib/i18n/lang.ts`).

## Mini Oyun Platformu (Mimio dersi)

Birden çok mini oyun tek kabukta yaşıyorsa her oyun bir kayıt nesnesidir:

```ts
interface MiniGame<S, A> {
  key: string
  createInitialState(diff: Difficulty, seed: number): S
  reduce(state: S, action: A): S
  Board: React.FC<{ state: S; dispatch: (a: A) => void }>
  cue?: (event: string) => void            // ses/dokunma
  scoreScale: number
  diffConfig: Record<Difficulty, Partial<S>>
}
```

Kabuk (`GameArena`) süreyi, duraklatmayı, skoru kaydetmeyi (`commitScore`)
ve sonuç ekranını bir kez yazar. Mimio'da bunlar 3,8 bin satırlık tek dosyada
büyüdü; yeni platformda kayıt deseniyle başla. Tepki süresi ölçen oyunda
zaman uyaranın çizildiği karede `performance.now()` ile alınır
(`requestAnimationFrame` geri çağrısında), tıklama anında değil.

## Tanıtım Sayfası (Emberbane dersi)

Oyunun web sayfası oyunun kendisinden ayrı bir rota (`/`), oyun `/oyna`:

- İlk ekranda oynanış klibi (kısa, sessiz, döngü, `GameClip`), altında tek
  birincil eylem "Hemen Oyna".
- Kaydırma kaçırma (scroll-jacking) yok; bölüm açılışları `data-reveal`.
- Performans kademesi sayfada da: zayıf cihazda klip yerine poster.
- Basın kiti: logo, ekran görüntüleri, tek paragraf, mağaza rozetleri.
- OG görseli ve `hreflang` (Emberbane `lib/seo.ts`).
