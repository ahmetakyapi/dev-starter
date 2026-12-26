NEDEN: Buton genişliğini o an içindeki metin belirliyor ve "Kaydediliyor..." "Kaydet"ten uzun. Satır sağa yaslı (`justify-end`) olduğu için büyüyen buton Vazgeç'i sola itiyor. İki etiket aynı ızgara hücresine konursa genişliği baştan beri uzun olan belirler ve durum değişince hiçbir şey kaymaz.

```tsx
<div className="flex justify-end gap-2">
  <button onClick={onCancel}>Vazgeç</button>
  <button onClick={save} disabled={pending} aria-busy={pending} className="rounded-lg bg-primary px-4">
    <span className="grid justify-items-center">
      <span className={`[grid-area:1/1] ${pending ? "invisible" : ""}`} aria-hidden={pending}>
        Kaydet
      </span>
      <span className={`[grid-area:1/1] ${pending ? "" : "invisible"}`} aria-hidden={!pending}>
        Kaydediliyor...
      </span>
    </span>
  </button>
</div>
```

DOĞRULAMA:
1. `pending` false ve true iken iki butonun `getBoundingClientRect()` değerlerini al: Kaydet'in `width` ve Vazgeç'in `x` değeri birebir aynı.
2. 200 ms ve 2 sn gecikmeyle kaydet ve Kaydet'in üstüne art arda iki kez bas: Vazgeç çalışmıyor, tek istek gidiyor.
3. Erişilebilirlik ağacında butonun adı beklemede yalnız "Kaydediliyor...", diğer durumda yalnız "Kaydet".
4. 390 px genişlikte ve %200 yakınlaştırmada iki buton taşmıyor, etiket alt satıra kırılmıyor.

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; gerçek cihaz ve ekran okuyucu denenmedi. Buton artık beklemede olmadığı halde de uzun etiket kadar geniş durur; bu görünüm tarayıcıda bakılmadı. Öneri (bu düzeltmeye katılmadı): `disabled` odaklı butonda odağı düşürebilir, `aria-disabled` ve işleyicide erken dönüşe geçmek ayrıca ele alınabilir.
