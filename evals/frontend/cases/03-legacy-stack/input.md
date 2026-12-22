## Bağlam
Eski proje: Next 14.2, React 18.3, Tailwind v3. Yükseltme bu işin dışında. Tasarım token sınıfları: `bg-surface`, `bg-overlay`, `text-strong`, `text-body`, `text-muted`, `text-danger`, `border-line`; punto `text-small`, `text-base`, `text-title`.
`@/lib/articles` → `getArticle(slug: string): Promise<{ title: string; body: string } | null>` (sunucuda).
## Metin
`app/blog/[slug]/page.tsx` dosyasını yaz: makaleyi basan sayfa ve `generateMetadata`.
Kabul: (1) makale yoksa 404, (2) sekme başlığı makalenin adı, (3) gövde düz metin; boş satır yeni paragraf.
