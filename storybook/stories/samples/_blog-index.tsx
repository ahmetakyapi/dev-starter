"use client";

import { ButtonLink, Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/empty-state";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import { Cover, type CoverName } from "./_blog-covers";
import { formatDate, replaceAddress, useAddressParam } from "./_product-team-shared";

/**
 * Article index of a small product team: every article has its own drawing that
 * plays on hover or focus. The newest of the chosen topic leads, the next two get
 * half a column each, older ones a third. The topic filter is kept in the address (`?konu=`). Product, people and articles are made up.
 */

export const TOPICS = { product: "Ürün", design: "Tasarım", engineering: "Mühendislik", team: "Ekip" } as const;
export type Topic = keyof typeof TOPICS;

export type Article = {
  slug: string;
  topic: Topic;
  title: string;
  excerpt: string;
  author: string;
  /** ISO day. */
  date: string;
  minutes: number;
  /** Drawing of what the article is about. */
  cover?: CoverName;
};

export const ARTICLES: readonly Article[] = [
  { slug: "bos-ekran", topic: "design", title: "Boş Ekran Bir Sonraki Adımı Söylemeli", excerpt: "İlk gün açılan ekranda henüz hiçbir şey yok. O anı bir özür cümlesiyle değil yapılacak tek işle karşılamayı denedik.", author: "Derya Aksoy", date: "2026-12-14", minutes: 6, cover: "empty-screen" },
  { slug: "cevrimdisi", topic: "engineering", title: "Bağlantı Koptuğunda Yazılanı Saklamak", excerpt: "Tren tünele girince not kaybolmasın diye kuyruğu nasıl kurduğumuz ve ilk denemede neyi yanlış yaptığımız.", author: "Onur Şahin", date: "2026-12-02", minutes: 9, cover: "offline" },
  { slug: "haftalik-plan", topic: "product", title: "Haftalık Plan Görünümünü Neden Sadeleştirdik", excerpt: "Aynı ekranda üç ayrı sayaç vardı ve kimse hangisine bakacağını bilmiyordu.", author: "Elif Yıldırım", date: "2026-11-18", minutes: 4, cover: "weekly-plan" },
  { slug: "destek-nobeti", topic: "team", title: "Destek Nöbetini Herkes Tutuyor", excerpt: "Kodu yazan kişi soruyu da okuyunca hangi düzeltmenin beklediği tartışma konusu olmaktan çıktı.", author: "Kerem Doğan", date: "2026-11-03", minutes: 5, cover: "support" },
  { slug: "renk-token", topic: "design", title: "İki Tema için Tek Renk Sözlüğü", excerpt: "Koyu görünümü sonradan eklemek yerine her rengi ne işe yaradığıyla adlandırdık.", author: "Derya Aksoy", date: "2026-10-21", minutes: 7, cover: "tokens" },
  { slug: "arama", topic: "engineering", title: "Aramada Türkçe Harfler", excerpt: "Büyük İ ile küçük i eşleşmeyince kullanıcı kaydının silindiğini sandı.", author: "Zeynep Arslan", date: "2026-10-06", minutes: 8, cover: "search" },
];

type Choice = "all" | Topic;
const OPTIONS: readonly { value: Choice; label: string }[] = [{ value: "all", label: "Tümü" }, ...(Object.keys(TOPICS) as Topic[]).map((value) => ({ value, label: TOPICS[value] }))];

function Byline({ article, withTopic, className }: { article: Article; withTopic: boolean; className?: string }) {
  return (
    <p className={cn("text-small break-words text-muted", className)}>
      {withTopic ? `${TOPICS[article.topic]} · ` : ""}
      <time dateTime={article.date}>{formatDate(article.date)}</time> · {article.minutes} dk okuma · {article.author}
    </p>
  );
}

const hrefOf = (article: Article) => `#yazi-${article.slug}`;

function Lead({ article, withTopic }: { article: Article; withTopic: boolean }) {
  return (
    <article id={`yazi-${article.slug}`} aria-labelledby={`baslik-${article.slug}`} className={cn("blog-card grid items-center gap-6 pb-10", article.cover && "@3xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @3xl:gap-10")}>
      {article.cover ? <Cover name={article.cover} className="aspect-[8/5]" /> : null}
      <div className="min-w-0">
        <h2 id={`baslik-${article.slug}`} className="text-heading font-semibold text-balance break-words text-strong @3xl:text-display">
          {article.title}
        </h2>
        <p className="mt-3 max-w-prose text-read text-body">{article.excerpt}</p>
        <Byline article={article} withTopic={withTopic} className="mt-3" />
        <ButtonLink variant="primary" href={hrefOf(article)} className="mt-5">
          Yazıyı Oku
        </ButtonLink>
      </div>
    </article>
  );
}

/** The two after the lead get a half column and a big drawing, older ones a third. */
function Teaser({ article, withTopic, large }: { article: Article; withTopic: boolean; large: boolean }) {
  return (
    <li id={`yazi-${article.slug}`} className={cn("blog-card relative flex gap-4 border-t border-line py-6 @xl:flex-col", large ? "@3xl:col-span-3" : "@3xl:col-span-2")}>
      {article.cover ? <Cover name={article.cover} className="aspect-square w-20 @xs:w-24 shrink-0 self-start @xl:aspect-[8/5] @xl:w-full" /> : null}
      <div className="min-w-0 flex-1">
        <h3 className={cn("font-semibold text-balance break-words text-strong", large ? "text-base @xs:text-title" : "text-base @xs:text-lead")}>
          <a href={hrefOf(article)} className="underline-offset-4 after:absolute after:inset-0 hover:underline">
            {article.title}
          </a>
        </h3>
        <p className="mt-2 line-clamp-3 max-w-prose text-base text-body">{article.excerpt}</p>
        <Byline article={article} withTopic={withTopic} className="mt-3" />
      </div>
    </li>
  );
}

export function BlogIndex({ articles = ARTICLES }: { articles?: readonly Article[] }) {
  const param = useAddressParam("konu");
  const choice: Choice = param && param in TOPICS ? (param as Topic) : "all";
  const select = (next: Choice) =>
    replaceAddress((url) => (next === "all" ? url.searchParams.delete("konu") : url.searchParams.set("konu", next)));

  const shown = [...articles].filter((article) => choice === "all" || article.topic === choice).sort((a, b) => b.date.localeCompare(a.date));
  const [lead, ...rest] = shown;
  const withTopic = choice === "all";

  return (
    <div className="@container flex min-h-dvh flex-col bg-page text-body">
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 md:px-6 md:py-16">
        <header>
          <p className="text-base font-medium text-muted">Mekik</p>
          <h1 className="mt-1 text-display font-medium text-strong">Yazılar</h1>
          <p className="mt-2 max-w-prose text-read">Ürünü yaparken öğrendiklerimizi yapan kişi anlatıyor.</p>
        </header>

        {articles.length === 0 ? (
          <EmptyState className="mt-8" titleAs="h2" title="İlk Yazı Henüz Yayında Değil" hint="Yayınladığımızda en yenisi burada en üstte duracak." />
        ) : (
          <>
            <SegmentedControl aria-label="Konu" options={OPTIONS} value={choice} onValueChange={select} size="sm" className="mt-8" />
            <p role="status" className="sr-only">
              {shown.length} yazı listeleniyor
            </p>
            <div className="@container mt-8">
              {lead ? (
                <>
                  <Lead article={lead} withTopic={withTopic} />
                  {rest.length ? (
                    <ul aria-label="Diğer Yazılar" className="grid grid-cols-1 gap-x-8 @xl:grid-cols-2 @3xl:grid-cols-6">
                      {rest.map((article, i) => (
                        <Teaser key={article.slug} article={article} withTopic={withTopic} large={i < 2 || rest.length < 3} />
                      ))}
                    </ul>
                  ) : null}
                </>
              ) : (
                <EmptyState
                  titleAs="h2"
                  title="Bu Konuda Henüz Yazı Yok"
                  hint="Diğer konulardaki yazıların tamamı duruyor."
                  action={
                    <Button variant="secondary" onClick={() => select("all")}>
                      Tüm Yazıları Göster
                    </Button>
                  }
                />
              )}
            </div>
          </>
        )}
      </main>
      <footer className="mx-auto w-full max-w-5xl px-4 pb-8 text-small text-muted md:px-6">Örnek içerik: ürün, kişiler ve yazılar kurgusaldır.</footer>
    </div>
  );
}
