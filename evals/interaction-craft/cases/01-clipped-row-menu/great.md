NEDEN: Menü `overflow-hidden` kabın içinde çiziliyor; z-index kırpmayı aşamaz. Katman gövdeye portal ile çıkmalı.

```tsx
<div className="overflow-hidden rounded-xl border">
  {rows.map((row) => (
    <div key={row.id} className="flex items-center justify-between p-3">
      <span>{row.name}</span>
      <Menu.Root>
        <Menu.Trigger aria-label="Satır Eylemleri"><Ellipsis /></Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner align="end" sideOffset={4} collisionPadding={8}>
            <Menu.Popup className="origin-(--transform-origin) rounded-lg border bg-card p-1 transition-[transform,opacity] data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:transition-opacity">{actions}</Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  ))}
</div>
```

DOĞRULAMA: Son satırda menüyü aç: tamamı görünür; pencereyi kısaltınca yukarı döner ve ölçek kökü de döner. Escape sonrası odak düğmede.
DOĞRULAYAMADIKLARIM: Gerçek telefon ve ekran okuyucu.
