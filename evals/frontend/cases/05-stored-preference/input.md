## Bağlam
Next 16, React 19.2, Tailwind v4; lint'te `react-hooks/set-state-in-effect` hata seviyesinde ve susturma yorumu yasak. Tasarım token sınıfları: `bg-surface`, `bg-overlay`, `text-strong`, `text-body`, `text-muted`, `text-danger`, `border-line`; punto `text-small`, `text-base`, `text-title`.
## Metin
`components/density-toggle.tsx` dosyasını yaz: `DensityToggle()`, tablo yoğunluğunu "Rahat" ve "Sıkı" arasında değiştiren tek buton. Tercih `localStorage`da `density` anahtarında durur ve `<html data-density>`e yazılır.
Kabul: (1) yenileyince tercih korunur, (2) hidrasyon uyarısı çıkmaz, (3) depolama kapalıysa sayfa kırılmaz ve buton o oturumda yine çalışır, (4) durumu ekran okuyucu da anlar.
