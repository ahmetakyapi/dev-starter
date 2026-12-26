"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bell, ChevronDown, Settings2, Shield, SlidersHorizontal, UserRound } from "lucide-react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { BannerAlert } from "@/components/ui/banner-alert";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorPicker } from "@/components/ui/color-picker";
import { Dial } from "@/components/ui/dial";
import { Divider } from "@/components/ui/divider";
import { FileDiff, type DiffLine } from "@/components/ui/file-diff";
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
import { Tabs } from "@/components/ui/tabs";
import { TagInput } from "@/components/ui/tag-input";
import { Terminal } from "@/components/ui/terminal";
import { MoneyField } from "@/components/ui/money-field";
import { PhoneField } from "@/components/ui/phone-field";
import { Textarea } from "@/components/ui/textarea";
import { ME, PROMISE_DAYS, TAG_COLORS, TAG_SUGGESTIONS, TICKETS, WORKSPACE } from "./_data";
import { atTime } from "../samples/_turkish";
import { HelpWell, IntegrationsWell, SystemStatusWell } from "./_settings-extra";
import { ActivityWell } from "./_extra-l";
import { SetupWell } from "./_extra-n";
import { CarrierConnectWell } from "./_extra-x";
import { ApiKeysWell, SessionsWell, WebhookDeliveries } from "./_extra-y";
import { WorkspaceWell } from "./_extra-p";
import { UsageWell } from "./_extra-w";
import { DEFAULT_MATRIX, TICKETS_PER_PAGE, type ChannelId, type TableDensity } from "./_state";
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

const SHORTCUTS: readonly { keys: readonly string[]; label: string; spoken: string }[] = [
  { keys: ["⌘", "K"], label: "Komut Paletini Aç", spoken: "Command K" },
  { keys: ["⌘", "B"], label: "Kenar Çubuğunu Daralt", spoken: "Command B" },
  { keys: ["↑", "↓"], label: "Komut Paletinde Gezin", spoken: "Yukarı Aşağı" },
  { keys: ["/"], label: "Gelen Kutusunda Ara", spoken: "Eğik Çizgi" },
  { keys: ["Esc"], label: "Açık Pencereyi Kapat", spoken: "Escape" },
  { keys: ["⇧", "↵"], label: "Asistanda Yeni Satır", spoken: "Shift Enter" },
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
/** Yükün önceki sürümünden farkı; yeni hali yukarıdaki örnekle aynı. */
const PAYLOAD_CHANGES: readonly DiffLine[] = [
  { type: "ctx", text: "{" },
  { type: "del", text: '  "olay": "yeni_talep",' },
  { type: "del", text: '  "talep": 1186' },
  { type: "add", text: '  "olay": "talep.acildi",' },
  { type: "add", text: '  "talep": "PSL-1186"' },
  { type: "ctx", text: "}" },
];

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

/**
 * Ayar sekmeleri. Her sekmenin kartları kendi bölüm menüsünde sayılır; menüde
 * olmayan kart yoktur. `?view=settings&tab=…` sekmeyi, `#ayar-…` kartın
 * sekmesini açar.
 */
const TABS = [
  { value: "account", label: "Hesap", sections: [{ id: "ayar-profil", label: "Profil" }, { id: "ayar-gorunum", label: "Görünüm" }, { id: "ayar-imza", label: "İmza" }, { id: "ayar-guvenlik", label: "Güvenlik" }, { id: "ayar-oturum", label: "Oturumlar" }] },
  { value: "notifications", label: "Bildirimler", sections: [{ id: "ayar-bildirim", label: "Olaylar" }, { id: "ayar-kanal", label: "Kanallar" }, { id: "ayar-ozet", label: "Günlük Özet" }] },
  { value: "workspace", label: "Çalışma Alanı", sections: [{ id: "ayar-kurulum", label: "Kurulum" }, { id: "ayar-alanlar", label: "Alanlar" }, { id: "ayar-satis", label: "Satış" }, { id: "ayar-etiket", label: "Etiketler" }] },
  { value: "usage", label: "Kullanım", sections: [{ id: "ayar-asistan-limit", label: "Asistan" }, { id: "ayar-alan", label: "Dosya Alanı" }, { id: "ayar-etkinlik", label: "Etkinlik" }] },
  { value: "integrations", label: "Entegrasyonlar", sections: [{ id: "ayar-entegrasyon", label: "Uygulamalar" }, { id: "ayar-kargo", label: "Kargo Firması" }, { id: "ayar-anahtar", label: "API Anahtarları" }, { id: "ayar-webhook", label: "Webhook" }] },
  { value: "help", label: "Yardım", sections: [{ id: "ayar-yardim", label: "Rehberler" }, { id: "ayar-durum", label: "Sistem Durumu" }, { id: "ayar-kisayol", label: "Kısayollar" }] },
] as const;
type SettingsTabId = (typeof TABS)[number]["value"];
const tabOfHash = (hash: string) => TABS.find((t) => t.sections.some((s) => `#${s.id}` === hash))?.value;

/** Ayarlar'da açılıp kapanan olaylar: Bildirimler → Tercihler tablosunun satırları. */
const EVENTS = [
  { id: "acil", label: "Acil Talepler", hint: "Öncelik Acil olan her yeni talep." },
  { id: "gecikme", label: "Geciken Siparişler", hint: "Kargo teslim tarihini geçince." },
  { id: "bahsedilme", label: "Senden Bahsedildiğinde", hint: "Yorumlarda ve notlarda." },
  { id: "onay", label: "Onay İstekleri", hint: "İndirim ve iade onayları." },
  { id: "ozet", label: "Haftalık Özet", hint: "Pazartesi 09.00." },
] as const;

export function AyarlarPage() {
  const { notify, params, navigate, prefs, setPrefs, density, setDensity } = useApp();
  const [quickOpen, setQuickOpen] = useState(false);
  const [signature, setSignature] = useState(`${ME.name}\n${ME.role} · ${WORKSPACE.name}\n0258 *** 41 07`);
  const [twoStep, setTwoStep] = useState(true);
  const [handSign, setHandSign] = useState<SignatureValue>(null);
  const [verified, setVerified] = useState(true);
  const [otpError, setOtpError] = useState<string | undefined>();
  const [tags, setTags] = useState<string[]>(["Kargo", "Fatura", "Teklif", "İade"]);
  const [tagColor, setTagColor] = useState<string>(TAG_COLORS[0].value);
  const usedTags = new Set(TICKETS.flatMap((t) => t.tags));

  const [lang, setLang] = useState("tr");
  const [fullName, setFullName] = useState<string>(ME.name);
  const [savedName, setSavedName] = useState<string>(ME.name);
  const [nameError, setNameError] = useState<string>();
  const [savedReply, setSavedReply] = useState<string>(ME.email.split("@")[0]);
  const [reply, setReply] = useState(savedReply);
  const [replyError, setReplyError] = useState<string>();
  const [zone, setZone] = useState("ist");

  // Sekme adreste: önce `tab`, yoksa `#ayar-…` kartının sekmesi, o da yoksa ilk sekme.
  const [hashTab, setHashTab] = useState<SettingsTabId | undefined>(() => (typeof window === "undefined" ? undefined : tabOfHash(window.location.hash)));
  const tab: SettingsTabId = TABS.find((t) => t.value === params.tab)?.value ?? hashTab ?? "account";
  // Açılan sekme bir daha sökülmez (yazılan alan kaybolmasın); açılmayan hiç çizilmez.
  const [opened, setOpened] = useState<readonly SettingsTabId[]>([tab]);
  if (!opened.includes(tab)) setOpened([...opened, tab]);
  useEffect(() => {
    const follow = () => {
      const next = tabOfHash(window.location.hash);
      if (!next) return;
      setHashTab(next);
      navigate("settings", { tab: next });
      // Panel çizildikten sonra kartın başına in.
      window.setTimeout(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start" }), 60);
    };
    // Adres sekmeyi açıkça söylüyorsa eski `#` onu ezmez.
    if (!params.tab) follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
    // Yalnız açılışta ve adres değişince: `navigate` sabit, sekme tıklaması bu yoldan geçmez.
  }, []);

  // Telefonda sekme şeridi kayar; bağlantıyla açılan sekme şeridin görünen yerine gelir.
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const active = tabsRef.current?.querySelector<HTMLElement>("[role=tab][aria-selected=true]");
    const strip = active?.closest<HTMLElement>("[role=tablist]");
    if (!active || !strip) return;
    const a = active.getBoundingClientRect();
    const s = strip.getBoundingClientRect();
    strip.scrollLeft += a.left - s.left - (s.width - a.width) / 2;
  }, [tab]);

  const eventSwitch = (id: string, label: string, hint: string) => (
    <Switch
      key={id}
      label={label}
      hint={hint}
      checked={(prefs.matrix[id] ?? []).length > 0}
      onChange={(e) => {
        const on = e.target.checked;
        setPrefs((p) => ({ ...p, matrix: { ...p.matrix, [id]: on ? DEFAULT_MATRIX[id] : [] } }));
      }}
    />
  );
  const channelBox = (id: ChannelId, label: string, hint: string) => (
    <Checkbox
      label={label}
      hint={hint}
      checked={prefs.channels[id]}
      onChange={(e) => {
        const on = e.target.checked;
        setPrefs((p) => ({ ...p, channels: { ...p.channels, [id]: on } }));
      }}
    />
  );

  // Hızlı Ayarlar aynı kayıtları gösterir: burada değişen sayfada da değişir.
  const quick: readonly SettingsTab[] = [
    {
      value: "genel",
      label: "Genel",
      icon: <SlidersHorizontal />,
      content: (
        <SettingsSection title="Bölge" description="Tarih, saat ve tutarlar bu ayarlara göre yazılır.">
          <SettingsRow label="Dil" hint="Arayüz metinleri">
            <Select label="Dil" hideLabel value={lang} onValueChange={(v) => v && setLang(v)} items={LANGS} />
          </SettingsRow>
          <SettingsRow label="Saat Dilimi">
            <Select label="Saat Dilimi" hideLabel value={zone} onValueChange={(v) => v && setZone(v)} items={ZONES} />
          </SettingsRow>
        </SettingsSection>
      ),
    },
    {
      value: "bildirim",
      label: "Bildirimler",
      icon: <Bell />,
      content: (
        <SettingsSection title="Olaylar" description="Bildirimler sayfasındaki tercihlerle aynı kayıt.">
          {EVENTS.slice(0, 3).map((e) => eventSwitch(e.id, e.label, e.hint))}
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

  const panels: Record<SettingsTabId, ReactNode> = {
    account: (
      <>
        <Well labelledBy="ayar-profil">
          <WellTitle id="ayar-profil" hint="Yanıtlarının altında müşteriye görünür.">
            Profil
          </WellTitle>
          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-center gap-4">
              <div className="size-20 shrink-0 overflow-hidden rounded-full bg-overlay shadow-raised">
                <HalftoneImage src={PORTRAIT} alt={`${ME.name} profil fotoğrafı, yarım ton önizleme`} cell={3} className="size-full text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-small font-medium text-strong">Profil Fotoğrafı</p>
                <p className="text-small text-muted">Yanıtlarının yanında paletin tonunda, noktalarla basılır.</p>
              </div>
            </div>
            <Input
              label="Ad Soyad"
              leadingIcon={UserRound}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setNameError(undefined);
              }}
              onBlur={() => {
                if (fullName.trim()) setSavedName(fullName.trim());
                else setNameError(`Adını ve soyadını yaz. Kayıtlı ad değişmedi: ${savedName}.`);
              }}
              error={nameError}
              autoComplete="name"
            />
            <PhoneField label="Cep Telefonu" defaultValue="+905550100012" hint="SMS bildirimi ve giriş kodu bu numaraya gelir." />
            <Input
              label="Yanıt Adresi"
              value={reply}
              onChange={(e) => {
                setReply(e.target.value);
                setReplyError(undefined);
              }}
              onBlur={() => {
                const next = reply.trim();
                if (/^[a-z0-9]+([._-][a-z0-9]+)*$/i.test(next)) {
                  setReply(next);
                  setSavedReply(next);
                } else setReplyError(`@ işaretinden önceki bölümü yaz: harf, rakam, nokta, tire. Kayıtlı adres değişmedi: ${savedReply}@${WORKSPACE.domain}.`);
              }}
              error={replyError}
              suffix={`@${WORKSPACE.domain}`}
              autoComplete="off"
              spellCheck={false}
              hint="Müşteriye giden yanıtlar bu adresten çıkar."
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select label="Dil" value={lang} onValueChange={(v) => v && setLang(v)} items={LANGS} />
              <Select label="Saat Dilimi" value={zone} onValueChange={(v) => v && setZone(v)} items={ZONES} />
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
          </div>
        </Well>
        <div className="grid grid-cols-1 gap-4">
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
              legend="Gelen Kutusu Yoğunluğu"
              orientation="horizontal"
              value={density}
              onChange={(v) => setDensity(v as TableDensity)}
              options={[
                { value: "comfortable", label: "Rahat", hint: `Sayfada ${TICKETS_PER_PAGE.comfortable} talep` },
                { value: "compact", label: "Sık", hint: `Sayfada ${TICKETS_PER_PAGE.compact} talep` },
              ]}
            />
          </div>
        </Well>
        <Well labelledBy="ayar-imza">
          <WellTitle id="ayar-imza" hint="Teslim tutanaklarının altına basılır; çizerek ya da adını yazarak.">
            Teslim Tutanağı İmzası
          </WellTitle>
          <SignaturePad label="İmzan" name="imza" height={196} onValueChange={setHandSign} />
          <p className="mt-2 text-small text-muted" aria-live="polite">
            {handSign === null ? "Henüz imza yok." : handSign.kind === "drawn" ? "Çizilen imza tutanaklara eklenecek." : `“${handSign.name}” adıyla imzalanacak.`}
          </p>
        </Well>
        </div>
        <Well labelledBy="ayar-guvenlik" className="lg:col-span-2">
          <WellTitle id="ayar-guvenlik" hint="Girişi ve dışa aktarılan dosyaları koru.">
            Güvenlik
          </WellTitle>
          <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-2">
          <div className="grid grid-cols-1 content-start gap-4">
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
                <div className="grid grid-cols-1 gap-3 rounded-lg bg-surface p-3 ring-1 ring-inset ring-line-soft sm:p-4">
                  <InputOTP
                    label="Doğrulama Kodu"
                    // Telefonda hane 44 px; altısı 390 px ekrana sığar.
                    className="max-sm:[&_[role=group]]:gap-1 max-sm:[&_input]:w-11"
                    hint="Açmak için telefonuna gelen 6 haneli kodu yaz."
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
          </div>
          <div className="grid grid-cols-1 content-start gap-4">
            {/* Hesap şifresi yok (giriş bağlantıyla); alan yalnız indirilen dosyayı korur ve gönderilmez. */}
            <PasswordField label="Dışa Aktarma Parolası" name="export-password" />
            <p className="text-small text-muted">İndirilen müşteri listeleri bu parolayla açılır. Giriş parolasızdır.</p>
          </div>
          </div>
        </Well>
        <SessionsWell />
      </>
    ),
    notifications: (
      <>
        <Well labelledBy="ayar-bildirim">
          <WellTitle id="ayar-bildirim" hint="Hangi olaylarda haber verelim? Olay başına kanal, Bildirimler sayfasındaki Tercihler'de.">
            Olaylar
          </WellTitle>
          <div className="grid grid-cols-1 divide-y divide-line-soft">
            {EVENTS.map((e) => eventSwitch(e.id, e.label, e.hint))}
            <Switch label="Acil Talepte Beni Ara" hint="Yalnızca mesai dışında, Acil öncelikte." />
          </div>
        </Well>
        <Well labelledBy="ayar-kanal">
          <WellTitle id="ayar-kanal" hint="Bildirimler hangi yoldan gelsin?">
            Kanallar
          </WellTitle>
          <div className="grid grid-cols-1">
            {channelBox("app", "Uygulama İçi", "Üst çubuktaki zil.")}
            {channelBox("mail", "E-posta", ME.email)}
            {channelBox("sms", "SMS", "Acil talep ve yanıt süresi uyarıları.")}
          </div>
          <Divider label="Ses" align="start" tone="soft" className="my-3" />
          <div className="flex flex-wrap items-center gap-5">
            <Dial label="Bildirim Sesi" min={0} max={100} step={5} defaultValue={60} unit="%" size={112} />
            <p className="max-w-56 text-small text-muted">Uygulama içi bildirimin bu cihazdaki sesi; sıfırda bildirim sessiz gelir.</p>
          </div>
        </Well>
        <Well labelledBy="ayar-ozet" className="lg:col-span-2">
          <WellTitle id="ayar-ozet" hint={`Her sabah ${atTime(formatClock(prefs.digestAt))} gelen kutusu ve geciken siparişlerin özeti e-postayla gelir.`}>
            Günlük Özet Saati
          </WellTitle>
          <div className="grid flex-1 grid-cols-1 content-center rounded-xl bg-surface px-4 pt-5 pb-4 ring-1 ring-inset ring-line-soft">
            <TimeScrubber label="Günlük Özet Saati" value={prefs.digestAt} onValueChange={(digestAt) => setPrefs((p) => ({ ...p, digestAt }))} hint="Her Gün" />
          </div>
        </Well>
      </>
    ),
    workspace: (
      <>
        <SetupWell />
        <WorkspaceWell />
        <Well labelledBy="ayar-satis" className="lg:col-span-2">
          <WellTitle id="ayar-satis" hint="Teklif ve sipariş formlarında uygulanır.">
            Satış Kuralları
          </WellTitle>
          <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-2">
            <Slider label="Temsilcinin Verebileceği En Yüksek İndirim" defaultValue={0.12} min={0} max={0.3} step={0.01} format={{ style: "percent" }} marks={[0, 0.1, 0.2, 0.3]} showMarkLabels />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <MoneyField label="En Az Sipariş" defaultValue={2500} step={250} presets={[1000, 2500, 5000]} hint="Altında sipariş açılamaz." />
              <NumberField label="Teslim Süresi" defaultValue={PROMISE_DAYS} min={1} max={21} hint="Gün; aşınca sipariş Gecikti olur." />
            </div>
          </div>
        </Well>
        <Well labelledBy="ayar-etiket" className="lg:col-span-2">
          <WellTitle id="ayar-etiket" hint={`Gelen kutusunda ${usedTags.size} etiket kullanılıyor.`}>
            Talep Etiketleri
          </WellTitle>
          <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-[minmax(0,1fr)_16rem]">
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
            <details className="group self-start rounded-lg bg-surface ring-1 ring-inset ring-line-soft open:p-3 md:mt-6">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-lg px-3 text-small font-medium text-strong group-open:mb-2 group-open:min-h-0 group-open:px-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-line-focus [&::-webkit-details-marker]:hidden">
                {/* token-ok: nokta rengi kullanıcının seçtiği etiket rengi (veri) */}
                <span aria-hidden className="size-4 shrink-0 rounded-full ring-1 ring-line" style={{ backgroundColor: tagColor }} />
                Etiket Rengi
                <ChevronDown aria-hidden className="ml-auto size-4 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <ColorPicker label="Etiket Rengi" value={tagColor} onValueChange={setTagColor} presets={TAG_COLORS} />
            </details>
            <section aria-labelledby="ayar-etiket-kullanim" className="grid content-start gap-2 md:col-span-2">
              <h3 id="ayar-etiket-kullanim" className="text-small font-semibold text-strong">
                Son 8 Günde Kullanım
              </h3>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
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
      </>
    ),
    usage: (
      <>
        <UsageWell />
        <Well labelledBy="ayar-alan" className="lg:col-span-2">
          <WellTitle id="ayar-alan" hint={`${WORKSPACE.plan}: ${WORKSPACE.storage.totalGb} GB. Lejanttaki bir kalemin üzerine gel, payı öne çıksın.`}>
            Dosya Alanı
          </WellTitle>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-5 rounded-xl bg-surface p-5 ring-1 ring-inset ring-line-soft">
              <SegmentedMeter
                size="lg"
                label="Kullanılan Alan"
                max={WORKSPACE.storage.totalGb}
                segments={WORKSPACE.storage.parts}
                format={(n) => `${n.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} GB`}
              />
              <p className="mt-auto flex items-baseline justify-between gap-3 border-t border-line-soft pt-4 text-base text-body">
                Boş Alan
                <span className="font-medium text-strong tabular-nums">
                  {(WORKSPACE.storage.totalGb - WORKSPACE.storage.usedGb).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} GB
                </span>
              </p>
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
        <ActivityWell />
      </>
    ),
    integrations: (
      <>
        <IntegrationsWell />
        <CarrierConnectWell />
        <ApiKeysWell />
        <Well labelledBy="ayar-webhook" className="lg:col-span-2">
          <WellTitle id="ayar-webhook" hint="Yeni talep açılınca Pusula bu adrese POST atar; imza başlıkta.">
            Webhook ile Bağla
          </WellTitle>
          <div className="grid grid-cols-1 gap-4">
            <WebhookDeliveries />
            <CodeBlock tabs={WEBHOOK_TABS} persist="pusula-webhook" aria-label="Webhook Örneği" />
            <Terminal title="Bağlantı Testi" lines={WEBHOOK_TEST} copyable={false} />
            <Accordion>
              <AccordionItem title={<span className="text-base font-medium">Son Yük Değişikliği</span>}>
                <FileDiff path="talep.json" lines={PAYLOAD_CHANGES} />
              </AccordionItem>
            </Accordion>
          </div>
        </Well>
      </>
    ),
    help: (
      <>
        <HelpWell />
        <SystemStatusWell />
        <Well labelledBy="ayar-kisayol">
          <WellTitle id="ayar-kisayol" hint="Mac'te ⌘, Windows ve Linux'ta Ctrl.">
            Klavye Kısayolları
          </WellTitle>
          <ul className="grid flex-1 auto-rows-fr grid-cols-1 gap-x-8 sm:grid-cols-2">
            {SHORTCUTS.map((s) => (
              <li key={s.label} className="flex min-h-11 items-center justify-between gap-3 border-t border-line-soft py-2 text-base text-body">
                {s.label}
                {s.keys.length > 1 ? <KbdCombo keys={s.keys} label={s.spoken} /> : <Kbd label={s.spoken}>{s.keys[0]}</Kbd>}
              </li>
            ))}
          </ul>
        </Well>
      </>
    ),
  };

  return (
    <div className="flex min-h-full flex-col">
      <PageBar
        title="Ayarlar"
        crumb={TABS.find((t) => t.value === tab)?.label}
        description={`${WORKSPACE.name} · ${WORKSPACE.plan} · Değişiklikler Anında Kaydedilir`}
        actions={
          // Tetikleyici Pusula'nın başlık butonu (öteki sayfalarla aynı boy); pencere kontrollü.
          <>
            <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => setQuickOpen(true)}>
              <Settings2 aria-hidden />
              Hızlı Ayarlar
            </Button>
            <SettingsDialog tabs={quick} open={quickOpen} onOpenChange={setQuickOpen} title="Hızlı Ayarlar" description="Sık değişen tercihler tek yerde." />
          </>
        }
      />
      <div ref={tabsRef} className="p-4 sm:p-6">
        <Tabs
          aria-label="Ayar Konuları"
          value={tab}
          onValueChange={(next) => navigate("settings", { tab: next })}
          items={TABS.map((t) => ({
            value: t.value,
            label: t.label,
            panel: opened.includes(t.value) ? (
              <div className="grid grid-cols-1 gap-4">
                <TocNav label={`${t.label} Bölümleri`} sections={t.sections} numbered={false} align="start" />
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{panels[t.value]}</div>
              </div>
            ) : null,
          }))}
        />
      </div>
    </div>
  );
}
