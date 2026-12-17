"use client";

import { useState } from "react";
import { Archive, ArrowRight, Pin, Trash2 } from "lucide-react";
import { burst, ClickBurst } from "@/components/ui/burst";
import { CandlestickChart } from "@/components/ui/candlestick-chart";
import { Citations, CitationList, Cite } from "@/components/ui/citations";
import { ContextMeter } from "@/components/ui/context-meter";
import { FeedbackWidget } from "@/components/ui/feedback-widget";
import { FileDiff, parsePatch } from "@/components/ui/file-diff";
import { LikeButton } from "@/components/ui/like-button";
import { Magnetic } from "@/components/ui/magnetic";
import { MultiSelect } from "@/components/ui/multi-select";
import { SlideConfirm } from "@/components/ui/slide-confirm";
import { SortableList } from "@/components/ui/sortable-list";
import { StatefulButton } from "@/components/ui/stateful-button";
import { SwipeList, SwipeRow } from "@/components/ui/swipe-row";
import { TiltCard } from "@/components/ui/tilt-card";
import { TreemapChart } from "@/components/ui/treemap-chart";
import { UptimeBar, type UptimeDay } from "@/components/ui/uptime-bar";
import { VoiceNote, VoiceNotePlayer } from "@/components/ui/voice-note";
import { WheelPicker, WheelPickerGroup } from "@/components/ui/wheel-picker";
import { Cell } from "./_ui";

/**
 * Canlı Karo turunun kuyuları (5 Aralık 2026): her kuyu bileşenin kendisi ve
 * çalışır (sürüklenir, kaydırılır, basılır). Kıyı Kahve kurgusu; veri uydurma.
 */

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 90 günlük çalışma geçmişi: sabit tohumla, her çizimde aynı. */
function uptimeDays(seed: number): UptimeDay[] {
  const start = Date.UTC(2026, 8, 7);
  return Array.from({ length: 90 }, (_, i) => {
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    const r = (seed * (i + 7) * 9301 + 49297) % 233280;
    if (r % 41 === 0) return { date, status: "down" as const, downtimeMin: 4 + (r % 17) };
    if (r % 57 === 0) return { date, status: "maintenance" as const, downtimeMin: 30 };
    return { date, status: "up" as const };
  });
}

const CANDLES = [
  { date: "2026-11-24", open: 212.4, high: 215.1, low: 210.8, close: 214.6, volume: 3120 },
  { date: "2026-11-25", open: 214.6, high: 218.2, low: 213.9, close: 217.4, volume: 4010 },
  { date: "2026-11-26", open: 217.4, high: 219.0, low: 214.2, close: 215.1, volume: 3580 },
  { date: "2026-11-27", open: 215.1, high: 216.3, low: 209.7, close: 210.9, volume: 5260 },
  { date: "2026-11-28", open: 210.9, high: 213.8, low: 209.9, close: 213.2, volume: 2940 },
  { date: "2026-12-01", open: 213.2, high: 217.7, low: 212.6, close: 216.8, volume: 3770 },
  { date: "2026-12-02", open: 216.8, high: 220.4, low: 216.1, close: 219.5, volume: 4480 },
  { date: "2026-12-03", open: 219.5, high: 220.1, low: 215.3, close: 216.2, volume: 3910 },
  { date: "2026-12-04", open: 216.2, high: 218.9, low: 215.8, close: 218.1, volume: 3300 },
];

const HOURS = Array.from({ length: 10 }, (_, i) => {
  const v = String(i + 9).padStart(2, "0");
  return { value: v, label: v };
});
const MINUTES = ["00", "15", "30", "45"].map((m) => ({ value: m, label: m }));

const PATCH = `@@ -12,6 +12,7 @@
   const agirlik = toplamAgirlik(sepet);
   if (agirlik === 0) return 0;
-  if (sepet.toplam > 750) return 0;
+  const esik = sepet.uyelik === "kurumsal" ? 500 : 750;
+  if (sepet.toplam > esik) return 0;
   return tabanUcret + agirlik * kiloUcreti;
`;

function Picker() {
  const [hour, setHour] = useState("11");
  const [minute, setMinute] = useState("30");
  return (
    <WheelPickerGroup label="Teslim Saati" drum>
      <WheelPicker label="Saat" options={HOURS} value={hour} onValueChange={setHour} />
      <span aria-hidden className="text-lg font-semibold text-strong">
        :
      </span>
      <WheelPicker label="Dakika" options={MINUTES} value={minute} onValueChange={setMinute} />
    </WheelPickerGroup>
  );
}

function Inbox() {
  const [mails, setMails] = useState([
    { id: "1", subject: "Kavurma Takvimi Güncellendi", from: "Üretim · Elif" },
    { id: "2", subject: "Urla Bağ Evi Siparişi", from: "Satış · Mert" },
    { id: "3", subject: "Kasım Faturası Hazır", from: "Muhasebe · Deniz" },
  ]);
  const drop = (id: string) => setMails((list) => list.filter((m) => m.id !== id));
  return (
    <SwipeList label="Gelen Kutusu" className="w-full">
      {mails.map((mail) => (
        <SwipeRow
          key={mail.id}
          label={mail.subject}
          actions={[
            { key: "sil", label: "Sil", icon: <Trash2 />, tone: "danger", onAction: () => drop(mail.id) },
            { key: "arsiv", label: "Arşivle", icon: <Archive />, onAction: () => drop(mail.id) },
          ]}
          leadingActions={[{ key: "sabitle", label: "Sabitle", icon: <Pin />, tone: "primary", onAction: () => undefined }]}
        >
          <div className="py-2.5 pl-4">
            <p className="truncate text-base font-semibold text-strong">{mail.subject}</p>
            <p className="truncate text-small text-body">{mail.from}</p>
          </div>
        </SwipeRow>
      ))}
    </SwipeList>
  );
}

function Voice() {
  const [recording, setRecording] = useState(false);
  return (
    <div className="grid w-full gap-4">
      <div className="flex items-center gap-2 rounded-xl bg-overlay p-1.5 pl-4 shadow-raised ring-1 ring-line">
        {recording ? null : <span className="flex-1 text-base text-muted">Bir Mesaj Yaz</span>}
        <VoiceNote
          recording={recording}
          levels={recording ? [0.3, 0.6, 0.45, 0.8, 0.5, 0.35, 0.7] : []}
          onStart={() => setRecording(true)}
          onCancel={() => setRecording(false)}
          onSend={() => setRecording(false)}
        />
      </div>
      <VoiceNotePlayer label="Sesli Not, Elif" peaks={[0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3, 0.7, 0.5, 0.25, 0.6, 0.4]} durationSec={42} />
    </div>
  );
}

export function CanliKaroT() {
  return (
    <>
      <Cell file="sortable-list" name="Sürükle-Bırak Liste" note="Tutamaçtan sürükle ya da Boşluk ile tut, oklarla taşı; komşular yayla yer açar." span={2} align="stretch">
        <SortableList
          label="Pano Bölümleri"
          defaultItems={[
            { id: "ozet", label: "Haftalık Özet" },
            { id: "gecikenler", label: "Geciken Teslimatlar" },
            { id: "tahsilat", label: "Bekleyen Tahsilatlar" },
            { id: "ekip", label: "Ekip Yükü" },
          ]}
          undoable
        />
      </Cell>
      <Cell file="stateful-button" name="Durumlu Buton (Loading)" note="Bekliyor, yükleniyor, başarı ya da hata; genişlik yumuşak değişir." span={2}>
        <StatefulButton onAction={() => wait(900)} loadingLabel="Kaydediliyor" successLabel="Kaydedildi">
          Değişiklikleri Kaydet
        </StatefulButton>
      </Cell>
      <Cell file="slide-confirm" name="Kaydırarak Onayla" note="Sona kadar kaydırınca onaylar, erken bırakılırsa döner; klavyede ok tuşları." span={2} align="stretch">
        <div className="grid w-full content-center gap-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
            <p className="truncate text-base text-strong">Urla Bağ Evi · 18 Koli</p>
            <p className="text-base font-semibold text-strong tabular-nums">₺12.480</p>
          </div>
          <SlideConfirm label="Teslim Almak İçin Kaydır" confirmedLabel="Teslim Alındı" onConfirm={() => undefined} />
        </div>
      </Cell>
      <Cell file="wheel-picker" name="Tekerlek Seçici" note="Telefon tarzı sütun: yerel momentumla kayar, ortadaki satır seçili." span={2}>
        <Picker />
      </Cell>
      <Cell file="multi-select" name="Çoklu Seçim (Multi Select)" note="Aranır, gruplu; seçilenler kaldırılabilir çip, fazlası +N." span={2} align="stretch">
        <MultiSelect
          label="Teslimat Bölgeleri"
          defaultValue={["alsancak", "urla"]}
          options={[
            { value: "alsancak", label: "Alsancak", group: "Merkez" },
            { value: "bornova", label: "Bornova", group: "Merkez" },
            { value: "karsiyaka", label: "Karşıyaka", group: "Merkez" },
            { value: "urla", label: "Urla", group: "Yarımada" },
            { value: "cesme", label: "Çeşme", group: "Yarımada" },
          ]}
        />
      </Cell>
      <Cell file="swipe-row" name="Kaydırmalı Satır (Swipe)" note="Sola ya da sağa kaydırınca eylemler çıkar; klavyede Diğer Eylemler." span={2} align="stretch">
        <Inbox />
      </Cell>
      <Cell file="magnetic" name="Mıknatıs Efekti" note="Sayfanın tek asıl eylemi imlece birkaç piksel çekilir; dokunmatikte düz." span={2}>
        <Magnetic strength={6}>
          <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-cta px-5 text-base font-semibold text-on-brand shadow-cta">
            Ücretsiz Dene
            <ArrowRight aria-hidden className="size-4" />
          </button>
        </Magnetic>
      </Cell>
      <Cell file="tilt-card" name="Eğilen Kart (Tilt)" note="Vitrin kartı imleci izleyerek birkaç derece eğilir; parlama imlecin altında." span={2}>
        <TiltCard maxTilt={5} className="w-full max-w-64 rounded-xl bg-overlay p-6 shadow-raised">
          <p className="text-small font-semibold text-primary-ink">Ekip Planı</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-strong">₺490 / Ay</p>
          <p className="mt-2 text-small text-body">On kişiye kadar ortak pano.</p>
        </TiltCard>
      </Cell>
      <Cell file="burst" name="Konfeti" note="Yalnız gerçek başarı anında: hedefe ulaşınca konfeti, beğenide küçük serpinti." span={2}>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            className="inline-flex min-h-11 items-center rounded-md bg-cta px-4 text-base font-semibold text-on-brand shadow-cta"
            onClick={(e) => burst({ origin: e.currentTarget, count: 60 })}
          >
            Ayı Kapat
          </button>
          <ClickBurst>
            <LikeButton count={24} />
          </ClickBurst>
        </div>
      </Cell>
      <Cell file="feedback-widget" name="Geri Bildirim Kutusu" note="Köşedeki hap aynı yerden büyüyerek forma döner; teşekkür ya da yeniden dene." span={2}>
        <FeedbackWidget inline title="Pusula'yı Değerlendir" onSubmit={() => wait(700)} />
      </Cell>
      <Cell file="uptime-bar" name="Çalışma Süresi (Uptime)" note="Gün başına bir çubuk; kesinti ve bakım renk ve desenle ayrılır." span={4} align="stretch">
        <div className="grid w-full content-center gap-6">
          <UptimeBar name="Sipariş API" days={uptimeDays(3)} />
          <UptimeBar name="Ödeme Servisi" days={uptimeDays(11)} legend />
        </div>
      </Cell>
      <Cell file="candlestick-chart" name="Mum Grafiği (Candlestick)" note="Açılış, kapanış ve uç değer; hacim çubukları, son fiyat çizgisi, artı imleç." span={3} align="stretch">
        <CandlestickChart title="Çiğ Kahve Endeksi" unit="puan" volumeUnit="lot" data={CANDLES} className="w-full" />
      </Cell>
      <Cell file="treemap-chart" name="Karo Haritası (Treemap)" note="Bütünün parçaları alan olarak; küçük dilimler Diğer'de toplanır." span={3} align="stretch">
        <TreemapChart
          title="Satış Dağılımı"
          unit="₺"
          className="w-full"
          items={[
            { label: "Filtre Kahve", value: 184_000 },
            { label: "Espresso Çekirdek", value: 142_000 },
            { label: "Abonelik", value: 96_000 },
            { label: "Ekipman", value: 58_000 },
            { label: "Atölye", value: 31_000 },
            { label: "Hediye Kutusu", value: 18_000 },
            { label: "Kupa", value: 7_400 },
          ]}
        />
      </Cell>
      <Cell file="citations" name="Kaynakça (Citations)" note="Yanıt içinde üst simge; üzerine gelince önizleme, altta katlanır liste." span={3} align="stretch">
        <Citations
          sources={[
            { title: "Teslimat Süreleri", url: "https://yardim.example.com/teslimat", quote: "Hafta içi 14.00'e kadar verilen siparişler aynı gün yola çıkar." },
            { title: "İade Koşulları", url: "https://yardim.example.com/iade", quote: "Açılmamış paket on dört gün içinde iade edilir." },
          ]}
        >
          <p className="text-base text-strong">
            Öğleden önce verdiğin sipariş aynı gün yola çıkar<Cite n={1} />. Açılmamış paketi on dört gün içinde iade edebilirsin
            <Cite n={2} />.
          </p>
          <CitationList />
        </Citations>
      </Cell>
      <Cell file="context-meter" name="Bağlam Doluluğu" note="Sohbetin bağlam doluluğu; açınca döküm, sınıra yaklaşınca uyarı ve Özetle." span={3}>
        <ContextMeter
          max={200_000}
          onCompact={() => undefined}
          parts={[
            { label: "Sistem", tokens: 4_200 },
            { label: "Mesajlar", tokens: 61_800 },
            { label: "Araç Sonuçları", tokens: 38_400 },
            { label: "Dosyalar", tokens: 19_600 },
          ]}
        />
      </Cell>
      <Cell file="file-diff" name="Dosya Farkı (Diff)" note="Ajanın değişikliği: +/− işaretli satırlar, sayaçlar, katlanan bağlam." span={3} align="stretch">
        <FileDiff path="lib/kargo.ts" lines={parsePatch(PATCH)} className="w-full" />
      </Cell>
      <Cell file="voice-note" name="Sesli Not" note="Mikrofon kayıt çubuğuna açılır; kaydı uygulama yönetir. Altında oynatıcı." span={3} align="stretch">
        <Voice />
      </Cell>
    </>
  );
}
