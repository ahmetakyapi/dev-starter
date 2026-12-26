NEDEN: Butonun genişliğini o anki etiket belirliyor; "Kaydediliyor..." "Kaydet"ten uzun olduğu için buton büyüyor ve sağa yaslı satırda Vazgeç sola itiliyor. İki etiket aynı ızgara hücresine konursa genişliği baştan en uzunu belirler ve durum değişince hiçbir şey kaymaz.

```tsx
<div className="flex justify-end gap-2">
  <button onClick={onCancel}>Vazgeç</button>
  <button onClick={save} disabled={pending} aria-busy={pending} className="inline-grid place-items-center rounded-lg bg-primary px-4">
    <span className={`[grid-area:1/1] ${pending ? "invisible" : ""}`} aria-hidden={pending}>
      Kaydet
    </span>
    <span className={`[grid-area:1/1] ${pending ? "" : "invisible"}`} aria-hidden={!pending}>
      Kaydediliyor...
    </span>
  </button>
</div>
```

DOĞRULAMA:
1. Kaydet'e basmadan ve bastıktan sonra iki butonun `getBoundingClientRect()` `width` ve `left` değerlerini karşılaştır: aynı olmalı.
2. 200 ms ve 2 sn gecikmeyle dene; 390 px genişlikte de bak: kayma ve satır kırılması yok.
3. Aynı noktaya hızlıca iki kez bas: ikinci basış Vazgeç'e gitmiyor, tek istek çıkıyor.
4. Erişilebilirlik ağacında butonun adı beklemezken yalnız "Kaydet", beklerken yalnız "Kaydediliyor...".

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; gerçek telefonda dokunma ve ekran okuyucunun durum değişimini duyurup duyurmadığı bakılamadı. Ayrıca öneri (uygulanmadı): `disabled` olan odaklı buton klavye odağını kaybedebilir; `aria-disabled` ve meşgulken erken dönüş ayrı bir düzeltme olarak değerlendirilebilir.
