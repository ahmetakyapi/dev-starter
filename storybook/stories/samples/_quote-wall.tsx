"use client";

import { useState, useSyncExternalStore } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/Button";

/**
 * Quote wall: cards keep their own height, columns are filled by text length
 * and the last card of each column stretches so the wall ends on one line.
 * The column count follows the viewport in script (not CSS columns) so the
 * reading order stays the visual order. People, companies and words are made up.
 */

export type Quote = { id: string; text: string; name: string; role: string; photo?: string };

const QUOTES: readonly Quote[] = [
  { id: "1", name: "Derya Aksoy", role: "Kuaför, Makas Atölyesi", text: "Telefonu saçın ortasında açmak zorunda kalmıyorum. Müşteri boş saati kendisi görüyor, ben akşam listeye bakıyorum." },
  { id: "2", name: "Onur Şahin", role: "Diş Hekimi", text: "Hatırlatma mesajı gittiğinden beri boş koltuk azaldı." },
  { id: "3", name: "Elif Yıldırım", role: "Pilates Eğitmeni", text: "Grup derslerinde kontenjan dolunca yedek listesi kendiliğinden işliyor. Biri iptal ettiğinde sıradaki kişiye haber gidiyor ve ben araya girmiyorum. Eskiden bunu bir deftere yazıyordum, çoğu zaman da unutuyordum." },
  { id: "4", name: "Kerem Doğan", role: "Veteriner", text: "Aşı tarihleri takvime kendiliğinden düşüyor. Sahibine ne zaman yazacağımı düşünmüyorum." },
  { id: "5", name: "Zeynep Arslan", role: "Psikolog", text: "Danışanlarım iptali gece de yapabiliyor, sabah güncel listeyle başlıyorum. Süslü değil sade bir şey arıyordum, bu öyle." },
  { id: "6", name: "Burak Çelik", role: "Oto Servisi Sahibi", text: "Liftin hangi saatte dolu olduğunu herkes aynı ekrandan görüyor." },
  { id: "7", name: "Selin Kaya", role: "Güzellik Salonu Yöneticisi", text: "Üç çalışanın takvimi tek sayfada. Yeni başlayan arkadaşa anlatmak on dakika sürdü, ilk gününde randevu aldı." },
  { id: "8", name: "Mert Özkan", role: "Fotoğrafçı", text: "Kapora bağlantısı eklenince son dakika vazgeçenler belirgin biçimde azaldı. Parayı konuşmak zorunda kalmamak da rahatlattı." },
  { id: "9", name: "Ayşe Nur Karahanoğlu Büyükdemir", role: "Özel Ders Koordinatörü, Kuzey Yakası Eğitim Danışmanlığı", text: "Veliler ders saatini kendileri değiştiriyor, öğretmenin onayı bana bildirim olarak geliyor." },
  { id: "10", name: "Tolga Aydın", role: "Berber", text: "Sırada bekleyen kalmadı." },
  { id: "11", name: "Gizem Polat", role: "Fizyoterapist", text: "Seans paketinden kaç hak kaldığını hem ben hem hasta görüyoruz. Ay sonunda hesap tartışması yaşamıyoruz." },
];

/** Cards shown before "Daha Fazla Göster", by column count. */
const FIRST = { 1: 5, 2: 8, 3: 9 } as const;
type Columns = keyof typeof FIRST;
const QUERIES = ["(min-width: 64rem)", "(min-width: 48rem)"] as const;

function subscribe(change: () => void) {
  const lists = QUERIES.map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", change));
  return () => lists.forEach((list) => list.removeEventListener("change", change));
}
const columnsNow = (): Columns => (window.matchMedia(QUERIES[0]).matches ? 3 : window.matchMedia(QUERIES[1]).matches ? 2 : 1);

/** Put each quote into the currently shortest column; 120 stands for the author row. */
function distribute(quotes: readonly Quote[], columns: number) {
  const out: Quote[][] = Array.from({ length: columns }, () => []);
  const height = new Array<number>(columns).fill(0);
  for (const quote of quotes) {
    const at = height.indexOf(Math.min(...height));
    out[at].push(quote);
    height[at] += quote.text.length + 120;
  }
  return out;
}

function Card({ quote }: { quote: Quote }) {
  return (
    <figure className="flex flex-col justify-between gap-5 rounded-xl bg-surface p-5 md:p-6 md:last:flex-1">
      <blockquote className="text-read text-strong">{quote.text}</blockquote>
      <figcaption className="flex items-center gap-3">
        <Avatar name={quote.name} src={quote.photo} size="md" />
        <span className="min-w-0">
          <span className="block text-base font-medium break-words text-strong">{quote.name}</span>
          <span className="block text-small break-words text-muted">{quote.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export function QuoteWall({ quotes = QUOTES }: { quotes?: readonly Quote[] }) {
  const columns = useSyncExternalStore(subscribe, columnsNow, () => 1 as Columns);
  const [all, setAll] = useState(false);
  const [started, setStarted] = useState(false);
  // Fewer than three quotes do not make a wall: they stand alone, centred.
  const wall = quotes.length >= 3;
  const visible = all ? quotes : quotes.slice(0, FIRST[columns]);
  const rest = quotes.length - visible.length;

  return (
    <section aria-labelledby="quotes-title" className="mx-auto w-full max-w-6xl px-4 py-12 md:px-6 md:py-20">
      <h2 id="quotes-title" className="max-w-2xl text-display font-medium text-balance">
        Saatli Kullananlar Ne Diyor
      </h2>
      <p className="mt-2 text-small text-muted">Örnek içerik: görüşler, kişiler ve işletmeler kurgusaldır.</p>

      {quotes.length === 0 ? (
        <p className="py-16 text-center text-base text-muted">Henüz görüş eklenmedi.</p>
      ) : (
        <div className={wall ? "mt-8 flex gap-4" : quotes.length === 2 ? "mt-8 grid gap-4 md:grid-cols-2" : "mt-8 grid gap-4"}>
          {wall ? (
            distribute(visible, Math.min(columns, visible.length)).map((column, index) => (
              <div key={index} className="flex min-w-0 flex-1 flex-col gap-4">
                {column.map((quote) => (
                  <Card key={quote.id} quote={quote} />
                ))}
              </div>
            ))
          ) : (
            quotes.map((quote) => <Card key={quote.id} quote={quote} />)
          )}
        </div>
      )}

      {rest > 0 ? (
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" onClick={() => setAll(true)}>
            Daha Fazla Göster
          </Button>
        </div>
      ) : null}
      <p role="status" className="sr-only">
        {all ? `${quotes.length} görüşün tamamı gösteriliyor` : ""}
      </p>

      <div className="mt-12 flex flex-col items-start gap-4 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
        <p className="text-lead text-strong">İlk Randevu Sayfanı Bugün Aç</p>
        <div className="flex flex-wrap items-center gap-3">
          <p role="status" className="text-small text-muted">
            {started ? "Kurulum için e-posta adresini sıradaki adımda soracağız." : ""}
          </p>
          <Button size="lg" onClick={() => setStarted(true)}>
            Ücretsiz Dene
          </Button>
        </div>
      </div>
    </section>
  );
}
