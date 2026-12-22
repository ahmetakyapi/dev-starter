```tsx
"use client";

import { useId, useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";

import { deleteProject } from "@/app/projects/actions";
import { Button } from "@/components/ui/Button";

type DeleteProjectProps = { id: string; name: string };

type DeleteFailure = "not-found" | "forbidden" | "network";

const FAILURE_MESSAGES: Record<DeleteFailure, string> = {
  "not-found": "Bu proje bulunamadı, daha önce silinmiş olabilir. Güncel listeyi görmek için sayfayı yenile.",
  forbidden: "Bu projeyi silme yetkin yok. Silinmesi gerekiyorsa proje sahibine yaz.",
  network: "Bağlantı koptuğu için projenin silinip silinmediğini bilmiyoruz. İnternetini kontrol edip yeniden dene.",
};

export function DeleteProject({ id, name }: DeleteProjectProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [failure, setFailure] = useState<DeleteFailure | null>(null);
  const [isPending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const questionId = useId();

  // Yetki ve bulunamadı hatası yeniden denemekle düzelmez; yalnız ağ hatası denenir.
  const canDelete = failure === null || failure === "network";

  // Basılan buton DOM'dan kalkıyor; odak elle taşınmazsa sayfanın başına düşer.
  function openConfirm() {
    flushSync(() => setIsConfirming(true));
    panelRef.current?.focus();
  }

  function closeConfirm() {
    flushSync(() => {
      setIsConfirming(false);
      setFailure(null);
    });
    triggerRef.current?.querySelector("button")?.focus();
  }

  function confirmDelete() {
    if (isPending) return;

    // Buton birazdan devre dışı kalacak; klavye odağı panelde beklesin.
    panelRef.current?.focus();
    setFailure(null);

    startTransition(async () => {
      let nextFailure: DeleteFailure | null = null;

      try {
        const result = await deleteProject(id);
        if ("error" in result) nextFailure = result.error;
      } catch {
        nextFailure = "network";
      }

      // await sonrası güncelleme geçişe yeniden bağlanır: hata, bekleme bitince aynı anda görünür.
      startTransition(() => setFailure(nextFailure));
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
      tabIndex={-1}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
    >
      <p id={questionId} className="text-base text-strong wrap-anywhere">
        “{name}” projesi silinsin mi?
      </p>

      {failure ? (
        <p role="alert" className="text-base text-danger">
          {FAILURE_MESSAGES[failure]}
        </p>
      ) : null}

      {/* Vazgeç önde: ilk butona çift basan biri silmeyi yanlışlıkla onaylamasın. */}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" disabled={isPending} onClick={closeConfirm}>
          {canDelete ? "Vazgeç" : "Kapat"}
        </Button>
        {canDelete ? (
          <Button type="button" variant="danger" disabled={isPending} onClick={confirmDelete}>
            {isPending ? "Siliniyor…" : "Projeyi Sil"}
          </Button>
        ) : null}
      </div>

      <p role="status" className="sr-only">
        {isPending ? "Proje siliniyor" : ""}
      </p>
    </div>
  );
}
```

Not: Derleme, tip denetimi ve ekran okuyucu denemesi yapılmadı (masa başı).
Not: `Button` `ref` almadığı için odak, sarmalayıcı `div` üzerinden butona dönüyor; `Button`a `ref` eklenirse bu dolaylı yol kalkar.
