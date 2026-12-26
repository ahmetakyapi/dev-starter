NEDEN: macOS Safari tıklanan düğmeye odak vermez; bu yüzden açılışta okunan `document.activeElement` düğme değil `<body>` olur ve kapanışta odak oraya bırakılır, Tab da sayfanın başından başlar. Açan düğme odaktan tahmin edilmemeli, tıklama olayından saklanmalı; elle yazılmış diyalog yerine de kurulu Base UI kullanılmalı (arka planı kapatma ve Escape onunla gelir).

```tsx
import { Dialog } from "@base-ui/react/dialog";

// Satırların olduğu bileşen
const opener = useRef<HTMLButtonElement | null>(null);

<button type="button" onClick={(e) => { opener.current = e.currentTarget; setRenaming(row.id); }}>
  Yeniden Adlandır
</button>

<RenameDialog open={renaming !== null} onClose={() => setRenaming(null)} returnTo={opener} />

// Diyalog
function RenameDialog({ open, onClose, returnTo }: Props & { returnTo: React.RefObject<HTMLButtonElement | null> }) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-black/40" />
        <Dialog.Popup finalFocus={returnTo} className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-card p-4">
          <Dialog.Title>Yeniden Adlandır</Dialog.Title>
          {/* mevcut içerik */}
          <Dialog.Close>Vazgeç</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

DOĞRULAMA:
1. macOS Safari'de fareyle aç, "Vazgeç" ile kapat, Tab'a bas: odak açan düğmeden sonraki öğeye gidiyor; kapanınca `document.activeElement` o düğme.
2. Aynısını Escape ve dışarı tıklama ile tekrarla.
3. İlk, orta ve son satırdan aç: odak her seferinde kendi düğmesine dönüyor.
4. Klavyeyle aç-kapa ve Chrome'da aynı akış bozulmamış.
5. Diyalog açıkken Tab arka plandaki öğelere geçmiyor.
DOĞRULAYAMADIKLARIM: Gerçek Safari'de deneme yapılmadı (masa başı), VoiceOver davranışı bakılmadı. Yeniden adlandırma sonrası satır yeniden kurulup düğme DOM'dan çıkıyorsa odak için ayrı bir hedef gerekir; girdiden görülemiyor.
