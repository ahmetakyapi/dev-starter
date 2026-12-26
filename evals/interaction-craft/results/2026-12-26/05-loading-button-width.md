NEDEN: Buton genişliğini etiketinden alıyor; "Kaydediliyor..." "Kaydet"ten uzun olduğu için buton büyüyor ve `justify-end` yüzünden Vazgeç sola kayıyor. İki etiket aynı ızgara hücresinde üst üste durursa genişliği her zaman en uzun olan belirler. Ayrıca odaktaki buton `disabled` olunca odak `<body>`ye düşer; `aria-disabled` ile bu önlenir, ikinci basış işleyicide yutulur.

```tsx
<div className="flex justify-end gap-2">
  <button onClick={onCancel}>Vazgeç</button>
  <button
    onClick={() => { if (!pending) save(); }}
    aria-disabled={pending}
    aria-busy={pending}
    className="grid place-items-center rounded-lg bg-primary px-4 aria-disabled:opacity-45"
  >
    <span aria-hidden={pending} className={`[grid-area:1/1] ${pending ? "invisible" : ""}`}>Kaydet</span>
    <span aria-hidden={!pending} className={`[grid-area:1/1] ${pending ? "" : "invisible"}`}>Kaydediliyor...</span>
  </button>
</div>
```

DOĞRULAMA:
- Basmadan önce ve beklerken iki butonun `getBoundingClientRect()` değerleri (`x`, `width`) aynı.
- 200 ms ve 2 sn gecikmeyle iki kez hızlı bas (fare ve dokunma): tek istek gidiyor, `onCancel` çağrılmıyor.
- Klavyeyle gönder: beklerken `document.activeElement` hâlâ Kaydet.
- 390 px genişlikte iki buton taşmıyor.
- `save` bir form gönderimiyse Enter ile de tek istek gittiğini kontrol et.

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; gerçek dokunmatik cihaz ve ekran okuyucunun durum değişimini duyurup duyurmadığı denenmedi (duymuyorsa `sr-only` bir `role="status"` eklenmesi önerilir). `pending` değeri `save` çağrısıyla aynı anda `true` olmuyorsa çok hızlı çift basış için ayrıca bir `ref` kilidi gerekir.
