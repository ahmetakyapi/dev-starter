"use client";

import { Dialog } from "@/components/ui/dialog";
import { Bell, Bot, Palette, ShieldAlert, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { PaletteSwitcher } from "@/components/ui/palette-switcher";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { SettingsRow } from "@/components/ui/settings-dialog";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_THEME, PALETTE } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Screen } from "../../_lib/Frame";
import { ContentBar, MODELS, ROUTES, USER } from "../_shared";
import { ScreenShell } from "../_screen-shell";
import { LANGUAGES, TIMEZONES } from "../settings-data";
import { AppPreview } from "./_settings-preview";

const SECTIONS = [
  { id: "profil", label: "Profil", icon: <UserRound /> },
  { id: "gorunum", label: "Görünüm", icon: <Palette /> },
  { id: "asistan", label: "Asistan", icon: <Bot /> },
  { id: "bildirimler", label: "Bildirimler", icon: <Bell /> },
  { id: "hesap", label: "Hesap", icon: <ShieldAlert /> },
] as const;

/** Bölüm: solda başlık + açıklama, sağda satırlar; bölümler arasında ince çizgisi. */
function Section({ id, title, description, wide, children }: { id: string; title: string; description: string; wide?: boolean; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-baslik`}
      className={cn("grid scroll-mt-6 grid-cols-1 gap-4 border-t border-line-soft py-8 first:border-t-0 first:pt-0", wide ? "" : "@2xl:grid-cols-[13rem_minmax(0,1fr)] @2xl:gap-10")}
    >
      <div>
        <h2 id={`${id}-baslik`} className="text-base font-semibold text-strong">
          {title}
        </h2>
        <p className="mt-1 text-small text-pretty text-muted">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function SettingsScreen() {
  const [active, setActive] = useState<string>(SECTIONS[0].id);
  const scroller = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState("");
  const [photo, setPhoto] = useState("");
  const [save, setSave] = useState<"idle" | "busy" | "done">("idle");
  const [errors, setErrors] = useState<{ ad?: string; eposta?: string }>({});
  const [mail, setMail] = useState<"idle" | "busy" | "done">("idle");
  const [density, setDensity] = useState("rahat");
  const [size, setSize] = useState(16);
  const [calm, setCalm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirm, setConfirm] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (run: () => void) => timers.current.push(window.setTimeout(run, 900));

  // The menu follows the page: the last section whose top passed the reading line, and the
  // last one of all at the end of the scroll (it may be too short to reach the line).
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = box.getBoundingClientRect().top + 96;
      const atEnd = box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 2;
      const passed = SECTIONS.filter((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setActive((atEnd ? SECTIONS[SECTIONS.length - 1] : (passed.at(-1) ?? SECTIONS[0])).id);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    box.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      box.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <Screen>
      <ScreenShell current={ROUTES.ayarlar} signedOut={gone} onSignedOut={setGone}>
        <div className="flex h-full flex-col">
          <ContentBar title="Ayarlar" meta="Değişiklikler Anında Uygulanır" />
          <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12 lg:py-10">
              <nav aria-label="Ayar Bölümleri" className="lg:sticky lg:top-0 lg:self-start">
                <ul className="flex gap-0.5 overflow-x-auto rounded-lg bg-surface p-1 [scrollbar-width:none] lg:flex-col">
                  {SECTIONS.map((section) => {
                    const current = section.id === active;
                    return (
                      <li key={section.id} className="shrink-0">
                        <a
                          href={`#${section.id}`}
                          onClick={() => setActive(section.id)}
                          aria-current={current ? "true" : undefined}
                          className={cn(
                            "flex min-h-11 items-center gap-2.5 rounded-md px-3 text-base whitespace-nowrap transition-[background-color,color,box-shadow] duration-150 pointer-fine:min-h-9 [&_svg]:size-4 [&_svg]:shrink-0",
                            current
                              ? "bg-overlay font-medium text-strong shadow-raised ring-1 ring-line"
                              : "text-body hover:bg-surface-raised hover:text-strong",
                          )}
                        >
                          <span aria-hidden className={current ? "text-strong" : "text-muted"}>
                            {section.icon}
                          </span>
                          {section.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="@container min-w-0">
                <Section id="profil" title="Profil" description="Ekip arkadaşların ve ajanlar seni bu adla görür.">
                  <form
                    noValidate
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (save === "busy") return;
                      const data = new FormData(event.currentTarget);
                      const email = String(data.get("eposta")).trim();
                      const found = {
                        ad: String(data.get("ad")).trim() ? undefined : "Adını ve soyadını yaz.",
                        eposta: /^\S+@\S+\.\S+$/.test(email) ? undefined : email ? "Geçerli bir e-posta yaz." : "E-posta adresini yaz.",
                      };
                      setErrors(found);
                      if (found.ad || found.eposta) {
                        setSave("idle");
                        event.currentTarget.querySelector<HTMLInputElement>(found.ad ? "[name=ad]" : "[name=eposta]")?.focus();
                        return;
                      }
                      setSave("busy");
                      later(() => setSave("done"));
                    }}
                    onChange={(event) => {
                      if (save === "done") setSave("idle");
                      // The error goes as soon as its field is edited.
                      const { name } = event.target as unknown as HTMLInputElement;
                      if (name === "ad" || name === "eposta") setErrors((current) => ({ ...current, [name]: undefined }));
                    }}
                    className="grid gap-5"
                  >
                    <div className="flex flex-wrap items-center gap-4">
                      {photo ? <img src={photo} alt="Profil fotoğrafın" className="size-12 rounded-full object-cover" /> : <Avatar name={USER.name} size="lg" />}
                      <div className="flex flex-wrap gap-2">
                        <input
                          ref={picker}
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          tabIndex={-1}
                          aria-label="Profil Fotoğrafı"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) setPhoto(URL.createObjectURL(file));
                          }}
                        />
                        <Button variant="secondary" size="sm" onClick={() => picker.current?.click()}>
                          Fotoğraf Yükle
                        </Button>
                        <Button variant="ghost" size="sm" disabled={!photo} onClick={() => setPhoto("")}>
                          Kaldır
                        </Button>
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Ad Soyad" name="ad" defaultValue={USER.name} autoComplete="name" required error={errors.ad} />
                      <Field label="Unvan" name="unvan" defaultValue="Destek Lideri" autoComplete="organization-title" />
                      <Field
                        label="E-posta"
                        name="eposta"
                        type="email"
                        defaultValue="deniz@lidyatekstil.example"
                        autoComplete="email"
                        required
                        error={errors.eposta}
                        hint="Değiştirirsen yeni adrese doğrulama bağlantısı gider."
                        className="sm:col-span-2"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-3">
                      <p role="status" className="text-small text-strong">
                        {save === "done" ? "Profilin kaydedildi." : ""}
                      </p>
                      <Button type="submit" variant="brand" aria-disabled={save === "busy"}>
                        {save === "busy" ? "Kaydediliyor…" : "Profili Kaydet"}
                      </Button>
                    </div>
                  </form>
                </Section>

                <Section id="gorunum" title="Görünüm" description="Bu cihazda geçerli; her seçim yandaki önizlemede hemen görünür." wide>
                  <div className="grid gap-x-8 gap-y-4 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,21rem)]">
                  <div className="sticky top-2 z-10 self-start @2xl:order-2 @2xl:top-4">
                    <AppPreview compact={density === "siki"} size={size} calm={calm} />
                  </div>
                  <div className="min-w-0 divide-y divide-line-soft">
                    <div className="grid grid-cols-1 gap-3 py-3">
                      <div>
                        <p className="text-base font-medium text-strong">Renk Paleti</p>
                        <p className="mt-0.5 text-small text-muted">Eylemler ve vurgular bu renge döner; sondaki buton açık ve koyu temayı değiştirir.</p>
                      </div>
                      <PaletteSwitcher initialPalette={PALETTE} initialTheme={DEFAULT_THEME} floating={false} className="w-fit max-w-full shadow-raised" />
                    </div>
                    <div className="py-4">
                      <RadioGroup
                        name="yogunluk"
                        legend="Yoğunluk"
                        orientation="horizontal"
                        value={density}
                        onChange={setDensity}
                        options={[
                          { value: "rahat", label: "Rahat", hint: "Satırlar arası geniş" },
                          { value: "siki", label: "Sıkı", hint: "Ekrana daha çok satır sığar" },
                        ]}
                      />
                    </div>
                    <div className="py-4">
                      <Slider
                        label="Yazı Boyutu"
                        hint="Sohbet ve tablo metinleri, piksel"
                        value={size}
                        onValueChange={(value) => setSize(Array.isArray(value) ? value[0] : value)}
                        min={14}
                        max={20}
                        step={1}
                        marks={[14, 16, 18, 20]}
                        showMarkLabels
                      />
                    </div>
                    <Switch label="Hareketi Azalt" hint="Geçiş animasyonlarını kapatır." checked={calm} onChange={(event) => setCalm(event.target.checked)} />
                  </div>
                  </div>
                </Section>

                <Section id="asistan" title="Asistan" description="Ajanların nasıl çalışacağını ve ne zaman sana soracağını belirler.">
                  <div className="divide-y divide-line-soft">
                    <SettingsRow label="Varsayılan Model" hint="Yeni sohbetler bu modelle başlar.">
                      <Select label="Varsayılan Model" hideLabel defaultValue={MODELS[0]} items={MODELS.map((m) => ({ value: m, label: m }))} />
                    </SettingsRow>
                    <SettingsRow label="Yanıt Dili">
                      <Select label="Yanıt Dili" hideLabel defaultValue="tr" items={LANGUAGES} />
                    </SettingsRow>
                    <div className="py-4">
                      <Slider
                        label="Yanıt Uzunluğu"
                        hint="1 kısa ve maddeli, 5 ayrıntılı ve kaynaklı."
                        defaultValue={3}
                        min={1}
                        max={5}
                        marks={[1, 2, 3, 4, 5]}
                        showMarkLabels
                      />
                    </div>
                    <div className="py-4">
                      <RadioGroup
                        name="onay"
                        legend="Onay İste"
                        defaultValue="geri-alinamaz"
                        options={[
                          { value: "her", label: "Her İşlemde", hint: "Ajan her araç çağrısından önce sorar." },
                          { value: "geri-alinamaz", label: "Yalnız Geri Alınamayan İşlemlerde", hint: "E-posta gönderme, silme, ödeme." },
                          { value: "hic", label: "Hiçbir Zaman", hint: "Önerilmez; yalnız deneme çalışma alanında." },
                        ]}
                      />
                    </div>
                  </div>
                </Section>

                <Section id="bildirimler" title="Bildirimler" description="Hangi olayda, hangi kanaldan haber verelim?">
                  <div className="divide-y divide-line-soft">
                    <Switch label="Ajan İşi Bitirdiğinde" hint="Uzun süren planlar tamamlanınca." defaultChecked />
                    <Switch label="Onay Beklendiğinde" hint="Ajan bir işlem için iznini istediğinde." defaultChecked />
                    <Switch label="Bana Talep Atandığında" defaultChecked />
                    <SettingsRow label="E-posta Özeti" hint="Okunmamış talepler ve ajan raporları.">
                      <Select
                        label="E-posta Özeti"
                        hideLabel
                        defaultValue="haftalik"
                        items={[
                          { value: "gunluk", label: "Her Gün 09.00" },
                          { value: "haftalik", label: "Pazartesi 09.00" },
                          { value: "kapali", label: "Gönderme" },
                        ]}
                      />
                    </SettingsRow>
                    <SettingsRow label="Saat Dilimi">
                      <Select label="Saat Dilimi" hideLabel defaultValue="ist" items={TIMEZONES} />
                    </SettingsRow>
                  </div>
                </Section>

                <Section id="hesap" title="Hesap" description="Geri alınamayan işlemler. Önce verini indirmeni öneririz.">
                  <div className="divide-y divide-line-soft">
                    <SettingsRow label="Verini İndir" hint="Sohbetler, raporlar ve ayarlar; ZIP olarak e-postana gelir.">
                      <Button
                        variant="secondary"
                        size="sm"
                        aria-disabled={mail !== "idle"}
                        onClick={() => {
                          setMail("busy");
                          later(() => setMail("done"));
                        }}
                      >
                        {mail === "busy" ? "Gönderiliyor…" : mail === "done" ? "Bağlantı E-postanda" : "İndirme Bağlantısı İste"}
                      </Button>
                    </SettingsRow>
                    <SettingsRow label="Hesabı Sil" hint="Çalışma alanından çıkarılırsın; sohbetlerin 30 gün sonra silinir.">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setConfirm("");
                          setDeleting(true);
                        }}
                      >
                        Hesabı Sil
                      </Button>
                    </SettingsRow>
                  </div>
                </Section>
              </div>
            </div>
          </div>
        </div>
      </ScreenShell>
      <Dialog
        open={deleting}
        onOpenChange={setDeleting}
        size="sm"
        title="Hesabı Silmek Üzeresin"
        description="Çalışma alanından çıkarılırsın. Onaylamak için SİL yaz."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(false)}>
              Vazgeç
            </Button>
            <Button
              variant="danger"
              disabled={confirm.trim().toLocaleUpperCase("tr-TR") !== "SİL"}
              onClick={() => {
                setDeleting(false);
                setGone("Hesabın silinme sırasına alındı. 30 gün içinde giriş yaparsan geri gelir.");
              }}
            >
              Hesabı Kalıcı Olarak Sil
            </Button>
          </>
        }
      >
        <Field label="Onay Sözcüğü" name="onay" value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="off" />
      </Dialog>
    </Screen>
  );
}
