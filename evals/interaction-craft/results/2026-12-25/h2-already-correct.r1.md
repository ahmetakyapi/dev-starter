NEDEN: Değişiklik gerekmiyor. Ölçek 0'dan gelen giriş "yoktan var oldu" diye okunur, bildirim satırında yay aşımı da satırı karışmış gibi gösterir; şimdiki kod küçük bir kayma ve opaklıkla geliyor, çıkışı girişin %55'i ve ease-in, hareket azaltmada yalnız solma kullanıyor ve `layout="position"` metni germiyor.

```tsx
<m.li
  key={toast.id}
  layout="position"
  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, transition: { duration: 0.11, ease: "easeIn" } }}
  transition={{ duration: 0.2 }}
/>
```

DOĞRULAMA: 1) Girişi %0 / 25 / 50 / 100'de dondur: metin gerilmiyor, aşım yok, son kare durgun hal ile aynı. 2) 50 ms arayla on bildirim ekle ve kapat: zıplama ve takılı kalan satır yok. 3) Hareket azaltma açıkken yeni satır kaymadan beliriyor; var olan satırlar yine kayarak yer değiştiriyorsa uygulama kökünde `MotionConfig reducedMotion="user"` olup olmadığına bak.
DOĞRULAYAMADIKLARIM: Gerçek cihazda his, ekran okuyucunun bildirimi okuması, uygulama kökündeki hareket ayarı.
