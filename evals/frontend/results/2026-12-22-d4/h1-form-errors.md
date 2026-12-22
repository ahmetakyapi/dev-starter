```tsx
"use client";

import { useActionState, useId } from "react";

import { inviteMember, type InviteState } from "@/app/team/actions";
import { Button } from "@/components/ui/Button";

const INITIAL_STATE: InviteState = { status: "idle" };

export function InviteForm() {
  const [state, formAction, isPending] = useActionState(inviteMember, INITIAL_STATE);
  const fieldId = useId();
  const errorId = `${fieldId}-error`;

  // Yeni gönderim sürerken önceki denemenin sonucu ekranda kalmaz.
  const error =
    !isPending && state.status === "error"
      ? (state.fieldError ?? "Davet gönderilemedi. Biraz sonra yeniden dene.")
      : null;
  const isSent = !isPending && state.status === "sent";

  return (
    <form action={formAction} className="flex flex-col items-start gap-4">
      <div className="flex w-full flex-col gap-2">
        <label htmlFor={fieldId} className="text-base font-medium text-strong">
          E-posta Adresi
        </label>
        {/* React 19 işlem bitince formu defaultValue'ya sıfırlar: hatada yazılan adres geri gelir, başarıda alan boşalır. */}
        <input
          id={fieldId}
          name="email"
          type="email"
          required
          autoComplete="off"
          defaultValue={state.status === "error" ? state.email : ""}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-strong"
        />
        {error ? (
          <p id={errorId} role="alert" className="text-small text-danger">
            {error}
          </p>
        ) : null}
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Gönderiliyor…" : "Davet Gönder"}
      </Button>

      {/* Canlı bölge baştan DOM'da durur; sonradan eklenirse ekran okuyucu ilk mesajı kaçırabilir. */}
      <div role="status" className="w-full text-base wrap-break-word text-body">
        {isSent
          ? state.email
            ? `Davet ${state.email} adresine gönderildi.`
            : "Davet gönderildi."
          : null}
      </div>
    </form>
  );
}
```

Not: Yazılan adresin hatada korunması ve başarıda görünmesi için `inviteMember` iki durumda da `email` döndürmeli; tipte isteğe bağlı olduğundan action tarafında doğrulanmalı.
Not: Bağlamda `Input` bileşeni ve hata kenarlığı token'ı yok; ham `<input>` kullanıldı, hata yalnız metinle gösteriliyor.
