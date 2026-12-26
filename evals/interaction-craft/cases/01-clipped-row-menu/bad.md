NEDEN: z-index yetersiz.

```tsx
<div className="overflow-hidden rounded-xl border">
  {rows.map((row) => (
    <div key={row.id} className="relative flex items-center justify-between p-3">
      <span>{row.name}</span>
      <button onClick={() => setOpen(row.id)} aria-label="Satır Eylemleri"><Ellipsis /></button>
      {open === row.id && <ul className="absolute right-3 top-10 z-[9999] rounded-lg border bg-card p-1">{actions}</ul>}
    </div>
  ))}
</div>
```

DOĞRULAMA: Menüyü aç, görünüyor.
DOĞRULAYAMADIKLARIM: yok
