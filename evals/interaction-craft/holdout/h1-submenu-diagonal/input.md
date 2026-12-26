## Bağlam
`@base-ui/react` kurulu.
## Metin
Alt menüye çaprazdan giderken alttaki satırın menüsü açılıyor, hedefim kayboluyor. Klavyeyle de gezilemiyor.

```tsx
<div onMouseLeave={() => setSub(null)}>
  {items.map((item) => (
    <button key={item.id} onMouseEnter={() => setSub(item.id)}>{item.label}</button>
  ))}
  {sub && <SubMenu id={sub} />}
</div>
```
