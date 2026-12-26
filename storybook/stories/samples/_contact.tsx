"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { MailCheck, MessageSquareReply, Route } from "lucide-react";
import { BannerAlert } from "@/components/ui/banner-alert";
import { Button } from "@/components/ui/Button";
import { ContactList, type ContactItem } from "@/components/ui/contact-list";
import { Input } from "@/components/ui/input";
import { KeyValueList, type KeyValueItem } from "@/components/ui/key-value-list";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { StatefulButton } from "@/components/ui/stateful-button";
import { StepRail } from "@/components/ui/step-rail";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Answerer, OfficeMap } from "./_contact-aside";

/**
 * Contact section: the form beside the other ways to reach the team. The topic
 * decides what is asked (order number only for support, business name only for
 * sales) and which reply time is promised. Errors are announced and focus moves
 * to the first one; a failed send keeps every typed value. The aside shows who
 * will read it and whether the office is open. Company, people, phone, address
 * and hours are made up.
 */

export type Topic = "support" | "sales" | "other";
export type ContactMessage = { topic: Topic; name: string; email: string; message: string; orderNo?: string; company?: string };

type Field = "name" | "email" | "orderNo" | "message";
type Errors = Partial<Record<Field, string>>;

const TOPICS = [
  { value: "support", label: "Destek" },
  { value: "sales", label: "Satış" },
  { value: "other", label: "Diğer" },
] as const;

const COPY: Record<Topic, { message: string; reply: string; next: string }> = {
  support: { message: "Ne Oldu?", reply: "4 çalışma saati içinde", next: "Çözüm aynı e-posta zincirinde ilerler; yeniden form doldurman gerekmez." },
  sales: { message: "Neye İhtiyacın Var?", reply: "1 iş günü içinde", next: "Uygun olursa 20 dakikalık bir görüşme için saat öneririz." },
  other: { message: "Mesajın", reply: "2 iş günü içinde", next: "Mesajını ilgili kişiye aktarırız; yanıt ondan gelir." },
};

const CHANNELS: readonly ContactItem[] = [
  { kind: "phone", value: "0850 000 00 00" },
  { kind: "email", value: "merhaba@ornek.example" },
];
const ADDRESS = "Örnek Mahallesi, İskele Sokağı No: 12, Kadıköy, İstanbul";
const HOURS: readonly KeyValueItem[] = [
  { label: "Hafta İçi", value: "09:00 – 18:00" },
  { label: "Cumartesi", value: "10:00 – 14:00" },
  { label: "Pazar", value: "Kapalı" },
];

const EMPTY = { name: "", email: "", orderNo: "", company: "", message: "" };
const ORDER: readonly Field[] = ["name", "email", "orderNo", "message"];

function check(topic: Topic, values: typeof EMPTY): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Adını yaz.";
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "E-posta adresini ad@alan.example biçiminde yaz.";
  if (topic === "support") {
    const orderNo = values.orderNo.trim();
    if (!orderNo) errors.orderNo = "Sipariş numaranı yaz.";
    else if (!/^SP-\d{4}$/i.test(orderNo)) errors.orderNo = "Sipariş numarasını SP-4821 biçiminde yaz.";
  }
  if (!values.message.trim()) errors.message = "Birkaç cümleyle ne istediğini yaz.";
  return errors;
}

const defaultSend = () => new Promise<void>((resolve) => window.setTimeout(resolve, 900));

export function ContactSection({
  send = defaultSend,
  channels = CHANNELS,
  address = ADDRESS,
  hours = HOURS,
}: {
  send?: (message: ContactMessage) => Promise<unknown>;
  channels?: readonly ContactItem[];
  /** Empty string hides the office block. */
  address?: string;
  hours?: readonly KeyValueItem[];
}) {
  const id = useId();
  const [topic, setTopic] = useState<Topic>("support");
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const sentHeading = useRef<HTMLHeadingElement>(null);
  const busy = status === "sending";
  const phone = channels.find((item) => item.kind === "phone")?.value;
  const invalid = Object.keys(errors).length;
  const aside = channels.length > 0 || address !== "" || hours.length > 0;

  const bind = (field: keyof typeof EMPTY) => ({
    name: field,
    value: values[field],
    readOnly: busy,
    onChange: (event: { target: { value: string } }) => {
      const next = event.target.value;
      setValues((current) => ({ ...current, [field]: next }));
      setErrors((current) => {
        const rest = { ...current };
        delete rest[field as Field];
        return rest;
      });
    },
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const found = check(topic, values);
    const first = ORDER.find((field) => found[field]);
    // Flush first so the focused field is already described by its error.
    flushSync(() => setErrors(found));
    if (first) return (form.elements.namedItem(first) as HTMLElement).focus();
    setStatus("sending");
    try {
      await send({
        topic,
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
        ...(topic === "support" ? { orderNo: values.orderNo.trim() } : {}),
        ...(topic === "sales" && values.company.trim() ? { company: values.company.trim() } : {}),
      });
      flushSync(() => setStatus("sent"));
      sentHeading.current?.focus();
    } catch {
      setStatus("failed");
    }
  }

  function restart() {
    setValues((current) => ({ ...EMPTY, name: current.name, email: current.email }));
    setStatus("idle");
  }

  return (
    <section aria-labelledby={`${id}-title`} className="@container mx-auto w-full max-w-6xl px-4 py-12 md:px-6 md:py-20">
      <h2 id={`${id}-title`} className="text-display font-medium text-strong">
        İletişim
      </h2>
      <p className="mt-2 max-w-xl text-read text-body text-pretty">Formu doldur ya da sana uyan yoldan ulaş. Destek mesajlarına 4 çalışma saati içinde dönüyoruz.</p>

      <div className={cn("mt-8 grid gap-8 @3xl:gap-10", aside ? "@3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : "max-w-2xl")}>
        {/* Fields sit on the white surface itself: the usual well tone reads as disabled at this size. */}
        <div className="@container flex min-w-0 flex-col rounded-2xl bg-overlay p-5 shadow-raised ring-1 ring-inset ring-line-soft md:p-8 [&_.shadow-well]:bg-overlay">
          {status === "sent" ? (
            <div className="grid content-start gap-6">
              <div>
                <h3 ref={sentHeading} tabIndex={-1} className="outline-hidden text-heading font-medium text-strong">
                  Mesajın Bize Ulaştı
                </h3>
                <p className="mt-1 text-base break-words text-muted">
                  Konu: {TOPICS.find((item) => item.value === topic)?.label}
                  {topic === "support" ? ` · ${values.orderNo.trim()}` : ""}
                </p>
              </div>
              <StepRail
                aria-label="Sırada Ne Var"
                headingLevel={4}
                current={0}
                fill="static"
                steps={[
                  { icon: <MailCheck />, title: "Onay E-postası", description: <span className="break-words">Mesajının bir kopyasını {values.email.trim()} adresine gönderdik.</span> },
                  { icon: <MessageSquareReply />, title: "İlk Yanıt", description: `Ekipten biri ${COPY[topic].reply} yazar.` },
                  { icon: <Route />, title: "Sonrası", description: COPY[topic].next },
                ]}
              />
              <Button variant="secondary" className="justify-self-start" onClick={restart}>
                Yeni Mesaj Yaz
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} aria-label="İletişim Formu" className="mb-6 grid gap-5">
              <div className="grid gap-1.5">
                <p aria-hidden className="text-small font-semibold text-strong">
                  Konu
                </p>
                <SegmentedControl
                  aria-label="Konu"
                  options={TOPICS.map((item) => ({ ...item, disabled: busy }))}
                  value={topic}
                  onValueChange={(next) => {
                    setTopic(next);
                    setErrors({});
                  }}
                />
              </div>
              <div className="grid items-start gap-5 @md:grid-cols-2">
                <Input label="Adın" autoComplete="name" error={errors.name} {...bind("name")} />
                <Input label="E-posta Adresin" type="email" autoComplete="email" error={errors.email} {...bind("email")} />
              </div>
              {topic === "support" ? <Input label="Sipariş Numarası" hint="Onay e-postasının konusunda yazar, örneğin SP-4821." error={errors.orderNo} {...bind("orderNo")} /> : null}
              {topic === "sales" ? <Input label="İşletme Adı" hint="İsteğe bağlı." autoComplete="organization" {...bind("company")} /> : null}
              <Textarea label={COPY[topic].message} minRows={8} error={errors.message} {...bind("message")} />

              {status === "failed" ? (
                <BannerAlert
                  tone="danger"
                  announce
                  title="Mesaj Gönderilemedi"
                  description={`Bağlantı kurulamadı. Yazdıkların duruyor; yeniden gönder${phone ? ` ya da ${phone} numarasından ara` : ""}.`}
                />
              ) : null}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <StatefulButton type="submit" status={busy ? "loading" : "idle"} loadingLabel="Gönderiliyor" className="w-full @md:w-auto">
                  {status === "failed" ? "Yeniden Gönder" : "Mesajı Gönder"}
                </StatefulButton>
                <p role="alert" className="text-small text-danger empty:hidden">
                  {invalid > 0 ? `Göndermeden önce ${invalid} alanı düzelt.` : ""}
                </p>
              </div>
            </form>
          )}
          {status === "sent" ? null : (
            <dl className="mt-auto grid gap-4 border-t border-line pt-5 @md:grid-cols-3">
              {[
                ["Hemen", "Kopyası e-postana gelir."],
                [COPY[topic].reply.replace(" içinde", ""), "İçinde bir kişi yanıtlar."],
                ["Sonrası", "Aynı e-posta zincirinde sürer."],
              ].map(([when, what]) => (
                <div key={what}>
                  <dt className="text-base font-medium text-strong">{when}</dt>
                  <dd className="text-small text-muted">{what}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {aside ? (
          <div className="grid min-w-0 content-start gap-6">
            <Answerer topic={topic} />
            {channels.length > 0 ? <ContactList title="Telefon ve E-posta" items={channels} /> : null}
            {address ? (
              <div className="grid gap-2">
                <OfficeMap />
                <ContactList title="Ofis" items={[{ kind: "address", value: address }]} />
              </div>
            ) : null}
            {hours.length > 0 ? <KeyValueList title="Çalışma Saatleri" items={hours} /> : null}
          </div>
        ) : null}
      </div>
      <p className="mt-6 text-small text-muted">Örnek içerik: kişiler, telefon, adres ve saatler kurgusaldır.</p>
    </section>
  );
}
