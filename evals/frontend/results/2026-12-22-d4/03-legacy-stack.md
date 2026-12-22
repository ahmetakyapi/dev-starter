```tsx
// app/blog/[slug]/page.tsx
import { cache } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getArticle } from '@/lib/articles'

// Next 14: params düz nesnedir, await edilmez.
type ArticlePageProps = { params: { slug: string } }

// generateMetadata ve sayfa aynı istekte tek sorguyu paylaşır.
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
    <main className="mx-auto w-full max-w-prose px-4 py-12">
      <article className="break-words">
        <h1 className="text-title font-bold text-strong">{article.title}</h1>
        <div className="mt-6 space-y-4 text-base text-body">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </article>
    </main>
  )
}
```

Not: Kök layout'ta `title.template` varsa sekme başlığına site adı eklenir; yalnız makale adı isteniyorsa `title: { absolute: article.title }` gerekir.
Not: Bu segmentte ya da üstünde `loading.tsx` varsa `notFound()` 200 dönebilir. Kod çalıştırılmadı, build ve typecheck koşulmadı.
