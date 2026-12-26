NEDEN: Alt menü her `onMouseEnter`'da anında değişiyor; imleç çaprazdan giderken geçtiği satır hedefi devralıyor, çünkü güvenli alan ve niyet gecikmesi yok. Açılış yalnız fareye bağlı olduğu ve menü davranışı kurulmadığı için klavyeyle de gezilemiyor; Base UI `Menu.SubmenuRoot` ikisini de kendisi yönetir.

```tsx
import { Menu } from "@base-ui/react/menu";

// `sub` / `setSub` state'i ve elle yazılan hover işleyicileri kalkar.
<Menu.Root>
  <Menu.Trigger>Menü</Menu.Trigger>
  <Menu.Portal>
    <Menu.Positioner sideOffset={4}>
      <Menu.Popup className="rounded-lg border bg-card p-1">
        {items.map((item) => (
          <Menu.SubmenuRoot key={item.id}>
            <Menu.SubmenuTrigger className="flex w-full items-center justify-between rounded-md px-3 py-1.5 data-highlighted:bg-muted data-popup-open:bg-muted">
              {item.label}
            </Menu.SubmenuTrigger>
            <Menu.Portal>
              <Menu.Positioner sideOffset={4}>
                <Menu.Popup className="rounded-lg border bg-card p-1">
                  <SubMenu id={item.id} /> {/* içindeki her eylem <Menu.Item> olmalı */}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.SubmenuRoot>
        ))}
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>
```

DOĞRULAMA: 1) Alt menüyü aç, imleci çaprazdan alt menüdeki en alt öğeye götür: aradaki satırlar devralmıyor. 2) Yavaşça alttaki satıra in ve dur: kısa gecikmeyle onun menüsü açılıyor. 3) Yalnız klavyeyle: aç, ↑/↓ ile gez, → ile alt menüye gir, ← ile dön, Escape ile kapat; odak tetikleyiciye döner. 4) Dokunma öykünmesinde satıra dokunmak alt menüyü açıyor.
DOĞRULAYAMADIKLARIM: Gerçek farede çapraz hareket hissi, ekran okuyucu, dokunmatik cihaz, kurulu Base UI sürümünün güvenli alan ve gecikme varsayılanları. Bu liste açılır menü değil hep görünen bir gezinme ise `Menu` kalıbı yerine uygun gezinme bileşeni gerekir; girdiden anlaşılmıyor.
