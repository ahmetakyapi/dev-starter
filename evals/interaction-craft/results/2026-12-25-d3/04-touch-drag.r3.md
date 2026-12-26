NEDEN: Elle yazılan sürüklemede `touch-action: none` ve arka plan kaydırma kilidi olmadığı için tarayıcı aynı hareketle sayfayı da kaydırıyor. Kapatma kararı yalnız mesafeye (`dragY > 200`) bakıyor, hız hiç ölçülmüyor; `translateY` sınırlanmadığı için panel yukarı da serbestçe gidiyor. Projede `vaul` zaten kurulu olduğundan ikinci bir mekanizma yazmak yerine bu işler ona bırakılır.

```tsx
import { Drawer } from "vaul";

function Sheet({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <Drawer.Root
      open={open}
      onOpenChange={setOpen}
      // Kapanış hareketi bitmeden üst bileşen paneli sökmesin
      onAnimationEnd={(isOpen) => !isOpen && onClose()}
    >
      <Drawer.Portal>
        {/* Arka plan kaydırma kilidi bu katmanla gelir */}
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content aria-describedby={undefined} className="fixed inset-x-0 bottom-0 h-96 rounded-t-2xl bg-card">
          <Drawer.Handle className="mt-3" />
          {/* Panelin gerçek adıyla değiştirilmeli */}
          <Drawer.Title className="sr-only">Alt Panel</Drawer.Title>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
```

DOĞRULAMA:
1. Uzun bir sayfayı yarıya kadar kaydırıp paneli aç, telefonda aşağı çek: arkadaki sayfa kımıldamıyor, kapanınca aynı kaydırma konumunda.
2. Kısa ve sert aşağı fiske paneli kapatıyor.
3. Yavaşça az çekip bırak: geri oturuyor. Yavaşça panel yüksekliğinin yarısından fazlasını çekip bırak: kapanıyor.
4. Yukarı çek: panel direnç gösteriyor, alt kenarda boşluk açılmıyor, bırakınca yerine dönüyor.
5. Fiske, arka plana dokunma ve Escape ile ayrı ayrı kapat: kapanış hareketi görünüyor ve `onClose` her seferinde bir kez çağrılıyor. Yeniden açılabiliyor.
6. Kapanırken paneli yakalamayı dene ve 50 ms arayla aç-kapa yap: takılı kalan katman ya da kilitli kalan sayfa yok.

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; kurulu `vaul` sürümünde `onAnimationEnd` desteği kontrol edilmeli. iOS Safari ve Android Chrome'da gerçek parmakla kaydırma kilidi ve fiske eşiği, ekran okuyucu ve hareket azaltma davranışı denenmedi. Öneri: `vaul` hareket azaltmada kayma süresini kendiliğinden kısaltmıyorsa bunun için ayrı bir CSS kuralı eklenebilir.
