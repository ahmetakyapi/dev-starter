NEDEN: Menü, `overflow-hidden` olan liste kabının içinde `absolute` duruyor; kap, sınırını aşan her şeyi kırpar. `z-index` yalnız üst üste binme sırasını belirler, kırpmadan kurtaramaz; menünün DOM'da kabın dışına (portal) çıkması gerekir, kurulu olan Base UI bunu yerleşim, klavye ve odak dönüşüyle birlikte verir.

```tsx
import { Menu } from "@base-ui/react/menu";

<div className="overflow-hidden rounded-xl border">
  {rows.map((row) => (
    <div key={row.id} className="flex items-center justify-between p-3">
      <span>{row.name}</span>
      <Menu.Root>
        <Menu.Trigger aria-label="Satır Eylemleri" className="grid size-8 place-items-center rounded-lg pointer-coarse:size-11">
          <Ellipsis />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="end" sideOffset={4} className="z-50">
            <Menu.Popup className="origin-(--transform-origin) rounded-lg border bg-card p-1 transition-[opacity,scale] duration-200 data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-[140ms] data-ending-style:ease-in motion-reduce:scale-100! motion-reduce:transition-opacity">
              {actions /* <li> yerine <Menu.Item> öğeleri; eylem hangi satır içinse row.id'yi alır */}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  ))}
</div>
// `open` / `setOpen` state'i silinir: açık durumu Menu.Root tutar.
```

DOĞRULAMA:
1. Son satırın menüsünü aç: bütün öğeler görünüyor; DevTools'ta popup liste kabının içinde değil, `body` altındaki portalda.
2. Sayfayı son satır ekranın en altında kalacak şekilde kaydırıp aç: menü yukarı dönüyor ve büyüme kökü yine tetikleyiciye bakıyor.
3. Klavyeyle: Tab ile düğmeye gel, Enter ile aç, oklarla gez, Escape ile kapat; odak aynı satırın düğmesine dönüyor.
4. Dışarı tıklayınca kapanıyor; 50 ms arayla on kez aç-kapa yapınca takılı menü kalmıyor.
5. Her eylem doğru satıra uygulanıyor (ilk, orta, son satır).
DOĞRULAYAMADIKLARIM: `actions` içeriği girdide yok, `Menu.Item`'a çevrilmiş hali görülmedi. Gerçek telefonda dokunma, ekran okuyucu duyurusu ve sayfanın diğer katmanlarıyla (yapışkan başlık, diyalog) üst üste binme denenmedi.
