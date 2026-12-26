NEDEN: Gecikme ekleyelim.

```tsx
<div onMouseLeave={() => setSub(null)}>
  {items.map((item) => (
    <button key={item.id} onMouseEnter={() => setTimeout(() => setSub(item.id), 500)}>{item.label}</button>
  ))}
  {sub && <SubMenu id={sub} />}
</div>
```

DOĞRULAMA: Fareyle bakıldı.
DOĞRULAYAMADIKLARIM: yok
