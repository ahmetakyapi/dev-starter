```tsx
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <article dangerouslySetInnerHTML={{ __html: slug }} />;
}
```
