## Bağlam
Next 16 (App Router), React 19.2, Tailwind v4. Tasarım token sınıfları: `bg-surface`, `bg-overlay`, `text-strong`, `text-body`, `text-muted`, `text-danger`, `border-line`; punto `text-small`, `text-base`, `text-title`.
`@/lib/orders` → `type Order = { id: string; customer: string; status: "open" | "done" }`, `listOrders(status?: Order["status"]): Promise<Order[]>` (sunucuda, DB'den).
`@/lib/utils` → `cn(...)`.
## Metin
`app/orders/page.tsx` dosyasını yaz: siparişleri `?status=open|done` adres parametresine göre süzen sayfa.
Kabul: (1) Tümü / Açık / Tamamlanan süzgeci bağlantıdır, seçili olan ekran okuyucuya da bildirilir, (2) süzgeç değişince sayfa başa kaymaz, (3) geçersiz parametre Tümü sayılır, (4) sonuç yoksa ne yapılacağını söyleyen boş durum.
