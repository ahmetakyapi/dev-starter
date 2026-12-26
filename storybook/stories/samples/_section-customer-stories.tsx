"use client";

import { Avatar } from "@/components/ui/avatar";
import { StoryCard, StoryGrid } from "@/components/ui/story-card";
import { ToneText } from "@/components/ui/tone-text";
import { Wallpaper } from "@/components/ui/wallpaper";
import { Section } from "./_sections-shared";

/* 2 — Müşteri hikayeleri -------------------------------------------------- */

export function Stories() {
  return (
    <Section title={<>Büyüyen Ekipler <span className="inline-block"><ToneText.Soft>İşini Aynı Yerden Yönetiyor</ToneText.Soft></span></>} lead="Satış, ajans ve içerik ekipleri neyin değiştiğini kendi sözleriyle anlatıyor.">
      <StoryGrid>
        <StoryCard
          tone="photo"
          sample
          background={<Wallpaper scene="dunes" className="absolute inset-0 -z-10 size-full" />}
          logo={<span className="text-title font-bold tracking-tight">KUZEYMOTO</span>}
          quote="Bu yıl önceliğimiz sosyal medyadan satış. Müşteri ürünü görüp aynı yerden satın alıyor, ekip de her adımı tek ekrandan izliyor."
          href="https://example.com/hikayeler/kuzeymoto"
        />
        <StoryCard
          tone="plain"
          sample
          logo={<span className="text-title font-bold text-chart-4">SÜTAJANS</span>}
          quote="Artık onsuz iş yapamıyoruz. Bütün müşterilerimizi aynı yerden yönetiyoruz ve aynı ekiple çok daha fazla iş çıkarıyoruz."
          author={{ name: "Ece Yalın", role: "Dijital Direktör, Süt Ajans", avatar: <Avatar name="Ece Yalın" size="md" /> }}
          href="https://example.com/hikayeler/sutajans"
        />
        <StoryCard
          tone="plain"
          sample
          logo={<span className="text-title font-bold text-chart-2">TELEMARKA</span>}
          quote="Kısa videonun satışa etkisini ilk kez net gördük. Hangi içeriğin sipariş getirdiğini artık tahmin etmek zorunda değiliz."
          author={{ name: "Baran Sezer", role: "E-Ticaret Direktörü", avatar: <Avatar name="Baran Sezer" size="md" /> }}
          href="https://example.com/hikayeler/telemarka"
        />
        <StoryCard
          tone="stat"
          sample
          background={<Wallpaper scene="lagoon" className="absolute inset-0 -z-10 size-full" />}
          logo={<span className="text-title font-bold">Ampulbaş</span>}
          quote="Ayda on videodan yüz yirmi videoya çıktık."
          stat={{ value: "12 Kat", label: "Daha Fazla İçerik" }}
          href="https://example.com/hikayeler/ampulbas"
        />
      </StoryGrid>
    </Section>
  );
}
