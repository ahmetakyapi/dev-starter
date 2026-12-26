NEDEN: Menü, `overflow-hidden` olan liste kabının DOM çocuğu; `absolute` menü bu kabın sınırında kırpılır. `z-index` yalnız boyama sırasını değiştirir, kırpmayı kaldırmaz, bu yüzden 9999 da işe yaramaz. Çözüm menüyü Base UI `Menu.Portal` ile kabın dışına taşımak; kap ve yuvarlak köşeleri aynen kalır.

```tsx
import { Menu } from "@base-ui/react/menu";

// Varsayım: `actions` = { id: string; label: string; run: (rowId: string) => void }[]
<div className="overflow-hidden rounded-xl border">
  {rows.map((row) => (
    <div key={row.id} className="flex items-center justify-between p-3">
      <span>{row.name}</span>
      <Menu.Root open={open === row.id} onOpenChange={(next) => setOpen(next ? row.id : null)}>
        <Menu.Trigger aria-label="Satır Eylemleri"><Ellipsis /></Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="end" sideOffset={4} className="z-50">
            <Menu.Popup className="origin-(--transform-origin) rounded-lg border bg-card p-1 transition-[scale,opacity] duration-200 data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-[140ms] motion-reduce:scale-100!">
              {actions.map((action) => (
                <Menu.Item key={action.id} onClick={() => action.run(row.id)} className="cursor-default rounded-md px-3 py-1.5 data-highlighted:bg-foreground/5">
                  {action.label}
                </Menu.Item>
              ))}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  ))}
</div>
```

DOĞRULAMA:
- Son satırın menüsünü aç: bütün öğeler görünür. Altta yer yoksa menü yukarı döner ve büyüme kökü düğmeye bakar.
- DevTools'ta menünün `overflow-hidden` kabın içinde değil, portalda olduğunu gör.
- İlk ve son satırda, sayfa en alta kaydırılmışken ve 390 px genişlikte tekrarla.
- Klavyeyle aç, oklarla gez, Escape'le kapat: `document.activeElement` satırın düğmesi.
- 50 ms arayla on kez aç-kapa: takılı ya da çift menü yok.

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; `actions`ın biçimi ve `setOpen`in `null` kabul ettiği varsayıldı. Safari'de fareyle açıp kapatınca odağın dönüşü, gerçek dokunmatik cihaz ve ekran okuyucu denenmedi.
