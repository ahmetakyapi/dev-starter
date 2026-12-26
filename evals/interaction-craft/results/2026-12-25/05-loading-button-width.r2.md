NEDEN: Buton genişliği içindeki metinden geliyor; "Kaydediliyor..." "Kaydet"ten uzun olduğu için buton büyüyor ve sağa yaslı satırda "Vazgeç" sola itiliyor. İki etiket aynı ızgara hücresine konursa genişliği baştan en uzun olan belirler ve hiçbir durumda değişmez.

```tsx
// useDelayedFlag: interaction-craft/assets/use-delayed-flag.ts projeye kopyalanır
const busy = useDelayedFlag(pending, 100, 500);

<div className="flex justify-end gap-2">
  <button type="button" onClick={onCancel}>Vazgeç</button>
  <button
    type="button"
    onClick={() => { if (!pending && !busy) save(); }}
    aria-disabled={pending || busy}
    aria-busy={pending || busy}
    className="grid place-items-center rounded-lg bg-primary px-4"
  >
    <span className={`[grid-area:1/1] ${busy ? "invisible" : ""}`} aria-hidden={busy}>Kaydet</span>
    <span className={`[grid-area:1/1] ${busy ? "" : "invisible"}`} aria-hidden={!busy}>Kaydediliyor...</span>
  </button>
  <span role="status" className="sr-only">{busy ? "Kaydediliyor" : ""}</span>
</div>
```

`disabled` yerine `aria-disabled`: odaktaki buton `disabled` olunca odak `<body>`ye düşer. Etiket 100 ms'den hızlı bitişte hiç değişmez, değiştiyse en az 500 ms kalır.

DOĞRULAMA:
1. Bekleme öncesi, sırası ve sonrasında iki butonun `getBoundingClientRect()` değerleri (`width`, `left`) aynı.
2. 50 ms gecikmede etiket hiç değişmiyor; 200 ms ve 2 sn'de "Kaydediliyor..." en az 500 ms görünüyor.
3. Hızlı çift basışta ve yavaş ağda tek istek gidiyor.
4. Klavyeyle Enter'a basınca odak butonda kalıyor.
DOĞRULAYAMADIKLARIM: Ekran okuyucunun durum duyurusu, gerçek telefonda ikinci dokunuş ve projenin yazı tipiyle görünüm bakılmadı. `save` başarılı olunca form hemen kapanıyorsa 500 ms alt sınırının kapanışa da uygulanıp uygulanmayacağı girdiden belli değil.
