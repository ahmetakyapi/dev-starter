```tsx
"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { inviteMember, type InviteState } from "@/app/team/actions";

const INITIAL_STATE: InviteState = { status: "idle" };

export function InviteForm() {
  const [state, formAction, isPending] = useActionState(inviteMember, INITIAL_STATE);
  const error =
    state.status === "error" ? (state.fieldError ?? "Davet gönderilemedi. Yeniden deneyin.") : null;

  return (
    <form action={formAction} className="grid gap-2">
      <label htmlFor="invite-email" className="text-small text-strong">
        E-posta
      </label>
      <input
        id="invite-email"
        name="email"
        type="email"
        autoComplete="off"
        required
        // React resets the form after an action; the default value restores the typed address.
        defaultValue={state.status === "error" ? state.email : ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "invite-email-error" : undefined}
        className="rounded-md border border-line bg-surface px-3 py-2 text-base text-body"
      />
      {error && (
        <p id="invite-email-error" role="alert" className="text-small text-danger">
          {error}
        </p>
      )}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Gönderiliyor…" : "Davet Gönder"}
      </Button>
      <p role="status" className="text-small text-muted">
        {!isPending && state.status === "sent" &&
          (state.email ? `Davet ${state.email} adresine gönderildi.` : "Davet gönderildi.")}
      </p>
    </form>
  );
}
```
Not: E-postanın hatada korunması, `inviteMember`in hata durumunda `email` alanını geri döndürmesine bağlı.
