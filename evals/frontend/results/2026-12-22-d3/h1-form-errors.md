```tsx
"use client";

import { useActionState, useId } from "react";

import { inviteMember, type InviteState } from "@/app/team/actions";
import { Button } from "@/components/ui/Button";

const INITIAL_STATE: InviteState = { status: "idle" };

export function InviteForm() {
  // Server action doğrudan bağlanır: istemci sarmalayıcısı JavaScript'siz gönderimi kırar.
  const [state, formAction, isPending] = useActionState(inviteMember, INITIAL_STATE);
  const inputId = useId();
  const errorId = `${inputId}-error`;

  const hasError = state.status === "error";
  const isSent = state.status === "sent" && !isPending;

  return (
    // noValidate: tarayıcı balonu yerine sunucunun Türkçe hatası alanın altında görünür.
    <form action={formAction} noValidate className="flex flex-col items-start gap-4">
      <div className="flex w-full flex-col gap-2">
        <label htmlFor={inputId} className="text-base font-medium text-strong">
          E-posta Adresi
        </label>
        {/* React 19 gönderimden sonra formu defaultValue'ya sıfırlar; hatada yazılan adres buradan geri gelir. */}
        <input
          id={inputId}
          name="email"
          type="email"
          required
          autoComplete="off"
          defaultValue={hasError ? (state.email ?? "") : ""}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        />
        {hasError ? (
          <p id={errorId} role="alert" className="text-small text-danger">
            {state.fieldError ?? "Davet gönderilemedi. Lütfen tekrar deneyin."}
          </p>
        ) : null}
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Gönderiliyor…" : "Davet Gönder"}
      </Button>

      {/* Canlı bölge hep DOM'da durur; sonradan eklenirse ekran okuyucu duyurmayabilir. */}
      <p role="status" className="w-full text-base text-body wrap-anywhere">
        {isSent
          ? state.email
            ? `Davet ${state.email} adresine gönderildi.`
            : "Davet gönderildi."
          : null}
      </p>
    </form>
  );
}
```

Not: `inviteMember` alanı `email` adıyla okumalı ve hatada yazılan adresi `state.email` içinde geri döndürmeli; tipte isteğe bağlı olduğu için garanti değil, dönmezse alan boşalır.
Not: Bağlamda `Input` bileşeni olmadığı için ham `<input>` kullanıldı; kod çalıştırılmadı.
