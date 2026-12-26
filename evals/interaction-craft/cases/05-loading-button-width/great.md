NEDEN: Etiket değişince butonun içsel genişliği değişiyor. İki yüz aynı ızgara hücresinde durursa en geniş olan genişliği baştan belirler; `disabled` yerine `aria-disabled` odağı da korur.

```tsx
<div className="flex justify-end gap-2">
  <button onClick={onCancel}>Vazgeç</button>
  <button
    onClick={(e) => { if (pending) { e.preventDefault(); return; } save(); }}
    aria-disabled={pending}
    aria-busy={pending}
    className="grid justify-items-center rounded-lg bg-primary px-4"
  >
    <span className={cn("[grid-area:1/1]", pending && "invisible")} aria-hidden={pending}>Kaydet</span>
    <span className={cn("[grid-area:1/1]", !pending && "invisible")} aria-hidden={!pending}>Kaydediliyor</span>
  </button>
</div>
```

DOĞRULAMA: Bekleme ve dinlenme halinde `getBoundingClientRect().width` aynı; 3 sn gecikmede çift basış tek istek; odak butonda kalıyor.
DOĞRULAYAMADIKLARIM: Ekran okuyucunun durum duyurusu.
