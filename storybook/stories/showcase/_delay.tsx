"use client";

import { ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { DELAYED, TICKETS, customer, delayOf, tl } from "./_data";
import { href } from "./_ui";

/**
 * Gecikme kartı (Pano). Sakin liste: başlık ne olduğunu söyler, sayı birimiyle
 * durur ("3 sipariş"), her siparişin satırı talebini açar.
 *
 *   - RENK YOK DENECEK KADAR AZ: dolu turuncu hap ve dört adımlı çubuk
 *     kaldırıldı (22 Aralık 2026, sahibi istedi). Çubuk üç satırda da aynı
 *     durağı gösteriyordu; o bilgiyi üstteki cümle bir kez söylüyor. Yalnız en
 *     uzun gecikmenin METNİ uyarı mürekkebinde.
 *   - SAĞ SÜTUN İKİ SATIR METİN: üstte gecikme, altta söz günü; sağa yaslı,
 *     her satırda aynı hizada. Söz günü soldaki künyede yinelenmez.
 *   - TEK DOLGULU EYLEM: "Talepleri Gör" kabuğun birincil stilinde,
 *     içeriği kadar geniş; telefonda kartın genişliğinde.
 *
 * Sayılar ÖRNEKTİR.
 */

const DAY_MONTH = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long" });

export function DelayCard() {
  const rows = DELAYED.map((o) => {
    const c = customer(o.customerId);
    const { promised, days: late } = delayOf(o);
    const ticket = TICKETS.find((t) => t.orderId === o.id);
    return { o, c, late, promised, ticket };
  }).sort((a, b) => b.late - a.late);
  const longest = Math.max(...rows.map((r) => r.late));
  const waiting = rows.reduce((a, r) => a + r.o.total, 0);
  const facts = [
    { value: String(rows.length), label: "sipariş" },
    { value: `${longest} gün`, label: "en uzun gecikme" },
    { value: tl.format(waiting), label: "bekleyen tutar" },
  ];

  return (
    <section aria-labelledby="pano-gecikme" data-tour="gecikme" className="edge-lit @container overflow-hidden rounded-xl bg-overlay shadow-raised ring-1 ring-line">
      <div className="flex flex-col">
        {/* Özet üstte tek bant (kart genişse solda başlık ve sayılar, sağda eylemler), liste altta tam genişlik: satırlar içerik boyunda, boş gerilme yok. */}
        <div className="flex flex-col gap-6 border-b border-line-soft bg-surface p-5 @4xl:flex-row @4xl:items-end @4xl:justify-between">
          <div className="min-w-0 @4xl:max-w-2xl">
            <h2 id="pano-gecikme" className="text-title font-semibold tracking-tight text-strong">
              Teslim Tarihi Geçen Siparişler
            </h2>
            {/* Sayı birimiyle aynı satırda ("3 sipariş"), altında iki özet satırı: sayı tek başına durmaz, dar panelde de kesilmez. */}
            <p className="mt-3 flex items-baseline gap-2">
              <span className="text-display font-semibold tracking-tight text-strong tabular-nums">{rows.length}</span>
              <span className="text-title font-semibold text-strong">sipariş</span>
            </p>
            <dl className="mt-3 divide-y divide-line-soft border-y border-line-soft text-base @lg:flex @lg:gap-8 @lg:divide-y-0 @lg:border-0">
              {facts.slice(1).map((f) => (
                <div key={f.label} className="flex items-center justify-between gap-3 py-2 whitespace-nowrap @lg:justify-start @lg:py-0">
                  <dt className="text-muted first-letter:uppercase">{f.label}</dt>
                  <dd className="font-semibold text-strong tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-base text-body">Hepsi kargo aktarma merkezinde bekliyor; satıra basınca talebi açılır.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center @4xl:flex-none @4xl:flex-row-reverse">
            <a href={href("inbox", { tag: "gecikme" })} className={buttonClass({ variant: "primary" })}>
              Talepleri Gör
              <ArrowRight aria-hidden />
            </a>
            <a href={href("assistant")} className={buttonClass({ variant: "ghost" })}>
              <Sparkles aria-hidden />
              Bilgi E-postalarını Hazırlat
            </a>
          </div>
        </div>

        <ol aria-label="Geciken Siparişler" className="grid grid-cols-1 divide-y divide-line-soft">
          {rows.map(({ o, c, late, promised, ticket }) => (
            <li key={o.id}>
              <a
                href={ticket ? href("inbox", { ticket: ticket.id }) : href("inbox", { tag: "gecikme" })}
                className="group flex items-center gap-3 px-5 py-4 transition-colors duration-150 hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus"
              >
                <Avatar name={c.name} />
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-strong">{c.name}</span>
                  <span className="mt-0.5 block text-small text-muted">
                    {o.id} · {c.city}
                    {/* Telefonda tutar kendi satırında: ayraç satır başında ya da sonunda asılı kalmasın. */}
                    <span className="max-sm:hidden"> · </span>
                    <span className="tabular-nums max-sm:block">{tl.format(o.total)}</span>
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className={cn("block text-base font-semibold tabular-nums", late === longest ? "text-warning" : "text-strong")}>{late} gün gecikti</span>
                  <span className="mt-0.5 block text-small text-muted tabular-nums">Söz {DAY_MONTH.format(promised)}</span>
                </span>
                <ChevronRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted @max-xs:hidden transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
