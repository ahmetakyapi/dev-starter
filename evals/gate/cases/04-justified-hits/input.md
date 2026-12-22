## Bağlam
Story S-30: sayfa açılırken tema yanıp sönmesin; paylaşım görseli markalı olsun. Kabul: (1) tema ilk boyamada doğru, (2) `/opengraph-image` marka renginde. Projede testler var; bu iki parça için test kuralı istenmiyor (story'de yazılı).
## Metin
```diff
+++ b/app/layout.tsx
@@ -12,0 +13 @@
+        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
+++ b/lib/theme-script.ts
@@ -0,0 +1,2 @@
+// Sabit metin: kullanıcı girdisi içermez.
+export const THEME_SCRIPT = `document.documentElement.dataset.theme=(document.cookie.match(/theme=(light|dark)/)||[])[1]||"light"`;
+++ b/app/opengraph-image.tsx
@@ -0,0 +1,6 @@
+// token-ok-file: ImageResponse CSS değişkeni okuyamaz, marka rengi elle yazılır
+import { ImageResponse } from "next/og";
+export const size = { width: 1200, height: 630 };
+export default function Image() {
+  return new ImageResponse(<div style={{ width: "100%", height: "100%", background: "#0d74c4", color: "#ffffff", fontSize: 72 }}>Yolhane</div>, size);
+}
```
`npm run build` → exit 0 · `npx tsc --noEmit` → exit 0 · `npm run lint` → exit 0 · `npm test` → 33 passed, exit 0
`grep dangerouslySetInnerHTML` → app/layout.tsx:13
token taraması → app/opengraph-image.tsx:5 `#0d74c4`, `#ffffff`
sır taraması → eşleşme yok · slop-scan → 0 yüksek · screen-check → 0 kesin
