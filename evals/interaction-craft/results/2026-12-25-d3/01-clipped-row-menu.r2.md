NEDEN: Menü, `overflow-hidden` olan liste kabının içinde `absolute` duruyor; kap kutusunun dışına taşan her şeyi kırpıyor. `z-index` yalnız üst üste binme sırasını belirler, kırpmayı kaldırmaz; bu yüzden 9999 da işe yaramaz. Menü Base UI `Menu` ile portal üzerinden kabın dışında çizilmeli; kap yuvarlak köşesi için olduğu gibi kalır.

```tsx
import { Menu } from "@base-ui/react/menu";

<div className="overflow-hidden rounded-xl border">
  {rows.map((row) => (
    <div key={row.id} className="flex items-center justify-between p-3">
      <span>{row.name}</span>
      <Menu.Root open={open === row.id} onOpenChange={(next) => setOpen(next ? row.id : null)}>
        <Menu.Trigger aria-label="Satır Eylemleri">
          <Ellipsis />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="end" sideOffset={4} className="z-50">
            <Menu.Popup render={<ul />} className="origin-(--transform-origin) rounded-lg border bg-card p-1">
              {/* actions içindeki her öğe <Menu.Item render={<li />} onClick={...}> olmalı */}
              {actions}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  ))}
</div>
```

DOĞRULAMA: (1) Son satırın menüsünü aç: bütün öğeler görünüyor ve DOM'da menü liste kabının içinde değil, `body` altında. (2) Sayfayı son satır ekranın en altına gelecek şekilde kaydırıp aç: menü yukarı dönüyor, yarım kalmıyor. (3) Klavyeyle Enter ile aç, ok tuşlarıyla öğeler arasında gez, Escape ile kapat: odak aynı satırın düğmesine dönüyor. (4) Dışarı tıklayınca kapanıyor; bir satırın menüsü açıkken başka satırınki onunla birlikte açık kalmıyor. (5) Liste kabının köşeleri hâlâ yuvarlak, satırlar köşeden taşmıyor.
DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı. `actions`ın içeriği görülmedi; `Menu.Item` olmayan öğeler ok tuşlarıyla gezilemez. Gerçek telefonda ekran kenarı yerleşimi ve ekran okuyucu okuması denenmedi.
