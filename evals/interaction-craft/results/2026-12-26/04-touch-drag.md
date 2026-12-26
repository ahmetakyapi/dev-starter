NEDEN: Elle yazılan sürüklemede `touch-action` olmadığı için tarayıcı aynı hareketi sayfa kaydırması olarak da işliyor. Kapanma kararı yalnız mesafeye (200 px) bakıyor, hız yok; `dragY` sınırlanmadığı için panel yukarı da kopuyor. `vaul` zaten bağımlılıkta ve üçünü de kendisi çözüyor, ikinci bir fizik yazmaya gerek yok.

```tsx
import { Drawer } from "vaul";

function Sheet({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <Drawer.Root open={open} onOpenChange={setOpen} onAnimationEnd={(isOpen) => { if (!isOpen) onClose(); }}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content aria-describedby={undefined} className="fixed inset-x-0 bottom-0 h-96">
          <Drawer.Handle />
          <Drawer.Title className="sr-only">Alt Panel</Drawer.Title>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
```

DOĞRULAMA:
- Telefonda paneli aşağı çek: arkadaki sayfanın `scrollY` değeri değişmiyor.
- Kısa ve sert fiske kapatıyor; yavaş ve kısa çekiş bırakılınca panel yerine dönüyor.
- Yukarı çek: panel dirençle az oynuyor, altında boşluk açılmıyor, bırakınca dönüyor.
- Kapanış animasyonu bitmeden bileşen sökülmüyor, `onClose` bir kez çağrılıyor.
- Escape ve arka plana dokunma da kapatıyor; hareket azaltma açıkken davranışı ayrıca kontrol et.

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı. Gerçek iOS Safari ve Android Chrome'da dokunma, fiske hissi ve ekran okuyucu denenmedi. Kurulu `vaul` sürümünde `onAnimationEnd` ve `Drawer.Handle` bulunduğu ve hareket azaltmaya uyduğu doğrulanmadı. Panelin görsel sınıfları ve içeriği girdide olduğu kadarıyla bırakıldı.
