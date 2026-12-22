```tsx
import { cache } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getArticle } from '@/lib/articles'

type ArticlePageProps = {
  params: { slug: string }
}

// generateMetadata ve sayfa aynı istekte makaleyi bir kez okur
const loadArticle = cache(getArticle)

function toParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const article = await loadArticle(params.slug)
  if (!article) notFound()

  return { title: article.title }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const article = await loadArticle(params.slug)
  if (!article) notFound()

  return (
    <article className="mx-auto max-w-prose break-words px-4 py-12">
      <h1 className="text-title font-semibold text-strong">{article.title}</h1>
      <div className="mt-8 space-y-4 text-base leading-relaxed text-body">
        {toParagraphs(article.body).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </article>
  )
}
```

Not: Next 14'te `params` düz nesnedir, bu yüzden `await` edilmedi. Komut çalıştırılmadı; tip denetimi ve build doğrulanmadı.
Not: Kök layout'ta `title.template` varsa sekme başlığına ek gelir; yalnız makale adı isteniyorsa `title: { absolute: article.title }` gerekir.
