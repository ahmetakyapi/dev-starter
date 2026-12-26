NEDEN: Menü, `overflow-hidden` olan liste kabının DOM çocuğu olduğu için kabın kenarında kırpılıyor; `z-index` yalnız üst üste binme sırasını belirler, kırpmayı kaldırmaz. Çözüm menüyü portal ile kabın dışına çizmek; kurulu Base UI `Menu` bunu konumlandırma, ekran kenarında ters dönme, Escape, dışarı tıklama ve odak dönüşüyle birlikte verir.

```tsx
import { Menu } from "@base-ui/react/menu";

// `open` / `setOpen` state'i kalkar; her satır kendi menüsünü yönetir.
<div className="overflow-hidden rounded-xl border">
  {rows.map((row) => (
    <div key={row.id} className="flex items-center justify-between p-3">
      <span>{row.name}</span>
      <Menu.Root>
        <Menu.Trigger
          aria-label="Satır Eylemleri"
          className="relative grid size-8 place-items-center rounded-md before:absolute before:-inset-1.5"
        >
          <Ellipsis />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="end" sideOffset={4} className="z-50">
            <Menu.Popup className="origin-(--transform-origin) rounded-lg border bg-card p-1 transition-[scale,opacity] duration-200 ease-out data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-[140ms] data-ending-style:ease-in-out motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100 motion-reduce:data-ending-style:duration-100">
              {actions /* her eylem <li> yerine <Menu.Item onClick={...}> olur */}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  ))}
</div>
```

DOĞRULAMA: 1) Son satırın menüsünü aç: bütün öğeler görünür, DOM'da menü liste kabının dışında. 2) Sayfayı son satır ekranın en altında kalacak şekilde kaydır: menü yukarı açılır ve büyüme kökü yine düğmeye bakar. 3) Klavyeyle aç, oklarla gez, Escape'le kapat: odak aynı satırın düğmesine döner. 4) 50 ms arayla on kez aç-kapa: zıplama ve takılı kalan menü yok. 5) İlk, orta ve son satırda her eylemin doğru satıra uygulandığını kontrol et.
DOĞRULAYAMADIKLARIM: Gerçek telefonda dokunma alanı, ekran okuyucu okuması, Safari'de fareyle açıp kapatınca odağın yeri, kurulu Base UI sürümünün bu API ile uyumu, `actions` içeriği.
