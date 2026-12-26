"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { ApiKeyList, type ApiKey } from "@/components/ui/api-key-list";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import { DeliveryLog, type Delivery } from "@/components/ui/delivery-log";
import { InlineConfirm } from "@/components/ui/inline-confirm";
import { MentionTextarea, type MentionPerson } from "@/components/ui/mention-textarea";
import { MoneyField } from "@/components/ui/money-field";
import { PhoneField } from "@/components/ui/phone-field";
import { SessionList, type Session } from "@/components/ui/session-list";
import { BRAND, TEAM } from "./_data";
import { Cell } from "./_ui";
import { sampleKey } from "../_lib/sampleKey";

/**
 * Boşluk Turu kuyuları (24 Aralık 2026): telefon ve tutar alanı, anma, yorum
 * dizisi, yerinde onay, API anahtarları, açık oturumlar, teslimat kaydı. Kıyı Kahve kurgusu; numara ve anahtar ÖRNEK.
 */

const PEOPLE: readonly MentionPerson[] = TEAM.map((t) => ({ id: t.name, name: t.name, hint: t.role }));
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Alan gri kuyuda çıplak durmaz: kullanıldığı küçük formun içinde görünür. */
const FORM = "grid gap-4 rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line-soft sm:p-5";

export function PhoneFieldCell() {
  const [ready, setReady] = useState(true);
  return (
    <Cell file="phone-field" name="Telefon Alanı" note="Yazdıkça gruplar, imleci korur; eksik haneyi alandan çıkınca söyler." align="stretch">
      <div className={FORM}>
        <PhoneField label="Teslimat Telefonu" hint="Kurye bu numarayı arar." defaultValue="+905550100012" onValueChange={(next) => setReady(next.complete)} />
        <button type="button" disabled={!ready} className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-cta px-4 text-base font-semibold text-on-brand transition-[scale,opacity] duration-150 enabled:active:scale-[0.98] disabled:opacity-50">
          Kod Gönder
        </button>
      </div>
    </Cell>
  );
}

export function MoneyFieldCell() {
  const [amount, setAmount] = useState<number | null>(25000);
  return (
    <Cell file="money-field" name="Tutar Alanı" note="Binlik ayraç yazarken girer; dışarı sayı çıkar, sınır sözle söylenir." align="stretch">
      <div className={FORM}>
        <MoneyField label="Aylık Alım Bütçesi" size="lg" value={amount} onValueChange={setAmount} max={250000} presets={[10000, 25000, 50000]} />
      </div>
    </Cell>
  );
}

export function MentionTextareaCell() {
  const [text, setText] = useState("Yeni lot geldi, @Kerem Arıkan tadımı yarın yapalım mı?");
  return (
    <Cell file="mention-textarea" name="Anmalı Metin Alanı" note="“@” yazınca kişi önerir; değer düz metin, Backspace adı bütün siler." align="stretch">
      <div className={FORM}>
        <MentionTextarea label="Kavurma Notu" people={PEOPLE} value={text} onValueChange={setText} />
      </div>
    </Cell>
  );
}

export function InlineConfirmCell() {
  const [items, setItems] = useState(["Gece Harmanı", "Sabah Harmanı"]);
  return (
    <Cell file="inline-confirm" name="Yerinde Onay" note="Buton yerinde soruya döner; odak Vazgeç'te, çift tık onay sayılmaz." align="stretch">
      {items.length ? (
        <ul className="grid gap-2">
          {items.map((item) => (
            <li key={item} className="flex min-h-14 flex-wrap items-center justify-between gap-2 rounded-xl bg-overlay p-1.5 pl-4 shadow-raised ring-1 ring-line-soft">
              <span className="min-w-0 text-base font-medium text-strong">{item}</span>
              <InlineConfirm icon={Trash2} label={`${item} taslağını sil`} question="Silinsin mi?" confirmLabel="Sil" doneLabel="Silindi" onConfirm={async () => { await wait(350); setItems((all) => all.filter((x) => x !== item)); }}>
                Sil
              </InlineConfirm>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-center gap-2">
          <p className="text-base text-body">Taslak kalmadı.</p>
          <button type="button" onClick={() => setItems(["Gece Harmanı", "Sabah Harmanı"])} className="inline-flex min-h-11 items-center rounded-md bg-overlay px-4 text-small font-semibold text-strong shadow-raised pointer-fine:min-h-9">
            Taslakları Geri Getir
          </button>
        </div>
      )}
    </Cell>
  );
}

const COMMENTS: readonly ThreadComment[] = [
  {
    id: "y1",
    author: { name: TEAM[4].name },
    time: "2 saat önce",
    body: "Alt satır kesimde kayboluyor. @Onur Tekin bıçak payını kontrol eder misin?",
    replies: [{ id: "y2", author: { name: TEAM[3].name }, time: "1 saat önce", body: "Pay 3 mm olmalı, düzeltilmiş örnek yarın elimizde." }],
  },
];

export function CommentThreadCell() {
  const [comments, setComments] = useState(COMMENTS);
  const [resolved, setResolved] = useState(false);
  return (
    <Cell file="comment-thread" name="Yorum Dizisi" note="Bir şeye bağlı tartışma: tek kat yanıt, anma, “Çözüldü” deyince katlanır." span={3} align="stretch">
      <CommentThread
        title="Gece Harmanı Etiketi"
        people={PEOPLE}
        comments={comments}
        resolved={resolved}
        onResolvedChange={setResolved}
        onSend={async (body, { replyTo }) => {
          await wait(300);
          const next: ThreadComment = { id: `y${Date.now()}`, author: { name: TEAM[0].name }, time: "şimdi", body };
          setComments((all) => (replyTo ? all.map((c) => (c.id === replyTo ? { ...c, replies: [...(c.replies ?? []), next] } : c)) : [...all, next]));
        }}
      />
    </Cell>
  );
}

const KEYS: readonly ApiKey[] = [
  { id: "k1", name: "Web Mağaza", prefix: "kiyi_canli", lastFour: "7KQ2", env: "live", scopes: ["Stok Oku", "Sipariş Yaz"], lastUsed: "2 dk önce", idleDays: 0, created: "Deniz, 4 Mart 2026", requests: Array.from({ length: 30 }, (_, i) => 900 + ((i * 137) % 420) + i * 14) },
  { id: "k2", name: "Muhasebe Aktarımı", prefix: "kiyi_canli", lastFour: "M4TD", env: "live", scopes: ["Fatura Oku"], lastUsed: "dün 18.20", idleDays: 1, created: "Barış, 12 Mayıs 2026", requests: Array.from({ length: 30 }, (_, i) => (i % 7 < 5 ? 60 + ((i * 31) % 40) : 4)) },
  { id: "k3", name: "Eski Kasa Uygulaması", prefix: "kiyi_deneme", lastFour: "91AB", env: "test", scopes: ["Stok Oku"], idleDays: 134, created: "Onur, 2 Ocak 2026" },
];

export function ApiKeyListCell() {
  const [keys, setKeys] = useState(KEYS);
  const [fresh, setFresh] = useState<{ name: string; secret: string } | null>(null);
  return (
    <Cell file="api-key-list" name="API Anahtarları" note={`${BRAND.name}'nin verdiği anahtarlar: tamamı bir kez görünür, unutulan kendini söyler.`} span={3} align="stretch">
      <ApiKeyList
        keys={keys}
        fresh={fresh}
        onCreate={() => setFresh({ name: "Yeni", secret: sampleKey("kiyi_deneme", "4F2C") })}
        onFreshDone={() => {
          setFresh(null);
          setKeys((all) => (all.some((k) => k.id === "k4") ? all : [{ id: "k4", name: "Yeni Anahtar", prefix: "kiyi_deneme", lastFour: "4F2C", env: "test", created: "Deniz, bugün" }, ...all]));
        }}
        onRevoke={async (id) => {
          await wait(350);
          setKeys((all) => all.filter((k) => k.id !== id));
        }}
      />
    </Cell>
  );
}

const SESSIONS: readonly Session[] = [
  { id: "o1", device: "MacBook Air", kind: "computer", client: "Safari", place: "İzmir", lastSeen: "Şimdi açık", current: true },
  { id: "o2", device: "iPhone", kind: "phone", client: "Kasa Uygulaması", place: "İzmir", lastSeen: "12 dk önce" },
  { id: "o3", device: "Windows Bilgisayar", kind: "computer", client: "Chrome", place: "Ankara", lastSeen: "dün 23.48", unusual: true },
];

export function SessionListCell() {
  const [sessions, setSessions] = useState(SESSIONS);
  return (
    <Cell file="session-list" name="Açık Oturumlar" note="Hesaba girilmiş cihazlar: bu cihaz üstte, tanınmayan yer işaretli, yerinde kapanır." span={3} align="stretch">
      <SessionList
        sessions={sessions}
        onEnd={async (id) => {
          await wait(350);
          setSessions((all) => all.filter((x) => x.id !== id));
        }}
        onEndOthers={async () => {
          await wait(350);
          setSessions((all) => all.filter((x) => x.current));
        }}
      />
    </Cell>
  );
}

const DELIVERIES: readonly Delivery[] = [
  { id: "d1", status: 200, event: "siparis.olustu", duration: "142 ms", time: "14.31" },
  { id: "d2", status: 500, event: "stok.azaldi", duration: "3,1 sn", time: "14.08" },
  { id: "d3", status: 200, event: "siparis.kargoda", duration: "118 ms", time: "13.52" },
];
const HOURS = Array.from({ length: 24 }, (_, i) => ({ ok: i < 7 ? 1 + (i % 3) : 9 + ((i * 7) % 13), failed: i === 11 ? 2 : i === 22 ? 1 : 0 }));

export function DeliveryLogCell() {
  const [list, setList] = useState(DELIVERIES);
  return (
    <Cell file="delivery-log" name="Teslimat Kaydı" note="Giden olay ulaştı mı: saatlik trafik, durum kodu ve düşeni yeniden gönderme." span={3} align="stretch">
      <DeliveryLog
        title="Sipariş Webhook'u"
        target="kasa.ornek.example/olaylar"
        hours={HOURS}
        deliveries={list}
        onRetry={async (id) => {
          await wait(600);
          setList((all) => all.map((d) => (d.id === id ? { ...d, status: 200, duration: "164 ms", time: "şimdi" } : d)));
        }}
      />
    </Cell>
  );
}
