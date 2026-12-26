"use client";

import {
  BarChart3,
  BookOpen,
  CalendarClock,
  ChevronRight,
  CreditCard,
  FileText,
  Filter,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  Mail,
  Megaphone,
  MessageCircle,
  Send,
  Settings,
  ShieldCheck,
  Users,
  Workflow,
  Zap,
  Activity,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import type { ShellNavGroup } from "@/components/ui/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { FilterChip } from "@/components/ui/chip";
import { SearchField, matchesTr, HighlightMatch } from "@/components/ui/search-field";
import { StatusList, type StatusItem } from "@/components/ui/status-list";
import { PageHead, SampleNote, SampleShell } from "./_p3-shared";
import { TopicArt, type TopicId } from "./_help-art";
import { NEWSLETTER_PLACES } from "./_p3-places";

/**
 * Yardım merkezi (ürün, makale ve
 * sayılar kurgusal, ÖRNEK VERİ). Arama kutusu (`/` kısayolu) makaleleri
 * yazdıkça süzer, "Popüler" çipleri aramayı doldurur; kategori kartları,
 * popüler makaleler, iletişim yolları ve sistem durumu.
 */

const CATEGORIES: readonly {
  id: TopicId;
  title: string;
  description: string;
  count: number;
}[] = [
  { id: "baslangic", title: "Başlarken", description: "Yayınını kur, okurlarını içe aktar ve ilk sayını gönder.", count: 12 },
  { id: "gonderim", title: "Gönderim ve Ulaşma", description: "Alan adı, DKIM, spam denetimi ve gelen kutusuna ulaşma.", count: 18 },
  { id: "aboneler", title: "Aboneler ve İçe Aktarma", description: "İçe aktarma, segmentler, etiketler ve abonelikten çıkış.", count: 14 },
  { id: "odemeler", title: "Ödemeler ve Hak Ediş", description: "Ücretli kademeler, ödeme bağlantısı, vergiler ve ödemeler.", count: 11 },
  { id: "otomasyon", title: "Otomasyonlar", description: "Karşılama dizisi, tetikleyiciler ve koşullar.", count: 9 },
  { id: "hesap", title: "Hesap ve Faturalama", description: "Planlar, faturalar, ekip koltukları ve güvenlik.", count: 10 },
];

const ARTICLES: readonly { id: string; title: string; category: string; minutes: number }[] = [
  { id: "dkim", title: "Alan Adın için DKIM ve SPF Kur", category: "Gönderim ve Ulaşma", minutes: 4 },
  { id: "ice", title: "Okurları Başka Bir Hizmetten İçe Aktar", category: "Aboneler ve İçe Aktarma", minutes: 3 },
  { id: "odeme", title: "Ödeme Hizmetini Bağla ve Fiyat Belirle", category: "Ödemeler ve Hak Ediş", minutes: 5 },
  { id: "acilma", title: "Bazı Posta Uygulamalarında Açılma Oranı Neden Düşük Görünür?", category: "Gönderim ve Ulaşma", minutes: 6 },
  { id: "paywall", title: "Bir Sayıya Ücretli Duvar Ekle", category: "Ödemeler ve Hak Ediş", minutes: 2 },
  { id: "karsilama", title: "Karşılama Dizisi Kur", category: "Otomasyonlar", minutes: 5 },
  { id: "alan", title: "Özel Alan Adını Yayınına Bağla", category: "Başlarken", minutes: 4 },
  { id: "segment", title: "Okurları Davranışa Göre Segmentlere Ayır", category: "Aboneler ve İçe Aktarma", minutes: 4 },
  { id: "fatura", title: "Faturalarını İndir ve Ekip Koltuğu Ekle", category: "Hesap ve Faturalama", minutes: 3 },
];

const POPULAR = ["Okurları İçe Aktar", "DKIM", "Ödeme", "Ücretli Duvar", "Özel Alan Adı"] as const;

const STATUS: readonly StatusItem[] = [
  { id: "gonder", label: "Gönderim", status: "operational" },
  { id: "site", label: "Site ve Formlar", status: "operational" },
  { id: "api", label: "API", status: "operational" },
  { id: "odeme", label: "Ödemeler", status: "operational" },
];

const NAV: readonly ShellNavGroup[] = [
  {
    label: "Ana Menü",
    items: [
      { href: "/genel", label: "Genel Bakış", icon: <LayoutDashboard /> },
      { href: "/kitle", label: "Kitle", icon: <Users /> },
      { href: "/kampanyalar", label: "Kampanyalar", icon: <Send /> },
      { href: "/icerik", label: "İçerik", icon: <FileText /> },
      { href: "/etkilesim", label: "Etkileşim", icon: <Megaphone /> },
    ],
  },
  {
    label: "Yönet",
    items: [
      { href: "/aboneler", label: "Aboneler", icon: <Inbox />, badge: "18,4 b" },
      { href: "/otomasyonlar", label: "Otomasyonlar", icon: <Zap /> },
      { href: "/segmentler", label: "Segmentler", icon: <Filter /> },
      { href: "/entegrasyonlar", label: "Entegrasyonlar", icon: <Workflow /> },
    ],
  },
  {
    label: "Kaynaklar",
    items: [
      { href: "/analitik", label: "Analitik", icon: <BarChart3 /> },
      { href: "/raporlar", label: "Raporlar", icon: <BookOpen /> },
      { href: "/ogren", label: "Öğren", icon: <GraduationCap /> },
    ],
  },
  {
    label: "Ayarlar",
    items: [
      { href: "/yardim", label: "Yardım Merkezi", icon: <LifeBuoy /> },
      { href: "/sistem", label: "Sistem Ayarları", icon: <Settings /> },
    ],
  },
];

const ARTICLE_STEPS: Record<string, readonly string[]> = {
  dkim: ["Ayarlar'da gönderim alan adını ekle.", "Gösterilen üç DNS kaydını alan adı panelinde oluştur.", "Doğrula'ya bas; yayılma bir saati bulabilir."],
  ice: ["Eski hizmetten okur listesini CSV olarak indir.", "Kitle'de İçe Aktar'ı aç ve dosyayı bırak.", "Sütunları eşle; yinelenen adresler atlanır."],
  odeme: ["Entegrasyonlar'dan ödeme hizmetini bağla.", "Para birimini ve aylık fiyatı seç.", "Deneme ödemesiyle akışı sına."],
  acilma: ["Bazı uygulamalar görselleri kendi sunucusundan yükler.", "Bu yüzden açılma sayısı gerçeğin altında ya da üstünde görünebilir.", "Karar verirken tıklama oranına da bak."],
  paywall: ["Sayıyı düzenlerken ücretli duvar bloğunu ekle.", "Ücretsiz okurun göreceği kısmı bloğun üstünde bırak."],
  karsilama: ["Otomasyonlar'da Karşılama Dizisi şablonunu seç.", "Üç iletiyi kendi sesinle yeniden yaz.", "Diziyi aç; yeni okurlar kendiliğinden girer."],
  alan: ["Ayarlar'da özel alan adını yaz.", "Alan adı panelinde CNAME kaydını ekle.", "Sertifika hazır olunca yayının yeni adreste açılır."],
  segment: ["Segmentler'de yeni koşul oluştur.", "Açılma, tıklama ya da katılım tarihini seç.", "Segmenti kaydet; liste kendiliğinden güncellenir."],
  fatura: ["Hesap'ta Faturalar sekmesini aç.", "İstediğin ayı PDF olarak indir.", "Ekip koltuğunu aynı ekrandan ekle."],
};

const CONTACTS = {
  chat: { title: "Canlı Sohbet", description: "Genelde 2 saat içinde yanıt veririz.", submit: "Mesajı Gönder" },
  mail: { title: "E-posta Desteği", description: "Yanıt ayse@ornek.example adresine gelir.", submit: "E-postayı Gönder" },
  meet: { title: "Görüşme Planla", description: "Pro plan · 30 dakikalık görüntülü görüşme.", submit: "Görüşmeyi Ayır" },
} as const;

type Contact = keyof typeof CONTACTS;

const SLOTS = ["29 Ara Pazartesi 10:00", "29 Ara Pazartesi 15:30", "30 Ara Salı 11:00"] as const;

function ContactPanel({ kind, onClose }: { kind: Contact | null; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const tries = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const close = () => {
    clearTimeout(timer.current);
    setBusy(false);
    setFailed(false);
    setDone("");
    setError("");
    onClose();
  };
  const copy = CONTACTS[kind ?? "chat"];
  return (
    <Sheet
      open={!!kind}
      onOpenChange={(open) => !open && close()}
      side="right"
      title={copy.title}
      description={copy.description}
      footer={
        done ? (
          <Button variant="secondary" onClick={close}>
            Kapat
          </Button>
        ) : (
          <Button type="submit" form="help-contact" variant="brand" aria-disabled={busy}>
            {busy ? <Loader2 aria-hidden className="animate-spin motion-reduce:hidden" /> : null}
            {busy ? "Gönderiliyor" : failed ? "Yeniden Dene" : copy.submit}
          </Button>
        )
      }
    >
      {done ? (
        <p role="status" className="rounded-xl bg-success-wash p-4 text-base text-strong">
          {done}
        </p>
      ) : (
        <form
          id="help-contact"
          key={kind}
          noValidate
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (busy) return;
            const data = new FormData(event.currentTarget);
            const text = String(data.get("text") ?? "").trim();
            if (kind !== "meet" && !text) {
              setError("Ne olduğunu bir iki cümleyle yaz.");
              return;
            }
            setError("");
            setBusy(true);
            setFailed(false);
            timer.current = setTimeout(() => {
              setBusy(false);
              // The first chat message loses its connection, so the retry path can be seen.
              if (kind === "chat" && tries.current++ === 0) return setFailed(true);
              setDone(kind === "meet" ? `Görüşme ayrıldı: ${data.get("slot")}. Davet e-postana geldi.` : "Mesajın ulaştı. Talep numaran DST-4821; 2 saat içinde dönüyoruz.");
            }, 900);
          }}
        >
          {kind === "meet" ? (
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-base font-medium text-strong">Uygun Saat</legend>
              {SLOTS.map((slot, i) => (
                <label key={slot} className="flex min-h-11 items-center gap-3 rounded-md border border-line px-3 text-base text-strong">
                  <input type="radio" name="slot" value={slot} defaultChecked={i === 0} className="accent-brand" />
                  {slot}
                </label>
              ))}
            </fieldset>
          ) : (
            <>
              {kind === "mail" ? <Input label="Konu" name="subject" defaultValue="Yardım Talebi" /> : null}
              <Textarea label="Mesajın" name="text" error={error || undefined} />
            </>
          )}
          {failed ? (
            <p role="alert" className="text-small text-danger-ink">
              Mesaj gönderilemedi: bağlantı koptu. Yazdıkların duruyor, yeniden dene.
            </p>
          ) : null}
        </form>
      )}
    </Sheet>
  );
}

function ContactRow({ icon: Icon, title, detail, trailing, onOpen }: { icon: LucideIcon; title: string; detail: string; trailing?: React.ReactNode; onOpen: () => void }) {
  return (
    <li>
      <button type="button" onClick={onOpen} className="flex min-h-14 w-full items-center gap-3 rounded-md py-2 text-start transition-colors hover:bg-surface">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-md border border-line bg-overlay text-strong shadow-raised [&_svg]:size-4">
          <Icon />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-medium text-strong">{title}</span>
          <span className="block truncate text-small text-muted">{detail}</span>
        </span>
        {trailing ?? <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />}
      </button>
    </li>
  );
}

export function YardimMerkeziPage({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const searching = query.trim() !== "";
  const [categoryId, setCategoryId] = useState("");
  const [all, setAll] = useState(false);
  const [articleId, setArticleId] = useState<string | null>(null);
  const [helpful, setHelpful] = useState<boolean | null>(null);
  const [contact, setContact] = useState<Contact | null>(null);
  const status = useRef<HTMLDetailsElement>(null);
  const category = CATEGORIES.find((c) => c.id === categoryId);
  const article = ARTICLES.find((a) => a.id === articleId);
  const openArticle = (id: string) => {
    setHelpful(null);
    setArticleId(id);
  };
  // Category links lead to the article list; the list then shows that category.
  const pickCategory = (event: MouseEvent) => {
    const href = (event.target as Element).closest("a[href^='#kategori-']")?.getAttribute("href");
    if (!href) return;
    setQuery("");
    setCategoryId(href.slice("#kategori-".length));
  };

  const articles = useMemo(
    () => ARTICLES.filter((a) => (searching ? query.trim().split(/\s+/).every((word) => matchesTr(`${a.title} ${a.category}`, word, { fold: true })) : !categoryId || a.category === CATEGORIES.find((c) => c.id === categoryId)?.title)),
    [query, searching, categoryId],
  );

  // Sonuçların ilk makalesinin kategorisi: "ilgili kategori" önerisi.
  const related = searching && articles.length > 0 ? CATEGORIES.find((c) => c.title === articles[0].category) : undefined;

  return (
    <SampleShell
      brand="Bültenci"
      logo={<Mail />}
      nav={NAV}
      current="/yardim"
      user={{ name: "Ayşe Demir", detail: "Sahip" }}
      crumbs={["Çalışma Alanı", "Yardım Merkezi"]}
      views={NEWSLETTER_PLACES}
      commands={ARTICLES.map((a) => ({ id: `article-${a.id}`, group: "Makaleler", label: a.title, hint: a.category, onSelect: () => openArticle(a.id) }))}
    >
      <div onClickCapture={pickCategory}>
      <PageHead
        title="Yardım Merkezi"
        subtitle="Yanıtlar, rehberler ve saatler içinde dönen bir ekip."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                if (status.current) status.current.open = true;
                status.current?.scrollIntoView({ block: "center" });
                status.current?.querySelector("summary")?.focus();
              }}
            >
              <Activity aria-hidden />
              Sistem Durumu
            </Button>
            <Button variant="brand" onClick={() => setContact("chat")}>
              <MessageCircle aria-hidden />
              Destekle Konuş
            </Button>
          </>
        }
      />

      <section aria-labelledby="yardim-ara" className="mt-6 rounded-xl bg-surface px-4 py-8 text-center sm:px-6">
        <h2 id="yardim-ara" className="text-title font-semibold tracking-tight text-strong">
          Nasıl Yardımcı Olabiliriz Ayşe?
        </h2>
        <div className="mx-auto mt-4 max-w-xl">
          <SearchField
            label="Yardım Ara"
            placeholder="Yanıt ara, örneğin özel alan adı"
            value={query}
            onValueChange={setQuery}
            resultCount={articles.length}
            shortcut="/"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <span className="text-small text-muted">Popüler:</span>
          {POPULAR.map((p) => (
            <FilterChip key={p} selected={query === p} onClick={() => setQuery(query === p ? "" : p)}>
              {p}
            </FilterChip>
          ))}
        </div>
        <div aria-live="polite">
          {searching && articles[0] ? (
            <article key={articles[0].id} aria-label="Hızlı Yanıt" className="mx-auto mt-5 max-w-xl rounded-xl bg-overlay p-4 text-start shadow-floating sm:p-5">
              <p className="text-small font-semibold text-primary-ink">Hızlı Yanıt</p>
              <h3 className="mt-1 text-read font-semibold text-strong">{articles[0].title}</h3>
              <ol className="mt-3 grid gap-2">
                {ARTICLE_STEPS[articles[0].id].map((step, i) => (
                  <li key={step} className="flex gap-3 text-base">
                    <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-wash text-small font-semibold text-primary-ink tabular-nums">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => openArticle(articles[0].id)}>
                Makaleyi Aç
              </Button>
            </article>
          ) : null}
        </div>
      </section>

      {searching ? null : (
        <section aria-label="Kategoriler" className="mt-6">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {CATEGORIES.map((c) => (
              <li key={c.id} className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-overlay shadow-raised transition-[transform,background-color] duration-200 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-line-focus focus-within:outline-solid hover:bg-surface active:scale-[0.99] motion-reduce:transition-none">
                <TopicArt id={c.id} />
                <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
                  <h3 className="text-read font-semibold text-strong">
                    <a href={`#kategori-${c.id}`} className="outline-none after:absolute after:inset-0">
                      {c.title}
                    </a>
                  </h3>
                  <p className="text-small leading-relaxed text-muted max-sm:sr-only">{c.description}</p>
                  <p className="mt-auto pt-2 text-small font-semibold text-primary-ink">{c.count} makale</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="yardim-makaleler">
          {CATEGORIES.map((c) => (
            <span key={c.id} id={`kategori-${c.id}`} />
          ))}
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="yardim-makaleler" className="text-read font-semibold text-strong">
              {searching ? `${articles.length} Sonuç` : category ? category.title : all ? "Bütün Makaleler" : "Popüler Makaleler"}
            </h2>
            {searching ? (
              <button type="button" onClick={() => setQuery("")} className="text-small font-medium text-primary-ink underline-offset-4 hover:underline">
                Aramayı Temizle
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (category) setCategoryId("");
                  else setAll(!all);
                }}
                className="min-h-11 text-small font-medium text-primary-ink underline-offset-4 hover:underline pointer-fine:min-h-0"
              >
                {category ? "Konu Seçimini Kaldır" : all ? "Yalnız Popülerler" : "Bütün Makaleler"}
              </button>
            )}
          </div>
          {articles.length > 0 ? (
            <ul className="mt-2 divide-y divide-line-soft">
              {articles.slice(0, searching || all || category ? undefined : 5).map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => openArticle(a.id)} className="flex min-h-14 w-full items-center gap-3 py-2.5 text-start transition-colors hover:bg-surface sm:px-2 sm:-mx-2 sm:rounded-md">
                    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-md border border-line bg-overlay text-muted shadow-raised [&_svg]:size-4">
                      <FileText />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-medium text-strong">
                        <HighlightMatch text={a.title} query={query} fold />
                      </span>
                      <span className="block text-small text-muted">
                        {a.category} · {a.minutes} dk okuma
                      </span>
                    </span>
                    <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 rounded-xl bg-surface p-6 text-center text-base text-muted">
              “{query}” için makale bulunamadı. Başka bir sözcük dene ya da destek ekibine yaz.
            </p>
          )}
          {searching ? (
            <div className="mt-6 grid gap-3 rounded-xl bg-surface p-4 sm:grid-cols-[1fr_auto] sm:items-center" aria-label="Aradığını Bulamadın mı">
              <div className="min-w-0">
                <p className="text-base font-medium text-strong">Aradığını Bulamadın mı?</p>
                <p className="text-small text-muted">
                  {related ? (
                    <>
                      İlgili kategori: <a href={`#kategori-${related.id}`} className="font-medium text-primary-ink underline-offset-4 hover:underline">{related.title}</a>. Ya da ekibe yaz, saatler içinde döner.
                    </>
                  ) : (
                    "Ekibe yaz, saatler içinde döner."
                  )}
                </p>
              </div>
              <Button variant="brand" onClick={() => setContact("chat")}>
                <MessageCircle aria-hidden />
                Destekle Konuş
              </Button>
            </div>
          ) : null}
        </section>

        <aside className="grid content-start gap-6" aria-label="İletişim ve Durum">
          <section aria-labelledby="yardim-iletisim" id="iletisim">
            <h2 id="yardim-iletisim" className="text-read font-semibold text-strong">
              Bize Ulaş
            </h2>
            <ul className="mt-1">
              <ContactRow onOpen={() => setContact("chat")} icon={MessageCircle} title="Canlı Sohbet" detail="Genelde 2 sa içinde yanıt" trailing={<Badge tone="success" dot>Çevrimiçi</Badge>} />
              <ContactRow onOpen={() => setContact("mail")} icon={Mail} title="E-posta Desteği" detail="destek@ornek.example" />
              <ContactRow onOpen={() => setContact("meet")} icon={CalendarClock} title="Görüşme Planla" detail="Pro plan · 30 dk" />
            </ul>
          </section>
          {/* Hepsi çalışıyorsa tek satır; ayrıntı isteyen açar. Sorun varsa liste doğrudan görünür. */}
          {STATUS.every((s) => s.status === "operational") ? (
            <details ref={status} className="group rounded-xl bg-surface px-3 py-2.5">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-base font-medium text-strong [&::-webkit-details-marker]:hidden">
                <span aria-hidden className="size-2 rounded-full bg-success" />
                <span className="flex-1">Tüm Sistemler Çalışıyor</span>
                <ChevronRight aria-hidden className="size-4 text-muted transition-transform group-open:rotate-90" />
              </summary>
              <div className="mt-3">
                <StatusList title="Sistem Durumu" items={STATUS} incident="Son olay 3 Ara · 18 dakikada çözüldü" />
              </div>
            </details>
          ) : (
            <StatusList title="Sistem Durumu" items={STATUS} incident="Son olay 3 Ara · 18 dakikada çözüldü" />
          )}
          <p className="flex items-center gap-1.5 text-micro text-muted">
            <ShieldCheck aria-hidden className="size-3.5" />
            Verilerin yalnız destek talebini çözmek için okunur.
          </p>
        </aside>
      </div>

      <SampleNote className="mt-8" />
      </div>

      <Sheet
        open={!!article}
        onOpenChange={(open) => !open && setArticleId(null)}
        side="right"
        title={article?.title ?? ""}
        description={article ? `${article.category} · ${article.minutes} dk okuma` : undefined}
        footer={
          <Button variant="secondary" onClick={() => setArticleId(null)}>
            Kapat
          </Button>
        }
      >
        {article ? (
          <div className="grid gap-5">
            <ol className="grid list-decimal gap-3 ps-5 text-base text-body">
              {ARTICLE_STEPS[article.id].map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="flex flex-wrap items-center gap-2 border-t border-line-soft pt-4">
              {helpful === null ? (
                <>
                  <span className="me-auto text-base text-strong">Bu makale işine yaradı mı?</span>
                  <Button variant="secondary" size="sm" onClick={() => setHelpful(true)}>
                    Evet
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setHelpful(false)}>
                    Hayır
                  </Button>
                </>
              ) : (
                <>
                  <p role="status" className="me-auto text-base text-strong">
                    {helpful ? "Geri bildirimin için teşekkürler." : "Üzgünüz. Ekibe yazarsan birlikte çözelim."}
                  </p>
                  {helpful ? null : (
                    <Button
                      variant="brand"
                      size="sm"
                      onClick={() => {
                        setArticleId(null);
                        setContact("chat");
                      }}
                    >
                      Destekle Konuş
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        ) : null}
      </Sheet>
      <ContactPanel kind={contact} onClose={() => setContact(null)} />
    </SampleShell>
  );
}
