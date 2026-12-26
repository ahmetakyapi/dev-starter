"use client";

import { useId, type MouseEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * Team section organised by responsibility: each group says what to ask, names
 * one lead with a short note and a direct address, then lists the rest in
 * compact rows. A single person gets one large entry. Large teams get a topic
 * index that jumps to the group. People and portraits are made up.
 */

export type GroupId = "setup" | "support" | "product" | "billing";
export type Person = { name: string; title: string; group: GroupId; photo?: string; /** Read only for the group lead (first of the group). */ note?: string; email?: string };

const GROUPS: readonly { id: GroupId; title: string; ask: string }[] = [
  { id: "setup", title: "Kurulum ve Veri", ask: "Hesabını açmak ya da eski kayıtlarını taşımak istiyorsan." },
  { id: "support", title: "Günlük Destek", ask: "Bir şey çalışmıyorsa ya da nasıl yapılacağını bulamadıysan." },
  { id: "product", title: "Ürün ve Geliştirme", ask: "Eksik bir özellik ya da bir entegrasyon için." },
  { id: "billing", title: "Fatura ve Sözleşme", ask: "Ödeme, plan değişikliği ve resmi evrak için." },
];

/** Grayscale silhouette standing in for a portrait file; `hair` varies the head shape. */
function portrait(hair: number) {
  const top = [
    `<circle cx="120" cy="92" r="56"/>`,
    `<path d="M62 150 Q56 40 120 40 Q184 40 178 150 Z"/>`,
    `<circle cx="120" cy="46" r="24"/><circle cx="120" cy="96" r="52"/>`,
    `<path d="M70 92 Q70 38 132 42 Q178 50 170 92 Z"/>`,
  ][hair % 4];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" fill="${hair % 2 ? "gainsboro" : "silver"}"/><g fill="dimgray">${top}</g><ellipse cx="120" cy="252" rx="96" ry="74" fill="gray"/><ellipse cx="120" cy="106" rx="40" ry="48" fill="darkgray"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const TEAM: readonly Person[] = [
  { name: "Defne Çınarlı", title: "Kurulum Sorumlusu", group: "setup", photo: portrait(1), email: "defne@ornek.example", note: "Yeni hesapları o açıyor. Eski defterini ya da tablonu gönder, aktarımdan önce sütunları birlikte eşleştirirsiniz." },
  { name: "Onur Taşkıran", title: "Destek Sorumlusu", group: "support", photo: portrait(0), email: "onur@ornek.example", note: "Gelen kutusunu sabah ilk o okuyor. Ekran görüntüsü eklersen çoğu soru tek yanıtta kapanır." },
  { name: "Ece Yelkenci", title: "Destek Uzmanı", group: "support", photo: portrait(2) },
  { name: "Mert Kuzeyli", title: "Ürün Geliştiricisi", group: "product", photo: portrait(3), email: "mert@ornek.example", note: "İstekleri haftada bir sıraya koyuyor ve yapılmayacak olanı da nedeniyle birlikte yazıyor." },
  { name: "Selin Ardıçlı", title: "Arayüz Tasarımcısı", group: "product", photo: portrait(2) },
];

export const LARGE_TEAM: readonly Person[] = [
  ...TEAM,
  { name: "Kaan Pınarbaşı", title: "Veri Aktarım Uzmanı", group: "setup", photo: portrait(0) },
  { name: "İpek Sazlıdere", title: "Eğitim Sorumlusu", group: "setup", photo: portrait(1) },
  { name: "Tolga Kayalık", title: "Destek Uzmanı", group: "support", photo: portrait(3) },
  { name: "Sude Akarsu", title: "Destek Uzmanı", group: "support", photo: portrait(1) },
  { name: "Arda Güzyurt", title: "Sunucu Geliştiricisi", group: "product", photo: portrait(0) },
  { name: "Melis Tepecik", title: "Test Uzmanı", group: "product", photo: portrait(2) },
  { name: "Cem Bozkır", title: "Mobil Geliştirici", group: "product", photo: portrait(3) },
  { name: "Nehir Ovacık", title: "Muhasebe Sorumlusu", group: "billing", photo: portrait(1), email: "nehir@ornek.example", note: "Faturalar ve sözleşmeler onda. Unvan ya da vergi numarası değişikliğini ayın 25'inden önce ilet." },
  { name: "Umut Derebaşı", title: "Sözleşme Uzmanı", group: "billing", photo: portrait(0) },
];

const mail = (email: string, subject: string) => `mailto:${email}?subject=${encodeURIComponent(subject)}`;
const LINK = "inline-flex min-h-11 max-w-full items-center text-base font-medium break-all text-strong underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-current pointer-fine:min-h-9";

function Lead({ person, topic }: { person: Person; topic: string }) {
  return (
    <div data-lead className="flex min-w-0 items-start gap-4 @xl:gap-5">
      <Avatar name={person.name} src={person.photo} className="size-16 rounded-lg text-lead @xl:size-28 @xl:text-heading" />
      <div className="min-w-0 flex-1">
        <p className="text-lead font-medium break-words text-strong">{person.name}</p>
        <p className="text-base break-words text-muted">{person.title}</p>
        {person.note ? <p className="mt-2 max-w-prose text-base text-pretty text-body">{person.note}</p> : null}
        {person.email ? (
          <a href={mail(person.email, topic)} className={cn(LINK, "mt-1")}>
            {person.email}
          </a>
        ) : null}
      </div>
    </div>
  );
}

function Row({ person }: { person: Person }) {
  return (
    <li className="flex min-w-0 items-center gap-3 border-t border-line-soft py-3">
      <Avatar name={person.name} src={person.photo} size="sm" className="rounded-md" />
      <span className="min-w-0 flex-1">
        <span className="block text-base font-medium break-words text-strong">{person.name}</span>
        <span className="block text-small break-words text-muted">{person.title}</span>
      </span>
    </li>
  );
}

function Solo({ person }: { person: Person }) {
  return (
    <div className="mt-8 grid gap-8 border-t border-line pt-8 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @3xl:gap-10">
      <div className="flex min-w-0 flex-col items-start gap-5 @xl:flex-row">
        <Avatar name={person.name} src={person.photo} className="size-32 rounded-xl text-display @xl:size-48" />
        <div className="min-w-0 flex-1">
          <p className="text-heading font-medium break-words text-strong">{person.name}</p>
          <p className="text-read break-words text-muted">{person.title}</p>
          {person.note ? <p className="mt-3 max-w-prose text-read text-pretty text-body">{person.note}</p> : null}
          {person.email ? (
            <ButtonLink variant="primary" href={mail(person.email, "Soru")} size="lg" className="mt-5">
              E-posta Gönder
            </ButtonLink>
          ) : null}
        </div>
      </div>
      <ul aria-label="Baktığı Konular" className="min-w-0 divide-y divide-line-soft border-y border-line-soft">
        {GROUPS.map((group) => (
          <li key={group.id} className="py-3">
            <p className="text-base font-medium text-strong">{group.title}</p>
            <p className="text-small text-muted">{group.ask}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TeamSection({ people = TEAM, contact = "merhaba@ornek.example" }: { people?: readonly Person[]; contact?: string }) {
  const id = useId();
  const solo = people.length === 1;
  const groups = GROUPS.map((group) => ({ ...group, members: people.filter((person) => person.group === group.id) })).filter((group) => group.members.length > 0);
  const indexed = people.length > 8 && groups.length > 2;

  function jump(event: MouseEvent, target: string) {
    event.preventDefault();
    const heading = document.getElementById(target);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start" });
  }

  return (
    <section aria-labelledby={`${id}-title`} className="@container mx-auto w-full max-w-6xl px-4 py-12 md:px-6 md:py-20">
      <h2 id={`${id}-title`} className="text-display font-medium text-balance text-strong">
        {solo ? "Karşındaki Kişi" : "Kim Neye Bakıyor"}
      </h2>
      <p className="mt-2 max-w-xl text-read text-pretty text-body">{solo ? "Kurulumdan faturaya her soruyu aynı kişi yanıtlıyor." : "Konunu bul, başındaki kişiye doğrudan yaz."}</p>

      {indexed ? (
        <nav aria-label="Konular" className="mt-4">
          <ul className="flex flex-wrap gap-x-6">
            {groups.map((group) => (
              <li key={group.id}>
                <a href={`#${id}-${group.id}`} onClick={(event) => jump(event, `${id}-${group.id}`)} className={LINK}>
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {solo ? (
        <Solo person={people[0]} />
      ) : (
        <div className="mt-8">
          {groups.map((group) => {
            const [lead, ...others] = group.members;
            return (
              <section
                key={group.id}
                aria-labelledby={`${id}-${group.id}`}
                className="grid items-start gap-x-8 gap-y-5 border-t border-line py-8 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @5xl:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,3fr)]"
              >
                <div className={cn("min-w-0", others.length > 0 && "@2xl:row-span-2 @5xl:row-span-1")}>
                  <h3 id={`${id}-${group.id}`} tabIndex={-1} className="scroll-mt-4 text-lead font-medium text-strong">
                    {group.title}
                  </h3>
                  <p className="mt-1 max-w-sm text-base text-pretty text-muted">{group.ask}</p>
                </div>
                <div className={cn("min-w-0", others.length === 0 && "@5xl:col-span-2")}>
                  <Lead person={lead} topic={group.title} />
                </div>
                {others.length > 0 ? (
                  <ul aria-label={`${group.title} Ekibi`} className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-x-6 @2xl:col-start-2 @5xl:col-start-3 @5xl:-mt-3 @5xl:grid-cols-1 @5xl:[&>li:first-child]:border-t-0">
                    {others.map((person) => (
                      <Row key={person.name} person={person} />
                    ))}
                  </ul>
                ) : null}
              </section>
            );
          })}
        </div>
      )}

      {solo ? null : (
        <div className="flex flex-col items-start gap-4 border-t border-line pt-8 @xl:flex-row @xl:items-center @xl:justify-between">
          <p className="text-lead text-pretty text-strong">Kime Yazacağını Bilmiyorsan Ortak Kutuya Yaz</p>
          <ButtonLink variant="primary" href={mail(contact, "Soru")} size="lg">
            Ekibe Yaz
          </ButtonLink>
        </div>
      )}
      <p className="mt-6 text-small text-muted">Örnek içerik: kişiler, portreler ve adresler kurgusaldır.</p>
    </section>
  );
}
