NEDEN: Menü `overflow-hidden` kabın DOM çocuğu ve içindeki `relative` satıra göre konumlanıyor, bu yüzden kabın kenarını aşan kısmı kırpılıyor. `z-index` yalnız üst üste binme sırasını belirler, kırpmayı kaldırmaz; çözüm menüyü Base UI `Menu` ile portala taşımak (kabın yuvarlak köşesi ve `overflow-hidden` kalır, yer yoksa menü yukarı döner).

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
            {/* actions içindeki her <li> yerine <Menu.Item onClick={...}> gelmeli */}
            <Menu.Popup className="rounded-lg border bg-card p-1">{actions}</Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  ))}
</div>
```

DOĞRULAMA:
1. Son satırın menüsünü aç: bütün öğeler görünüyor. DevTools'ta menü liste kabının içinde değil, portalda duruyor.
2. Son satırı ekranın en altına getirip aç: menü tetikleyicinin üstüne dönüyor ve ekrandan taşmıyor.
3. İlk ve orta satırda aç: menü düğmenin altında, sağ kenarlar hizalı. Liste köşeleri hâlâ yuvarlak.
4. Klavyeyle Enter ile aç, ok tuşlarıyla gez, Escape ile kapat: odak aynı satırın düğmesine dönüyor.
5. Her eylemi bir kez çalıştır ve dışarı tıkla: menü kapanıyor.
6. 390 px genişlikte 1-3'ü tekrarla.

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; `actions` içeriği görülmediği için `Menu.Item` dönüşümü yazılmadı. Gerçek dokunmatik cihaz, ekran okuyucu ve Safari'de odağın geri dönüşü denenmedi. Öneri (bu düzeltmeye katılmadı): menüye tetikleyiciden açılan .96 ölçekli giriş ve çıkış eklenebilir.
