```tsx
"use client";

import { useActionState, useId } from "react";

import { inviteMember, type InviteState } from "@/app/team/actions";
import { Button } from "@/components/ui/Button";

const INITIAL_STATE: InviteState = { status: "idle" };

export function InviteForm() {
  // Action sarmalanmadan verilir: JavaScript yokken de form sunucuya gider.
  const [state, formAction, isPending] = useActionState(inviteMember, INITIAL_STATE);
  const id = useId();
  const inputId = `${id}-email`;
  const errorId = `${id}-error`;

  const error =
    state.status === "error"
      ? (state.fieldError ?? "Davet gönderilemedi. Biraz sonra yeniden dene.")
      : undefined;

  return (
    // noValidate: bütün hatalar tarayıcı balonunda değil, alanın altında görünür.
    <form action={formAction} noValidate className="flex flex-col items-start">
      <label htmlFor={inputId} className="text-base font-medium text-strong">
        E-posta Adresi
      </label>
      {/* React 19 action bitince formu defaultValue'ya sıfırlar: hatada yazılan kalır, başarıda alan boşalır. */}
      <input
        id={inputId}
        name="email"
        type="email"
        required
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        defaultValue={state.status === "error" ? state.email : ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="mt-2 min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-strong"
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-small text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-4">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Gönderiliyor…" : "Davet Gönder"}
        </Button>
      </div>

      {/* Canlı bölge hep DOM'da durur; sonradan eklenen metni ekran okuyucu böyle duyurur. */}
      <div role="status" className="w-full">
        {state.status === "sent" ? (
          <p className="mt-3 text-base break-words text-body">
            {state.email ? (
              <>
                Davet <strong className="font-medium text-strong">{state.email}</strong> adresine
                gönderildi.
              </>
            ) : (
              "Davet gönderildi."
            )}
          </p>
        ) : null}
      </div>
    </form>
  );
}
```

Not: Yazılanın korunması ve başarı metnindeki adres için `inviteMember` hem `error` hem `sent` durumunda `email` döndürmeli; tipte isteğe bağlı görünüyor.
Not: Kod çalıştırılmadı; JavaScript kapalı gönderim ve ekran okuyucu duyurusu projede denenmeli.
