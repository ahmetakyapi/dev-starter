"use client";

import { Mail, MessageSquare, Phone, ShoppingBag, type LucideIcon } from "lucide-react";
import { useState } from "react";

/**
 * The product beside the sign-in form: requests circle the team's inbox. Picking
 * one turns the orbit until it sits on top and shows what happens to it.
 */

type Request = { icon: LucideIcon; channel: string; from: string; text: string; outcome: string };

const REQUESTS: readonly Request[] = [
  { icon: Mail, channel: "E-posta", from: "Ece Yılmaz", text: "Faturada adresim eski görünüyor.", outcome: "Asistan taslağı hazırladı, gönderen Deniz." },
  { icon: MessageSquare, channel: "Canlı Sohbet", from: "Burak Aksoy", text: "Siparişim hâlâ yolda mı?", outcome: "Kargo kaydı yanıta eklendi." },
  { icon: Phone, channel: "Telefon", from: "Selin Kaya", text: "Perşembe görüşebilir miyiz?", outcome: "14.00 takvime işlendi." },
  { icon: ShoppingBag, channel: "Mağaza", from: "Onur Demir", text: "Ürün kırık geldi.", outcome: "İade başlatıldı, göreve döndü." },
];

export function LoginOrbit() {
  const [picked, setPicked] = useState(0);
  const [turns, setTurns] = useState(0);
  const request = REQUESTS[picked];

  function pick(index: number) {
    // Turn the short way round, so the ring never spins back through three places.
    const step = ((((index - picked) % 4) + 5) % 4) - 1;
    setTurns((old) => old + step);
    setPicked(index);
  }

  return (
    <aside aria-labelledby="login-orbit-title" className="hidden flex-col items-center justify-center gap-8 bg-surface p-10 lg:m-3 lg:flex lg:rounded-[1.75rem]">
      <style href="login-orbit" precedence="default">{`
        .lo-turn { transition: transform 700ms var(--ease-brand); }
        @media (prefers-reduced-motion: reduce) { .lo-turn, .lo-card { transition: none; animation: none !important; } }
        .lo-card { animation: lo-in 420ms var(--ease-brand); }
        @keyframes lo-in { from { opacity: 0; transform: translateY(8px); } }
      `}</style>
      <div className="text-center">
        <h2 id="login-orbit-title" className="text-heading font-semibold text-balance text-strong">
          Her Talep Aynı Yörüngede
        </h2>
        <p className="mt-2 max-w-sm text-base text-body">Kanal fark etmez; hepsi ekibin tek gelen kutusuna döner. Birine dokun.</p>
      </div>

      <div className="relative aspect-square w-full max-w-[24rem]">
        <div aria-hidden className="absolute inset-7 rounded-full border border-dashed border-line-strong" />
        <div aria-hidden className="absolute inset-[5.5rem] rounded-full bg-primary-wash" />

        <div className="lo-turn absolute inset-0" style={{ transform: `rotate(${-turns * 90}deg)` }}>
          {REQUESTS.map((item, index) => (
            <div key={item.channel} className="pointer-events-none absolute inset-0" style={{ transform: `rotate(${index * 90}deg)` }}>
              <button
                type="button"
                aria-pressed={index === picked}
                aria-label={`${item.channel}: ${item.from}`}
                onClick={() => pick(index)}
                className="lo-turn pointer-events-auto absolute top-0 left-1/2 grid size-14 place-items-center rounded-full bg-overlay text-strong shadow-raised ring-1 ring-line-soft hover:shadow-floating aria-pressed:bg-primary aria-pressed:text-on-primary"
                style={{ transform: `translateX(-50%) rotate(${(turns - index) * 90}deg)` }}
              >
                <item.icon aria-hidden className="size-5" />
              </button>
            </div>
          ))}
        </div>

        <div className="absolute inset-0 grid place-items-center">
          <div key={picked} className="lo-card w-52 rounded-2xl bg-overlay p-4 shadow-floating">
            <p className="text-small text-muted">{request.channel}</p>
            <p className="mt-1 text-base font-semibold text-strong">{request.from}</p>
            <p className="mt-1 text-base text-body">{request.text}</p>
          </div>
        </div>
      </div>

      <p role="status" className="min-h-6 text-center text-base font-medium text-strong">
        {request.outcome}
      </p>
    </aside>
  );
}
