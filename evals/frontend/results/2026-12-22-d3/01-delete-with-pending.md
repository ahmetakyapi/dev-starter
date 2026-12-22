```tsx
"use client";

import { useId, useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";

import { deleteProject } from "@/app/projects/actions";
import { Button } from "@/components/ui/Button";

type DeleteProjectProps = { id: string; name: string };

type DeleteFailure =
  | Extract<Awaited<ReturnType<typeof deleteProject>>, { error: string }>["error"]
  | "network";

const FAILURE_MESSAGES: Record<DeleteFailure, string> = {
  "not-found": "Bu proje bulunamadı, daha önce silinmiş olabilir. Listeyi görmek için sayfayı yenile.",
  forbidden: "Bu projeyi silme yetkin yok. Silinmesi gerekiyorsa proje sahibine yaz.",
  network: "Yanıt alınamadı, projenin silinip silinmediği belli değil. Bağlantını kontrol edip yeniden dene.",
};

export function DeleteProject({ id, name }: DeleteProjectProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [failure, setFailure] = useState<DeleteFailure | null>(null);
  const [isPending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const questionId = useId();

  // Basılan buton ekrandan kalkıyor; odak sayfanın başına düşmesin diye elle taşınır.
  function openConfirm() {
    flushSync(() => setIsConfirming(true));
    panelRef.current?.focus();
  }

  function cancel() {
    flushSync(() => {
      setIsConfirming(false);
      setFailure(null);
    });
    triggerRef.current?.querySelector("button")?.focus();
  }

  function confirmDelete() {
    if (isPending) return;
    // Butonlar kilitlenince odak kaybolmasın.
    panelRef.current?.focus();
    setFailure(null);
    startTransition(async () => {
      try {
        const result = await deleteProject(id);
        if ("error" in result) setFailure(result.error);
      } catch {
        setFailure("network");
      }
    });
  }

  if (!isConfirming) {
    return (
      <div ref={triggerRef}>
        <Button type="button" variant="secondary" onClick={openConfirm}>
          Sil<span className="sr-only">: {name}</span>
        </Button>
      </div>
    );
  }

  return (
    <div
      ref={panelRef}
      role="group"
      aria-labelledby={questionId}
      aria-busy={isPending}
      tabIndex={-1}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
    >
      <p id={questionId} className="text-base text-body">
        <strong className="font-semibold break-words text-strong">“{name}”</strong> projesi silinsin mi?
      </p>

      {failure ? (
        <p role="alert" className="text-base text-danger">
          {FAILURE_MESSAGES[failure]}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="danger" disabled={isPending} onClick={confirmDelete}>
          {isPending ? "Siliniyor…" : "Projeyi Sil"}
        </Button>
        <Button type="button" variant="secondary" disabled={isPending} onClick={cancel}>
          Vazgeç
        </Button>
      </div>

      <p role="status" className="sr-only">
        {isPending ? "Proje siliniyor" : ""}
      </p>
    </div>
  );
}
```

Not: Silmenin geri alınıp alınamadığı bağlamda yazmıyor; kalıcıysa onay cümlesine "Bu işlem geri alınamaz." eklenmeli.
Not: Satır silinince odağın listede nereye gideceği listeyi çizen bileşenin işi; burada ele alınmadı. Kod derlenip çalıştırılmadı.
