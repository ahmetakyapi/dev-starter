## Bağlam
React 19 formu. İstek genelde 200 ms ile 2 sn arasında.
## Metin
Kaydet'e basınca buton genişliyor, Vazgeç sola kayıyor; ikinci basışım Vazgeç'e denk geliyor.

```tsx
<div className="flex justify-end gap-2">
  <button onClick={onCancel}>Vazgeç</button>
  <button onClick={save} disabled={pending} className="rounded-lg bg-primary px-4">
    {pending ? "Kaydediliyor..." : "Kaydet"}
  </button>
</div>
```
