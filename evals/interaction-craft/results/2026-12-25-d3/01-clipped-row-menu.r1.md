NEDEN: Menü DOM'da `overflow-hidden` olan liste kabının içinde duruyor; `absolute` menünün kabın dışına taşan kısmı kırpılıyor. `z-index` yalnız üst üste binme sırasını belirler, kırpmayı aşamaz; bu yüzden menü Base UI ile portala taşınmalı, kabın `overflow-hidden`i yuvarlak köşe için kalabilir.

```tsx
import { Menu } from "@base-ui/react/menu";

<div className="overflow-hidden rounded-xl border">
  {rows.map((row) => (
    <div key={row.id} className="flex items-center justify-between p-3">
      <span>{row.name}</span>
      <Menu.Root open={open === row.id} onOpenChange={(next) => setOpen(next ? row.id : null)}>
        <Menu.Trigger aria-label="Satır Eylemleri"><Ellipsis /></Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="end" sideOffset={4} className="z-50">
            {/* each entry in `actions` must be <Menu.Item render={<li />}> */}
            <Menu.Popup render={<ul />} className="rounded-lg border bg-card p-1">
              {actions}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  ))}
</div>
```

DOĞRULAMA:
1. Son satırın menüsünü aç: bütün öğeler görünüyor; DOM'da menü `overflow-hidden` kabının dışında (portalda).
2. Son satır ekranın altına yakınken aç: menü yukarı dönüyor ve yine tam görünüyor.
3. Tek satırlık listede ve sayfa kaydırılmışken aç: menü tetikleyicisine bağlı kalıyor, kırpılmıyor.
4. Klavyeyle Enter ile aç, oklarla gez, bir öğeyi seç, sonra yeniden açıp Escape'e bas: eylem çalışıyor, odak o satırın düğmesine dönüyor.
5. Dışarı tıkla ve başka satırın menüsünü aç: aynı anda tek menü açık.
6. Yuvarlak köşeler eskisi gibi.

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; `actions`in içeriği görülmediği için öğelerin `Menu.Item`e çevrilmesi denenmedi (çevrilmezse ok tuşlarıyla gezinme ve seçince kapanma çalışmaz). Gerçek telefonda dokunma, Safari'de odağın dönüşü ve ekran okuyucu duyurusu bakılamadı.
