"use client";

import { useState } from "react";
import { ApiKeyList, type ApiKey } from "@/components/ui/api-key-list";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import { InlineConfirm } from "@/components/ui/inline-confirm";
import { MentionTextarea, type MentionPerson } from "@/components/ui/mention-textarea";
import { MoneyField } from "@/components/ui/money-field";
import { PhoneField } from "@/components/ui/phone-field";
import { BRAND, TEAM } from "./_data";
import { Cell } from "./_ui";
import { sampleKey } from "../_lib/sampleKey";

/**
 * Boşluk Turu kuyuları (24 Aralık 2026): telefon ve tutar alanı, anma, yorum
 * dizisi, yerinde onay, API anahtarları. Kıyı Kahve kurgusu; numara ve anahtar ÖRNEK.
 */

const PEOPLE: readonly MentionPerson[] = TEAM.map((t) => ({ id: t.name, name: t.name, hint: t.role }));
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function PhoneFieldCell() {
  return (
    <Cell file="phone-field" name="Telefon Alanı" note="Yazdıkça gruplar, imleci korur; eksik haneyi alandan çıkınca söyler." align="stretch">
      <PhoneField label="Teslimat Telefonu" hint="Kurye bu numarayı arar." />
    </Cell>
  );
}

export function MoneyFieldCell() {
  const [amount, setAmount] = useState<number | null>(25000);
  return (
    <Cell file="money-field" name="Tutar Alanı" note="Binlik ayraç yazarken girer; dışarı sayı çıkar, sınır sözle söylenir." align="stretch">
      <MoneyField label="Aylık Alım Bütçesi" value={amount} onValueChange={setAmount} max={250000} presets={[10000, 25000, 50000]} />
    </Cell>
  );
}

export function MentionTextareaCell() {
  const [text, setText] = useState("Yeni lot geldi, @Kerem Arıkan tadımı yarın yapalım mı?");
  return (
    <Cell file="mention-textarea" name="Anmalı Metin Alanı" note="“@” yazınca kişi önerir; değer düz metin, Backspace adı bütün siler." align="stretch">
      <MentionTextarea label="Kavurma Notu" people={PEOPLE} value={text} onValueChange={setText} />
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
            <li key={item} className="flex min-h-13 items-center justify-between gap-2 rounded-lg bg-overlay py-1 pr-1.5 pl-3 shadow-raised">
              <span className="min-w-0 text-base text-strong">{item}</span>
              <InlineConfirm label={`${item} taslağını sil`} question="Silinsin mi?" confirmLabel="Sil" doneLabel="Silindi" onConfirm={async () => { await wait(350); setItems((all) => all.filter((x) => x !== item)); }}>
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
  { id: "k1", name: "Web Mağaza", prefix: "kiyi_canli", lastFour: "7KQ2", env: "live", scopes: ["Stok Oku", "Sipariş Yaz"], lastUsed: "2 dk önce", idleDays: 0, created: "Deniz, 4 Mart 2026" },
  { id: "k2", name: "Muhasebe Aktarımı", prefix: "kiyi_canli", lastFour: "M4TD", env: "live", scopes: ["Fatura Oku"], lastUsed: "dün 18.20", idleDays: 1, created: "Barış, 12 Mayıs 2026" },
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
