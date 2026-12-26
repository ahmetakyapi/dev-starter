NEDEN: Butona genişlik verelim.

```tsx
<div className="flex justify-end gap-2">
  <button onClick={onCancel}>Vazgeç</button>
  <button onClick={save} disabled={pending} className="rounded-lg bg-primary px-4 transition-[width] w-40">
    {pending ? "Kaydediliyor..." : "Kaydet"}
  </button>
</div>
```

DOĞRULAMA: Bakıldı.
DOĞRULAYAMADIKLARIM: yok
