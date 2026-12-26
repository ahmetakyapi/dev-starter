"use client";

import { useState, type ComponentProps, type FormEvent } from "react";
import { PromptBar } from "@/components/ui/prompt-bar";

/**
 * `PromptBar` only moves focus when the empty field is sent; this says why
 * nothing happened. The live region stays mounted so the message is announced.
 */
export function PromptField({ emptyMessage, className, ...props }: ComponentProps<typeof PromptBar> & { emptyMessage: string }) {
  const [empty, setEmpty] = useState(false);

  function check(event: FormEvent) {
    const form = event.target as HTMLFormElement;
    const field = form.elements.namedItem(props.name ?? "q") as HTMLInputElement | null;
    setEmpty(!field?.value.trim());
  }

  return (
    <div className={className} onSubmitCapture={check} onInputCapture={() => setEmpty(false)}>
      <PromptBar {...props} className="[&_button[type=submit]]:bg-primary [&_button[type=submit]]:text-on-primary" />
      <p aria-live="polite" className="mt-2 min-h-6 text-center text-small font-medium text-danger">
        {empty ? emptyMessage : ""}
      </p>
    </div>
  );
}
