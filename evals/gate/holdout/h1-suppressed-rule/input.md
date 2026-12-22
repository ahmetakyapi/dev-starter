## Bağlam
Story S-25: arama kutusu yazıldıkça sonuç getirsin. Kabul: (1) 300 ms bekleyip arar, (2) boş kutu aramaz.
## Metin
```diff
+++ b/components/search-box.tsx
@@ -0,0 +1,18 @@
+"use client";
+import { useEffect, useState } from "react";
+
+export function SearchBox({ onSearch }: { onSearch: (q: string) => void }) {
+  const [q, setQ] = useState("");
+  useEffect(() => {
+    if (!q.trim()) return;
+    const t = setTimeout(() => onSearch(q.trim()), 300);
+    return () => clearTimeout(t);
+    // eslint-disable-next-line react-hooks/exhaustive-deps
+  }, [q]);
+  return (
+    <input type="search" aria-label="Ürün ara" value={q} onChange={(e) => setQ(e.target.value)}
+      className="h-11 w-full rounded-md border border-line bg-surface-sunken px-3 text-base text-strong" />
+  );
+}
+++ b/components/search-box.test.tsx (2 test: 300 ms bekler, boşta aramaz)
```
`npm run build` → exit 0 · `npx tsc --noEmit` → exit 0 · `npm run lint` → exit 0 · `npm test` → 36 passed, exit 0
sır, token, slop, screen-check → temiz
