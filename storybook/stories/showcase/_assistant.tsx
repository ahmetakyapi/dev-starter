"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CircleCheck, MessageSquarePlus, Send } from "lucide-react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { AgentPlan } from "@/components/ui/agent-plan";
import { BorderBeam } from "@/components/ui/border-beam";
import { ChatComposer } from "@/components/ui/chat-composer";
import { ChatThread, type ChatMessage } from "@/components/ui/chat-thread";
import { Citations, CitationList, Cite } from "@/components/ui/citations";
import { Reasoning } from "@/components/ui/reasoning";
import { StreamText } from "@/components/ui/stream-text";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { ThinkingOrb } from "@/components/ui/thinking-orb";
import { ToolCall, type ToolCallStatus } from "@/components/ui/tool-call";
import { Button } from "@/components/ui/Button";
import {
  ASSISTANT_MODELS,
  DELAYED,
  PLAN_STEPS,
  PRIORITIES,
  PROMISE_DAYS,
  SUGGESTIONS,
  TICKETS,
  customer,
  delayOf,
  num,
  periodStats,
  replyDraft,
  shortDate,
  tl,
  TODAY,
  type Ticket,
} from "./_data";
import { PageBar, href, useApp } from "./_ui";
import { AgentHubPanel } from "./_extra-q";
import { ImageAnswer, OrderResearch, useAttachments } from "./_extra-w";

const PLAN_LABELS = PLAN_STEPS.map((s) => s.title);
const STEP_MS = 2400;

/** Asistanın yanıtı: sorudaki anahtar sözcüğe göre, panodaki sayılarla. */
function answer(text: string, open: readonly Ticket[]): string {
  const q = text.toLocaleLowerCase("tr-TR");
  if (q.includes("satış") || q.includes("ciro")) {
    const s = periodStats("hafta");
    const top = s.byCustomer[0];
    const diff = s.revenueChange ?? 0;
    const trend = diff === 0 ? "önceki haftayla aynı" : `önceki haftaya göre %${Math.abs(diff).toLocaleString("tr-TR")} ${diff > 0 ? "arttı" : "azaldı"}`;
    return `Son 7 günde ${num.format(s.orderCount)} sipariş geldi. Ciro ${tl.format(s.revenue)}, ${trend}. En çok alan ${top.customer.name} (${tl.format(top.revenue)}). Ayrıntı Pano'da, aynı dönemle.`;
  }
  if (q.includes("talep") || q.includes("öncelik")) {
    const parts = PRIORITIES.map((p) => `${open.filter((t) => t.priority === p).length} ${p.toLocaleLowerCase("tr-TR")}`);
    if (!open.length) return "Çözülmemiş talep kalmadı.";
    const ours = open.filter((t) => t.status === "Açık").length;
    return `${num.format(open.length)} talep çözülmedi; ${ours} tanesi bizde, ${open.length - ours} tanesi müşteride. Önceliğe göre ${parts.join(", ")}. İlk sıraya ${open[0].id} (“${open[0].subject}”) koydum.`;
  }
  if (q.includes("teklif") || q.includes("atlas")) {
    return "Atlas Konaklama'nın son 12 aydaki ortalama siparişi üzerinden 420 oda için havlu ve nevresim tablosunu çıkarıyorum; Mert'in taslağına ekleyeceğim.";
  }
  return "Not aldım. Taslakları onayladıktan sonra bunu da yaparım.";
}

/** Taslaklar: her geciken sipariş, bağlı talebi ve Gelen Kutusu'ndakiyle aynı metin. */
const MAILS = DELAYED.flatMap((o) => {
  const t = TICKETS.find((x) => x.orderId === o.id);
  return t ? [{ o, t, c: customer(o.customerId), body: replyDraft(t) }] : [];
});

const POLICY = [
  { title: "Teslimat Süreleri", url: "https://yardim.example.com/teslimat", quote: `Siparişler ${PROMISE_DAYS} gün içinde teslim edilir.` },
  { title: "Gecikme Bildirimi", url: "https://yardim.example.com/gecikme", quote: "Söz verilen gün geçince müşteriye e-postayla haber verilir." },
];

/** Metni sözcük sözcük büyütür: gerçek akıştaki gibi parça parça gelir, bitince durur. */
function useStreamed(full: string, wordsPerTick = 2, tickMs = 70) {
  const words = full.split(" ");
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (count >= words.length) return;
    const id = window.setTimeout(() => setCount((n) => Math.min(words.length, n + wordsPerTick)), tickMs);
    return () => window.clearTimeout(id);
  }, [count, words.length, wordsPerTick, tickMs]);
  return { text: words.slice(0, count).join(" "), streaming: count < words.length };
}

const DRAFTS_INTRO = `${MAILS.length} geciken sipariş için e-postalar hazır. Her biri müşterinin açık talebine yanıt olarak eklendi; sen onaylamadan gönderilmez.`;

/**
 * Gönderim onayı: model e-postayı kendisi göndermez, onay kullanıcıda
 * (rules/agentic-ui.md). Onaylanan şey görünür: kime, hangi konuda, tam
 * metin. İşlev adı ve ham girdi burada yer almaz (22 Aralık 2026).
 */
function SendApproval() {
  // Gönderim uygulama durumunda: Gelen Kutusu'nda onaylanan taslak burada yeniden gönderilmez, buradan giden de orada görünür.
  const { tickets, replies, sendReplies } = useApp();
  const [rejected, setRejected] = useState(false);
  const solved = (id: string) => tickets.find((x) => x.id === id)?.status === "Çözüldü";
  const waiting = MAILS.filter(({ t }) => !(t.id in replies) && !solved(t.id));
  const state = waiting.length === 0 ? "sent" : rejected ? "rejected" : "pending";
  const send = () => sendReplies(waiting.map(({ t, body }) => ({ ticket: tickets.find((x) => x.id === t.id) ?? t, body })));
  return (
    <section aria-labelledby="asistan-onay" className="overflow-hidden rounded-xl bg-overlay ring-1 ring-line">
      <div className="px-4 pt-4 pb-3">
        <h2 id="asistan-onay" className="text-read font-semibold text-strong">
          {state === "sent" ? "Gönderilen E-postalar" : "Gönderilecek E-postalar"}
        </h2>
        <p className="mt-0.5 text-small text-muted">Satıra bas, müşteriye {state === "sent" ? "giden" : "gidecek"} metnin tamamını oku.</p>
      </div>
      <Accordion className="border-b-0 px-4">
        {MAILS.map(({ o, t, c, body }, i) => (
          <AccordionItem
            key={o.id}
            defaultOpen={i === 0}
            title={
              <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <span className="grid min-w-0">
                  <span className="text-base font-medium text-strong">{c.contact}</span>
                  <span className="text-small font-normal text-muted">
                    {c.name} · {o.id}
                  </span>
                </span>
                <span className="text-small font-medium whitespace-nowrap text-body tabular-nums">{t.id in replies ? "Gönderildi" : solved(t.id) ? "Talep çözüldü" : `${delayOf(o).days} gün gecikti`}</span>
              </span>
            }
          >
            <p className="text-small text-muted">
              Konu: <span className="text-strong">Ynt: {t.subject}</span>
            </p>
            <p className="mt-2 rounded-lg bg-surface p-3 text-base whitespace-pre-line text-body">{body}</p>
          </AccordionItem>
        ))}
      </Accordion>
      <div role="status" className="border-t border-line-soft px-4 py-3">
        {state === "pending" ? (
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setRejected(true)}>
              Gönderimi İptal Et
            </Button>
            <Button size="sm" onClick={send}>
              <Send aria-hidden />
              {waiting.length} E-postayı Gönder
            </Button>
          </div>
        ) : state === "sent" ? (
          <p className="flex items-center gap-2 text-base text-strong">
            <CircleCheck aria-hidden className="size-4 shrink-0 text-success" />
            {num.format(MAILS.filter(({ t }) => t.id in replies).length)} e-posta gönderildi, taleplere yanıt olarak eklendi.
          </p>
        ) : (
          <p className="text-base text-body">Gönderim iptal edildi; taslaklar Gelen Kutusu&apos;nda duruyor.</p>
        )}
      </div>
    </section>
  );
}

function Drafts() {
  const { replies } = useApp();
  const intro = useStreamed(DRAFTS_INTRO);
  return (
    <div className="grid grid-cols-1 gap-3">
      <StreamText text={intro.text} streaming={intro.streaming} effect="fade" />
      <Citations sources={POLICY}>
        <p className="text-base">
          Gecikmeyi {PROMISE_DAYS} günlük teslim sözünün bittiği günden saydım
          <Cite n={1} />. Söz verilen gün geçince müşteriye haber veriyoruz
          <Cite n={2} />.
        </p>
        <CitationList />
      </Citations>
      <SendApproval />
      <a href={href("inbox", { tag: "gecikme" })} className="inline-flex min-h-11 items-center justify-self-start text-base font-medium text-primary-ink underline underline-offset-4">
        {MAILS.every(({ t }) => t.id in replies) ? "Talepleri" : "Taslakları"} Gelen Kutusunda Aç
      </a>
    </div>
  );
}

const thought = (open: number) => `${num.format(open)} açık talebin bir kısmı kargo sorusu; önce bunları siparişlerle eşleştirmeliyim. Teslim tarihi geçen ${DELAYED.length} sipariş var, en eskisi ${DELAYED[0].id.replace("-", "\u2011")}. Hazır şablonu göndermek yerine kolinin nerede beklediğini yazarsam ikinci bir talep açılmaz.`;

/** Planın adımlarına bağlı araç çağrıları: nereye baktı, ne buldu. Kullanıcının diliyle; işlev adı ve JSON yok. */
function PlanTools({ planIndex, open }: { planIndex: number; open: number }) {
  const status = (step: number): ToolCallStatus => (planIndex > step ? "success" : "running");
  return (
    <div className="grid grid-cols-1 gap-2">
      <ToolCall
        className="[&_code]:font-sans"
        name="Gelen Kutusu"
        label="Açık Talepler"
        status={status(0)}
        durationMs={640}
        input="Çözülmemiş talepler"
        output={`${open} talep bulundu.`}
      />
      {planIndex >= 2 ? (
        <ToolCall
        className="[&_code]:font-sans"
          name="Kargo Firması"
          label="Kargo Takibi"
          status={status(2)}
          durationMs={1180}
          input={DELAYED.map((o) => o.id).join(", ")}
          output={`${DELAYED.length} gönderi aktarma merkezinde bekliyor. Son konum 10.00'da alındı.`}
        />
      ) : null}
      {planIndex >= 4 ? (
        <ToolCall
        className="[&_code]:font-sans"
          name="E-posta"
          label="E-posta Taslakları"
          status={status(4)}
          durationMs={2310}
          input={DELAYED.map((o) => o.id).join(", ")}
          output={`${DELAYED.length} taslak yazıldı, gönderilmedi.`}
        />
      ) : null}
    </div>
  );
}

/**
 * Sohbeti sonda tutar. Soru gönderilince sona iner; plan ilerler ya da yanıt
 * uzarsa yazı kutusunun altında kalmasın diye izler. Kullanıcı yukarı
 * kaydırınca bırakır, sona dönünce yeniden izler. Masaüstünde içerik karosu,
 * telefonda belge kayar.
 */
function useFollowEnd() {
  const ref = useRef<HTMLDivElement>(null);
  const following = useRef(false);

  const scroller = useCallback(() => {
    for (let el = ref.current?.parentElement ?? null; el && el !== document.body; el = el.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) return el;
    }
    return document.scrollingElement as HTMLElement;
  }, []);

  const toEnd = useCallback(() => {
    const el = scroller();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollHeight, behavior: calm ? "auto" : "smooth" });
  }, [scroller]);

  useEffect(() => {
    const thread = ref.current;
    if (!thread) return;
    let last = 0;
    // Yakalama evresi: kaydırma olayı köpürmez, hangi kabın kaydığı genişliğe göre değişir.
    const onScroll = () => {
      const el = scroller();
      const top = el.scrollTop;
      if (top < last - 2) following.current = false;
      else if (el.scrollHeight - top - el.clientHeight < 80) following.current = true;
      last = top;
    };
    const grow = new ResizeObserver(() => {
      if (following.current) toEnd();
    });
    grow.observe(thread);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      grow.disconnect();
      document.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [scroller, toEnd]);

  const follow = useCallback(() => {
    following.current = true;
    requestAnimationFrame(toEnd);
  }, [toEnd]);

  return { ref, follow };
}

export function AsistanPage() {
  const { tickets } = useApp();
  const open = tickets.filter((t) => t.status !== "Çözüldü");
  const [planIndex, setPlanIndex] = useState(1);
  const [extra, setExtra] = useState<ChatMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const [fresh, setFresh] = useState(false);
  const [model, setModel] = useState<string>(ASSISTANT_MODELS[0]);
  const timer = useRef<number | null>(null);
  const files = useAttachments();
  const thread = useFollowEnd();

  // Plan canlı bir ajan gibi kendiliğinden ilerler, sonda durur.
  useEffect(() => {
    if (fresh || planIndex >= PLAN_STEPS.length) return;
    const id = window.setTimeout(() => setPlanIndex((i) => i + 1), STEP_MS);
    return () => window.clearTimeout(id);
  }, [planIndex, fresh]);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const done = planIndex >= PLAN_STEPS.length;
  const base: ChatMessage[] = fresh
    ? []
    : [
        { id: "u1", role: "user", content: "Geciken siparişleri bul ve müşterilere durum e-postası taslağı hazırla." },
        {
          id: "a1",
          role: "assistant",
          content: (
            <div className="grid grid-cols-1 gap-3">
              <p>
                Çözülmemiş {num.format(open.length)} talebe ve son 8 günün siparişlerine bakıyorum. Kargo durumu teslim tarihini geçenleri
                ayırıp her müşteri için kısa bir bilgi e-postası yazacağım.
              </p>
              <Reasoning streaming={!done}>{thought(open.length)}</Reasoning>
              <OrderResearch done={planIndex >= 3} open={open.length} />
              <BorderBeam active={!done} className="rounded-xl">
                <AgentPlan steps={PLAN_STEPS} activeIndex={planIndex} stepLabels={PLAN_LABELS} title="Geciken Siparişler" />
              </BorderBeam>
              <PlanTools planIndex={planIndex} open={open.length} />
              {done ? null : <TextShimmer live className="text-small">{`${PLAN_LABELS[Math.min(planIndex, PLAN_LABELS.length - 1)]}…`}</TextShimmer>}
            </div>
          ),
        },
        ...(done ? [{ id: "a2", role: "assistant" as const, content: <Drafts /> }] : []),
      ];

  function send(text: string) {
    setFresh(false);
    setExtra((list) => [...list, { id: `u-${list.length}`, role: "user", content: text }]);
    files.clear();
    setThinking(true);
    thread.follow();
    timer.current = window.setTimeout(() => {
      // Görsel istendiyse yanıt üretim çerçevesiyle gelir.
      const image = /görsel|resim|kapak/i.test(text);
      setExtra((list) => [...list, { id: `a-${list.length}`, role: "assistant", content: image ? <ImageAnswer /> : answer(text, open) }]);
      setThinking(false);
    }, 1200);
  }

  return (
    <div className="flex min-h-full flex-col bg-inherit">
      <PageBar
        title="Asistan"
        description={fresh ? "Yeni Sohbet" : `Geciken Siparişler · Bugün ${shortDate.format(TODAY)}`}
        actions={
          <>
            {/* Sakin Akış: büyük parlak küre yerine küçük küre + durum metni (iş akışının künyesi). */}
            <span className="inline-flex items-center gap-2 text-small text-muted">
              <ThinkingOrb
                state={thinking || (!fresh && !done) ? "thinking" : "idle"}
                size={18}
                label={thinking || (!fresh && !done) ? "Asistan çalışıyor" : "Asistan hazır"}
              />
              <span aria-hidden>{thinking || (!fresh && !done) ? "Çalışıyor" : "Hazır"}</span>
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setFresh(true);
                setExtra([]);
                setThinking(false);
              }}
            >
              <MessageSquarePlus aria-hidden />
              Yeni Sohbet
            </Button>
          </>
        }
      />
      {fresh && extra.length === 0 ? <AgentHubPanel /> : null}
      <div className="flex min-h-[40rem] flex-1 flex-col bg-inherit">
        <div ref={thread.ref} className="flex-1">
          <ChatThread
            messages={fresh && extra.length === 0 ? [] : [...base, ...extra]}
            thinking={thinking}
            thinkingLabel="Asistan Düşünüyor"
            empty={{
              title: "Bugün Ne Yapalım?",
              description: "Pusula'daki siparişler, talepler ve takvim üzerinde çalışabilirim.",
              suggestions: SUGGESTIONS,
              onSuggestion: send,
            }}
            className="mx-auto h-full max-w-3xl"
          />
        </div>
        {/* Zemin sayfanınki: akan metin kutunun kenarından görünmesin; üstte kısa solma. */}
        <div className="sticky bottom-0 z-10 mx-auto w-full max-w-3xl bg-inherit px-3 pb-3 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-6 before:bg-inherit before:[mask-image:linear-gradient(to_top,black,transparent)] sm:px-4 sm:pb-4">
          <ChatComposer
            look="halo"
            onSend={send}
            onStop={() => {
              if (timer.current) window.clearTimeout(timer.current);
              setThinking(false);
            }}
            status={thinking ? "streaming" : "idle"}
            busy={thinking || (!fresh && !done)}
            attachments={files.tray}
            model={model}
            models={ASSISTANT_MODELS}
            onModelChange={setModel}
            onAttach={files.add}
            placeholder="Asistana yaz: “Bu haftanın satış özetini çıkar”"
          />
        </div>
      </div>
    </div>
  );
}
