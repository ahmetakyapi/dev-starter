"use client";

import { ArrowUp, Check, CornerDownRight, X } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { Avatar, AvatarGroup } from "@/components/ui/avatar";
import { MentionText, MentionTextarea, mentionedIds, type MentionPerson } from "@/components/ui/mention-textarea";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

/**
 * Bir şeye bağlı tartışma: tasarım, paragraf, görev, sipariş satırı. Sohbetten
 * farkı bitmesidir: "Çözüldü" denince katlanır ve yoldan çekilir.
 *
 * NE ZAMAN DEĞİL: canlı konuşma `chat-thread.tsx`; birbirinden bağımsız
 * notlar `note-card.tsx`; "kim ne yaptı" dökümü `audit-log.tsx`.
 *
 * YANIT TEK KAT: yanıtın yanıtı aynı dizinin altına düşer. Daha derin girinti
 * telefonda satırı üç kelimeye indirir ve kimin kime yazdığını gizler.
 *
 * ÇÖZÜLDÜ bir anahtardır (`aria-pressed`, adı değişmez). Basılıyken yorumlar
 * gizlenmez, KALDIRILIR: görünmeyen bir "Yanıtla"ya klavyeyle düşülmez;
 * yerinde konuşanlar ve son söz tek satırda kalır.
 * Yeni yorum yazmak için önce işaret kalkar; kapanmış konu kazara uzamaz.
 *
 * GÖNDERİM: `onSend` Promise dönerse buton bekler; düşerse yazılan metin
 * alanda kalır ve neden söylenir. Metin ancak başarıdan sonra silinir.
 * Yazma alanı, "@" ve gönder TEK kutuda: telefonda klavye açıkken altta ayrı
 * bir buton satırı yer tutmaz.
 * ⌘/Ctrl + Enter gönderir, yanıtlarken Escape yanıttan çıkar.
 *
 *   export function LabelDiscussion() {
 *     const [resolved, setResolved] = useState(false);
 *     return (
 *       <CommentThread
 *         title="Ambalaj Etiketi"
 *         people={[{ id: "elif", name: "Elif Kaya" }, { id: "mert", name: "Mert Demir" }]}
 *         comments={[
 *           { id: "1", author: { name: "Elif Kaya" }, time: "2 saat önce", body: "Yazı boyutu küçük kalmış, bir punto büyütelim mi?" },
 *           { id: "2", author: { name: "Mert Demir" }, time: "35 dk önce", body: "Yeni hali akşama hazır olur." },
 *         ]}
 *         resolved={resolved}
 *         onResolvedChange={setResolved}
 *         onSend={async () => {}}
 *       />
 *     );
 *   }
 */

export type ThreadComment = {
  id: string;
  author: { name: string; src?: string | null };
  /** Göreli zaman, hazır metin: "2 saat önce". */
  time: string;
  dateTime?: string;
  body: string;
  /** Yorum altı ek: `reactions.tsx`, "düzenlendi" notu. */
  extra?: ReactNode;
  replies?: readonly ThreadComment[];
};

/* Görünen buton satır yüksekliğinde; dokunma alanı `before` ile 44 px. Yüksek
   buton, telefonda her yorumun altında boş bir satır açıyordu. */
const LINK =
  "relative inline-flex h-7 items-center rounded-md px-2 text-small font-semibold text-body transition-colors before:absolute before:-inset-y-2 before:inset-x-0 hover:bg-surface-raised hover:text-strong pointer-fine:before:hidden";

function Entry({ comment, people, onReply, small }: { comment: ThreadComment; people: readonly MentionPerson[]; onReply: () => void; small?: boolean }) {
  return (
    <article aria-label={`${comment.author.name}, ${comment.time}`} className={cn("flex", small ? "gap-2.5" : "gap-3")}>
      <Avatar name={comment.author.name} src={comment.author.src} size={small ? "sm" : "md"} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-base font-semibold text-strong">{comment.author.name}</span>
          <time dateTime={comment.dateTime} className="text-small text-muted">
            {comment.time}
          </time>
        </p>
        <p className="mt-0.5 text-base [overflow-wrap:anywhere] whitespace-pre-wrap text-strong">
          <MentionText people={people}>{comment.body}</MentionText>
        </p>
        <div className="mt-1 -ml-2 flex flex-wrap items-center gap-1">
          <button type="button" onClick={onReply} aria-label={`${comment.author.name} adlı kişiyi yanıtla`} className={LINK}>
            Yanıtla
          </button>
          {comment.extra}
        </div>
      </div>
    </article>
  );
}

type CommentThreadProps = {
  /** Neyin tartışıldığı: "Ambalaj Etiketi". */
  title: string;
  titleAs?: "h2" | "h3" | "h4";
  comments: readonly ThreadComment[];
  people?: readonly MentionPerson[];
  resolved?: boolean;
  onResolvedChange?: (resolved: boolean) => void;
  /** `replyTo`: dizinin başındaki yorumun kimliği, yeni konuysa `null`. */
  onSend: (body: string, detail: { mentionedIds: string[]; replyTo: string | null }) => void | Promise<unknown>;
  className?: string;
};

export function CommentThread({ title, titleAs: Title = "h3", comments, people = [], resolved = false, onResolvedChange, onSend, className }: CommentThreadProps) {
  const id = useId();
  const composer = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [reply, setReply] = useState<{ id: string; name: string } | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [said, setSaid] = useState("");
  const count = comments.reduce((sum, c) => sum + 1 + (c.replies?.length ?? 0), 0);
  const all = comments.flatMap((c) => [c, ...(c.replies ?? [])]);
  const voices = all.map((c) => c.author).filter((a, i, list) => list.findIndex((b) => b.name === a.name) === i);
  const latest = all.at(-1);
  const ready = text.trim().length > 0 && state !== "busy";

  function answer(rootId: string, name: string) {
    setReply({ id: rootId, name });
    composer.current?.querySelector("textarea")?.focus();
  }

  async function send() {
    if (!ready) return;
    setState("busy");
    try {
      await onSend(text.trim(), { mentionedIds: mentionedIds(text, people), replyTo: reply?.id ?? null });
      setText("");
      setReply(null);
      setState("idle");
      setSaid("Yorum gönderildi");
    } catch {
      setState("failed");
    }
  }

  return (
    <section aria-labelledby={id} className={cn("min-w-0 rounded-xl bg-overlay shadow-raised ring-1 ring-line-soft", className)}>
      <header className="flex items-center justify-between gap-3 border-b border-line-soft py-2.5 pr-2.5 pl-4">
        <div className="min-w-0">
          <Title id={id} className="text-base font-semibold text-strong">
            {title}
          </Title>
          <p className="text-small text-muted">{count ? `${count} yorum` : "Henüz yorum yok"}</p>
        </div>
        {onResolvedChange ? (
          <button
            type="button"
            aria-pressed={resolved}
            onClick={() => {
              onResolvedChange(!resolved);
              setReply(null);
              setSaid(resolved ? "Tartışma yeniden açıldı" : "Tartışma çözüldü olarak işaretlendi");
            }}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-small font-medium ring-1 transition-[scale,background-color,color] duration-150 active:scale-[0.97] pointer-fine:min-h-8",
              resolved ? "bg-success-wash text-success ring-transparent" : "bg-overlay text-body ring-line hover:text-strong",
            )}
          >
            <Check aria-hidden className="size-4" strokeWidth={2.5} />
            Çözüldü
          </button>
        ) : null}
      </header>

      {resolved ? (
        latest ? (
          <div className="flex items-center gap-3 px-4 py-3">
            <AvatarGroup people={voices} size="sm" max={3} label="Konuşanlar" className="shrink-0 [&>*]:ring-overlay" />
            <p className="min-w-0 truncate text-small text-body">
              <span className="font-semibold text-strong">{latest.author.name}</span> {latest.body}
            </p>
          </div>
        ) : null
      ) : (
        <>
          {comments.length ? (
            <ol className="grid gap-5 px-4 pt-4 pb-1">
              {comments.map((comment) => (
                <li key={comment.id}>
                  <Entry comment={comment} people={people} onReply={() => answer(comment.id, comment.author.name)} />
                  {comment.replies?.length ? (
                    <ol aria-label={`${comment.author.name} yorumuna yanıtlar`} className="ml-5">
                      {comment.replies.map((r, i, list) => (
                        // Dirsek: avatarın altından inen çizgi her yanıtın avatarına kıvrılır.
                        <li
                          key={r.id}
                          className={cn(
                            "relative pt-3 pl-8 before:absolute before:top-0 before:left-0 before:h-7 before:w-6 before:rounded-bl-lg before:border-b before:border-l before:border-line-strong",
                            i < list.length - 1 && "after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-line-strong",
                          )}
                        >
                          <Entry small comment={r} people={people} onReply={() => answer(comment.id, r.author.name)} />
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </li>
              ))}
            </ol>
          ) : null}
          <div ref={composer} className="grid gap-2 p-3">
            {reply ? (
              <p className="flex items-center gap-1.5 pl-1 text-small font-medium text-body">
                <CornerDownRight aria-hidden className="size-4 text-muted" strokeWidth={2} />
                <span className="min-w-0 truncate">{reply.name} yanıtlanıyor</span>
                <button type="button" aria-label="Yanıttan Çık" onClick={() => setReply(null)} className="relative grid size-7 place-items-center rounded-md text-muted before:absolute before:-inset-2 hover:bg-surface-raised hover:text-strong pointer-fine:before:hidden">
                  <X aria-hidden className="size-4" strokeWidth={2} />
                </button>
              </p>
            ) : null}
            <MentionTextarea
              label={reply ? `${reply.name} için Yanıt` : "Yorum Ekle"}
              hideLabel
              people={people}
              value={text}
              onValueChange={(next) => {
                setText(next);
                if (state === "failed") setState("idle");
              }}
              onSubmit={send}
              onEscape={() => setReply(null)}
              minRows={1}
              placeholder={reply ? "Yanıtını yaz" : "Yorum yaz"}
              error={state === "failed" ? "Gönderilemedi. Yazdıkların duruyor, tekrar dene." : undefined}
              footer={
                <button
                  type="button"
                  aria-label={reply ? "Yanıtı Gönder" : "Yorumu Gönder"}
                  aria-disabled={!ready || undefined}
                  aria-busy={state === "busy" || undefined}
                  onClick={send}
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-full transition-[scale,background-color,color] duration-150 pointer-fine:size-8",
                    ready || state === "busy" ? "bg-cta text-on-brand active:scale-[0.94]" : "cursor-default bg-surface-raised text-muted",
                  )}
                >
                  {state === "busy" ? <Spinner size="sm" tone="current" label={null} /> : <ArrowUp aria-hidden className="size-4.5" strokeWidth={2.25} />}
                </button>
              }
            />
          </div>
        </>
      )}
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}
