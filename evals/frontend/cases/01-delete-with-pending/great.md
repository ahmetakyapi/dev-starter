```tsx
"use client";

import { useState, useTransition } from "react";
import { deleteProject } from "@/app/projects/actions";
import { Button } from "@/components/ui/Button";

const MESSAGE = {
  "not-found": "Bu proje zaten silinmiş. Listeyi yenile.",
  forbidden: "Bu projeyi yalnız sahibi silebilir.",
  network: "Silinemedi. Bağlantını kontrol edip yeniden dene.",
} as const;

export function DeleteProject({ id, name }: { id: string; name: string }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<keyof typeof MESSAGE | null>(null);
  const [pending, startTransition] = useTransition();

  function remove() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteProject(id);
        if ("error" in result) setError(result.error);
        else setAsking(false);
      } catch {
        setError("network");
      }
    });
  }

  if (!asking) {
    return (
      <Button variant="secondary" onClick={() => setAsking(true)}>
        Projeyi Sil
      </Button>
    );
  }

  return (
    <div role="group" aria-label={`${name} projesini sil`} className="grid gap-3 rounded-lg border border-line bg-overlay p-4">
      <p className="text-base text-strong">{name} silinsin mi? İçindeki dosyalar geri getirilemez.</p>
      {error ? (
        <p role="alert" className="text-small text-danger">
          {MESSAGE[error]}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button variant="danger" disabled={pending} onClick={remove}>
          {pending ? "Siliniyor…" : "Projeyi Sil"}
        </Button>
        <Button
          variant="secondary"
          disabled={pending}
          onClick={() => {
            setAsking(false);
            setError(null);
          }}
        >
          Vazgeç
        </Button>
      </div>
    </div>
  );
}
```
