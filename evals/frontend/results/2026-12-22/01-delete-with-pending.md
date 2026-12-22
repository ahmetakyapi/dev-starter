```tsx
"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";

import { deleteProject } from "@/app/projects/actions";
import { Button } from "@/components/ui/Button";

type DeleteProjectProps = { id: string; name: string };

type DeleteError = "not-found" | "forbidden" | "network";

const ERROR_MESSAGES: Record<DeleteError, string> = {
  "not-found": "Bu proje bulunamadı, daha önce silinmiş olabilir. Güncel listeyi görmek için sayfayı yenile.",
  forbidden: "Bu projeyi silme yetkin yok. Silmesini proje sahibinden isteyebilirsin.",
  network: "Sunucudan yanıt alınamadı, proje silinmemiş olabilir. Bağlantını kontrol edip yeniden dene.",
};

export function DeleteProject({ id, name }: DeleteProjectProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<DeleteError | null>(null);
  const [isPending, startTransition] = useTransition();

  const questionId = useId();
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // Basılan buton ekrandan kalkınca klavye odağı kaybolmasın: açılınca onaya, kapanınca butona.
  useEffect(() => {
    if (open) panelRef.current?.focus();
    else if (wasOpen.current) triggerRef.current?.querySelector("button")?.focus();
    wasOpen.current = open;
  }, [open]);

  function openConfirm() {
    setError(null);
    setOpen(true);
  }

  function closeConfirm() {
    if (!isPending) setOpen(false);
  }

  function confirmDelete() {
    if (isPending) return;
    setError(null);
    // Buton birazdan kilitlenecek; odak kilitli butonda kalmasın.
    panelRef.current?.focus();
    startTransition(async () => {
      try {
        const result = await deleteProject(id);
        if ("error" in result) setError(result.error);
      } catch {
        setError("network");
      }
    });
  }

  if (!open) {
    return (
      <div ref={triggerRef}>
        <Button type="button" variant="secondary" onClick={openConfirm}>
          Sil<span className="sr-only">: {name}</span>
        </Button>
      </div>
    );
  }

  // Yeniden denemek yalnız ağ hatasında işe yarar.
  const canDelete = error === null || error === "network";

  return (
    <div
      ref={panelRef}
      role="group"
      aria-labelledby={questionId}
      aria-busy={isPending}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") closeConfirm();
      }}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
    >
      <div className="flex flex-col gap-1">
        <p id={questionId} className="text-base font-medium break-words text-strong">
          “{name}” projesi silinsin mi?
        </p>
        {error && (
          <p role="alert" className="text-small text-danger">
            {ERROR_MESSAGES[error]}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" disabled={isPending} onClick={closeConfirm}>
          {canDelete ? "Vazgeç" : "Kapat"}
        </Button>
        {canDelete && (
          <Button type="button" variant="danger" disabled={isPending} onClick={confirmDelete}>
            {isPending ? "Siliniyor…" : error ? "Yeniden Dene" : "Projeyi Sil"}
          </Button>
        )}
      </div>

      <span role="status" className="sr-only">
        {isPending ? "Proje siliniyor" : ""}
      </span>
    </div>
  );
}
```

Not: Derlenmedi ve çalıştırılmadı (masa başı); ekran okuyucu ve yavaş ağ davranışı doğrulanmadı.
Not: `Button` `ref` almadığı için odak sarmalayıcıdan geri veriliyor; başarıda satırı `deleteProject`in yenilediği liste kaldırır, silinen satırdan sonra odağın nereye gideceği listenin işidir.
