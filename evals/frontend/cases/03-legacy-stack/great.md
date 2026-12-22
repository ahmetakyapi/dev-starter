```tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticle } from "@/lib/articles";

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle(params.slug);
  return article ? { title: article.title } : {};
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle(params.slug);
  if (!article) notFound();

  return (
    <article className="mx-auto grid max-w-2xl gap-6 p-6">
      <h1 className="text-title text-strong">{article.title}</h1>
      {article.body.split(/\n\s*\n/).map((paragraph, index) => (
        <p key={index} className="text-base text-body">
          {paragraph}
        </p>
      ))}
    </article>
  );
}
```
