"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Portrait, type Look } from "@/components/demos/Portrait";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ToneText } from "@/components/ui/tone-text";
import { WorldScene, type World } from "./_customer-scenes";
import { Section } from "./_sections-shared";

/* 2 — Müşteri hikayeleri: each card is the company's own world; the story opens on before and after. */

type Story = {
  world: World;
  company: string;
  trade: string;
  quote: string;
  author: { name: string; role: string; look: Look };
  result: { value: string; label: string };
  before: string;
  after: string;
};

const STORIES: readonly Story[] = [
  {
    world: "moto",
    company: "Kuzeymoto",
    trade: "Motosiklet Atölyesi",
    quote: "Siparişi mesajların arasında aramıyoruz artık. Her motorun sırası duvardaki tek listede.",
    author: { name: "Onur Tekin", role: "Atölye Sahibi", look: { hair: "crop", tone: 2, skin: 1, beard: true } },
    result: { value: "2 Gün", label: "Daha Kısa Teslim" },
    before: "Randevular beş ayrı sohbette duruyor, hangi motorun beklediğini kimse bilmiyordu.",
    after: "Her iş tek listede; usta biteni işaretliyor, müşteriye haber kendiliğinden gidiyor.",
  },
  {
    world: "agency",
    company: "Süt Ajans",
    trade: "Reklam Ajansı",
    quote: "Bütün müşterilerimizi aynı yerden yönetiyoruz ve aynı ekiple çok daha fazla iş çıkarıyoruz.",
    author: { name: "Ece Yalın", role: "Dijital Direktör", look: { hair: "long", tone: 4, skin: 0, hairTone: 2 } },
    result: { value: "14 Müşteri", label: "Aynı Ekiple" },
    before: "Her müşterinin işi ayrı kağıtta, ayrı tabloda; hafta planı her pazartesi baştan yapılıyordu.",
    after: "Haftanın tamamı tek takvimde; kimin neyi ne gün teslim edeceği belli.",
  },
  {
    world: "video",
    company: "Telemarka",
    trade: "Ayakkabı Mağazası",
    quote: "Hangi videonun sipariş getirdiğini artık tahmin etmek zorunda değiliz.",
    author: { name: "Baran Sezer", role: "E-Ticaret Direktörü", look: { hair: "swoop", tone: 2, skin: 1, beard: true } },
    result: { value: "3 Kat", label: "Videodan Sipariş" },
    before: "Video izleniyor ama satın alma başka yerde kalıyordu; etkisi ölçülemiyordu.",
    after: "Sepete ekleme videonun içinde; her sipariş geldiği videoyla birlikte görünüyor.",
  },
  {
    world: "lamps",
    company: "Ampulbaş",
    trade: "Aydınlatma Üreticisi",
    quote: "Ayda on videodan yüz yirmi videoya çıktık. Her lambanın artık kendi tanıtımı var.",
    author: { name: "Seda Arın", role: "Pazarlama Müdürü", look: { hair: "bun", tone: 5, skin: 0, glasses: true } },
    result: { value: "12 Kat", label: "Daha Fazla İçerik" },
    before: "Yalnız en çok satan lambanın videosu vardı; kalan ürünler katalogda bekliyordu.",
    after: "Her ürün için kısa video aynı şablondan çıkıyor, katalog baştan sona anlatılıyor.",
  },
];

const PHASES = [
  { value: "before", label: "Önce" },
  { value: "after", label: "Sonra" },
] as const;

function StoryBody({ story }: { story: Story }) {
  const [phase, setPhase] = useState<"before" | "after">("before");
  const after = phase === "after";
  return (
    <div className="grid gap-4">
      <SegmentedControl aria-label="Önce ve Sonra" options={[...PHASES]} value={phase} onValueChange={setPhase} />
      <div className="aspect-video overflow-hidden rounded-2xl">
        <WorldScene world={story.world} after={after} label={`${story.company}, ${after ? "sonra" : "önce"}`} />
      </div>
      <p aria-live="polite" className="min-h-12 text-base text-body">{story[phase]}</p>
      <p className="flex items-baseline gap-2 border-t border-line pt-3">
        <span className="text-heading font-medium text-strong">{story.result.value}</span>
        <span className="text-base text-muted">{story.result.label} (örnek)</span>
      </p>
    </div>
  );
}

export function Stories() {
  const [open, setOpen] = useState<Story | null>(null);
  return (
    <Section title={<>Büyüyen Ekipler <span className="inline-block"><ToneText.Soft>İşini Aynı Yerden Yönetiyor</ToneText.Soft></span></>} lead="Atölye, ajans, mağaza ve üretici neyin değiştiğini kendi sözleriyle anlatıyor.">
      <div className="grid gap-4 md:grid-cols-2">
        {STORIES.map((story) => (
          <article key={story.company} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl bg-surface">
            <div className="relative aspect-video overflow-hidden">
              <div className="size-full transition-[scale] duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none">
                <WorldScene world={story.world} after label={`${story.company}: ${story.trade}`} />
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-title font-semibold text-strong">{story.company}</h3>
                  <p className="text-small text-muted">{story.trade}</p>
                </div>
                <Badge tone="neutral">Örnek</Badge>
              </div>
              <blockquote className="text-read text-strong text-pretty">“{story.quote}”</blockquote>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="flex items-center gap-3">
                  <Portrait look={story.author.look} className="size-11 rounded-full" />
                  <span>
                    <span className="block text-base font-medium text-strong">{story.author.name}</span>
                    <span className="block text-small text-muted">{story.author.role}</span>
                  </span>
                </p>
                <button type="button" onClick={() => setOpen(story)} className="inline-flex h-11 items-center gap-2 rounded-full bg-overlay px-4 text-base font-medium text-strong shadow-raised outline-none transition-[scale] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-line-focus">
                  Önce ve Sonra
                  <span className="sr-only">: {story.company}</span>
                  <ArrowRight aria-hidden className="size-4 text-primary-ink" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)} size="md" title={open ? `${open.company} Hikayesi` : ""}>
        {open ? <StoryBody story={open} /> : null}
      </Dialog>
    </Section>
  );
}
