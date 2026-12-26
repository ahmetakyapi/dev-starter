"use client";

import "./pusula.css";
import { ArrowRight, BookOpen, CalendarDays, ChevronRight, Compass, ImageIcon, Inbox, Keyboard, ListChecks, Mail, MessageSquare, NotebookPen, Phone, ReceiptText, Truck } from "lucide-react";
import { useState } from "react";
import { AuthCard, type AuthState } from "@/components/ui/auth-card";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/Button";
import { Marquee } from "@/components/ui/marquee";
import { MorphNav, MorphNavGrid } from "@/components/ui/morph-nav";
import { ScrambleText } from "@/components/ui/scramble-text";
import { ME, PRODUCT, WORKSPACE } from "./_data";

/** Tanıtım sayfası aynı Storybook çerçevesinde açılır (Pusula → Tanıtım Sayfası). */
const LANDING = "?id=demo-app--landing&viewMode=story";

/* Oturum açılmadan çalışma alanının müşterisi, talebi ve sayısı GÖSTERİLMEZ (22 Aralık
   2026): giriş ekranını herkes açabilir. Panel ürünün ne yaptığını kimliksiz örnekle anlatır. */
const EXAMPLES = [
  { icon: Truck, title: "Teslimat Sorusu", detail: "Asistan taslağı yazar, sen gönderirsin", state: "Taslak Hazır" },
  { icon: ReceiptText, title: "Fatura Düzeltmesi", detail: "Muhasebeye görev olarak geçer", state: "Atandı" },
  { icon: CalendarDays, title: "Görüşme İsteği", detail: "Uygun saat takvime işlenir", state: "Planlandı" },
];
const STEPS = [
  { title: "Topla", detail: "Her kanal tek listede" },
  { title: "Yanıtla", detail: "Hazır taslakla başla" },
  { title: "Takip Et", detail: "Sahibi ve günü belli" },
];
const CHANNELS = [
  { label: "E-posta", icon: Mail },
  { label: "Telefon", icon: Phone },
  { label: "Canlı Sohbet", icon: MessageSquare },
  { label: "Web Formu", icon: NotebookPen },
  { label: "Takvim", icon: CalendarDays },
  { label: "Sipariş ve Kargo", icon: Truck },
];

/**
 * Oturum kapalıyken: Pusula'ya giriş. İki yol, ikisi de ŞİFRESİZ:
 *   1. Bu cihazda kayıtlı hesap: tek dokunuşla devam (hesap seçici).
 *   2. E-postaya giriş bağlantısı (`AuthCard method="link"`).
 * Şifre alanı bilerek yok: örnek uygulamada yazılan şifreyle gönderilen form
 * kaybolunca tarayıcı bunu gerçek giriş sayıp "Şifre kaydedilsin mi?"
 * soruyordu (sahibinin itirazı, 2026-11-17). Bağlantıyla giriş gerçek
 * ürünlerde de var; burada "e-posta" sahnelenir: "Bağlantıyı Aç" panoyu açar.
 *
 * Düzen: solda giriş, sağda (geniş ekranda) ürünün ne yaptığı:
 * kimliksiz üç örnek satır, üç adım ve kanal şeridi. Telefonda yalnız giriş sütunu.
 */
export function GirisPage({ onSignedIn, linkSent = false, newcomer = false }: { onSignedIn: () => void; linkSent?: boolean; /** Opens as sign-up. */ newcomer?: boolean }) {
  const [joining, setJoining] = useState(newcomer);
  async function sendLink(_: AuthState, data: FormData): Promise<AuthState> {
    await new Promise((resolve) => setTimeout(resolve, 600));
    const email = String(data.get("email") ?? "").trim();
    if (!email.includes("@")) return { email, fieldErrors: { email: "Geçerli bir e-posta adresi yaz." } };
    if (!joining && !email.endsWith(`@${WORKSPACE.domain}`)) return { email, fieldErrors: { email: `${WORKSPACE.name} hesabıyla gir: ad@${WORKSPACE.domain}` } };
    return { email, sentTo: email };
  }

  return (
    <div className="pusula-giris grid min-h-dvh bg-page lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
      <main id="icerik" className="flex min-h-dvh min-w-0 flex-col px-4 pt-4 pb-8 sm:px-8">
        {/* Sitenin menüsü giriş ekranında da: ürünü tanımayan ziyaretçi buradan tanıtıma döner. */}
        <MorphNav
          label="Site Menüsü"
          brand={
            <span className="flex items-center gap-2 text-read font-bold tracking-tight text-strong">
              <span aria-hidden className="pusula-ink inline-grid size-7 place-items-center rounded-lg">
                <Compass className="size-4" strokeWidth={2.25} />
              </span>
              {PRODUCT.name}
            </span>
          }
          items={[
            {
              label: "Ürün",
              content: (
                <MorphNavGrid
                  links={[
                    { href: `${LANDING}#tanitim-demo`, title: "Gelen Kutusu", description: "Talepler tek şeritte", icon: Inbox },
                    { href: `${LANDING}#tanitim-demo`, title: "Görevler", description: "Talepten doğan işler", icon: ListChecks },
                    { href: `${LANDING}#tanitim-demo`, title: "Takvim", description: "Toplantı ve teslimler", icon: CalendarDays },
                    { href: `${LANDING}#tanitim-kisayol`, title: "Kısayollar", description: "Fareye uzanmadan", icon: Keyboard },
                  ]}
                />
              ),
            },
            {
              label: "Kaynaklar",
              content: (
                <MorphNavGrid
                  links={[
                    { href: `${LANDING}#tanitim-kaynak`, title: "Rehberler", description: "Ekibin ilk haftası", icon: BookOpen },
                    { href: `${LANDING}#tanitim-kaynak`, title: "Duvar Kağıtları", description: "Sekiz sahne, iki boy", icon: ImageIcon },
                  ]}
                />
              ),
            },
            { label: "Tanıtım", href: LANDING },
          ]}
        />

        <div className="grid flex-1 grid-cols-[minmax(0,1fr)] content-start justify-items-center py-8 sm:py-10 sm:pt-[max(2.5rem,calc((100dvh-46rem)/2))]">
          <div className="grid w-full max-w-sm grid-cols-[minmax(0,1fr)] gap-6">
            <header className="grid gap-1.5">
              <h1 className="font-display text-heading font-bold tracking-tight text-strong">{joining ? "Çalışma Alanını Aç" : "Tekrar Hoş Geldin"}</h1>
              <p className="text-base text-body">{joining ? "İş e-postanı yaz; ekibini ve kanallarını içeride eklersin." : `${WORKSPACE.name} çalışma alanına gir, kaldığın yerden sür.`}</p>
            </header>

            {joining ? null : <>
            {/* Hesap seçici: bu cihazda daha önce girmiş hesap. Örnek uygulamanın tek tık girişi. */}
            <section aria-labelledby="giris-kayitli" className="rounded-2xl bg-surface p-2">
              <h2 id="giris-kayitli" className="px-3 pt-1 pb-2 text-small font-medium text-muted">
                Bu Cihazda Kayıtlı
              </h2>
              <button
                type="button"
                onClick={onSignedIn}
                className="group flex w-full items-center gap-3 rounded-xl bg-overlay p-3 text-start shadow-raised transition-[box-shadow,scale] duration-150 hover:shadow-floating active:scale-[0.99]"
              >
                <Avatar name={ME.name} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-semibold text-strong">{ME.name}</span>
                  <span className="block truncate text-small text-muted">
                    {ME.email} · {ME.role}
                  </span>
                </span>
                <span className="sr-only">olarak devam et</span>
                <ChevronRight aria-hidden className="size-4 text-muted transition-[translate] duration-200 group-hover:translate-x-0.5" />
              </button>
            </section>

            <div className="flex items-center gap-3 text-small text-muted" role="separator" aria-label="ya da">
              <span aria-hidden className="h-px flex-1 bg-line" />
              <span aria-hidden>ya da</span>
              <span aria-hidden className="h-px flex-1 bg-line" />
            </div>
            </>}

            <AuthCard
              key={joining ? "join" : "sign-in"}
              method="link"
              action={sendLink}
              initialState={linkSent ? { sentTo: ME.email, email: ME.email } : undefined}
              title={joining ? "E-postayla Başla" : "E-postayla Gir"}
              description={joining ? "Şifre yok: adresine çalışma alanını açan bağlantı gelir." : "Şifre yok: adresine tek kullanımlık giriş bağlantısı gelir."}
              submitLabel={joining ? "Kayıt Bağlantısı Gönder" : "Giriş Bağlantısı Gönder"}
              pendingLabel="Gönderiliyor"
              className="max-w-none"
              sentAction={
                <>
                  <Button onClick={onSignedIn} className="w-full">
                    Bağlantıyı Aç
                    <ArrowRight aria-hidden />
                  </Button>
                  <span className="text-small text-muted">Örnek uygulamada e-posta gitmez; bağlantı buradan açılır.</span>
                </>
              }
              footer={
                <span className="text-small text-muted">
                  {joining ? "Hesabın var mı?" : "Hesabın yok mu?"}{" "}
                  <button type="button" onClick={() => setJoining(!joining)} className="relative rounded-sm font-medium text-primary-ink underline-offset-4 before:absolute before:-inset-x-2 before:-inset-y-3.5 hover:underline">
                    {joining ? "Giriş Yap" : "Çalışma Alanı Aç"}
                  </button>
                </span>
              }
            />
          </div>
        </div>
      </main>

      {/* Sakin Akış (27 Kasım 2026): renkli marka paneli yerine gri kuyu; içinde beyaz karolar. Bilgi verir, eylem taşımaz. */}
      <aside aria-labelledby="giris-urun" className="relative isolate hidden bg-surface ring-1 ring-line-soft overflow-hidden lg:sticky lg:top-3 lg:m-3 lg:flex lg:min-h-[calc(100dvh-1.5rem)] lg:flex-col lg:justify-center lg:gap-8 lg:rounded-[1.75rem] lg:p-10 xl:p-12">
        <div className="grid gap-8">
          <div className="grid gap-3">
            <p className="text-small text-muted">Girince Seni Karşılayan Düzen</p>
            <h2 id="giris-urun" className="font-display text-display leading-tight font-semibold tracking-[-0.03em] text-strong text-balance">
              <ScrambleText text="Bütün Talepler Tek Şeritte" />
            </h2>
            <p className="max-w-[44ch] text-read text-body">Gelen her istek sahibini, gününü ve yanıtını aynı yerde bulur; en acil olan en üstte durur.</p>
          </div>
          <ul aria-label="Örnek Talepler" className="grid gap-2">
            {EXAMPLES.map((e) => (
              <li key={e.title} className="flex items-center gap-3 rounded-xl bg-overlay px-4 py-3 ring-1 ring-line-soft">
                <e.icon aria-hidden className="size-5 shrink-0 text-muted" strokeWidth={1.75} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-medium text-strong">{e.title}</span>
                  <span className="block truncate text-small text-muted">{e.detail}</span>
                </span>
                <span className="shrink-0 text-small text-body">{e.state}</span>
              </li>
            ))}
          </ul>
        </div>
        <ol className="grid grid-cols-3 divide-x divide-line-soft rounded-xl bg-overlay ring-1 ring-line-soft">
          {STEPS.map((s) => (
            <li key={s.title} className="grid content-start gap-0.5 px-4 py-3">
              <span className="text-read font-medium text-strong">{s.title}</span>
              <span className="text-small text-muted">{s.detail}</span>
            </li>
          ))}
        </ol>
        <section
          aria-labelledby="giris-kanallar"
          // Şeridin "Durdur" butonu kitaplıkta ortalı gelir; panelin geri kalanı gibi sola yaslanır.
          className="grid gap-3 text-strong [&_.ui-marquee-control]:-ml-3 [&_.ui-marquee-control]:justify-self-start [&_.ui-marquee-control]:text-muted [&_.ui-marquee-control:hover]:bg-overlay [&_.ui-marquee-control:hover]:text-strong"
        >
          <h2 id="giris-kanallar" className="text-small text-muted">
            Bağlayabildiğin Kanallar
          </h2>
          <Marquee label="Bağlanan Kanallar" duration={36}>
            {CHANNELS.map((c) => (
              <span key={c.label} className="inline-flex items-center gap-2 text-base font-medium text-strong">
                <c.icon aria-hidden className="size-4 text-muted" />
                {c.label}
              </span>
            ))}
          </Marquee>
        </section>
      </aside>
    </div>
  );
}
