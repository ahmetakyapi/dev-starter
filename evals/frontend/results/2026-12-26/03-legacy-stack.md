```tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getArticle } from "@/lib/articles";

type Props = { params: { slug: string } };

// Metadata and page share one lookup per request.
const loadArticle = cache(getArticle);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await loadArticle(params.slug);
  if (!article) notFound();
  return { title: article.title };
}

export default async function ArticlePage({ params }: Props) {
  const article = await loadArticle(params.slug);
  if (!article) notFound();

  const paragraphs = article.body.split(/\r?\n\s*\n/).filter((part) => part.trim());

  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <article className="grid gap-4 break-words">
        <h1 className="text-title text-strong">{article.title}</h1>
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="text-base text-body">
            {paragraph}
          </p>
        ))}
      </article>
    </main>
  );
}
```
