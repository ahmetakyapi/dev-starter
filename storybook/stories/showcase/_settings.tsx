"use client";

import { useState } from "react";
import { Bell, ChevronDown, Settings2, Shield, SlidersHorizontal, UserRound } from "lucide-react";
import { BannerAlert } from "@/components/ui/banner-alert";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorPicker } from "@/components/ui/color-picker";
import { Dial } from "@/components/ui/dial";
import { Divider } from "@/components/ui/divider";
import { HalftoneImage } from "@/components/ui/halftone-image";
import { Input } from "@/components/ui/input";
import { InputOTP } from "@/components/ui/input-otp";
import { Kbd, KbdCombo } from "@/components/ui/kbd";
import { NumberField } from "@/components/ui/number-field";
import { PaletteSwitcher } from "@/components/ui/palette-switcher";
import { PasswordField } from "@/components/ui/password-field";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { CodeBlock } from "@/components/ui/code-block";
import { Meter, SegmentedMeter } from "@/components/ui/meter";
import { SignaturePad, type SignatureValue } from "@/components/ui/signature-pad";
import { TimeScrubber, formatClock } from "@/components/ui/time-scrubber";
import { TocNav } from "@/components/ui/toc-nav";
import { SettingsDialog, SettingsRow, SettingsSection, type SettingsTab } from "@/components/ui/settings-dialog";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { TagInput } from "@/components/ui/tag-input";
import { Terminal } from "@/components/ui/terminal";
import { Textarea } from "@/components/ui/textarea";
import { ME, TAG_COLORS, TAG_SUGGESTIONS, TICKETS, WORKSPACE } from "./_data";
import { HelpWell, IntegrationsWell } from "./_settings-extra";
import { ActivityWell } from "./_extra-l";
import { SetupWell } from "./_extra-n";
import { CarrierConnectWell } from "./_extra-x";
import { WorkspaceWell } from "./_extra-p";
import { UsageWell } from "./_extra-w";
import { PageBar, Well, WellTitle, useApp } from "./_ui";

const LANGS = [
  { value: "tr", label: "Türkçe" },
  { value: "en", label: "İngilizce" },
  { value: "de", label: "Almanca" },
];
const ZONES = [
  { value: "ist", label: "İstanbul (GMT+3)" },
  { value: "ber", label: "Berlin (GMT+1)" },
  { value: "lon", label: "Londra (GMT+0)" },
];

const QUICK: readonly SettingsTab[] = [
  {
    value: "genel",
    label: "Genel",
    icon: <SlidersHorizontal />,
    content: (
      <SettingsSection title="Bölge" description="Tarih, saat ve tutarlar bu ayarlara göre yazılır.">
        <SettingsRow label="Dil" hint="Arayüz metinleri">
          <Select label="Dil" hideLabel defaultValue="tr" items={LANGS} />
        </SettingsRow>
        <SettingsRow label="Saat Dilimi">
          <Select label="Saat Dilimi" hideLabel defaultValue="ist" items={ZONES} />
        </SettingsRow>
      </SettingsSection>
    ),
  },
  {
    value: "bildirim",
    label: "Bildirimler",
    icon: <Bell />,
    content: (
      <SettingsSection title="Anında Bildirim" description="Bu cihazda geçerli.">
        <Switch label="Acil Talep Geldiğinde" hint="Öncelik Acil olan her yeni talep." defaultChecked />
        <Switch label="Sipariş Geciktiğinde" hint="Kargo teslim tarihini geçince." defaultChecked />
        <Switch label="Asistan İşi Bitirdiğinde" hint="Uzun planlar tamamlanınca." />
      </SettingsSection>
    ),
  },
  {
    value: "gizlilik",
    label: "Gizlilik",
    icon: <Shield />,
    content: (
      <SettingsSection title="Veri" description="Asistanın neyi gördüğünü belirler.">
        <Switch label="Asistan Sipariş Tutarlarını Görsün" hint="Kapatırsan özetlerde tutar yerine adet yazılır." defaultChecked />
        <Switch label="Sohbet Geçmişini Sakla" hint="Kapatırsan sohbetler 30 gün sonra silinir." defaultChecked />
      </SettingsSection>
    ),
  },
];

const SHORTCUTS: readonly { keys: readonly string[]; label: string; spoken: string }[] = [
  { keys: ["⌘", "K"], label: "Komut paletini aç", spoken: "Command K" },
  { keys: ["⌘", "B"], label: "Kenar çubuğunu daralt", spoken: "Command B" },
  { keys: ["↑", "↓"], label: "Komut paletinde gezin", spoken: "Yukarı Aşağı" },
  { keys: ["Esc"], label: "Açık pencereyi kapat", spoken: "Escape" },
  { keys: ["⇧", "↵"], label: "Asistanda yeni satır", spoken: "Shift Enter" },
];

const WEBHOOK_URL = `https://api.${WORKSPACE.domain}/talep`;

const WEBHOOK_TABS = [
  {
    label: "cURL",
    code: `curl -X POST ${WEBHOOK_URL} \\\n  -H "Content-Type: application/json" \\\n  -H "Pusula-Imza: sha256=…" \\\n  -d '{"olay":"talep.acildi","talep":"PSL-1186"}'`,
  },
  {
    label: "JavaScript",
    code: `await fetch("${WEBHOOK_URL}", {\n  method: "POST",\n  headers: { "Content-Type": "application/json", "Pusula-Imza": imza },\n  body: JSON.stringify({ olay: "talep.acildi", talep: "PSL-1186" }),\n});`,
  },
] as const;

/** Webhook testinin dökümü: komut, bekleme, Pusula'nın gönderdiği olay ve alıcının yanıtı. */
const WEBHOOK_TEST = [
  { kind: "command", text: `curl -X POST ${WEBHOOK_URL} -d '{"olay":"test"}'` },
  { kind: "comment", text: "Pusula imzalı bir deneme olayı gönderiyor" },
  { kind: "output", text: "HTTP/2 200", tone: "success" },
  { kind: "output", text: '{"alindi":true,"olay":"test"}', tone: "body" },
] as const;

/** Profil fotoğrafı yerine nötr bir portre silueti; yarım ton paletin tonuna basar. */
const PORTRAIT = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
<defs>
<radialGradient id="bg" cx="0.3" cy="0.2" r="1"><stop offset="0" stop-color="white"/><stop offset="1" stop-color="silver"/></radialGradient>
<radialGradient id="f" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stop-color="white"/><stop offset="0.5" stop-color="gray"/><stop offset="1" stop-color="black"/></radialGradient>
</defs>
<rect width="240" height="240" fill="url(#bg)"/>
<ellipse cx="120" cy="250" rx="98" ry="76" fill="url(#f)"/>
<circle cx="120" cy="98" r="50" fill="url(#f)"/>
</svg>`)}`;

const SECTIONS = [
  { id: "ayar-profil", label: "Profil" },
  { id: "ayar-bildirim", label: "Bildirimler" },
  { id: "ayar-gorunum", label: "Görünüm" },
  { id: "ayar-satis", label: "Satış" },
  { id: "ayar-guvenlik", label: "Güvenlik" },
  { id: "ayar-kisayol", label: "Kısayollar" },
  { id: "ayar-etiket", label: "Etiketler" },
  { id: "ayar-alan", label: "Dosya Alanı" },
  { id: "ayar-entegrasyon", label: "Entegrasyonlar" },
  { id: "ayar-webhook", label: "Webhook" },
  { id: "ayar-yardim", label: "Yardım" },
] as const;

export function AyarlarPage() {
  const { notify } = useApp();
  const [quickOpen, setQuickOpen] = useState(false);
  const [signature, setSignature] = useState(`${ME.name}\n${ME.role} · ${WORKSPACE.name}\n0258 *** 41 07`);
  const [twoStep, setTwoStep] = useState(true);
  const [digestAt, setDigestAt] = useState(8 * 60 + 30);
  const [handSign, setHandSign] = useState<SignatureValue>(null);
  const [verified, setVerified] = useState(false);
  const [otpError, setOtpError] = useState<string | undefined>();
  const [tags, setTags] = useState<string[]>(["Kargo", "Fatura", "Teklif", "İade"]);
  const [tagColor, setTagColor] = useState<string>(TAG_COLORS[0].value);
  const usedTags = new Set(TICKETS.flatMap((t) => t.tags));

  return (
    <div className="flex min-h-full flex-col">
      <PageBar
        title="Ayarlar"
        crumb="Çalışma Alanı"
        description={`${WORKSPACE.name} · ${WORKSPACE.plan} · Değişiklikler Anında Kaydedilir`}
        actions={
          // Tetikleyici Pusula'nın başlık butonu (öteki sayfalarla aynı boy); pencere kontrollü.
          <>
            <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => setQuickOpen(true)}>
              <Settings2 aria-hidden />
              Hızlı Ayarlar
            </Button>
            <SettingsDialog tabs={QUICK} open={quickOpen} onOpenChange={setQuickOpen} title="Hızlı Ayarlar" description="Bu cihazdaki Pusula tercihleri." />
          </>
        }
      />

      <TocNav label="Ayar Bölümleri" sections={SECTIONS} className="px-4 pt-4 sm:px-6" />

      <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-2">
        <Well labelledBy="ayar-profil">
          <WellTitle id="ayar-profil" hint="Yanıtlarının altında müşteriye görünür.">
            Profil
          </WellTitle>
          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-center gap-4">
              <div className="size-20 shrink-0 overflow-hidden rounded-full bg-overlay shadow-raised">
                <HalftoneImage src={PORTRAIT} alt={`${ME.name} profil fotoğrafı, yarım ton önizleme`} cell={6} className="size-full text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-small font-medium text-strong">Profil Fotoğrafı</p>
                <p className="text-small text-muted">Yanıtlarının yanında paletin tonunda, noktalarla basılır.</p>
              </div>
            </div>
            <Input label="Ad Soyad" leadingIcon={UserRound} defaultValue={ME.name} autoComplete="name" />
            <Input
              label="Yanıt Adresi"
              defaultValue={ME.email.split("@")[0]}
              suffix={`@${WORKSPACE.domain}`}
              autoComplete="off"
              spellCheck={false}
              hint="Müşteriye giden yanıtlar bu adresten çıkar."
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select label="Dil" defaultValue="tr" items={LANGS} />
              <Select label="Saat Dilimi" defaultValue="ist" items={ZONES} />
            </div>
            <Textarea
              label="E-posta İmzası"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              maxLength={160}
              minRows={3}
              hint="Talep yanıtlarının sonuna eklenir."
            />
          </div>
          <Divider label="Mesai Dışı" align="start" tone="soft" className="my-3" />
          <div className="grid grid-cols-1 divide-y divide-line-soft">
            <Switch label="Otomatik Yanıt" hint="18.00–09.00 arası gelen taleplere sabah dönüleceği yazılır." defaultChecked />
            <Switch label="Acil Talepte Beni Ara" hint="Mesai dışında yalnızca Acil öncelikte." />
          </div>
        </Well>

        <Well labelledBy="ayar-bildirim">
          <WellTitle id="ayar-bildirim" hint="Ne zaman ve nereden haber verelim?">
            Bildirim Tercihleri
          </WellTitle>
          <div className="grid grid-cols-1 divide-y divide-line-soft">
            <Switch label="Acil Talepler" hint="Öncelik Acil olan her yeni talep." defaultChecked />
            <Switch label="Geciken Siparişler" hint="Kargo teslim tarihini geçince." defaultChecked />
            <Switch label="Haftalık Özet" hint="Pazartesi 09.00, ekibin tamamına." />
          </div>
          <Divider label="Kanallar" align="start" tone="soft" className="my-3" />
          <div className="grid grid-cols-1">
            <Checkbox label="Uygulama İçi" hint="Üst çubuktaki zil." defaultChecked />
            <Checkbox label="E-Posta" hint={ME.email} defaultChecked />
            <Checkbox label="SMS" hint="Yalnızca acil talepler için." />
          </div>
          <Divider label="Ses" align="start" tone="soft" className="my-3" />
          <div className="flex flex-wrap items-center gap-5">
            <Dial label="Bildirim Sesi" min={0} max={100} step={5} defaultValue={60} unit="%" size={112} />
            <p className="max-w-56 text-small text-muted">Uygulama içi bildirimin bu cihazdaki sesi; sıfırda bildirim sessiz gelir.</p>
          </div>
        </Well>

        <Well labelledBy="ayar-gorunum">
          <WellTitle id="ayar-gorunum" hint="Seçim bu tarayıcıda saklanır.">
            Görünüm
          </WellTitle>
          <div className="grid grid-cols-1 gap-5">
            <div className="grid grid-cols-1 gap-2">
              <p className="text-small font-semibold text-strong">Renk Paleti ve Tema</p>
              <PaletteSwitcher initialPalette="signature" initialTheme={null} floating={false} className="justify-self-start" />
            </div>
            <RadioGroup
              name="yogunluk"
              legend="Tablo Yoğunluğu"
              defaultValue="rahat"
              options={[
                { value: "rahat", label: "Rahat", hint: "Sayfada 8 talep" },
                { value: "sik", label: "Sık", hint: "Sayfada 14 talep" },
              ]}
            />
          </div>
        </Well>

        <Well labelledBy="ayar-satis">
          <WellTitle id="ayar-satis" hint="Teklif ve sipariş formlarında uygulanır.">
            Satış Kuralları
          </WellTitle>
          <div className="grid grid-cols-1 gap-6">
            <Slider label="Temsilcinin Verebileceği En Yüksek İndirim" defaultValue={0.12} min={0} max={0.3} step={0.01} format={{ style: "percent" }} marks={[0, 0.1, 0.2, 0.3]} showMarkLabels />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberField label="En Az Sipariş" defaultValue={2500} min={0} step={250} format={{ style: "currency", currency: "TRY", maximumFractionDigits: 0 }} hint="Altında sipariş açılamaz." />
              <NumberField label="Teslim Süresi" defaultValue={4} min={1} max={21} hint="İş günü; aşınca sipariş Gecikti olur." />
            </div>
          </div>
        </Well>

        <Well labelledBy="ayar-guvenlik">
          <WellTitle id="ayar-guvenlik" hint="Hesaba yeni bir cihazdan girerken SMS kodu sorulur.">
            Güvenlik
          </WellTitle>
          <div className="grid grid-cols-1 gap-4">
            <Switch
              label="İki Adımlı Doğrulama"
              hint="0532 *** ** 47 numarasına kod gönderilir."
              checked={twoStep}
              onChange={(e) => {
                setTwoStep(e.target.checked);
                setVerified(false);
                setOtpError(undefined);
              }}
            />
            {twoStep ? (
              verified ? (
                <BannerAlert tone="success" title="İki Adımlı Doğrulama Açık" description="Yeni cihazlarda giriş yaparken SMS kodu sorulacak." announce />
              ) : (
                <div className="grid grid-cols-1 gap-3 rounded-lg bg-surface p-4 ring-1 ring-inset ring-line-soft">
                  <InputOTP
                    label="Doğrulama Kodu"
                    hint="Telefonuna gelen 6 haneli kodu yaz."
                    error={otpError}
                    onValueChange={() => setOtpError(undefined)}
                    onComplete={(code) => {
                      if (code === "000000") {
                        setOtpError("Kod hatalı, yeniden dene.");
                        return;
                      }
                      setVerified(true);
                      notify({ tone: "success", title: "İki Adımlı Doğrulama Açıldı" });
                    }}
                  />
                </div>
              )
            ) : null}
            <p className="text-small text-muted">Ekipte {WORKSPACE.seats.used} kişiden 4'ü iki adımlı doğrulamayı açtı.</p>
            {/* Form yok: örnek uygulamada şifre gönderilmez (tarayıcının şifre kaydetme sorusu açılmasın, _login.tsx). */}
            <PasswordField label="Yeni Şifre" name="new-password" />
          </div>
        </Well>

        <section aria-labelledby="ayar-kisayol" className="flex h-full flex-col rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line sm:p-5">
          <WellTitle id="ayar-kisayol" hint="Mac'te ⌘, Windows ve Linux'ta Ctrl.">
            Klavye Kısayolları
          </WellTitle>
          <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-1">
            {SHORTCUTS.map((s) => (
              <li key={s.label} className="flex items-center justify-between gap-3 border-b border-line-soft py-2.5 text-base text-body">
                {s.label}
                {s.keys.length > 1 ? <KbdCombo keys={s.keys} label={s.spoken} /> : <Kbd label={s.spoken}>{s.keys[0]}</Kbd>}
              </li>
            ))}
          </ul>
        </section>

        <Well labelledBy="ayar-etiket" className="lg:col-span-2">
          <WellTitle id="ayar-etiket" hint={`Gelen kutusunda ${usedTags.size} etiket kullanılıyor.`}>
            Talep Etiketleri
          </WellTitle>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
            <TagInput
              label="Hızlı Etiketler"
              value={tags}
              onValueChange={setTags}
              suggestions={TAG_SUGGESTIONS}
              maxTags={8}
              hint="Talep ekranında tek dokunuşla eklenir. En fazla 8."
            />
            {/* Sakin Akış: renk seçici (ton şeridi + hazır renkler) gerektiğinde açılır; kapalıyken
                yalnız seçili renk ve ad. Gökkuşağı şerit sayfanın vurgu tavanını aşıyordu. */}
            <details className="group self-start rounded-lg bg-surface ring-1 ring-inset ring-line-soft open:p-3 md:row-span-2 md:w-64">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-lg px-3 text-small font-medium text-strong group-open:mb-2 group-open:min-h-0 group-open:px-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-line-focus [&::-webkit-details-marker]:hidden">
                {/* token-ok: nokta rengi kullanıcının seçtiği etiket rengi (veri) */}
                <span aria-hidden className="size-4 shrink-0 rounded-full ring-1 ring-line" style={{ backgroundColor: tagColor }} />
                Etiket Rengi
                <ChevronDown aria-hidden className="ml-auto size-4 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <ColorPicker label="Etiket Rengi" value={tagColor} onValueChange={setTagColor} presets={TAG_COLORS} />
            </details>
            <section aria-labelledby="ayar-etiket-kullanim" className="grid content-start gap-2">
              <h3 id="ayar-etiket-kullanim" className="text-small font-semibold text-strong">
                Son 8 Günde Kullanım
              </h3>
              <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {tags.map((tag) => {
                  const count = TICKETS.filter((t) => t.tags.includes(tag)).length;
                  return (
                    <li key={tag} className="flex items-center gap-2.5 rounded-lg bg-surface px-3 py-2.5 ring-1 ring-inset ring-line-soft">
                      {/* token-ok: nokta rengi kullanıcının seçtiği etiket rengi (veri) */}
                      <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: tagColor }} />
                      <span className="min-w-0 flex-1 truncate text-base text-strong">{tag}</span>
                      <span className="text-small text-muted tabular-nums">{count ? `${count} talep` : "Henüz yok"}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </Well>

        <Well labelledBy="ayar-ozet">
          <WellTitle id="ayar-ozet" hint={`Her sabah ${formatClock(digestAt)}'da gelen kutusu ve geciken siparişlerin özeti e-postayla gelir.`}>
            Günlük Özet Saati
          </WellTitle>
          <div className="rounded-xl bg-surface px-4 pt-5 pb-4 ring-1 ring-inset ring-line-soft">
            <TimeScrubber label="Günlük Özet Saati" value={digestAt} onValueChange={setDigestAt} hint="Hafta İçi Her Gün" />
          </div>
        </Well>

        <Well labelledBy="ayar-imza">
          <WellTitle id="ayar-imza" hint="Teslim tutanaklarının altına basılır; çizerek ya da adını yazarak.">
            Teslim Tutanağı İmzası
          </WellTitle>
          <SignaturePad label="İmzan" name="imza" onValueChange={setHandSign} />
          <p className="text-small text-muted" aria-live="polite">
            {handSign === null ? "Henüz imza yok." : handSign.kind === "drawn" ? "Çizilen imza tutanaklara eklenecek." : `“${handSign.name}” adıyla imzalanacak.`}
          </p>
        </Well>

        <UsageWell />

        <Well labelledBy="ayar-alan" className="lg:col-span-2">
          <WellTitle id="ayar-alan" hint={`${WORKSPACE.plan}: ${WORKSPACE.storage.totalGb} GB. Lejanttaki bir kalemin üzerine gel, payı öne çıksın.`}>
            Dosya Alanı
          </WellTitle>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl bg-surface p-5 ring-1 ring-inset ring-line-soft">
              <SegmentedMeter
                size="lg"
                label="Kullanılan Alan"
                max={WORKSPACE.storage.totalGb}
                segments={WORKSPACE.storage.parts}
                format={(n) => `${n.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} GB`}
              />
            </div>
            {/* Kategoriye göre: her kalem kendi tik ölçeğinde, plan alanına (10 GB) oranla; renk bölümlü ölçerdekiyle aynı. */}
            <section aria-labelledby="ayar-alan-kalem" className="grid content-start gap-4 rounded-xl p-5 ring-1 ring-inset ring-line-soft">
              <h3 id="ayar-alan-kalem" className="text-small font-medium text-muted">
                Kategoriye Göre · {WORKSPACE.storage.totalGb} GB İçinde
              </h3>
              {WORKSPACE.storage.parts.map((part) => (
                <Meter
                  key={part.label}
                  look="ticks"
                  ticks={56}
                  series={part.series}
                  label={part.label}
                  value={part.value}
                  max={WORKSPACE.storage.totalGb}
                  valueText={`${part.value.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} GB`}
                />
              ))}
            </section>
          </div>
        </Well>

        <IntegrationsWell />

        <Well labelledBy="ayar-webhook" className="lg:col-span-2">
          <WellTitle id="ayar-webhook" hint="Yeni talep açılınca Pusula bu adrese POST atar; imza başlıkta.">
            Webhook ile Bağla
          </WellTitle>
          <CodeBlock tabs={WEBHOOK_TABS} persist="pusula-webhook" aria-label="Webhook örneği" />
          <Terminal title="Bağlantı Testi" lines={WEBHOOK_TEST} copyable={false} />
        </Well>

        <ActivityWell />
        <SetupWell />
        <CarrierConnectWell />
        <WorkspaceWell />

        <HelpWell />
      </div>
    </div>
  );
}
