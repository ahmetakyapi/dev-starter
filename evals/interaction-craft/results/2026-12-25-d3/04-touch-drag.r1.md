NEDEN: Elle yazılan sürüklemede `touch-action` olmadığı için tarayıcı dikey hareketi sayfa kaydırması sayıyor; karar yalnız mesafeye (200 px) bakıp hızı hiç ölçmüyor, `dragY` de sınırlanmadığı için panel yukarı kopuyor. `vaul` zaten kurulu ve kaydırma kilidini, hıza bakan kapatmayı ve yukarı yönde direnci kendisi veriyor; el yapımı mekanizma onunla değişmeli.

```tsx
import { Drawer } from "vaul";

function Sheet({ onClose }: { onClose: () => void }) {
  return (
    // onClose runs after the exit animation, so the parent does not unmount the panel mid-way
    <Drawer.Root defaultOpen onAnimationEnd={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 h-96 bg-card outline-none motion-reduce:animate-none! motion-reduce:transition-none!"
        >
          <Drawer.Title className="sr-only">Panel</Drawer.Title>
          <Drawer.Handle />
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
```

DOĞRULAMA:
1. Uzun bir sayfada paneli aç, aşağı çek: arkadaki sayfanın `scrollY` değeri değişmiyor.
2. Kısa, sert bir aşağı fiske: panel kapanıyor. Yavaş ve az çekip bırak: yerine dönüyor. Yavaş ve uzun çek (yüksekliğin yarısından fazla): kapanıyor.
3. Aşağı çekip bırakmadan yukarı fiskele: panel açık kalıyor.
4. Yukarı çek: giderek direnen kısa bir esneme var, altında boşluk açılmıyor, bırakınca yerine dönüyor.
5. Kapanışta çıkış hareketi tamamlanıyor, `onClose` bir kez çağrılıyor; Escape ve arka perdeye dokunma da aynı yoldan kapatıyor.
6. Panele kaydırılan içerik konursa: içerik tepede değilken aşağı çekmek içeriği kaydırıyor, paneli değil.
7. Hareket azaltma açık: açılış, kapanış ve bırakış kaymadan oluyor; sürükleme parmağı izliyor, fiske yine kapatıyor.

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; kurulu `vaul` sürümünde `Drawer.Handle` ve `onAnimationEnd` bulunduğu kontrol edilmedi. Gerçek iPhone ve Android'de kaydırma kilidi, adres çubuğu davranışı, fiske hissi ve ekran okuyucu bakılamadı. Başlık metni "Panel" yer tutucudur, panelin gerçek adıyla değişmeli. Arka perde yeni eklendi; koyuluğu tasarımla karşılaştırılmadı.
