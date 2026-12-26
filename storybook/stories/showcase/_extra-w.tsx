"use client";

import { useEffect, useRef, useState } from "react";
import { AttachmentTray, type AttachmentItem } from "@/components/ui/attachment-tray";
import { ContextMeter } from "@/components/ui/context-meter";
import { GenerationFrame } from "@/components/ui/generation-frame";
import { SearchTrail, type SearchStep } from "@/components/ui/search-trail";
import { UsageLimits } from "@/components/ui/usage-limits";
import { DELAYED, TODAY, WORKSPACE } from "./_data";
import { Well, WellTitle } from "./_ui";

/**
 * Pusula: Ajan Panosu turu (15 Aralık 2026).
 *   - Asistan: siparişleri incelerken nerelere baktığı (`SearchTrail`), yazma
 *     kutusunun üstünde ek şeridi (`useAttachments` + `AttachmentTray`), görsel
 *     istendiğinde üretim çerçevesi (`ImageAnswer`).
 *   - Ayarlar: asistanın plan limitleri (`UsageWell`).
 * Veriler ÖRNEK; alan adları uydurma.
 */

const trail = (open: number): readonly SearchStep[] => [
  { id: "t", where: "Talepler", query: "çözülmemiş", count: open, unit: "talep", status: "done" },
  { id: "s", where: "Siparişler", query: "teslim tarihi geçmiş, son 8 gün", count: DELAYED.length, unit: "sipariş", status: "done" },
  {
    id: "k",
    where: "Kargo",
    query: "aktarma merkezinde bekleyen gönderiler",
    count: DELAYED.length,
    unit: "kayıt",
    status: "done",
    sources: [
      { title: "Çiğli Aktarma Durumu", domain: "takip.ornekkargo.example" },
      { title: "Denizli Şube Duyurusu", domain: "duyuru.ornekkargo.example" },
      { title: "Dağıtım Planı", domain: "dagitim.yolcuk.example" },
    ],
  },
];

/** Asistanın ilk yanıtında, plandan önce: nerelere baktı. Plan bitene dek son satır sürer. */
export function OrderResearch({ done, open }: { done: boolean; open: number }) {
  const TRAIL = trail(open);
  const [t0] = useState(() => Date.now());
  const steps: SearchStep[] = done
    ? [...TRAIL]
    : [...TRAIL.slice(0, 2), { ...TRAIL[2], status: "running", count: undefined, sources: undefined }];
  return <SearchTrail steps={steps} status={done ? "done" : "running"} startedAt={done ? undefined : t0} elapsed={done ? 9.4 : undefined} />;
}

const SAMPLE_FILES = ["kargo-listesi.csv", "iade-tutanagi.pdf", "otel-ege-siparis.xlsx", "notlar.md"];

/** Yazma kutusunun ekleri: "+" bir örnek dosya ekler, yükleme kendiliğinden ilerler. */
export function useAttachments() {
  const [items, setItems] = useState<AttachmentItem[]>([]);
  const count = useRef(0);

  useEffect(() => {
    if (!items.some((i) => i.progress !== undefined && i.progress < 100)) return;
    const t = window.setTimeout(
      () => setItems((list) => list.map((i) => (i.progress !== undefined && i.progress < 100 ? { ...i, progress: Math.min(100, i.progress + 17) } : i))),
      260,
    );
    return () => window.clearTimeout(t);
  }, [items]);

  return {
    tray: items.length ? <AttachmentTray items={items} onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))} /> : null,
    add: () => {
      const name = SAMPLE_FILES[count.current % SAMPLE_FILES.length];
      count.current += 1;
      setItems((l) => [...l, { id: `ek-${count.current}`, name, kind: "file", progress: 0 }]);
    },
    clear: () => setItems([]),
  };
}

// token-ok: örnek görselin içindeki illüstrasyon renkleri (veri, arayüz rengi değil)
/** Örnek görsel: SVG veri adresi (dış kaynak yok); renk görselin içeriği. */
const POSTER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d6b8"/><stop offset="1" stop-color="#e98a6b"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="290" cy="110" r="42" fill="#fff4e0"/><path d="M0 230 Q100 190 200 225 T400 215 V300 H0Z" fill="#3f6f7d"/><path d="M0 260 Q120 235 230 258 T400 250 V300 H0Z" fill="#2b4d5a"/><rect x="70" y="150" width="120" height="70" rx="6" fill="#fbf7f1"/><rect x="82" y="164" width="96" height="10" rx="3" fill="#d9cbbb"/><rect x="82" y="182" width="70" height="10" rx="3" fill="#d9cbbb"/></svg>`,
  );

/** Görsel istendiğinde asistanın yanıtı: önce çerçeve, sonra görsel. */
export function ImageAnswer() {
  const [status, setStatus] = useState<"generating" | "done">("generating");
  useEffect(() => {
    const t = window.setTimeout(() => setStatus("done"), 4200);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="grid max-w-sm gap-2">
      <p>{status === "done" ? "Kargo bilgilendirme e-postası için kapak görseli hazır." : "Kapak görseli hazırlanıyor."}</p>
      <GenerationFrame status={status} src={POSTER} eta={4} ratio="4/3" alt="Kıyıda bekleyen kargo kolisi, gün batımı tonlarında çizim" />
    </div>
  );
}

const HOUR = 3600_000;

/** Ayarlar: asistanın plan limitleri ve son sohbetin bağlamı, yan yana (iki sütun, boşluk kalmasın). */
export function UsageWell() {
  // Uygulamanın "şimdi"si: sıfırlanma günleri öteki ekranlardaki tarihle aynı takvimden.
  const now = TODAY.getTime();
  return (
    <Well labelledBy="ayar-asistan-limit" className="lg:col-span-2">
      <WellTitle id="ayar-asistan-limit" hint="Asistan saatlik ve haftalık pencerelerle çalışır; dolan pencere sıfırlanınca yeniden açılır.">
        Asistan Kullanımı
      </WellTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <UsageLimits
          plan={WORKSPACE.plan}
          now={now}
          className="h-full max-w-none"
          windows={[
            { label: "5 Saatlik Limit", used: 0.38, resetsAt: now + 2 * HOUR + 46 * 60_000 },
            { label: "Günlük · Araç Çağrıları", used: 0.21, resetsAt: now + 13 * HOUR + 46 * 60_000 },
            { label: "Haftalık · Bütün Modeller", used: 0.83, resetsAt: now + 4 * 24 * HOUR },
            { label: "Haftalık · Görsel Üretimi", used: 0.05, resetsAt: now + 4 * 24 * HOUR },
          ]}
        />
        {/* Döküm kartı doldurur (bileşenin kendi 18rem genişliği dar kullanım için). */}
          <ContextMeter
            label="Son Sohbetin Bağlamı"
            className="block w-full [&_[id$=-panel]]:w-full"
            max={200000}
            defaultOpen
            parts={[
              { label: "Sistem", tokens: 4200 },
              { label: "Mesajlar", tokens: 52800 },
              { label: "Araç Sonuçları", tokens: 31400 },
              { label: "Dosyalar", tokens: 9600 },
            ]}
          />
      </div>
    </Well>
  );
}
