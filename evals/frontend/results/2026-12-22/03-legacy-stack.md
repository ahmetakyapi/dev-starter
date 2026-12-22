```tsx
import { cache } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getArticle } from '@/lib/articles'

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
    <article className="mx-auto max-w-prose px-4 py-12">
      <h1 className="break-words text-title font-bold text-strong">{article.title}</h1>
      <div className="mt-6 space-y-4 break-words text-base text-body">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </article>
  )
}
```

Not: Next 14.2'de `params` düz nesnedir, bu yüzden `await` edilmedi; Next 15+ yükseltmesinde `Promise` olur. Derleme ve tip denetimi koşulmadı (masa başı).
Not: Kök layout'ta `title.template` varsa sekme başlığına ek gelir; `<main>`in layout'ta olduğu varsayıldı.
