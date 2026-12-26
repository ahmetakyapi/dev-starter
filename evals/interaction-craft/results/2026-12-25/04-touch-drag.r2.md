NEDEN: `touch-action` verilmediği için tarayıcı dikey hareketi sayfa kaydırması sayıyor; kapanma kararı yalnız mesafeye (200 px) bakıp hızı hiç ölçmüyor; `dragY` sınırlanmadığı için panel yukarı da kopuyor. Projede zaten duran `vaul` bu üçünü (kaydırma kilidi, hızla kapanma, yukarıda direnç) kendisi çözüyor, elle yazılmış sürükleme silinmeli.

```tsx
import { useState } from "react";
import { Drawer } from "vaul";

function Sheet({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <Drawer.Root
      open={open}
      onOpenChange={setOpen}
      onAnimationEnd={(isOpen) => { if (!isOpen) onClose(); }} // kapanış animasyonu bitmeden sökülmesin
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 h-96 rounded-t-2xl bg-card">
          <Drawer.Handle />
          <Drawer.Title className="sr-only">Panel</Drawer.Title> {/* panelin gerçek adıyla değiştir */}
          <Drawer.Close className="absolute right-2 top-2 size-11">Kapat</Drawer.Close>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
```

DOĞRULAMA:
1. Telefonda paneli aşağı çek: arkadaki sayfanın `scrollY` değeri değişmiyor.
2. Kısa ve sert aşağı fiske paneli kapatıyor; az ve yavaş çekip bırakınca geri dönüyor.
3. Yukarı çek: panel direnip yerine dönüyor, altında boşluk açılmıyor.
4. Kapanış animasyonu sonuna kadar oynuyor, sonra `onClose` bir kez çağrılıyor (sürükleme, arka perde, Escape, "Kapat" yollarının hepsinde).
5. Kapanınca sayfa yeniden kaydırılabiliyor ve kaydırma konumu aynı.
DOĞRULAYAMADIKLARIM: Gerçek iOS ve Android cihazda parmak hissi, iOS adres çubuğu ve klavye etkileşimi, ekran okuyucu bakılmadı. Kurulu `vaul` sürümünde `onAnimationEnd` imzası kod üzerinde denetlenmedi. Odağın panel kapanınca döneceği açan düğme girdide yok.
