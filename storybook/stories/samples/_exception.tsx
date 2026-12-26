"use client";

import { CircleCheck, FileWarning, Inbox, LayoutDashboard, Receipt, Settings2, ShieldAlert, Truck, Users } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { ShellNavGroup } from "@/components/ui/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { FactorList } from "@/components/ui/factor-list";
import { InsightCallout } from "@/components/ui/insight-callout";
import { KeyValueList } from "@/components/ui/key-value-list";
import { OptionCards } from "@/components/ui/option-cards";
import { Sheet } from "@/components/ui/sheet";
import { Stamp } from "@/components/ui/stamp";
import { Toaster, toast } from "@/components/ui/toast";
import { ValueDiff } from "@/components/ui/value-diff";
import { cn } from "@/lib/utils";
import { BrandMark, Shell } from "./_dashboards";
import type { SideRow, SideView } from "./_live-shell";

/**
 * İstisna çözümü (ad, metin, veri kurgusal):
 * fatura işleme hattında otomatik kontrolden geçemeyen bir kaydı insan çözer.
 *
 * - Üst bant: durum, sorumlu, sonraki eylem, risk (tek satır, dört alan).
 * - Kanıt: fatura kesiti (token'la çizilmiş) + `ValueDiff` (farklı grup vurgulu).
 * - "Neden Başarısız Oldu" `InsightCallout`; "Nasıl Çözmek İstiyorsun?"
 *   `OptionCards` (biri kilitli ve nedeni yazılı), gönder butonu.
 * - Sağda `FactorList` ("Neden Önce") ve tedarikçi kartı.
 * - Akış: Gönder → "Düzeltme Bekleniyor" → (simüle) "Kabul Edildi".
 */

const CARD = "rounded-xl bg-overlay shadow-raised ring-1 ring-line";

const NAV: readonly ShellNavGroup[] = [
  {
    label: "Fatura Hattı",
    items: [
      { href: "#pano", label: "Pano", icon: <LayoutDashboard /> },
      { href: "#faturalar", label: "Faturalar", icon: <Receipt /> },
      { href: "#istisnalar", label: "İstisnalar", icon: <FileWarning /> },
      { href: "#gelen", label: "Gelen Kutusu", icon: <Inbox /> },
      { href: "#tedarikciler", label: "Tedarikçiler", icon: <Truck /> },
      { href: "#ekip", label: "Ekip", icon: <Users /> },
    ],
  },
  { items: [{ href: "#ayarlar", label: "Ayarlar", icon: <Settings2 /> }] },
];

const row = (id: string, title: string, detail: string, value: string, status: string, open = false, tone: SideRow["tone"] = open ? "warning" : "success"): SideRow => ({ id, title, detail, value, status, tone, open, facts: [["Kayıt", detail]] });

/** The other exceptions of the queue. */
const QUEUE = [
  { id: "x2", title: "Sipariş Numarası Eksik", detail: "Kuzey Fırın · F-2026-0477", value: "₺6.120" },
  { id: "x3", title: "Tutar Siparişi Aşıyor", detail: "Ada Kırtasiye · F-2026-0469", value: "₺3.940" },
  { id: "x4", title: "Mükerrer Fatura Şüphesi", detail: "Işık Elektrik · F-2026-0466", value: "₺12.800" },
];

const PLACES: Record<string, SideView> = {
  "#pano": { title: "Pano", note: "Hattın bu haftaki durumu.", rows: [row("p1", "Gelen Fatura", "Son 7 gün", "128", "Olağan"), row("p2", "Kendiliğinden Onaylanan", "Son 7 gün", "%91", "Olağan"), row("p3", "Açık İstisna", "Bekleyen", "4", "İncele", false, "warning")] },
  "#faturalar": { title: "Faturalar", note: "Hattaki son faturalar.", rows: [row("f1", "Mavi Liman Ticaret", "F-2026-0481", "₺48.250", "İstisnada", false, "warning"), row("f2", "Kuzey Fırın", "F-2026-0477", "₺6.120", "İstisnada", false, "warning"), row("f3", "Işık Elektrik", "F-2026-0465", "₺9.400", "Ödendi"), row("f4", "Ada Kırtasiye", "F-2026-0462", "₺1.260", "Ödendi")] },
  "#gelen": { title: "Gelen Kutusu", note: "Tedarikçilerden gelen yanıtlar.", action: { label: "Okundu Olarak İşaretle", done: "Okundu" }, rows: [row("m1", "Kuzey Fırın Yanıt Verdi", "Sipariş numarası ekte", "1 sa", "Yeni", true), row("m2", "Işık Elektrik Belge Gönderdi", "Teslim tutanağı", "Dün", "Yeni", true), row("m3", "Ada Kırtasiye Onayladı", "Tutar düzeltmesi", "3 Gün", "Okundu")] },
  "#tedarikciler": { title: "Tedarikçiler", note: "Faturası hatta olan şirketler.", rows: [row("t1", "Mavi Liman Ticaret", "Lojistik, 2022'den beri", "14 fatura", "Açık İstisna", false, "warning"), row("t2", "Kuzey Fırın", "Gıda, 2024'ten beri", "31 fatura", "Açık İstisna", false, "warning"), row("t3", "Işık Elektrik", "Bakım, 2021'den beri", "58 fatura", "Sorunsuz")] },
  "#ekip": { title: "Ekip", note: "İstisnaları çözenler.", rows: [row("e1", "Deniz Arda", "Hesaplar Ödenecek", "4 açık", "Çevrimiçi"), row("e2", "Seda Kaya", "Satın Alma", "1 açık", "Çevrimiçi"), row("e3", "Cem Yıldız", "Finans Müdürü", "0 açık", "İzinde", false, "neutral")] },
  "#ayarlar": { kind: "settings", title: "Ayarlar", note: "Hattın hangi faturayı durduracağı.", groups: [{ title: "Kontroller", items: [{ label: "Vergi Numarası Uyuşmazlığında Durdur", on: true }, { label: "IBAN Değişince Durdur", on: true }, { label: "Sipariş Numarası Zorunlu" }] }] },
};

type Phase = "acik" | "bekliyor" | "kabul" | "reddedildi";

const PHASE: Record<Phase, { badge: string; tone: "warning" | "primary" | "success" | "danger"; status: string; next: string }> = {
  acik: { badge: "Açık", tone: "warning", status: "Karar Bekliyor", next: "Çözüm yolunu seç" },
  bekliyor: { badge: "Düzeltme Bekleniyor", tone: "primary", status: "Tedarikçide", next: "Tedarikçi yanıtı (2 gün)" },
  kabul: { badge: "Çözüldü", tone: "success", status: "Çözüldü", next: "Ödeme hattına devredildi" },
  reddedildi: { badge: "Reddedildi", tone: "danger", status: "Reddedildi", next: "Tedarikçi yeni fatura keser" },
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 px-4 py-3 sm:px-5">
      <dt className="text-small font-medium text-muted">{label}</dt>
      <dd className="mt-0.5 text-base font-semibold text-strong">{children}</dd>
    </div>
  );
}

/** Fatura kesiti: gerçek görsel yok, token'la çizilmiş satırlar; vergi numarası alanı vurgulu. */
function InvoiceCrop() {
  return (
    <figure
      role="img"
      aria-label="Fatura kesiti: Mavi Liman Ticaret, fatura numarası F-2026-0481, vergi numarası 1003847256000 3 olarak yazılmış."
      className="m-0 rounded-lg bg-surface p-4 ring-1 ring-line"
    >
      <div aria-hidden className="grid gap-2.5">
        <div className="flex items-center justify-between gap-4">
          <span className="h-3 w-28 rounded-sm bg-line-strong" />
          <span className="font-mono text-micro text-muted">F-2026-0481</span>
        </div>
        <span className="h-2 w-48 rounded-sm bg-line" />
        <span className="h-2 w-40 rounded-sm bg-line" />
        <div className="mt-1 flex flex-wrap items-center gap-2 rounded-md bg-danger-wash px-2.5 py-2 ring-1 ring-danger/30">
          <span className="text-micro font-medium text-body">VKN</span>
          <span className="font-mono text-small font-semibold text-danger">100 3847 2560 0003</span>
        </div>
        <div className="mt-1 grid grid-cols-[1fr_auto] gap-x-6 gap-y-2">
          <span className="h-2 w-36 rounded-sm bg-line" />
          <span className="h-2 w-14 rounded-sm bg-line" />
          <span className="h-2 w-28 rounded-sm bg-line" />
          <span className="h-2 w-16 rounded-sm bg-line" />
        </div>
      </div>
    </figure>
  );
}

export function IstisnaCozumu({ initialPhase = "acik" }: { initialPhase?: Phase } = {}) {
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const [choice, setChoice] = useState("iste");
  const p = PHASE[phase];
  const [listOpen, setListOpen] = useState(false);

  function submit() {
    if (choice === "reddet") {
      setPhase("reddedildi");
      toast.success("Fatura Reddedildi", { description: "Mavi Liman Ticaret'e iade bildirimi gönderildi." });
      return;
    }
    setPhase("bekliyor");
    toast.success("Düzeltme İstendi", { description: "Mavi Liman Ticaret'e hazır mesaj ve güvenli bağlantı gönderildi." });
  }

  function accept() {
    setPhase("kabul");
    toast.success("Düzeltildi ve Kabul Edildi", { description: "F-2026-0481 ödeme hattına döndü." });
  }


  return (
    <>
    <Shell brand={{ name: "Fatura Hattı", href: "#istisnalar", logo: <BrandMark><ShieldAlert /></BrandMark> }} groups={NAV} current="#istisnalar" views={PLACES} user={{ name: "Deniz Arda", detail: "Hesaplar Ödenecek" }}>
      <div className="flex w-full min-w-0 flex-col gap-5 px-4 py-6 sm:px-6 lg:py-7">
        <nav aria-label="Yol" className="flex flex-wrap items-center gap-1.5 text-small text-muted">
          <button type="button" aria-haspopup="dialog" onClick={() => setListOpen(true)} className="inline-flex min-h-11 items-center rounded-sm hover:text-strong hover:underline pointer-fine:min-h-6">
            İstisnalar
          </button>
          <span aria-hidden>/</span>
          <span aria-current="page" className="font-medium text-strong">
            KDV Numarası Uyuşmuyor
          </span>
        </nav>

        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-[min(100%,18rem)] flex-1">
            <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-heading font-semibold tracking-tight text-strong">
              KDV Numarası Uyuşmuyor
              <Badge tone={p.tone} dot>
                {p.badge}
              </Badge>
              <span className="rounded-sm bg-surface-raised px-1.5 py-0.5 font-mono text-micro tracking-wide text-body">Örnek Veri</span>
            </h1>
            <p className="mt-1 text-base text-muted">Fatura F-2026-0481 · Mavi Liman Ticaret · ₺48.250</p>
          </div>
          {phase === "kabul" ? <Stamp tone="success" label="Kabul Edildi" size="sm" /> : null}
        </header>

        <dl className={cn(CARD, "grid grid-cols-2 divide-line-soft max-lg:[&>*:nth-child(n+3)]:border-t max-lg:[&>*:nth-child(2n)]:border-s lg:grid-cols-4 lg:[&>*+*]:border-s [&>*]:border-line-soft")}>
          <Field label="Durum">{p.status}</Field>
          <Field label="Sorumlu">Deniz Arda</Field>
          <Field label="Sonraki Eylem">{p.next}</Field>
          <Field label="Risk">
            <span className={phase === "kabul" ? "text-success" : "text-danger"}>{phase === "kabul" ? "Düştü" : "Yüksek"}</span>
          </Field>
        </dl>

        <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-5 [&>*:last-child]:flex-1">
            <section aria-labelledby="kanit" className={cn(CARD, "grid gap-4 p-4 sm:p-5")}>
              <h2 id="kanit" className="text-read font-semibold text-strong">
                Kanıt
              </h2>
              <InvoiceCrop />
              <ValueDiff
                rows={[
                  { label: "Faturada Yazan", groups: ["100", "3847", "2560", "0003"], tone: "bad", note: "Tedarikçi faturaya elle yazmış" },
                  { label: "Doğrulanmış Kayıt", groups: ["100", "3847", "2650", "0003"], tone: "good", note: "Vergi sicilinden 3 Mart'ta doğrulandı" },
                ]}
              />
            </section>

            <InsightCallout title="Neden Başarısız Oldu" kind="warning" label="Dikkat">
              Faturadaki vergi numarasının üçüncü grubu, doğrulanmış tedarikçi kaydıyla uyuşmuyor. İki rakam yer değiştirmiş gibi görünüyor; bu hata türü ödemenin yanlış tüzel kişiye gitmesine yol açabilir.
            </InsightCallout>

            <section aria-labelledby="coz" className={cn(CARD, "grid gap-4 p-4 sm:p-5")}>
              <h2 id="coz" className="sr-only">
                Çözüm
              </h2>
              {phase === "kabul" ? (
                <InsightCallout title="Düzeltildi ve Kabul Edildi" kind="success" label="Sonuç" icon={CircleCheck}>
                  Mavi Liman Ticaret düzeltilmiş faturayı gönderdi. Vergi numarası kayıtla eşleşti ve fatura ödeme hattına döndü.
                </InsightCallout>
              ) : phase === "reddedildi" ? (
                <InsightCallout title="Fatura Reddedildi" kind="warning" label="Sonuç">
                  Tedarikçiye iade bildirimi gitti. Yeni fatura geldiğinde hat yeniden başlar.
                </InsightCallout>
              ) : phase === "bekliyor" ? (
                <div className="grid gap-3">
                  <p className="text-base text-body">Mavi Liman Ticaret'e düzeltme isteği gitti. Yanıt gelince fatura kendiliğinden yeniden kontrol edilir.</p>
                  <div>
                    <Button variant="secondary" size="sm" onClick={accept}>
                      Tedarikçi Yanıtını Simüle Et
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <OptionCards
                    legend="Nasıl Çözmek İstiyorsun?"
                    value={choice}
                    onValueChange={setChoice}
                    options={[
                      { value: "iste", title: "Tedarikçiden Düzeltme İste", description: "Hazır mesaj ve güvenli bağlantı gönderilir; düzeltilmiş fatura gelince hat devam eder.", badge: "Önerilen" },
                      { value: "burada", title: "Burada Düzelt", description: "Numarayı kendin düzeltip faturayı yeniden gönder.", locked: { reason: "Mevcut değil: vergi numarasını yalnız tedarikçi değiştirebilir." } },
                      { value: "reddet", title: "Faturayı Reddet", description: "Fatura iade edilir; tedarikçi yeni fatura keser." },
                    ]}
                  />
                  <div className="flex justify-end">
                    <Button variant="brand" onClick={submit}>
                      {choice === "reddet" ? "Faturayı Reddet" : "Düzeltme İste"}
                    </Button>
                  </div>
                </>
              )}
            </section>
          </div>

          <aside aria-label="Bağlam" className="flex min-w-0 flex-col gap-5 [&>*:last-child]:flex-1">
            <div className={cn(CARD, "p-4 sm:p-5")}>
              <FactorList
                title="Neden Önce"
                severity={phase === "kabul" ? "low" : "critical"}
                factors={[
                  { label: "Vergi Numarası", value: "Uyuşmuyor", hint: "3. grup: 2560 ≠ 2650", tone: "danger" },
                  { label: "Tutar", value: "₺48.250", hint: "Aylık ortalamanın 3 katı", tone: "warning" },
                  { label: "Banka Hesabı", value: "Değişmiş", hint: "Son faturadan farklı IBAN", tone: "warning" },
                  { label: "Tedarikçi Geçmişi", value: "14 temiz fatura" },
                ]}
              />
            </div>
            <section aria-labelledby="ted" className={cn(CARD, "p-4 sm:p-5")}>
              <h2 id="ted" className="text-read font-semibold text-strong">
                Tedarikçi
              </h2>
              <p className="mt-2 text-base font-semibold text-strong">Mavi Liman Ticaret</p>
              <p className="text-small text-muted">Lojistik · 2022'den beri tedarikçi</p>
              <KeyValueList
                className="mt-2"
                items={[
                  { label: "Toplam Fatura", value: "14" },
                  { label: "Açık İstisna", value: phase === "kabul" ? "0" : "1" },
                  { label: "Ort. Yanıt Süresi", value: "1,8 gün" },
                ]}
              />
            </section>
          </aside>
        </div>
      </div>
    </Shell>
    <Sheet open={listOpen} onOpenChange={setListOpen} side="right" title="Açık İstisnalar" description="Sıradaki kayıtlar">
      <ul className="divide-y divide-line-soft">
        {[{ id: "x1", title: "KDV Numarası Uyuşmuyor", detail: "Mavi Liman Ticaret · F-2026-0481", value: "Şu An Açık" }, ...QUEUE].map((x) => (
          <li key={x.id} className="flex items-center justify-between gap-3 py-3">
            <span className="min-w-0">
              <span className="block text-base font-medium text-strong">{x.title}</span>
              <span className="block text-small text-muted">{x.detail}</span>
            </span>
            <span className="shrink-0 text-small text-body tabular-nums">{x.value}</span>
          </li>
        ))}
      </ul>
    </Sheet>
    <Toaster />
    </>
  );
}
