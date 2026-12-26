NEDEN: Panelde `touch-action: none` yok, bu yüzden tarayıcı aynı parmak hareketini sayfa kaydırması olarak da işliyor (ve `pointercancel` ile sürüklemeyi yarıda kesebiliyor). Kapanma kararı yalnız mesafeye (`> 200`) bakıyor, hız hiç ölçülmüyor; `dragY` de sınırlanmadığı için negatif değerler paneli alttan koparıyor. `vaul` projede kurulu olduğundan elle yazılan sürükleme kaldırılır: hız, yukarı sınır ve kaydırma kilidi kütüphanenin işidir.

```tsx
import { Drawer } from "vaul";

function Sheet({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <Drawer.Root
      open={open}
      onOpenChange={setOpen}
      // onClose kapanış hareketi bitince çağrılır; hemen çağrılırsa panel bir karede kaybolur
      onAnimationEnd={(isOpen) => { if (!isOpen) onClose(); }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-foreground/40" />
        <Drawer.Content aria-describedby={undefined} className="fixed inset-x-0 bottom-0 h-96 rounded-t-xl bg-card">
          <Drawer.Title className="sr-only">Alt Panel</Drawer.Title>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
```

DOĞRULAMA: (1) Telefonda paneli aşağı çek: arkadaki sayfa yerinden oynamıyor (`window.scrollY` aynı). (2) Kısa ve sert aşağı fiske paneli kapatıyor; yavaş ve kısa çekip bırakınca yerine dönüyor. (3) Yukarı çek: direnç artıyor, altta boşluk açılmıyor, bırakınca yerine oturuyor. (4) Kapanışta hareket tamamlanıyor, `onClose` bir kez çağrılıyor. (5) Escape ve perdeye dokunma da kapatıyor; kapandıktan sonra sayfa yeniden kayıyor. (6) Panele kaydırılan içerik konursa: içerik tepedeyken aşağı çekiş paneli, değilken içeriği hareket ettiriyor.
DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; kurulu `vaul` sürümü görülmedi (`onAnimationEnd` 1.x'te var). Gerçek iOS Safari ve Android Chrome'da sürükleme hissi, fiske eşiği, klavye açıkken davranış, hareket azaltma ayarı ve ekran okuyucu denenmedi. "Alt Panel" başlığı yer tutucudur, panelin gerçek adı yazılmalı.
