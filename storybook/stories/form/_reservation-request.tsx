"use client";

import { useState, type FormEvent } from "react";
import { BannerAlert } from "@/components/ui/banner-alert";
import { Button } from "@/components/ui/Button";
import { DateCalendar, type DateRange } from "@/components/ui/date-calendar";
import { Divider } from "@/components/ui/divider";
import { InputOTP } from "@/components/ui/input-otp";
import { NumberField } from "@/components/ui/number-field";
import { Slider } from "@/components/ui/slider";
import { TagInput } from "@/components/ui/tag-input";
import { Textarea } from "@/components/ui/textarea";
import { TimeField } from "@/components/ui/time-field";
import { Screen } from "../_lib/Frame";
import { NOV, STAY_TAGS, TRY } from "./_data";
import { RoomSummary } from "./_reservation-bill";

/* Dolu geceler: 20–21 Kasım hafta sonu kongresi. Sabit tarih, görüntü her gün aynı. */
const BOOKED = new Set([20, 21]);
const isBooked = (date: Date) => date.getMonth() === 10 && BOOKED.has(date.getDate());
const stay = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long" });
const money = new Intl.NumberFormat("tr-TR", TRY);

type Result = { tone: "success"; title: string; description: string } | { tone: "danger"; title: string; description: string };

function nights(range: DateRange | null) {
  if (!range?.end) return 0;
  return Math.round((range.end.getTime() - range.start.getTime()) / 86_400_000);
}

export function ReservationRequestPage({ initial }: { initial?: { range: DateRange; tags: string[] } }) {
  const [range, setRange] = useState<DateRange | null>(initial?.range ?? null);
  const [guests, setGuests] = useState<number | null>(2);
  const [arrival, setArrival] = useState<string | null>("15:00");
  const [budget, setBudget] = useState<number | number[]>([2500, 5500]);
  const [tags, setTags] = useState<string[]>(initial?.tags ?? ["Sessiz Oda"]);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [note, setNote] = useState("");
  /* What "Vazgeç" threw away, kept so it can be brought back. */
  const [cleared, setCleared] = useState<null | { range: DateRange | null; guests: number | null; arrival: string | null; budget: number | number[]; tags: string[]; code: string; note: string }>(null);

  function clear() {
    setCleared({ range, guests, arrival, budget, tags, code, note });
    setRange(null);
    setGuests(2);
    setArrival("15:00");
    setBudget([2500, 5500]);
    setTags([]);
    setCode("");
    setNote("");
    setResult(null);
  }

  function restore() {
    if (!cleared) return;
    setRange(cleared.range);
    setGuests(cleared.guests);
    setArrival(cleared.arrival);
    setBudget(cleared.budget);
    setTags(cleared.tags);
    setCode(cleared.code);
    setNote(cleared.note);
    setCleared(null);
  }

  const count = nights(range);
  const [low, high] = Array.isArray(budget) ? budget : [budget, budget];

  const sent = result?.tone === "success";

  function startOver() {
    clear();
    setCleared(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sent) return;
    setCleared(null);
    if (!range?.end) {
      setResult({ tone: "danger", title: "Çıkış Tarihi Eksik", description: "Takvimde giriş ve çıkış gününü seç." });
      return;
    }
    if (code.length < 6) {
      setResult({ tone: "danger", title: "Doğrulama Kodu Eksik", description: "Telefonuna gelen 6 haneli kodu gir." });
      return;
    }
    setResult({
      tone: "success",
      title: "Rezervasyon Talebin Alındı",
      description: `${stay.formatRange(range.start, range.end)}, ${count} gece, ${guests ?? 1} misafir, giriş ${arrival?.replace(":", ".") ?? "belirtilmedi"}. Otel 2 saat içinde onaylayacak.`,
    });
  }

  return (
    <Screen>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <form onSubmit={submit} noValidate aria-labelledby="rez-baslik" className="grid grid-cols-1 gap-6">
          <header className="grid gap-1">
            <p className="text-small font-semibold text-muted">Kaş · Limanağzı Butik Otel</p>
            <h1 id="rez-baslik" className="text-heading font-semibold text-strong">
              Rezervasyon Talebi
            </h1>
            <p className="text-base text-body">Tarihleri seç, tercihlerini yaz; otel müsaitliği onaylayınca ödeme bağlantısı gelir.</p>
          </header>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_25rem]">
            <section aria-labelledby="rez-tarih" className="grid gap-4 rounded-lg bg-overlay p-4 shadow-raised max-[22rem]:px-2 sm:gap-x-6 sm:p-5 sm:max-lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
              <h2 id="rez-tarih" className="px-1 text-small font-semibold text-strong sm:max-lg:col-span-2 xl:col-span-2">
                Konaklama
              </h2>
              <div>
                <DateCalendar
                  mode="range"
                  label="Konaklama"
                  value={range}
                  onValueChange={setRange}
                  defaultMonth={NOV(1)}
                  min={NOV(4)}
                  isDateDisabled={isBooked}
                />
              </div>
              {/* `[&>div]:min-w-0`: number-field kökü dar kolonda taşıyor (snippet hatası, raporlandı). */}
              <div className="flex flex-col gap-4 px-1">
                <NumberField label="Misafir Sayısı" value={guests} onValueChange={setGuests} min={1} max={6} hint="2 yaş altı çocuklar sayıya dahil değildir." name="misafir" className="[&>div]:min-w-0" />
                <TimeField label="Tahmini Giriş Saati" value={arrival} onValueChange={setArrival} minuteStep={15} hint="Resepsiyon 24 saat açık." name="giris-saati" />
                <dl className="mt-auto grid grid-cols-3 gap-2">
                  {[
                    ["Giriş", range ? stay.format(range.start) : "Seç"],
                    ["Çıkış", range?.end ? stay.format(range.end) : "Seç"],
                    ["Gece", range?.end ? String(count) : "0"],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-surface px-2.5 py-2.5">
                      <dt className="text-small text-muted">{k}</dt>
                      <dd className="mt-0.5 truncate text-base font-semibold text-strong tabular-nums">{v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-small text-muted" aria-live="polite">
                  {range?.end
                    ? `${stay.formatRange(range.start, range.end)} · ${count} gece`
                    : range
                      ? `Giriş ${stay.format(range.start)}; çıkış gününü seç`
                      : "Üstü çizili geceler dolu."}
                </p>
              </div>
            </section>

            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-6">
              <RoomSummary
                tags={tags}
                onTags={setTags}
                guests={guests ?? 1}
                hour={Number((arrival ?? "15:00").slice(0, 2))}
                nights={count}
                budget={[low, high]}
                sent={sent}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 rounded-lg bg-overlay p-5 shadow-raised lg:col-start-1">
              <Slider
                label="Gecelik Bütçe"
                value={budget}
                onValueChange={setBudget}
                min={1000}
                max={9000}
                step={250}
                minStepsBetweenValues={2}
                marks={[1000, 3000, 5000, 7000, 9000]}
                showMarkLabels
                format={TRY}
                thumbLabels={["En Düşük Bütçe", "En Yüksek Bütçe"]}
                hint={count ? `${count} gece için ${money.format(low * count)} – ${money.format(high * count)}` : "Oda önerileri bu aralığa göre sıralanır."}
                name="butce"
              />

              <Divider tone="soft" decorative />

              <TagInput
                label="Oda Tercihleri"
                value={tags}
                onValueChange={setTags}
                suggestions={STAY_TAGS}
                maxTags={5}
                hint="Listede olmayanı da yazabilirsin; en fazla 5 tercih."
                name="tercih"
              />

              <Textarea
                label="Otele Not"
                maxLength={280}
                minRows={3}
                placeholder="Kutlama, alerji, geç giriş gibi bilgiler"
                name="not"
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />

              <Divider label="Telefon Doğrulama" align="start" tone="soft" />

              <InputOTP
                label="Doğrulama Kodu"
                value={code}
                onValueChange={setCode}
                hint="0532 *** ** 47 numarasına gönderdik."
                name="kod"
              />

              {result ? (
                <BannerAlert announce tone={result.tone} title={result.title} description={result.description} onDismiss={sent ? undefined : () => setResult(null)} />
              ) : null}

              {cleared ? (
                <BannerAlert
                  announce
                  tone="info"
                  title="Talep Temizlendi"
                  description="Tarihler ve tercihler silindi."
                  actions={
                    <Button type="button" size="sm" variant="secondary" onClick={restore}>
                      Geri Al
                    </Button>
                  }
                  onDismiss={() => setCleared(null)}
                />
              ) : null}

              <div className="flex flex-wrap items-center justify-end gap-3">
                {sent ? (
                  <Button key="new" type="button" variant="secondary" onClick={startOver}>
                    Yeni Talep
                  </Button>
                ) : (
                  <>
                    <Button type="button" variant="ghost" onClick={clear}>
                      Vazgeç
                    </Button>
                    <Button type="submit" variant="brand">
                      Talebi Gönder
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </form>
      </main>
    </Screen>
  );
}
