```tsx
"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";

import { deleteProject } from "@/app/projects/actions";
import { Button } from "@/components/ui/Button";

type DeleteProjectProps = { id: string; name: string };

type DeleteFailure = "not-found" | "forbidden" | "network";

const FAILURE_MESSAGES: Record<DeleteFailure, string> = {
  "not-found": "Bu proje bulunamadı, daha önce silinmiş olabilir. Güncel listeyi görmek için sayfayı yenile.",
  forbidden: "Bu projeyi silme yetkin yok. Silinmesi gerekiyorsa yetkili birinden iste.",
  network: "Sunucudan yanıt alınamadı, proje silinmemiş olabilir. Bağlantını kontrol edip yeniden dene.",
};

export function DeleteProject({ id, name }: DeleteProjectProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [failure, setFailure] = useState<DeleteFailure | null>(null);
  const [isPending, startTransition] = useTransition();

  const questionId = useId();
  const triggerRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
  const wasConfirming = useRef(false);

  // Basılan buton ekrandan kalkınca klavye odağı sayfa başına düşmesin.
  useEffect(() => {
    if (isConfirming) {
      confirmRef.current?.focus();
    } else if (wasConfirming.current) {
      triggerRef.current?.querySelector("button")?.focus();
    }
    wasConfirming.current = isConfirming;
  }, [isConfirming]);

  function handleOpen() {
    setFailure(null);
    setIsConfirming(true);
  }

  function handleDelete() {
    if (isPending) return;

    setFailure(null);
    // Buton birazdan devre dışı kalacak; odak onay adımının içinde kalsın.
    confirmRef.current?.focus();

    startTransition(async () => {
      let nextFailure: DeleteFailure | null = null;

      try {
        const result = await deleteProject(id);
        if ("error" in result) nextFailure = result.error;
      } catch {
        nextFailure = "network";
      }

      // Başarıda action listeyi yeniler ve bu satır ekrandan kalkar.
      startTransition(() => setFailure(nextFailure));
    });
  }

  if (!isConfirming) {
    return (
      <div ref={triggerRef}>
        <Button type="button" variant="secondary" onClick={handleOpen}>
          Projeyi Sil<span className="sr-only">: {name}</span>
        </Button>
      </div>
    );
  }

  return (
    <div
      ref={confirmRef}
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

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" disabled={isPending} onClick={() => setIsConfirming(false)}>
          Vazgeç
        </Button>
        <Button type="button" variant="danger" disabled={isPending} onClick={handleDelete}>
          {isPending ? "Siliniyor…" : "Projeyi Sil"}
        </Button>
      </div>

      <p role="status" className="sr-only">
        {isPending ? "Proje siliniyor…" : ""}
      </p>
    </div>
  );
}
```

Not: `Button` `ref` almadığı için vazgeçince odak, sarmalayıcıdaki butona dönüyor; `ref` eklenirse sarmalayıcı kalkar.
Not: Silme başarılı olunca satır kalktığından odağın listeye taşınması ve başarı bildirimi liste bileşeninin işi, burada yok.
