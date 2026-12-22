```tsx
"use client";

import { useActionState, useId } from "react";
import { inviteMember, type InviteState } from "@/app/team/actions";
import { Button } from "@/components/ui/Button";

const INITIAL: InviteState = { status: "idle" };

export function InviteForm() {
  const [state, action, pending] = useActionState(inviteMember, INITIAL);
  const id = useId();
  const failed = state.status === "error";

  return (
    <form action={action} className="grid gap-3">
      <label htmlFor={id} className="text-small text-strong">
        E-Posta
      </label>
      <input
        id={id}
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={failed ? state.email : ""}
        aria-invalid={failed}
        aria-describedby={failed ? `${id}-error` : undefined}
        className="h-11 rounded-md border border-line bg-surface px-3 text-base text-strong"
      />
      {failed ? (
        <p id={`${id}-error`} role="alert" className="text-small text-danger">
          {state.fieldError}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Gönderiliyor…" : "Daveti Gönder"}
      </Button>
      <p role="status" className="text-small text-muted">
        {state.status === "sent" ? `Davet ${state.email} adresine gönderildi.` : ""}
      </p>
    </form>
  );
}
```
