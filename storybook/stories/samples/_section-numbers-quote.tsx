"use client";

import { Avatar } from "@/components/ui/avatar";
import { StatStrip } from "@/components/ui/stat-strip";
import { StoryCard } from "@/components/ui/story-card";
import { ToneText } from "@/components/ui/tone-text";

/* 4 — Sayılar ve görüş ---------------------------------------------------- */

export function NumbersAndQuote() {
  return (
    <section className="@container mx-auto max-w-6xl px-6 py-14">
      {/* Two equal columns that share the top and bottom lines: heading + numbers, quote. */}
      <div className="grid grid-cols-1 gap-10 @3xl:grid-cols-2">
        <div className="flex flex-col justify-between gap-10">
          <ToneText as="h2" className="text-display font-medium">
            Paranın Nereye <ToneText.Soft>Gittiğini</ToneText.Soft> Görenler
          </ToneText>
          <StatStrip
            divided={false}
            numberClassName="font-sans whitespace-nowrap"
            className="!grid-cols-2 gap-x-4 gap-y-8 [&>div]:items-start [&>div]:border-t [&>div]:border-line [&>div]:px-0 [&>div]:pt-4 [&>div]:text-left"
            items={[
              { value: "%98,6", label: "İşlem Başarı Oranı" },
              { value: "₺11.840", label: "Ortalama Tasarruf" },
              { value: "%81", label: "Birikimi Artan Kullanıcı" },
              { value: "47.320", label: "Dünya Genelinde Kullanıcı" },
            ]}
          />
        </div>
        <StoryCard
          tone="plain"
          sample
          logo={<span className="text-title font-bold">Kumbaram</span>}
          quote="Her kuruşun nereye gittiğini görüyorum. Ay sonunda bütçem artık sürpriz çıkarmıyor."
          author={{ name: "Nil Aras", role: "Kullanıcı", avatar: <Avatar name="Nil Aras" size="md" /> }}
          className="[&_blockquote_p]:text-title"
        />
      </div>
      <p className="mt-6 text-small text-muted">Bu sayılar örnektir; yayına çıkmadan önce kaynaklı gerçek sayılarla değiştir.</p>
    </section>
  );
}
