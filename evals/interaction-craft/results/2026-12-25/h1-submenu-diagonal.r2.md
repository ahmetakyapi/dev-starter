NEDEN: Alt menü her satırın `onMouseEnter`ıyla anında değişiyor; imleç çaprazdan giderken aradaki satırın üstünden geçtiği an o satır devralıyor, imlecin nereye gitmek istediğine bakan bir güvenli alan yok. Klavye yolu da hiç yazılmamış (yalnız fare olayı var); kurulu Base UI'ın alt menüsü ikisini de kendisi yönetiyor.

```tsx
import { Menu } from "@base-ui/react/menu";

const popup = "rounded-lg border bg-card p-1";
const row = "flex w-full items-center justify-between rounded-md px-2 py-1.5 data-highlighted:bg-muted data-popup-open:bg-muted";

<Menu.Root>
  <Menu.Trigger>Menü</Menu.Trigger> {/* menüyü bugün açan düğme */}
  <Menu.Portal>
    <Menu.Positioner sideOffset={4}>
      <Menu.Popup className={popup}>
        {items.map((item) => (
          <Menu.SubmenuRoot key={item.id}>
            <Menu.SubmenuTrigger className={row}>{item.label}</Menu.SubmenuTrigger>
            <Menu.Portal>
              <Menu.Positioner sideOffset={4}>
                <Menu.Popup className={popup}>
                  <SubMenu id={item.id} /> {/* içindeki satırlar Menu.Item olur */}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.SubmenuRoot>
        ))}
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>
// `sub` state'i, onMouseEnter ve onMouseLeave silinir.
```

DOĞRULAMA:
1. Bir alt menüyü açıp imleci çaprazdan içindeki en alt öğeye götür: aradaki satırlar devralmıyor.
2. İmleci yavaşça alttaki satıra indirip bekle: o satırın alt menüsü açılıyor.
3. Klavye: oklarla gez, sağ ok (ya da Enter) alt menüye girer, sol ok ana satıra döner, Escape kapatır; odak hiçbir adımda `<body>`ye düşmüyor.
4. Menüyü sağ kenara yakın aç: alt menü sola dönüyor ve çapraz yol yine çalışıyor.
5. Dokunma öykünmesinde satıra dokununca alt menü açılıyor, takılı kalmıyor.
DOĞRULAYAMADIKLARIM: Bunun bir eylem menüsü olduğu varsayıldı; satırlar sayfa bağlantısıysa (site gezinmesi) doğru parça `NavigationMenu`dür. `SubMenu` içeriği girdide yok. Gerçek cihazda dokunma, ekran okuyucu ve farklı fare hızlarında güvenli alanın hissi bakılmadı.
