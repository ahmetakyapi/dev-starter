"use client";

import { useEffect, useState } from "react";
import { AttachmentTray, type AttachmentItem } from "@/components/ui/attachment-tray";
import { ChatComposer } from "@/components/ui/chat-composer";
import { GenerationFrame } from "@/components/ui/generation-frame";
import { SearchTrail } from "@/components/ui/search-trail";
import { UsageLimits } from "@/components/ui/usage-limits";
import { TODAY } from "./_data";
import { Cell } from "./_ui";

/**
 * Ajan Panosu turunun kuyuları (15 Aralık 2026): arama izi, kullanım
 * limitleri, ek şeridi (çalışan yazma kutusunda), üretim çerçevesi. Kıyı Kahve
 * kurgusu; sayılar ve alan adları ÖRNEK.
 */

const HOUR = 3600_000;

function ComposerWithFiles() {
  const [items, setItems] = useState<AttachmentItem[]>([
    { id: "a", name: "lot.pdf", kind: "file" },
    { id: "b", name: "plan.xlsx", kind: "file", progress: 20 },
  ]);
  useEffect(() => {
    const t = window.setInterval(
      () => setItems((l) => l.map((i) => (i.progress !== undefined && i.progress < 100 ? { ...i, progress: Math.min(100, i.progress + 10) } : i))),
      400,
    );
    return () => window.clearInterval(t);
  }, []);
  return (
    <ChatComposer
      onSend={() => undefined}
      model="Hızlı"
      busy
      onAttach={() => setItems((l) => [...l, { id: `n${l.length}`, name: "notlar.md", kind: "file", progress: 0 }])}
      attachments={<AttachmentTray items={items} onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))} />}
      placeholder="Kış harmanı için etiket metni yaz"
      className="w-full"
    />
  );
}

function FrameLoop() {
  const [status, setStatus] = useState<"generating" | "done">("generating");
  useEffect(() => {
    const t = window.setTimeout(() => setStatus((s) => (s === "generating" ? "done" : "generating")), status === "generating" ? 4000 : 5000);
    return () => window.clearTimeout(t);
  }, [status]);
  return (
    <div className="mx-auto grid w-full max-w-64 gap-2">
      <GenerationFrame status={status} eta={4} ratio="4/5" alt="Kahve çekirdekleri, sıcak tonlarda çizim" src={BEANS} />
      <button
        type="button"
        onClick={() => setStatus("generating")}
        className="inline-flex min-h-11 items-center justify-self-center text-small font-medium text-primary-ink underline underline-offset-4"
      >
        Çizimi Yeniden Üret
      </button>
    </div>
  );
}

// token-ok: örnek görselin içindeki illüstrasyon renkleri (veri)
const BEANS =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400"><rect width="320" height="400" fill="#efe1cf"/><g fill="#6b3f26"><ellipse cx="110" cy="150" rx="46" ry="62" transform="rotate(-24 110 150)"/><ellipse cx="210" cy="230" rx="46" ry="62" transform="rotate(18 210 230)"/><ellipse cx="120" cy="300" rx="40" ry="54" transform="rotate(-8 120 300)"/></g><g stroke="#efe1cf" stroke-width="6" fill="none" stroke-linecap="round"><path d="M96 106 Q120 150 104 196"/><path d="M222 184 Q200 230 214 278"/><path d="M114 260 Q132 300 118 342"/></g></svg>`,
  );

export function SearchTrailCell() {
  return (
    <Cell file="search-trail" name="Arama İzi" note="Ajan nerelere baktı: sorgular, sonuç sayısı, kaynakların site işaretleri." align="stretch" span={3}>
      <SearchTrail
        status="done"
        elapsed={7.6}
        steps={[
          { id: "1", where: "Web", query: "kış harmanı tadım notları", count: 5, status: "done", sources: [
            { title: "Kavurma Derecesi Rehberi", domain: "kavurma.ornek.example" },
            { title: "Tadım Çarkı", domain: "tadim.ornek.example" },
            { title: "Etiket Yazımı", domain: "etiket.ornek.example" },
          ] },
          { id: "2", where: "Forum", query: "kakule ve portakal kabuğu dengesi", count: 12, unit: "gönderi", status: "done" },
          { id: "3", kind: "read", query: "Kıyı Kahve geçen yılın etiket metni", status: "done" },
        ]}
      />
    </Cell>
  );
}

export function UsageLimitsCell() {
  const now = TODAY.getTime();
  return (
    <Cell file="usage-limits" name="Kullanım Limitleri" note="Planın 5 saatlik ve haftalık pencereleri: yüzde, çubuk, sıfırlanma." span={3}>
      <UsageLimits
        plan="Ekip"
        className="max-w-none"
        now={now}
        windows={[
          { label: "5 Saatlik Limit", used: 0.38, resetsAt: now + 2 * HOUR + 46 * 60_000 },
          { label: "Haftalık · Bütün Modeller", used: 0.86, resetsAt: now + 3 * 24 * HOUR },
          { label: "Haftalık · Görsel Üretimi", used: 1, resetsAt: now + 3 * 24 * HOUR },
        ]}
      />
    </Cell>
  );
}

export function AttachmentTrayCell() {
  return (
    <Cell file="attachment-tray" name="Dosya Ekleri" note="Yazma kutusunun üstünde: yüklenirken halka çizilir, bitince kaldır belirir." span={3}>
      <ComposerWithFiles />
    </Cell>
  );
}

export function GenerationFrameCell() {
  return (
    <Cell file="generation-frame" name="Üretim Çerçevesi" note="Nokta ızgarasında dalga ve geri sayım; görsel ortadan açılır." span={3}>
      <FrameLoop />
    </Cell>
  );
}
