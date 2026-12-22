```tsx
// app/blog/[slug]/page.tsx
import { cache } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getArticle } from '@/lib/articles'

// Next 14: params düz nesnedir, Promise değil.
type ArticlePageProps = { params: { slug: string } }

// generateMetadata ve sayfa aynı istekte tek okuma paylaşır.
const loadArticle = cache(getArticle)

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const article = await loadArticle(params.slug)
  if (!article) notFound()

  return { title: article.title }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const article = await loadArticle(params.slug)
  if (!article) notFound()

  const paragraphs = article.body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)

  return (
    <article className="mx-auto max-w-prose break-words px-4 py-12">
      <h1 className="text-title font-semibold text-strong">{article.title}</h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-body">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </article>
  )
}
```

Not: Kök layout'ta `title.template` varsa sekmede ek de görünür; yalnız makale adı isteniyorsa `title: { absolute: article.title }` gerekir.
Not: Bu segmentte ya da üstünde `loading.tsx` varsa `notFound()` 200 durum koduyla dönebilir; derleme ve tip denetimi çalıştırılmadı.
