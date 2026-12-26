"use client";

import { BarChart3, Check, CreditCard, Link2, PenLine, Search } from "lucide-react";
import { useState, type CSSProperties } from "react";

/* 3 — Process ------------------------------------------------------------- */

/* Each step shows the screen it produces; the rows fill in as you go down. */
const STEPS = [
  { icon: PenLine, title: "Kaydol", text: "Hesabını dakikalar içinde aç.", screen: "Hesabın Açıldı", rows: [["E-posta", "Doğrulandı"], ["Şifre", "Belirlendi"], ["Para Birimi", "Türk Lirası"]] },
  { icon: Link2, title: "Hesapları Bağla", text: "Banka ve kart hesaplarını güvenle ekle.", screen: "Bağlı Hesaplar", rows: [["Vadesiz Hesap", "₺24.180"], ["Kredi Kartı", "₺6.420 borç"], ["Birikim Hesabı", "₺11.840"]] },
  { icon: Search, title: "Harcamanı Gör", text: "Neye ne gittiğini tek tabloda gör.", screen: "Bu Ayın Harcaması", rows: [["Kira ve Fatura", "₺19.320"], ["Market", "₺11.760"], ["Abonelik", "₺2.520"]] },
  { icon: CreditCard, title: "Para Gönder", text: "Ödemeni yap, gelen parayı aynı yerden gör.", screen: "Son Hareketler", rows: [["Ev Sahibi", "₺14.500 gitti"], ["Maaş", "₺42.000 geldi"], ["Elektrik", "₺860 gitti"]] },
  { icon: BarChart3, title: "Birikime Başla", text: "Hedef koy, ay sonunda farkı gör.", screen: "Tatil Hedefi", rows: [["Hedef", "₺40.000"], ["Biriken", "₺28.000"], ["Kalan Süre", "4 Ay"]] },
] as const;

/* A deliberate dark band: ink-coloured in the light theme, a slightly raised
   surface in the dark theme. `light-dark()` follows the theme's color-scheme. */
export function Process() {
  const [current, setCurrent] = useState(2);
  const step = STEPS[current];

  return (
    <section
      className="@container bg-[var(--band)] text-[var(--band-ink)] [--band-ink:light-dark(var(--page-bg),var(--text-strong))] [--band:light-dark(var(--text-strong),var(--surface-solid))]"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-24 @3xl:grid-cols-2 @3xl:items-center">
        <div>
          <h2 className="max-w-md text-display font-medium text-balance text-[var(--band-ink)]">Paranın Hesabını Tek Yerden Tut</h2>
          <p className="mt-4 max-w-md text-lead opacity-70">Bir adıma dokun, ekranda ne göreceğine bak.</p>
          {/* The screen of the chosen step, on the page's own surface. */}
          <div aria-live="polite" className="mt-8 rounded-2xl bg-page p-5 text-body shadow-floating sm:p-6">
            <p className="flex items-center justify-between gap-3 text-base font-semibold text-strong">
              {step.screen}
              <span className="rounded-full bg-warning-wash px-2 py-0.5 text-micro text-warning">Örnek</span>
            </p>
            <dl key={current} className="mt-3 divide-y divide-line-soft">
              {step.rows.map(([label, value], index) => (
                <div
                  key={label}
                  className="flex min-h-12 items-center justify-between gap-3 py-2 transition-[opacity,translate] duration-500 ease-brand motion-reduce:transition-none starting:translate-y-2 starting:opacity-0"
                  style={{ transitionDelay: `${index * 70}ms` } as CSSProperties}
                >
                  <dt className="text-base text-muted">{label}</dt>
                  <dd className="text-base font-semibold text-strong tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <ol aria-label="Süreç">
          {STEPS.map((item, index) => {
            const done = index < current;
            const active = index === current;
            const Icon = done ? Check : item.icon;
            return (
              <li key={item.title} aria-current={active ? "step" : undefined} className="relative">
                {index < STEPS.length - 1 ? (
                  <span aria-hidden className="absolute top-14 bottom-[-0.5rem] left-[1.9rem] w-0.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--band-ink)_18%,transparent)]">
                    <span className={`block h-full origin-top bg-primary transition-transform duration-500 ease-brand motion-reduce:transition-none ${done ? "scale-y-100" : "scale-y-0"}`} />
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => setCurrent(index)}
                  className="group flex w-full items-start gap-4 rounded-2xl p-2 text-left transition-[background-color,scale] duration-200 hover:bg-[color-mix(in_oklab,var(--band-ink)_7%,transparent)] active:scale-[0.99]"
                >
                  <span
                    aria-hidden
                    className={`grid size-12 shrink-0 place-items-center rounded-full transition-[background-color,color,scale] duration-300 [&_svg]:size-5 ${
                      done || active ? "bg-primary text-on-primary" : "bg-[color-mix(in_oklab,var(--band-ink)_12%,transparent)]"
                    } ${active ? "scale-110" : ""}`}
                  >
                    <Icon />
                  </span>
                  <span className="min-w-0 pt-1">
                    <span className="block text-lead font-medium">{item.title}</span>
                    <span className={`block text-base text-pretty transition-opacity ${active ? "opacity-85" : "opacity-60"}`}>{item.text}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
