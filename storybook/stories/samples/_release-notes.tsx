"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CompareSlider } from "@/components/ui/compare-slider";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { StatefulButton } from "@/components/ui/stateful-button";
import { cn } from "@/lib/utils";
import { SHOTS, type ShotName } from "./_release-shots";
import { formatDate, replaceAddress, useAddressHash, useAddressParam } from "./_product-team-shared";

/**
 * Release notes on a timeline, newest first, each with a before and after picture
 * the reader can drag. On wide containers the date column stays in view
 * while its entry scrolls; on phones it folds above the entry. Kinds are quiet
 * text, the kind filter is kept in the address (`?tur=`) and every entry has a
 * deep link that marks its target. Product and changes are made up.
 */

export const KINDS = { new: "Yeni", improved: "İyileştirme", fixed: "Düzeltme" } as const;
export type Kind = keyof typeof KINDS;

export type Release = { version: string; date: string; title: string; /** Before and after picture of the headline change. */ shot?: ShotName; changes: readonly { kind: Kind; text: string }[] };

export const RELEASES: readonly Release[] = [
  {
    version: "2.14",
    date: "2026-12-18",
    title: "Tekrarlayan İşler",
    shot: "repeat",
    changes: [
      { kind: "new", text: "Bir işi her hafta ya da her ay yinelenecek biçimde kurabilirsin. Sıradaki kopya, öncekini kapattığında açılır." },
      { kind: "new", text: "Haftalık plan artık takvim uygulamana abonelik bağlantısıyla eklenebiliyor." },
      { kind: "improved", text: "Arama Türkçe büyük ve küçük harfleri aynı sayıyor." },
      { kind: "fixed", text: "Saat dilimi değiştiren kullanıcılarda son tarih bir gün geri görünmüyor." },
    ],
  },
  {
    version: "2.13",
    date: "2026-11-27",
    title: "Daha Hızlı Açılış",
    shot: "loading",
    changes: [
      { kind: "improved", text: "Uzun listeler ekrana parça parça geliyor, ilk satırlar beklemeden kullanılabiliyor." },
      { kind: "improved", text: "Telefonda iş ayrıntısı alttan açılıyor ve tek elle kapanıyor." },
      { kind: "fixed", text: "Ek yüklerken bağlantı koparsa yükleme kaldığı yerden sürüyor." },
    ],
  },
  {
    version: "2.12",
    date: "2026-11-06",
    title: "Misafir Erişimi",
    shot: "guest",
    changes: [
      { kind: "new", text: "Ekip dışından birini tek bir projeye yalnız okuma yetkisiyle davet edebilirsin." },
      { kind: "fixed", text: "Silinen etiketler süzgeç listesinde kalmıyor." },
    ],
  },
];

type Choice = "all" | Kind;
const OPTIONS: readonly { value: Choice; label: string }[] = [{ value: "all", label: "Tümü" }, ...(Object.keys(KINDS) as Kind[]).map((value) => ({ value, label: KINDS[value] }))];

const idOf = (release: Release) => `surum-${release.version.replace(/\./g, "-")}`;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fakeRequest = () => new Promise<void>((resolve) => window.setTimeout(resolve, 900));

function Subscribe({ onSubscribe }: { onSubscribe: (email: string) => Promise<unknown> }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    if (!EMAIL.test(email.trim())) {
      setError("E-posta adresini ad@alan.example biçiminde yaz.");
      event.currentTarget.querySelector("input")?.focus();
      return;
    }
    setError(undefined);
    setStatus("loading");
    try {
      await onSubscribe(email.trim());
      setStatus("done");
    } catch {
      setStatus("idle");
      setError("Abonelik gönderilemedi. Bağlantını kontrol edip yeniden dene.");
    }
  }

  return (
    <div className="w-full max-w-md">
      {status === "done" ? (
        <p className="flex items-start gap-2 text-base text-strong">
          <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
          <span className="min-w-0 break-words">Abonelik alındı. Yeni sürümler {email.trim()} adresine gelecek.</span>
        </p>
      ) : (
        <form noValidate onSubmit={submit} aria-label="Sürüm Notlarına Abone Ol">
          <div className="flex flex-col gap-2 @md:flex-row @md:items-start">
            <Input
              label="E-posta Adresin"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.currentTarget.value);
                setError(undefined);
              }}
              error={error}
              autoComplete="email"
              className="flex-1"
            />
            {/* The top margin equals the field label so button and field share one line. */}
            <StatefulButton type="submit" status={status === "loading" ? "loading" : "idle"} loadingLabel="Gönderiliyor" className="@md:mt-6">
              Abone Ol
            </StatefulButton>
          </div>
        </form>
      )}
      <p role="status" className="sr-only">
        {status === "done" ? "Abonelik alındı" : ""}
      </p>
    </div>
  );
}

function Entry({ release, choice, targeted }: { release: Release; choice: Choice; targeted: boolean }) {
  const id = idOf(release);
  const shot = release.shot ? SHOTS[release.shot] : undefined;
  const kinds = (Object.keys(KINDS) as Kind[])
    .filter((kind) => choice === "all" || kind === choice)
    .map((kind) => ({ kind, items: release.changes.filter((change) => change.kind === kind) }))
    .filter((group) => group.items.length > 0);

  return (
    <article
      id={id}
      aria-labelledby={`${id}-baslik`}
      aria-current={targeted ? "true" : undefined}
      className={cn(
        "relative -mx-3 grid scroll-mt-4 gap-x-12 gap-y-2 px-3 py-8 @3xl:-mx-4 @3xl:grid-cols-[10rem_minmax(0,1fr)] @3xl:px-4",
        // The timeline: one line between the date and the change, a dot per release.
        "@3xl:before:absolute @3xl:before:inset-y-0 @3xl:before:left-[12.5rem] @3xl:before:w-px @3xl:before:bg-line-strong @3xl:after:absolute @3xl:after:top-11 @3xl:after:left-[12.5rem] @3xl:after:size-3 @3xl:after:-translate-x-[5.5px] @3xl:after:rounded-full @3xl:after:bg-primary @3xl:after:ring-4 @3xl:after:ring-page",
        targeted && "rounded-xl bg-primary-wash",
      )}
    >
      <div data-date className="flex items-center justify-between gap-3 self-start @3xl:sticky @3xl:top-6 @3xl:block @3xl:pt-1">
        <p className="text-small text-muted">
          <time dateTime={release.date} className="@3xl:block @3xl:text-base @3xl:text-strong">
            {formatDate(release.date)}
          </time>
          <span className="@3xl:hidden"> · </span>
          <span className="tabular-nums">Sürüm {release.version}</span>
        </p>
        <CopyButton
          value={typeof window === "undefined" ? `#${id}` : `${window.location.href.split("#")[0]}#${id}`}
          label={`Sürüm ${release.version} Bağlantısını Kopyala`}
          className="-my-2 @3xl:-ms-3 @3xl:mt-1"
        />
      </div>
      <div className="min-w-0">
        <h2 id={`${id}-baslik`} className="text-heading font-medium text-balance break-words text-strong">
          <a
            href={`#${id}`}
            onClick={(event) => {
              // Modified clicks still open the link elsewhere. A plain click only rewrites the hash,
              // so a <base> in the host document cannot turn it into a page load.
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              replaceAddress((url) => (url.hash = id));
              event.currentTarget.closest("article")?.scrollIntoView();
            }}
            className="inline-block py-2 underline-offset-4 hover:underline"
          >
            {release.title}
          </a>
        </h2>
        {shot ? (
          <figure className="mt-3 mb-5">
            <CompareSlider before={shot.before} after={shot.after} defaultValue={23} label={`${release.title}: Önce ve Sonra`} className="rounded-xl" />
            <figcaption className="mt-2 text-small text-muted">{shot.caption}. Çizgiyi sürükle ya da ok tuşlarıyla kaydır.</figcaption>
          </figure>
        ) : null}
        {kinds.map(({ kind, items }) => (
          <div key={kind} className="mt-4 grid gap-x-4 gap-y-1 @xl:grid-cols-[7rem_minmax(0,1fr)]">
            <h3 className="text-base text-muted">{KINDS[kind]}</h3>
            <ul className="grid gap-2">
              {items.map((change) => (
                <li key={change.text} className="max-w-prose text-base break-words text-body">
                  {change.text}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}

export function ReleaseNotes({ releases = RELEASES, onSubscribe = fakeRequest }: { releases?: readonly Release[]; onSubscribe?: (email: string) => Promise<unknown> }) {
  const param = useAddressParam("tur");
  const hash = useAddressHash();
  const chosen: Choice = param && param in KINDS ? (param as Kind) : "all";

  const sorted = [...releases].sort((a, b) => b.date.localeCompare(a.date));
  const has = (release: Release, kind: Choice) => kind === "all" || release.changes.some((change) => change.kind === kind);
  const target = sorted.find((release) => idOf(release) === hash);
  // A deep link wins over a filter that would hide its entry.
  const choice: Choice = target && !has(target, chosen) ? "all" : chosen;
  const shown = sorted.filter((release) => has(release, choice));

  const select = (next: Choice) =>
    replaceAddress((url) => {
      if (next === "all") url.searchParams.delete("tur");
      else url.searchParams.set("tur", next);
      if (target && !has(target, next)) url.hash = "";
    });

  // The browser looks for the hash before React has drawn the entries.
  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current) return;
    arrived.current = true;
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="@container flex min-h-dvh flex-col bg-page text-body">
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 md:px-6 md:py-16">
        <header className="@container flex flex-col gap-6 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <div>
            <p className="text-base font-medium text-muted">Mekik</p>
            <h1 className="mt-1 text-display font-medium text-strong">Sürüm Notları</h1>
            <p className="mt-2 text-read">Üründe ne değiştiği, en yenisi üstte.</p>
          </div>
          <div className="@container w-full max-w-md">
            <Subscribe onSubscribe={onSubscribe} />
          </div>
        </header>

        {releases.length === 0 ? (
          <EmptyState className="mt-8" titleAs="h2" title="Henüz Sürüm Notu Yok" hint="İlk değişiklik yayına çıktığında burada görünecek." />
        ) : (
          <>
            <div className="mt-8">
              <SegmentedControl aria-label="Değişiklik Türü" options={OPTIONS} value={choice} onValueChange={select} />
            </div>
            <p role="status" className="sr-only">
              {shown.length} sürüm listeleniyor
            </p>
            {shown.length ? (
              <div className="mt-4 divide-y divide-line-soft @3xl:divide-y-0">
                {shown.map((release) => (
                  <Entry key={release.version} release={release} choice={choice} targeted={release === target} />
                ))}
              </div>
            ) : (
              <EmptyState
                className="mt-6"
                titleAs="h2"
                title="Bu Türde Değişiklik Yok"
                hint="Yayınlanan sürümlerde bu türden bir kayıt bulunmuyor."
                action={
                  <Button variant="secondary" onClick={() => select("all")}>
                    Tümünü Göster
                  </Button>
                }
              />
            )}
          </>
        )}
      </main>
      <footer className="mx-auto w-full max-w-4xl px-4 pb-8 text-small text-muted md:px-6">Örnek içerik: ürün ve sürümler kurgusaldır.</footer>
    </div>
  );
}
