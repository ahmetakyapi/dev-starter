import { ArrowUpRight, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AreaChart } from "@/components/ui/area-chart";
import { CardFan } from "@/components/ui/card-fan";
import { CompareSlider } from "@/components/ui/compare-slider";
import { Dial } from "@/components/ui/dial";
import { DigitRoll } from "@/components/ui/digit-roll";
import { LikeButton } from "@/components/ui/like-button";
import { MetricTabs } from "@/components/ui/metric-tabs";
import { Reactions } from "@/components/ui/reactions";
import { SlideConfirm } from "@/components/ui/slide-confirm";
import { SortableList } from "@/components/ui/sortable-list";
import { VoiceNotePlayer } from "@/components/ui/voice-note";
import { WheelPicker } from "@/components/ui/wheel-picker";
import { cn } from "@/lib/utils";
import { href } from "../_lib/href";
import { COMPONENT_COUNT } from "../examples/Components";
import { COMPONENTS } from "./_map";

/**
 * Library components to use, not to look at. Every tile is the real component with its own
 * state; the arrow opens its page. The tiles mount when the section comes near.
 */
const pageOf = (id: string) => COMPONENTS.find((c) => c.first.startsWith(`${id}--`))?.first ?? `${id}--docs`;

function Tile({ id, name, hint, className, children }: { id: string; name: string; hint: string; className?: string; children: ReactNode }) {
  return (
    <li className={cn("group grid min-w-0 grid-rows-[1fr_auto] gap-5 rounded-2xl bg-surface p-4 sm:p-5", className)}>
      <div className="grid min-w-0 content-center">{children}</div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-read font-semibold text-strong">{name}</h3>
          <p className="text-base text-muted">{hint}</p>
        </div>
        <a
          href={href(pageOf(id))}
          target="_top"
          aria-label={`${name} Bileşenini Aç`}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-overlay text-muted shadow-raised transition-[color,scale] group-hover:text-strong hover:scale-105 active:scale-95 [&_svg]:size-4"
        >
          <ArrowUpRight aria-hidden />
        </a>
      </div>
    </li>
  );
}

const METRICS = [
  { id: "ciro", label: "Ciro", value: "₺351 bin", change: 12.4, trend: [42, 45, 44, 51, 49, 58, 62] },
  { id: "siparis", label: "Sipariş", value: "842", change: 6.1, trend: [110, 116, 108, 121, 119, 131, 137] },
  { id: "sepet", label: "Sepet", value: "₺417", change: 1.8, trend: [402, 405, 409, 406, 413, 414, 417] },
  { id: "iade", label: "İade", value: "%2,1", change: -0.4, higherIsBetter: false, trend: [2.9, 2.8, 2.6, 2.7, 2.4, 2.2, 2.1] },
];
const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const PEAKS = Array.from({ length: 36 }, (_, i) => Math.min(1, Math.abs(Math.sin(i * 0.9) * 0.55 + Math.sin(i * 0.31) * 0.35) + 0.1));
const NOTE_SEC = 14;

function Payment() {
  const [round, setRound] = useState(0);
  const [paid, setPaid] = useState(false);
  return (
    <div className="grid gap-4">
      <p className="flex items-baseline justify-between gap-3 px-1">
        <span className="text-base text-muted">Ödenecek Tutar</span>
        <span className="text-title font-semibold text-strong tabular-nums">₺1.240</span>
      </p>
      <SlideConfirm key={round} label="Ödemek için Kaydır" confirmedLabel="Ödeme Gönderildi" onConfirm={() => setPaid(true)} />
      <button
        type="button"
        disabled={!paid}
        onClick={() => {
          setPaid(false);
          setRound((n) => n + 1);
        }}
        className="inline-flex min-h-11 items-center gap-1.5 justify-self-center rounded-full px-4 text-base font-medium text-body transition-[color,opacity] hover:text-strong disabled:opacity-0"
      >
        <RotateCcw aria-hidden className="size-4" /> Baştan Dene
      </button>
    </div>
  );
}

function Climate() {
  const [value, setValue] = useState(22);
  return (
    <div className="grid justify-items-center gap-3">
      <Dial label="Sıcaklık" min={16} max={30} value={value} onValueChange={setValue} unit="°C" size={176} />
      <p className="text-base text-muted">{value < 20 ? "Serin, ısıtma açılıyor" : value > 25 ? "Sıcak, klima açılıyor" : "Oda rahat"}</p>
    </div>
  );
}

function Voice() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const passed = (now - last) / 1000;
      last = now;
      setAt((sec) => Math.min(NOTE_SEC, sec + passed));
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  useEffect(() => {
    if (at >= NOTE_SEC) setPlaying(false);
  }, [at]);
  return (
    <VoiceNotePlayer
      label="Sesli Not, Ece"
      peaks={PEAKS}
      durationSec={NOTE_SEC}
      playing={playing}
      progress={at / NOTE_SEC}
      onToggle={() => {
        if (at >= NOTE_SEC) setAt(0);
        setPlaying((now) => !now);
      }}
      onSeek={setAt}
    />
  );
}

function Guests() {
  const [value, setValue] = useState("3");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
      <WheelPicker label="Kişi Sayısı" hideLabel drum defaultValue="3" onValueChange={setValue} options={Array.from({ length: 8 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} Kişi` }))} />
      <p className="grid min-w-28 justify-items-end gap-1">
        <span className="text-display leading-none font-semibold tracking-[-0.03em] text-strong tabular-nums">
          ₺<DigitRoll value={Number(value) * 850} />
        </span>
        <span className="text-base text-muted">toplam</span>
      </p>
    </div>
  );
}

function useNear() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return { ref, near };
}

export function Playground() {
  const { ref, near } = useNear();
  const shot = (theme: string) => <img src={`/thumbs/l/screen-traffic-${theme}.webp`} alt="" width={1440} height={900} loading="lazy" decoding="async" className="block aspect-[16/10] size-full object-cover object-top" />;
  return (
    <section aria-labelledby="kapak-dene" className="mx-auto grid w-full max-w-6xl gap-8 px-5 sm:px-8">
      <div className="grid gap-3">
        <h2 id="kapak-dene" className="font-display text-[clamp(2rem,4.6vw,3.5rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance text-strong">
          Çek, Çevir, Kaydır <span className="text-soft">Hepsi Çalışıyor</span>
        </h2>
        <p className="max-w-[52ch] text-read text-pretty text-body">Bunlar resim değil, kütüphanedeki {COMPONENT_COUNT} parçadan birkaçı. Ok, bileşenin sayfasını açar: örnekleri, kodu ve tek satırlık kurulumu orada.</p>
      </div>
      <div ref={ref} className="min-h-[60rem]">
        {near ? (
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-12">
            <Tile id="metric-tabs" name="Gösterge Sekmeleri" hint="Bir sayıya bas, grafiği gelsin" className="sm:col-span-2 lg:col-span-7">
              <MetricTabs label="Mağaza Özeti" items={METRICS}>
                {(id) => {
                  const item = METRICS.find((x) => x.id === id)!;
                  return <AreaChart key={id} title={item.label} labels={DAYS} series={[{ label: item.label, values: item.trend, series: 2 }]} />;
                }}
              </MetricTabs>
            </Tile>
            <Tile id="sortable-list" name="Sürükle-Bırak Liste" hint="Tutamaçtan çek, sırayı değiştir" className="sm:col-span-2 lg:col-span-5">
              <SortableList
                label="Bugünün İşleri"
                defaultItems={[
                  { id: "a", label: "Teklifi Gönder" },
                  { id: "b", label: "Faturaları Onayla" },
                  { id: "c", label: "Ece ile Görüş" },
                  { id: "d", label: "Raporu Paylaş" },
                ]}
              />
            </Tile>
            <Tile id="dial" name="Kadran" hint="Halkayı çevir" className="lg:col-span-3">
              <Climate />
            </Tile>
            <Tile id="slide-confirm" name="Kaydırarak Onayla" hint="Yarıda bırakırsan geri döner" className="lg:col-span-5">
              <Payment />
            </Tile>
            <Tile id="wheel-picker" name="Tekerlek Seçici" hint="Kaydır, tutar güncellensin" className="sm:col-span-2 lg:col-span-4">
              <Guests />
            </Tile>
            <Tile id="compare-slider" name="Önce-Sonra Karşılaştırma" hint="Aynı ekran, iki tema: çizgiyi sürükle" className="sm:col-span-2 lg:col-span-7 lg:row-span-2">
              <CompareSlider before={shot("light")} after={shot("dark")} beforeLabel="Açık" afterLabel="Koyu" label="Açık ve koyu tema" className="shadow-raised" />
            </Tile>
            <Tile id="card-fan" name="Yelpaze Kartlar" hint="Bir karta bas, öne gelsin" className="lg:col-span-5">
              <div className="grid justify-items-center py-2">
                <CardFan
                  interactive
                  spread="sm"
                  label="Koleksiyonlar"
                  defaultSelected={1}
                  cards={[
                    { title: "Okuma Listesi", meta: "12 Kayıt", badge: "Yeni", tone: "chart-2" },
                    { title: "Proje Fikirleri", meta: "4 Aktif", tone: "primary" },
                    { title: "Tarif Defteri", meta: "28 Kayıt", tone: "chart-4" },
                  ]}
                />
              </div>
            </Tile>
            <Tile id="voice-note" name="Sesli Not" hint="Oynat ya da dalgaya bas" className="lg:col-span-5">
              <div className="grid gap-3">
                <Voice />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Reactions label="Ekip Tepkileri" defaultValue={[{ kind: "begen", count: 4 }, { kind: "tebrik", count: 2, mine: true }]} />
                  <LikeButton count={220} />
                </div>
              </div>
            </Tile>
          </ul>
        ) : null}
      </div>
    </section>
  );
}
