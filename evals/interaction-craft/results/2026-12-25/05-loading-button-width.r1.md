NEDEN: Butonun genişliğini etiketi belirliyor; "Kaydediliyor..." daha uzun olduğu için buton büyüyor, sağa yaslı satırda Vazgeç sola, ikinci basışın yapıldığı noktaya kayıyor. İki etiket aynı ızgara hücresinde üst üste durursa genişlik baştan en uzun etikete göre ayrılır ve hiç değişmez; 200 ms'lik isteklerde etiket yanıp sönmesin diye gösterge gecikmeli ve alt süreli olur.

```tsx
const busy = useDelayedFlag(pending, 100, 500); // assets/use-delayed-flag.ts

<div className="flex justify-end gap-2">
  <button onClick={onCancel}>Vazgeç</button>
  <button
    onClick={() => { if (!pending && !busy) save(); }}
    aria-disabled={pending || busy}
    aria-busy={pending}
    className="grid justify-items-center rounded-lg bg-primary px-4"
  >
    <span className={`[grid-area:1/1] ${busy ? "invisible" : ""}`} aria-hidden={busy}>Kaydet</span>
    <span className={`[grid-area:1/1] ${busy ? "" : "invisible"}`} aria-hidden={!busy}>Kaydediliyor...</span>
  </button>
  <span role="status" className="sr-only">{busy ? "Kaydediliyor" : ""}</span>
</div>
```

DOĞRULAMA: 1) Butonun ve Vazgeç'in `getBoundingClientRect()` değerlerini dinlenmede ve beklemede ölç: genişlik ve `left` aynı. 2) Gecikmeyi 50 ms, 400 ms ve 2 sn yap: 50'de etiket değişmez, 400'de "Kaydediliyor..." en az 500 ms kalır. 3) Aynı noktaya hızlıca iki kez bas: tek istek gider, `onCancel` çağrılmaz. 4) Klavyeyle kaydet: odak beklemede de butonda kalır (`disabled` yerine `aria-disabled`).
DOĞRULAYAMADIKLARIM: Ekran okuyucunun durumu nasıl okuduğu, gerçek telefonda çift dokunuş, büyük yazı tipi ayarında dar ekrana sığma. Başarı ve hata yüzleri bu parçada yok.
