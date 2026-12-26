"use client";

import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/dialog";
import { Share2, SquarePen } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ChatComposer } from "@/components/ui/chat-composer";
import { ChatThread, type ChatMessage } from "@/components/ui/chat-thread";
import { IconButton } from "@/components/ui/icon-button";
import { Screen } from "../../_lib/Frame";
import { ContentBar, MODELS, PLAN, ROUTES, streamText, SUGGESTIONS } from "../_shared";
import { ScreenShell, useAttachment } from "../_screen-shell";
import { FIRST_QUESTION, LongAnswer, PlanMessage } from "../thread-data";

/** Sahte yanıtlar: sırayla, kelime kelime akar. */
const REPLIES = [
  "Not aldım. Rapor bitince bu başlığı en üste taşırım ve her sorun için kaç müşterinin ikinci kez yazdığını ayrıca gösteririm.\n\nİstersen raporu ekiple paylaşmadan önce sana taslak olarak gönderebilirim.",
  "Tamam. Son iki çeyreği karşılaştırıp farkı ayrı bir tabloda yazarım. Kargo gecikmesi Temmuz'a göre %9 artmış görünüyor; iade süresi ise iki gün kısalmış.",
  "Anlaşıldı. Örnek talepleri müşteri adı ve sipariş numarası olmadan veririm; yalnız şehir ve tarih kalır.",
];

function Paragraphs({ text }: { text: string }) {
  return (
    <div className="grid gap-3">
      {text.split("\n\n").map((part, index) => (
        <p key={index}>{part}</p>
      ))}
    </div>
  );
}

type AiChatScreenProps = {
  /** Başlangıç: boş sohbet, ajan çalışırken, rapor hazır. */
  start: "empty" | "plan" | "done";
  /** Plan kendiliğinden ilerlesin (canlı ajan gibi). */
  livePlan?: boolean;
};

export function AiChatScreen({ start, livePlan = false }: AiChatScreenProps) {
  const [planIndex, setPlanIndex] = useState(start === "done" ? PLAN.length : 3);
  const [extra, setExtra] = useState<ChatMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [model, setModel] = useState<string>(MODELS[0]);
  const [started, setStarted] = useState(start !== "empty");
  const cancel = useRef<(() => void) | null>(null);
  const timer = useRef<number | null>(null);
  const replyCount = useRef(0);

  useEffect(() => {
    if (!livePlan || !started || planIndex >= PLAN.length) return;
    const id = window.setTimeout(() => setPlanIndex((value) => value + 1), 2600);
    return () => window.clearTimeout(id);
  }, [livePlan, started, planIndex]);

  useEffect(
    () => () => {
      cancel.current?.();
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const base: ChatMessage[] = started
    ? [
        { id: "u0", role: "user", content: FIRST_QUESTION },
        { id: "a0", role: "assistant", content: <PlanMessage activeIndex={planIndex} /> },
        ...(planIndex >= PLAN.length ? [{ id: "a0-son", role: "assistant" as const, content: <LongAnswer /> }] : []),
      ]
    : [];
  const messages = [...base, ...extra];

  function send(text: string) {
    const replyId = `a-${Date.now()}`;
    setExtra((list) => [...list, { id: `u-${Date.now()}`, role: "user", content: text }]);
    setThinking(true);
    timer.current = window.setTimeout(() => {
      setThinking(false);
      setStreaming(true);
      const reply = REPLIES[replyCount.current % REPLIES.length];
      replyCount.current += 1;
      setExtra((list) => [...list, { id: replyId, role: "assistant", content: "" }]);
      cancel.current = streamText(
        reply,
        (partial) =>
          setExtra((list) => list.map((m) => (m.id === replyId ? { ...m, content: <Paragraphs text={partial} /> } : m))),
        () => {
          setStreaming(false);
          cancel.current = null;
        },
      );
    }, 700);
  }

  function stop() {
    cancel.current?.();
    cancel.current = null;
    if (timer.current) window.clearTimeout(timer.current);
    setThinking(false);
    setStreaming(false);
  }

  function reset() {
    stop();
    setExtra([]);
    setStarted(false);
    setPlanIndex(3);
  }

  const file = useAttachment();
  const [shared, setShared] = useState<"closed" | "open" | "copied">("closed");

  const title = started ? "Destek Talepleri Özeti" : extra.length ? "Yeni Sohbet" : "Asistan";

  return (
    <Screen>
      <ScreenShell current={ROUTES.asistan} className="h-dvh min-h-0">
        <div className="flex h-full flex-col">
          <ContentBar title={title} meta={started ? "Bugün 14:20 · Fable 5" : undefined}>
            {started ? <IconButton icon={Share2} aria-label="Sohbeti Paylaş" size="sm" onClick={() => setShared("open")} /> : null}
            <IconButton icon={SquarePen} aria-label="Yeni Sohbet" size="sm" onClick={reset} disabled={!started && !extra.length} />
          </ContentBar>
          <div data-chat-scroll tabIndex={0} role="region" aria-label="Mesajlar" className="min-h-0 flex-1 overflow-y-auto">
            <ChatThread
              messages={messages}
              thinking={thinking}
              streaming={streaming}
              thinkingLabel="Düşünüyor…"
              empty={{
                title: "Bugün Ne Yapalım?",
                description: "Destek kayıtları, raporlar ve ekip notları bağlı. Bir soru sor ya da aşağıdaki işlerden birini seç.",
                suggestions: SUGGESTIONS,
                onSuggestion: send,
              }}
              className={messages.length || thinking ? "mx-auto max-w-2xl sm:px-6" : "h-full"}
            />
          </div>
          <div className="mx-auto w-full max-w-2xl shrink-0 px-3 pb-3 sm:px-6 sm:pb-5">
            {file.node}
            <ChatComposer
              onSend={send}
              onStop={stop}
              status={thinking || streaming ? "streaming" : "idle"}
              model={model}
              models={MODELS}
              onModelChange={setModel}
              onAttach={file.attach}
            />
            <p className="mt-2 text-center text-micro text-muted">
              Asistan hata yapabilir; sayıları kaynak kayıtlarla karşılaştır.
            </p>
          </div>
        </div>
      </ScreenShell>
      <Dialog
        open={shared !== "closed"}
        onOpenChange={(open) => !open && setShared("closed")}
        size="sm"
        title="Sohbeti Paylaş"
        description="Bağlantıyı açan ekip arkadaşların bu sohbeti okuyabilir."
        footer={
          <Button
            variant="brand"
            onClick={() => {
              void navigator.clipboard?.writeText("https://yorunge.example/sohbet/destek-ozeti");
              setShared("copied");
            }}
          >
            {shared === "copied" ? "Bağlantı Kopyalandı" : "Bağlantıyı Kopyala"}
          </Button>
        }
      >
        <p className="rounded-lg bg-surface p-3 font-mono text-small break-all text-strong">https://yorunge.example/sohbet/destek-ozeti</p>
      </Dialog>
    </Screen>
  );
}
