"use client";

import { useRef, useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { StepAction, StepBack, StepFlow, StepFrame, StepHeading, StepItem } from "@/components/ui/step-flow";
import { useSuccessBloom } from "@/components/ui/success-bloom";
import { Cell } from "./_ui";

/**
 * Randevu Akışı turunun kuyuları (19 Aralık 2026): adım akışının geçişi
 * kendi düzeninde (`StepFrame`), başarı dalgası kopyala butonunda. Kıyı
 * Kahve kurgusu; adres ÖRNEK.
 */

const STEPS = [
  { title: "Kafeni Seç", text: "Çeşme Liman Kafe" },
  { title: "Teslim Gününü Seç", text: "Her salı, sabah 09.00" },
  { title: "Sipariş Hazır", text: "12 kg Gece Harmanı" },
] as const;

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 350));

function MiniFlow() {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  return (
    <StepFlow step={step} total={STEPS.length} onStepChange={setStep} label="Toptan Sipariş" className="mx-auto w-full max-w-80 rounded-xl bg-overlay p-5 shadow-raised">
      <StepFrame>
        <StepHeading as="h2" size="section" description={current.text}>
          {current.title}
        </StepHeading>
        <StepItem order={1} className="mt-4 flex gap-1.5">
          {STEPS.map((s, i) => (
            <span key={s.title} aria-hidden className={i <= step ? "h-1 flex-1 rounded-full bg-strong" : "h-1 flex-1 rounded-full bg-surface-raised"} />
          ))}
        </StepItem>
      </StepFrame>
      <StepFrame className="mt-5">
        <div className="flex min-h-11 items-center justify-between gap-2">
          {step > 0 ? <StepBack /> : <span className="text-small text-muted">3 adım</span>}
          <StepAction to={step < STEPS.length - 1 ? step + 1 : 0} task={wait} arrow={step < STEPS.length - 1}>
            {["Gününü Seç", "Siparişi Oluştur", "Yeni Sipariş"][step]}
          </StepAction>
        </div>
      </StepFrame>
    </StepFlow>
  );
}

function BloomCopy() {
  const box = useRef<HTMLDivElement>(null);
  const celebrate = useSuccessBloom(box);
  return (
    <div ref={box} className="mx-auto grid w-full max-w-md gap-3 rounded-xl bg-overlay p-4 shadow-raised">
      <p className="text-small text-muted">Toptan sipariş bağlantın hazır</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <span className="grow text-base font-medium text-strong">kiyikahve.example/toptan</span>
        <CopyButton value="https://kiyikahve.example/toptan" tone="primary" copiedFill resetAfter={2000} onCopied={(button) => celebrate(button)}>
          Bağlantıyı Kopyala
        </CopyButton>
      </div>
    </div>
  );
}

export function StepFlowCell() {
  return (
    <Cell file="step-flow" name="Adım Akışı" note="Kurulum ekranının geçişi: bekleyen buton, buğulanan çıkış, kademeli giriş, odak başlıkta." span={3}>
      <MiniFlow />
    </Cell>
  );
}

export function SuccessBloomCell() {
  return (
    <Cell file="success-bloom" name="Başarı Dalgası" note="Gerçek başarı anında yeşil halka, kısa bükülme ve noktalar; hareket azaltmada yok." span={3}>
      <BloomCopy />
    </Cell>
  );
}
