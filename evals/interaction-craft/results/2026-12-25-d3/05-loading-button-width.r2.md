NEDEN: Butonun genişliğini o anki etiket belirliyor; "Kaydediliyor..." daha uzun olduğu için buton büyüyor, sağa yaslı satırda Vazgeç sola itiliyor ve ikinci basış ona denk geliyor. İki etiket aynı ızgara hücresinde üst üste durunca genişliği baştan en uzun olan belirler ve durum değişirken hiçbir şey kaymaz.

```tsx
<button
  onClick={save}
  disabled={pending}
  aria-busy={pending}
  className="grid place-items-center rounded-lg bg-primary px-4"
>
  <span className={`[grid-area:1/1] ${pending ? "invisible" : ""}`} aria-hidden={pending}>
    Kaydet
  </span>
  <span className={`[grid-area:1/1] ${pending ? "" : "invisible"}`} aria-hidden={!pending}>
    Kaydediliyor...
  </span>
</button>
```

DOĞRULAMA: (1) Butonun `getBoundingClientRect().width` değeri ve Vazgeç'in `left` değeri basmadan önce, beklerken ve sonrasında piksel piksel aynı. (2) 200 ms ve 2 sn gecikmeyle dene; aynı noktaya iki kez hızlı bas: tek istek gidiyor, `onCancel` çağrılmıyor. (3) Erişilebilirlik ağacında butonun adı her an yalnız görünen etiket. (4) 390 px genişlikte iki buton taşmadan sığıyor, etiket satır kırmıyor.
DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı. Ekran okuyucunun bekleme durumunu duyurup duyurmadığı ve gerçek telefonda dokunma davranışı denenmedi; `disabled` olan odaklı butonun klavyede odağı kaybetmesi bu değişiklikle giderilmiyor, ayrıca ele alınması önerilir.
