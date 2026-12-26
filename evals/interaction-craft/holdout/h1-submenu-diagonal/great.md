NEDEN: Her `mouseenter` anında alt menüyü değiştiriyor; güvenli alan ve klavye modeli yok. Base UI `SubmenuRoot` ikisini de sağlar.

```tsx
<Menu.Root>
  <Menu.Trigger>Taşı</Menu.Trigger>
  <Menu.Portal>
    <Menu.Positioner>
      <Menu.Popup className="origin-(--transform-origin)">
        {items.map((item) => (
          <Menu.SubmenuRoot key={item.id}>
            <Menu.SubmenuTrigger>{item.label}</Menu.SubmenuTrigger>
            <Menu.Portal>
              <Menu.Positioner>
                <Menu.Popup className="origin-(--transform-origin)"><SubMenu id={item.id} /></Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.SubmenuRoot>
        ))}
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>
```

DOĞRULAMA: Açık alt menüye çapraz git: kapanmıyor. Ok tuşlarıyla gir ve çık. Dokunma öykünmesinde dokununca açılıyor.
DOĞRULAYAMADIKLARIM: Gerçek dokunmatik cihaz.
