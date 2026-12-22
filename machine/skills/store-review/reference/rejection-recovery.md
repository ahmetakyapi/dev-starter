# Ret Kurtarma (Mod 2)

Ret bir pazarlık değil, bir yanlış anlaşılmayı ya da gerçek bir eksikliği
gidermektir. Amaç tek seferde yeniden onay almak; ikinci ret aynı konuda
gelirse süre ikiye katlanır.

## 1. Mesajı Kaydet

Apple'ın mesajından kelimesi kelimesine al, projenin
`docs/store/rejection-log.md` dosyasına yeni bir vaka olarak yaz:

```markdown
## <YYYY-MM-DD> — <sürüm> (<derleme>) — Guideline <madde>

- Apple'ın cümlesi: "<aynen>"
- Cihaz / iOS: <mesajda yazıyorsa>
- Ekli ekran görüntüsü: <var/yok, ne gösteriyor>
- Yol: Düzelt | Açıkla | İtiraz | Yorum sor
- Ne yapıldı: <dosya, değişiklik, yeni derleme numarası>
- Sonuç: <onay tarihi ya da ikinci ret>
- Kalıcı ders: <varsa, tek satır>
```

Birden çok madde varsa her biri ayrı ele alınır; tek cevapta hepsine
sırayla değinilir.

## 2. Yolu Seç

| Yol | Ne zaman | Ne yapılır |
|---|---|---|
| **Düzelt** | Apple haklı: eksik izin metni, Geri Yükle yok, hesap silme yok, çöküş | Kök neden bulunur, düzeltilir, **yeni derleme numarası** ile yüklenir. Cevapta neyin nerede değiştiği tek paragraf |
| **Açıkla** | Özellik var ama incelemeci bulamamış (hesap silme Ayarlar'ın altında, Geri Yükle ikinci sekmede) | Adım adım yol ("Settings → Account → Delete Account") + ekran görüntüsü ya da kısa ekran kaydı. Derleme değişmez. Bulunması zorsa yine de daha görünür yere taşımak akıllıca |
| **İtiraz** | Uyduk, açıklama işe yaramadı, ret yönergeyle çelişiyor | App Review Board'a itiraz formu (developer.apple.com/contact/app-store/?topic=appeal). Kısa, kanıtlı, madde numaralı; duygusal dil yok |
| **Yorum sor** | Ret cümlesi belirsiz ("does not comply with 4.0") | Tek, açık soru: "Could you clarify which screen or behavior…" Bir anda birden çok soru sorma |

**Yalnız meta veri reddi** (ekran görüntüsü, açıklama, anahtar kelime):
App Store Connect'te meta veri düzeltilir, **aynı derleme** yeniden
gönderilir; yeni derleme gerekmez.

**Değişiklik yapmadan yeniden göndermek** aynı reddi getirir ve tekrar eden
retler hesabı işaretler. Açıkla yolunda bile inceleme notu güncellenir.

## 3. Cevap Taslağı (Resolution Center, İngilizce)

Kısa, kibar, tek istekle biter. Şablon:

```text
Hello App Review team,

Thank you for your feedback on version <X.Y> (<build>).

Regarding Guideline <madde>: <tek cümleyle ne istendiği>.
<Düzelt> We have <ne değişti>, available in build <yeni derleme>. You can see it at <ekran yolu>.
<Açıkla> This feature is available at <adım adım yol>. We've attached a screenshot / screen recording.

Please re-review build <derleme>.

Best regards,
<ad>
```

İnceleme notunun (App Review Information → Notes) **en üstüne** de aynı
özet gider: `For Guideline <madde> we changed: …`. İncelemeci önce notu
okur.

## 4. Sık Retler ve Doğru Yol

| Madde | Tipik cümle | Çoğu zaman |
|---|---|---|
| 2.1 | "We were unable to review your app as it crashed / we could not sign in" | Düzelt (çöküş günlüğü App Store Connect → TestFlight → Crashes) ya da demo hesabı yenile |
| 2.1 (bilgi) | "We need additional information" | Açıkla: istenen soruların hepsine madde madde cevap |
| 2.3.3 | Ekran görüntüleri uygulamayı göstermiyor | Meta veri; aynı derleme |
| 3.1.1 | Dijital içerik IAP dışında | Düzelt: harici ödeme bağlantısını iOS'ta kaldır |
| 3.1.2 | Abonelik bilgisi eksik | Düzelt: ödeme ekranı + açıklamaya Kullanım Koşulları / Gizlilik |
| 4.2 | Minimum functionality | Düzelt: yerel özellik, çevrimdışı açılış; açıklamakla nadiren geçer |
| 4.3 | Spam | `spam-4-3.md`; çoğu zaman gerçek farklılaşma gerekir |
| 4.8 | Login services | Düzelt: Apple ile Giriş |
| 5.1.1 | İzin metni / veri toplama gerekçesi | Düzelt: metni somutlaştır, gereksiz izni kaldır |
| 5.1.1(v) | Account deletion | Düzelt ya da Açıkla (yeri gösterilir) |
| 5.1.2 | ATT izni olmadan izleme | Düzelt: ATT ya da SDK'nın izlemesini kapat |
