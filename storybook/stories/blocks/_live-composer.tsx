import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/Button";
import { ChatComposer } from "@/components/ui/chat-composer";
import { RemovableChip } from "@/components/ui/chip";

const ATTACHMENTS = ["destek-kayitlari.csv", "eylul-raporu.pdf", "musteri-notlari.docx"];
const DICTATED = "İade taleplerini ayrıca listele.";

/**
 * The composer wired to a small pretend session: attach adds a file chip,
 * the microphone "hears" a sentence, sending streams until it ends or is stopped.
 */
export function LiveComposer(props: ComponentProps<typeof ChatComposer>) {
  const [model, setModel] = useState(props.model);
  const [files, setFiles] = useState<string[]>([]);
  const [voice, setVoice] = useState<"idle" | "listening" | "heard">("idle");
  const [status, setStatus] = useState(props.status ?? "idle");
  const [note, setNote] = useState("");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  useEffect(() => setStatus(props.status ?? "idle"), [props.status]);
  const later = (run: () => void, ms: number) => timers.current.push(window.setTimeout(run, ms));

  function send(text: string) {
    props.onSend(text);
    setFiles([]);
    setVoice("idle");
    setNote(files.length > 0 ? `Gönderildi: “${text}” (${files.length} ek)` : `Gönderildi: “${text}”`);
    setStatus("streaming");
    timers.current.forEach(window.clearTimeout);
    later(() => setStatus("idle"), 2400);
  }

  return (
    <div className="grid w-full gap-2">
      <ChatComposer
        {...props}
        model={model}
        status={status}
        onSend={send}
        onStop={() => {
          props.onStop?.();
          timers.current.forEach(window.clearTimeout);
          setStatus("idle");
          setNote("Yanıt durduruldu.");
        }}
        onModelChange={(next) => {
          setModel(next);
          props.onModelChange?.(next);
        }}
        onAttach={
          props.onAttach &&
          (() => {
            props.onAttach?.();
            setFiles((list) => (list.length < ATTACHMENTS.length ? [...list, ATTACHMENTS[list.length]] : list));
          })
        }
        onVoice={
          props.onVoice &&
          (() => {
            props.onVoice?.();
            setVoice("listening");
            later(() => setVoice("heard"), 900);
          })
        }
        attachments={
          files.length > 0 || voice !== "idle" ? (
            <div className="flex flex-wrap items-center gap-2 px-1 pb-2">
              {files.map((name) => (
                <RemovableChip key={name} label={name} onRemove={() => setFiles((list) => list.filter((file) => file !== name))}>
                  {name}
                </RemovableChip>
              ))}
              {voice === "listening" ? <p className="text-small text-body">Dinliyorum…</p> : null}
              {voice === "heard" ? (
                <>
                  <p className="text-small text-body">Duyduğum: “{DICTATED}”</p>
                  <Button size="sm" onClick={() => send(DICTATED)}>
                    Gönder
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setVoice("idle")}>
                    Vazgeç
                  </Button>
                </>
              ) : null}
            </div>
          ) : (
            props.attachments
          )
        }
      />
      <p role="status" className="min-h-5 px-2 text-small text-muted">
        {note}
      </p>
    </div>
  );
}
