# Girdi: Klavye, Dokunmatik, Gamepad

Kaynak: sek-sek `game/input.ts` (`InputManager`), `components/TouchControls.tsx`;
Parkizane `lib/input.ts`, `components/ui/TouchHud.tsx`; Dungeon Mates
`src/game/input/TouchControls.ts`; Harfiyen `hooks/usePlayHeight.ts`.

## Tek Girdi Nesnesi

Sim hangi aygıttan geldiğini bilmez; her kare bir `Input` örneği alır:

```ts
interface Input {
  left: boolean; right: boolean; up: boolean; down: boolean
  jump: boolean; jumpPressed: boolean   // basılı + bu karede basıldı (kenar)
  dash: boolean; dashPressed: boolean
  axisX: number; axisY: number          // -1..1, analog (joystick, çubuk)
}
```

- Basışlar "kilitlenir" (latch): olay geldiği an işaretlenir, `sample()`
  okuyunca temizlenir. Böylece iki kare arasında basılıp bırakılan tuş
  kaybolmaz.
- `e.code` kullan (`KeyW`, `Space`), `e.key` değil: klavye düzeninden bağımsız.
- Tuş atama ayarlarda; kayıtta saklanır, çakışma uyarısı.
- macOS'ta Cmd basılıyken bırakılan tuşun `keyup`'ı gelmez: `Meta` bırakılınca
  bütün tuşları serbest say (sek-sek düzeltmesi). `blur` olayında da hepsini bırak.
- Gamepad: her kare `navigator.getGamepads()` oku, ölü bölge 0,2, standart
  eşleme (A = zıpla). İlk basışta "gamepad bağlandı" ipucu.

## Dokunmatik

| Desen | Ayrıntı | Kaynak |
|---|---|---|
| Yüzen joystick | Sol yarıya ilk dokunuş merkezi olur; histerezis 0,28 açılır / 0,18 kapanır (titreşen yön yok) | sek-sek |
| Eylem bölgesi | Sağ yarı zıplama; kaydırarak atılma. Düğmeler 64-72 px, başparmak yayına | sek-sek, Dungeon Mates |
| Sürükle direksiyon | Yatay sürükleme 90 px = tam kilit, bırakınca yayla merkez | Parkizane |
| Pointer capture | `setPointerCapture` ile parmak alandan çıkınca da izlenir; çoklu dokunuş `pointerId` ile | hepsi |
| Görsel geri bildirim | Basılan düğme küçülür ve parlar; joystick tabanı yarı saydam | |

Sayfa ayarları (oyun ekranı):

```css
.game-root { touch-action: none; overscroll-behavior: none; user-select: none;
  -webkit-user-select: none; -webkit-touch-callout: none; height: 100dvh; }
```

- `viewport`: `viewportFit: 'cover'`; HUD `env(safe-area-inset-*)` ile çentik
  ve ana ekran çubuğundan uzak.
- Çift dokunma yakınlaştırması ve uzun basış menüsü kapalı; `dblclick`
  `preventDefault`.
- Klavye açılan ekranlarda (isim girme) `visualViewport` yüksekliğini dinle
  (Harfiyen `usePlayHeight`).
- Yatay zorunluysa dikeyde "telefonu çevir" ekranı; Capacitor'da yön
  `Info.plist`/`AndroidManifest` ile kilitlenir.
- Duraklatma: `visibilitychange` gizli → oyun durur, ses susar, dönüşte
  "Devam" ekranı (otomatik devam yok).

## Erişilebilirlik ve Kolaylık

- Basılı tut zıpla, yavaş mod (dünya %60-90), atlanabilir bölüm (sek-sek
  `game/assists.ts`): kolaylık yalnız girdiyi ya da hızı değiştirir, fiziği değil.
- Bütün menüler klavye ve gamepad ile gezilebilir (odak halkası görünür).
- Dokunmatik düğme boyu ve saydamlığı ayarlarda.
