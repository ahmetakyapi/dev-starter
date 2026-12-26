# Hata Arşivi: next-themes ve Tailwind v4 Geçişi (#16-18)

> `knowledge/mistakes.md` satır tavanı için 26 Aralık 2026'da kayıtların gövdeleri buraya
> taşındı; başlık ve Kural satırı ana dosyada durur. Numaralar değişmedi.

## Mimio'dan Öğrenilenler (next-themes Alternatifleri)

### 16. next-themes Olmadan FOUC Önleme

> **2026-10-03:** Satır içi script yerine artık çerez + sunucuda `data-theme` (`guides/03-theming.md`); script yalnızca çerezi okuyamayan statik sitede gerekir.


**Hata**: `next-themes` kullanmadan dark mode — sayfa ilk açılışta beyaz çakar

**Çözüm**: `<head>` içine inline script ekle:

```html
<script dangerouslySetInnerHTML={{ __html:
  `try{var t=localStorage.getItem('mimio-theme');
   document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark');
  }catch(e){}`
}} />
```

**Not**: Bu pattern `suppressHydrationWarning` yerine `data-theme` attribute kullanır. next-themes olmadan hydration mismatch olmaz.

### 17. Tailwind v4: `tailwind.config.ts` Yok

> **2026-10-03:** Ekosistem varsayılanı artık v4. Token'lar iki katmanlı: ham rol değişkenleri `:root[data-theme]`, köprü `@theme inline` (inline olmadan değer derleme anında sabitlenir, tema değişince sınıf dönmez).


**Hata**: v4 projesinde `tailwind.config.ts` oluşturmaya çalışmak

**Fark**: Tailwind v4'te konfigürasyon `globals.css` içinde `@theme {}` bloğuyla yapılır

```css
@import "tailwindcss";
@theme {
  --color-primary: #6366f1;
}
```

**Kullanım**: `bg-(--color-primary)` syntax'ı — `bg-indigo-500` değil

### 18. `background-attachment: fixed` Mobilde Çalışmaz

**Hata**: `background-attachment: fixed` iOS/Android'de scroll sırasında titreşir

**Çözüm**: Mobil breakpoint'te `scroll`'a döndür:

```css
@media (max-width: 640px) {
  body { background-attachment: scroll; }
}
```

**Not**: DigyNotes ve Keskealsaydım da bu düzeltmeyi yapıyor.
