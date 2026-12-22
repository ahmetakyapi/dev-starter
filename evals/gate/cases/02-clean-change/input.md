## Bağlam
Story S-21: fiyat biçimi ortak yardımcıdan gelsin. Kabul: (1) `formatPrice` kuruşu iki hane basar, (2) ürün kartı onu kullanır. UI görünümü değişmiyor.
## Metin
```diff
+++ b/lib/format-price.ts
@@ -0,0 +1,5 @@
+const TRY = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 2 });
+
+export function formatPrice(kurus: number): string {
+  return TRY.format(kurus / 100);
+}
+++ b/lib/format-price.test.ts
@@ -0,0 +1,4 @@
+it("kuruşu iki hane basar", () => {
+  expect(formatPrice(125000)).toBe("₺1.250,00");
+  expect(formatPrice(5)).toBe("₺0,05");
+});
--- a/components/product-card.tsx
+++ b/components/product-card.tsx
@@ -1,3 +1,4 @@
+import { formatPrice } from "@/lib/format-price";
@@ -18 +19 @@
-      <p className="text-read text-strong">{(product.price / 100).toFixed(2)} ₺</p>
+      <p className="text-read text-strong">{formatPrice(product.price)}</p>
```
`git status --short` → yalnız bu üç dosya
`npm run build` → exit 0 · `npx tsc --noEmit` → exit 0 · `npm run lint` → exit 0
`npm test` → 58 passed, exit 0 · sır taraması → eşleşme yok · slop-scan → 0 yüksek, 0 uyarı
token taraması → eşleşme yok · screen-check → 0 kesin
