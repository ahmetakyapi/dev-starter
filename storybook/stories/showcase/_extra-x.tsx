"use client";

import { Check } from "lucide-react";
import { useRef, useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { StepAction, StepBack, StepFlow, StepFrame, StepHeading, StepItem } from "@/components/ui/step-flow";
import { useSuccessBloom } from "@/components/ui/success-bloom";
import { cn } from "@/lib/utils";
import { Well, WellTitle } from "./_ui";

/**
 * Pusula: Randevu Akışı turu (19 Aralık 2026). Ayarlar → Kargo Firması
 * Ekle: üç adımlı küçük kurulum (`StepFlow` + `StepFrame`, kendi düzeni);
 * bağlantı kurulunca takip adresi kopyalanır ve başarı dalgası yalnız o an
 * (`useSuccessBloom`). Firma ve adres ÖRNEK.
 */

const CARRIERS = ["Yolcuk Kargo", "Hızlı Paket", "Ege Ekspres"] as const;
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 450));

export function CarrierConnectWell() {
  const [step, setStep] = useState(0);
  const [carrier, setCarrier] = useState<(typeof CARRIERS)[number]>(CARRIERS[0]);
  const [key, setKey] = useState("");
  const box = useRef<HTMLElement>(null);
  const celebrate = useSuccessBloom(box);
  const hook = "https://pusula.example/kargo/7KQ2";

  return (
    <Well labelledBy="ayar-kargo" className="lg:col-span-2">
      <WellTitle id="ayar-kargo" hint="İkinci bir firmayla da gönderiyorsan onu da bağla; üç adım, bir dakika.">
        Kargo Firması Ekle
      </WellTitle>
      <section ref={box} aria-label="Kargo Kurulumu" className="rounded-xl bg-surface p-4 sm:p-5">
        <StepFlow step={step} total={3} onStepChange={setStep} label="Kargo Firması Kurulumu">
          <StepFrame>
            {step === 0 ? (
              <>
                <StepHeading as="h3" size="section" description="Takip numaraları bu firmanın biçiminde okunur.">
                  Kargo Firmasını Seç
                </StepHeading>
                <StepItem order={1} className="mt-4">
                  <fieldset className="grid gap-2 sm:grid-cols-3">
                    <legend className="sr-only">Kargo Firması</legend>
                    {CARRIERS.map((c) => (
                      <label
                        key={c}
                        className={cn(
                          "flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg bg-overlay px-3 text-base font-medium text-strong ring-1",
                          "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-line-focus",
                          carrier === c ? "ring-2 ring-primary" : "ring-line",
                        )}
                      >
                        <input type="radio" name="kargo" className="sr-only" checked={carrier === c} onChange={() => setCarrier(c)} />
                        {c}
                        {carrier === c ? <Check aria-hidden className="size-4" strokeWidth={2.5} /> : null}
                      </label>
                    ))}
                  </fieldset>
                </StepItem>
              </>
            ) : step === 1 ? (
              <>
                <StepHeading as="h3" size="section" description={`${carrier} panelindeki Geliştirici sekmesinden alınır.`}>
                  API Anahtarını Gir
                </StepHeading>
                <StepItem order={1} className="mt-4">
                  <Input label="API Anahtarı" value={key} onChange={(e) => setKey(e.target.value)} placeholder="ykg_live_…" autoComplete="off" />
                </StepItem>
              </>
            ) : (
              <>
                <StepHeading as="h3" size="section" description="Talepteki sipariş artık kargo durumunu kendisi gösterir.">
                  Bağlantı Kuruldu
                </StepHeading>
                <StepItem order={1} className="mt-4 flex min-w-0 items-center gap-2 rounded-lg bg-overlay p-1.5 pl-3 ring-1 ring-line">
                  <span className="min-w-0 flex-1 truncate text-base text-strong">{hook}</span>
                  <CopyButton value={hook} tone="primary" copiedFill resetAfter={2000} onCopied={(button) => celebrate(button)}>
                    Adresi Kopyala
                  </CopyButton>
                </StepItem>
              </>
            )}
          </StepFrame>
          <StepFrame className="mt-5">
            <div className="flex min-h-11 items-center justify-between gap-2">
              {step > 0 && step < 2 ? <StepBack /> : <span className="text-small text-muted">{step + 1} / 3</span>}
              {step < 2 ? (
                <StepAction to={step + 1} task={wait} disabled={step === 1 && key.trim().length < 6}>
                  {step === 0 ? "Anahtara Geç" : "Bağla"}
                </StepAction>
              ) : (
                <StepAction to={0} arrow={false}>
                  Başka Firma Ekle
                </StepAction>
              )}
            </div>
          </StepFrame>
        </StepFlow>
      </section>
    </Well>
  );
}
