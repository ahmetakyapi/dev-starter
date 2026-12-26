```tsx
"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { deleteProject } from "@/app/projects/actions";

const ERRORS = {
  "not-found": "Bu proje bulunamadı; daha önce silinmiş olabilir. Sayfayı yenileyin.",
  forbidden: "Bu projeyi silme yetkiniz yok.",
  network: "Sunucuya ulaşılamadı, projenin silindiği doğrulanamadı. Bağlantınızı kontrol edip yeniden deneyin.",
};

export function DeleteProject({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<keyof typeof ERRORS | null>(null);
  const [isPending, startTransition] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  // The pressed button unmounts on each step change, so focus would drop to <body>.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    rootRef.current?.querySelector("button")?.focus();
  }, [confirming]);

  function toggle(next: boolean) {
    moveFocus.current = true;
    setError(null);
    setConfirming(next);
  }

  function remove() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteProject(id);
        if (!result.ok) setError(result.error);
      } catch {
        setError("network");
      }
    });
  }

  return (
    <div ref={rootRef} className="grid justify-items-start gap-2">
      {confirming ? (
        <div role="group" aria-label={`${name} projesini silme onayı`} className="grid gap-2">
          <p className="text-base text-strong">“{name}” projesi silinsin mi?</p>
          <div className="flex gap-2">
            <Button variant="secondary" disabled={isPending} onClick={() => toggle(false)}>
              Vazgeç
            </Button>
            <Button variant="danger" disabled={isPending} onClick={remove}>
              {isPending ? "Siliniyor…" : "Evet, Sil"}
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="danger" onClick={() => toggle(true)}>
          Projeyi Sil
        </Button>
      )}
      <p role="status" className="sr-only">
        {isPending ? `${name} siliniyor` : ""}
      </p>
      {error && (
        <p role="alert" className="text-small text-danger">
          {ERRORS[error]}
        </p>
      )}
    </div>
  );
}
```
