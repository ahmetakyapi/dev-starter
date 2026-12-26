"use client";

import { Archive, AtSign, BarChart3, CodeXml, FolderLock, Inbox, MailPlus, PenLine, Search, Users } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { AppWindow } from "@/components/ui/app-window";
import { Badge } from "@/components/ui/badge";
import { ApprovalCard } from "@/components/ui/approval-card";
import { DemoFrame } from "@/components/ui/demo-frame";
import { PhaseChecklist, type PhaseGroup } from "@/components/ui/phase-checklist";
import { StatusPicker, type Status } from "@/components/ui/status-icon";
import { ToolPolicyList, defaultToolPolicies, type PolicyGroup, type ToolPolicy } from "@/components/ui/tool-policy-list";
import { GlideLink } from "@/components/ui/glide-link";
import { Heatmap } from "@/components/ui/heatmap";
import { LikeButton } from "@/components/ui/like-button";
import { MediaLightbox, useLightbox, type LightboxItem } from "@/components/ui/media-lightbox";
import { NoteCard, NoteList, NoteMedia } from "@/components/ui/note-card";
import { ProfileIntro } from "@/components/ui/profile-intro";
import { RulerToc } from "@/components/ui/ruler-toc";
import { ScrollFocus } from "@/components/ui/scroll-focus";
import { ScrollHideBar } from "@/components/ui/scroll-hide-bar";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ShotCard } from "@/components/ui/shot-card";
import { ShotGrid, ShotGridToolbar, useShotGrid } from "@/components/ui/shot-grid";
import { Sparkline } from "@/components/ui/sparkline";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import { periodStats } from "./_data";
import { SCENES, useNarrow } from "../_lib/scenes";

/**
 * Portfolyo: Pusula'nın tasarım liderinin kişisel sayfası (kurgu kişi).
 * Sakin Akış dilinin örnek sayfası (`knowledge/design-directions.md` →
 * `sakin-akis`): dar sütun, gri tonlar, hiyerarşi tonla, hareket işlevsel.
 * Açılış `profile-intro`, altında sekmeler: Akış (çalışmalar, `shot-grid` +
 * `shot-card` + `scroll-focus`, büyütme `media-lightbox`), Notlar
 * (`note-card`), Vakalar (doğrulanabilir sayı + katkı takvimi), Lab
 * (`demo-frame` içinde canlı bileşenler). Süzgeç çubuğu aşağı kaydırınca
 * saklanır (`scroll-hide-bar`); sol kenarda `ruler-toc`.
 *
 * Çalışma kartlarının içinde ekran görüntüsü YOK: her sahne katalog
 * bileşenleriyle çizilmiş Pusula ekranı, palet ve temayla döner.
 */

/* ── Sahneler ─────────────────────────────────────────────────────────── */

function InboxScene() {
  return (
    <AppWindow title="Pusula · Gelen Kutusu" icon={<Inbox className="size-3.5" />} className="w-full">
      <ul className="grid gap-1 p-2.5 text-small">
        {[
          ["PSL-1172", "Fatura adresi yanlış", "warning", "Bekliyor"],
          ["PSL-1173", "Ekip daveti ulaşmadı", "success", "Çözüldü"],
          ["PSL-1174", "Ödeme iki kez çekildi", "danger", "Acil"],
        ].map(([id, title, tone, label]) => (
          <li key={id} className="flex items-center gap-2 rounded-md px-2 py-1.5 odd:bg-surface">
            <span className="font-mono text-micro text-soft">{id}</span>
            <span className="min-w-0 flex-1 truncate text-strong">{title}</span>
            <Badge tone={tone as "warning" | "success" | "danger"}>{label}</Badge>
          </li>
        ))}
      </ul>
    </AppWindow>
  );
}

/* Son noktası uygulamanın son 7 gün ortalaması (periodStats("hafta")). */
const REPLY = [31, 28, 29, 25, 24, 19, periodStats("hafta").quality.avgFirst];

function PulseScene() {
  return (
    <div className="grid w-full max-w-md gap-3 rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line">
      <span className="flex items-center gap-2 text-small text-muted">
        <BarChart3 aria-hidden className="size-3.5" /> Haftalık İlk Yanıt
      </span>
      <span className="text-title leading-none font-medium text-strong tabular-nums">
        {REPLY.at(-1)} <span className="text-small text-muted">dk</span>
      </span>
      <Sparkline values={REPLY} title="Son Yedi Hafta Ortalama İlk Yanıt" width={280} height={40} className="w-full" />
    </div>
  );
}

function SettingsScene() {
  return (
    <div className="grid w-full max-w-md gap-2 rounded-xl bg-overlay p-3 shadow-raised ring-1 ring-line">
      {["Yeni Talep Bildirimi", "Haftalık Özet E-postası", "Mesai Dışı Sessiz"].map((label, i) => (
        <div key={label} className="rounded-md bg-surface px-2.5 py-1.5 text-small">
          <Switch label={label} defaultChecked={i !== 1} />
        </div>
      ))}
    </div>
  );
}

type Work = {
  id: string;
  title: string;
  description: string;
  meta: readonly string[];
  likes: number;
  tags: { kind: string };
  /** Sahne, verilen tasarım genişliğinde çizilir (yazı küçülmesin diye dar düzeni var). */
  scene: (width?: number) => ReactNode;
  /** Akıştaki, büyütülmüş ve dar (telefon, döşeme) tasarım genişliği. */
  fit: number;
  wide: number;
  narrow: number;
  tone?: "surface" | "page";
};

const WORKS: readonly Work[] = [
  ...SCENES.map((sc, i) => ({
    id: sc.id,
    title: sc.title,
    description: sc.description,
    meta: ["2026", sc.meta[1]],
    likes: [48, 22, 15, 31][i],
    tags: { kind: ["urun", "ai", "urun", "pano"][i] },
    scene: sc.render,
    fit: [680, 620, 640, 640][i],
    wide: sc.fit,
    narrow: 320,
    tone: sc.tone,
  })),
  { id: "ayarlar", title: "Bildirim Ayarları", description: "Anında etki eden anahtarlar, kaydet butonu yok.", meta: ["2025", "Ürün"], likes: 9, fit: 380, wide: 380, narrow: 320, tags: { kind: "urun" }, scene: () => <SettingsScene /> },
  { id: "nabiz", title: "Yanıt Nabzı", description: "Ekibin haftası tek sayı ve yedi noktalık eğri.", meta: ["2025", "Pano"], likes: 5, fit: 400, wide: 400, narrow: 320, tags: { kind: "pano" }, scene: () => <PulseScene /> },
];

const FILTERS = [
  { key: "kind", label: "Tür", options: [{ value: "urun", label: "Ürün" }, { value: "pano", label: "Pano" }, { value: "ai", label: "Yapay Zeka" }] },
] as const;

const LINKS = [
  { label: "@denizaydin Sosyal Ağda", href: "https://ornek.example/denizaydin", icon: AtSign, motion: "bounce" as const },
  { label: "Kod Deposu", href: "https://ornek.example/kod", icon: CodeXml, motion: "spin" as const },
  { label: "Yazılar", href: "#notlar", icon: PenLine, motion: "wiggle" as const },
];

/* Katkı takvimi: deterministik örnek veri (rastgele değil; her açılışta aynı). */
const CONTRIB = Array.from({ length: 26 * 7 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 4, 5) + i * 86_400_000);
  const weekday = d.getUTCDay();
  const v = weekday === 0 || weekday === 6 ? (i % 5 === 0 ? 1 : 0) : ((i * 7) % 11) % 6;
  return { date: d.toISOString().slice(0, 10), value: v };
});

/* ── Sekmeler ─────────────────────────────────────────────────────────── */

function Feed() {
  const grid = useShotGrid({ items: WORKS, filters: FILTERS, storageKey: null });
  const phone = useNarrow();
  const items: LightboxItem[] = useMemo(
    () =>
      grid.visible.map((w) => {
        const width = phone ? w.narrow : w.wide;
        return { id: w.id, title: w.title, description: w.description, node: w.scene(width), fit: width };
      }),
    [grid.visible, phone],
  );
  const box = useLightbox(items.length);
  return (
    <div className="grid gap-6">
      <ScrollHideBar>
        {/* Hap zemini çubuğun kendisinde; dokunmatikte her denetim 44 px. */}
        <ShotGridToolbar grid={grid} className="pointer-coarse:[&_button]:min-h-11 pointer-coarse:[&_button]:min-w-11 pointer-coarse:[&_label]:min-h-11" />
      </ScrollHideBar>
      <ShotGrid
        grid={grid}
        columns={2}
        renderItem={(w, { view, index }) => {
          // Dar kuyuda (telefon, döşeme) dar düzen: sahne okunmaz boya küçülmez.
          const width = phone || view === "masonry" ? w.narrow : w.fit;
          return (
            <ScrollFocus>
              <ShotCard
                title={w.title}
                description={w.description}
                meta={w.meta}
                fit={width}
                tone={w.tone}
                titleAs="h3"
                onOpen={() => box.show(index)}
                actions={<LikeButton count={w.likes} />}
              >
                {w.scene(width)}
              </ShotCard>
            </ScrollFocus>
          );
        }}
      />
      <MediaLightbox items={items} {...box.props} />
    </div>
  );
}

const NOW = new Date("2026-11-02T10:40:00+03:00");

function Notes() {
  return (
    <NoteList label="Notlar">
      <NoteCard author={{ name: "Deniz Aydın", handle: "denizaydin" }} time="2026-11-01T22:00:00+03:00" now={NOW} likes={31} replies={2}>
        <p>Durum değişimi kayınca arayüz daha sakin hissettiriyor.</p>
        <p>Sekme, anahtar, menü, akordeon: bir şeyi hareket ettir, gerisi onu izlesin.</p>
      </NoteCard>
      <NoteCard
        author={{ name: "Deniz Aydın", handle: "denizaydin" }}
        time="2026-10-26T09:30:00+03:00"
        now={NOW}
        likes={220}
        replies={14}
        reposts={6}
        media={
          <NoteMedia label="Kenar Çubuğu Kayma Kaydını Oynat">
            <InboxScene />
          </NoteMedia>
        }
      >
        <p>Kenar çubuğu yerinde dursun, içerik üstünden kaysın. İkisi birden oynayınca göz nereye bakacağını bilemiyor.</p>
      </NoteCard>
      <NoteCard author={{ name: "Deniz Aydın", handle: "denizaydin" }} time="2026-10-18T14:10:00+03:00" now={NOW} likes={6}>
        <p>Asistan kullanıcıya &ldquo;ne yapıyorsun&rdquo; diye sormamalı; sabah ne olduğunu kendisi anlatmalı.</p>
      </NoteCard>
    </NoteList>
  );
}

function Cases() {
  // Telefonda son dört ay: takvim sığar, en yeni günler kaydırmadan görünür.
  const phone = useNarrow();
  return (
    <div className="grid grid-cols-1 gap-6">
      <article className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl p-4 ring-1 ring-line">
        <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-primary-wash text-primary-ink">
          <Inbox className="size-5" />
        </span>
        <div className="grid gap-1">
          <h3 className="text-body font-medium text-strong">Pusula Destek</h3>
          <p className="text-small text-muted">Yardım masasının ürün yüzeyini tasarlayıp kodlamak</p>
          <p className="text-micro text-soft tabular-nums">212 PR · 640 commit</p>
        </div>
      </article>
      <Heatmap key={phone ? "dar" : "genis"} data={CONTRIB} weeks={phone ? 18 : 26} title={phone ? "Son Dört Ay Katkı" : "Son Altı Ay Katkı"} end="2026-11-02" levels={[1, 3, 5]} />
    </div>
  );
}

const ONBOARDING: PhaseGroup[] = [
  {
    id: "once",
    title: "İlk Günden Önce",
    items: [
      { id: "laptop", title: "Dizüstünü Gönder", kind: "form", state: "ready" },
      { id: "bordro", title: "Bordro ve Yan Haklar Kaydı", kind: "flow", state: "locked", waitingOn: { label: "Dizüstünü Gönder" } },
    ],
  },
  {
    id: "ilk-gun",
    title: "İlk Gün",
    items: [
      { id: "rehber", title: "Rehberle Tanış", kind: "scheduled", state: "locked", unlocksAt: "2026-11-03" },
      { id: "kanallar", title: "Ekip Kanallarına Katıl", kind: "manual", state: "locked", waitingOn: { label: "Rehberle Tanış" } },
    ],
  },
];

const AGENT_TOOLS: PolicyGroup[] = [
  {
    id: "read",
    label: "Okuyan Araçlar",
    kind: "read",
    tools: [
      { id: "search", name: "Talep Ara", description: "Başlık ve içerikte arar.", icon: <Search /> },
      { id: "customers", name: "Müşteri Bilgisi", description: "Geçmiş talepler ve plan.", icon: <Users /> },
    ],
  },
  {
    id: "write",
    label: "Yazan ve Silen Araçlar",
    kind: "write",
    tools: [
      { id: "reply", name: "Yanıt Gönder", description: "Müşteriye e-posta gönderir.", icon: <MailPlus /> },
      { id: "archive", name: "Arşivle", description: "Çözülen talebi arşive taşır.", icon: <Archive /> },
    ],
  },
];

function StatusLab() {
  const [status, setStatus] = useState<Status>("progress");
  return (
    <div className="flex w-full max-w-xs items-center justify-between gap-4 rounded-2xl bg-overlay p-3 pl-4 shadow-raised ring-1 ring-line">
      <span className="truncate text-base font-medium text-strong">Atlas Teklif Tablosu</span>
      <span className="shrink-0">
        <StatusPicker value={status} onValueChange={setStatus} label="Talep Durumu" />
      </span>
    </div>
  );
}

function AgentLab() {
  const [policy, setPolicy] = useState<Record<string, ToolPolicy>>(() => defaultToolPolicies(AGENT_TOOLS));
  return (
    <div className="grid w-full max-w-md gap-4">
      <ApprovalCard
        icon={<FolderLock />}
        title="Ece Doğan'a Muhasebe Klasörüne Erişim Verilsin mi?"
        description={<p>Ece klasördeki faturaları görebilecek ve yeni dosya yükleyebilecek.</p>}
        people={[{ name: "Ece Doğan" }]}
        note={false}
        approveLabel="Erişimi Ver"
      />
      <div className="rounded-2xl bg-overlay p-4 shadow-raised ring-1 ring-line">
        <ToolPolicyList groups={AGENT_TOOLS} value={policy} onValueChange={setPolicy} />
      </div>
    </div>
  );
}

function Lab() {
  const [range, setRange] = useState<"gun" | "hafta" | "ay">("gun");
  const bars = { gun: [3, 5, 4, 7, 6, 8, 5], hafta: [6, 4, 7, 5, 8, 6, 9], ay: [8, 7, 9, 6, 7, 5, 6] }[range];
  return (
    <div className="grid gap-12">
      <DemoFrame title="Yumuşak Durum Değişimi." description="Sekme, anahtar ve menü yeni durumuna atlamaz, kayar.">
        <div className="grid w-56 justify-items-center gap-4 rounded-2xl bg-overlay p-4 shadow-raised ring-1 ring-line">
          <SegmentedControl
            aria-label="Dönem"
            size="sm"
            value={range}
            onValueChange={setRange}
            options={[
              { value: "gun", label: "Gün" },
              { value: "hafta", label: "Hafta" },
              { value: "ay", label: "Ay" },
            ]}
          />
          <div aria-hidden className="flex h-16 w-full items-end justify-between gap-1">
            {bars.map((h, i) => (
              <span key={i} className="h-full w-full origin-bottom rounded-sm bg-primary transition-transform duration-300 ease-(--ease-brand) motion-reduce:transition-none" style={{ transform: `scaleY(${h / 10})` }} />
            ))}
          </div>
        </div>
      </DemoFrame>
      <DemoFrame title="Sırayla Açılan İşler." description="Biten iş sıradakini açar, aşama bitince katlanır; tanıtımda kendiliğinden ilerler." size="lg">
        <div className="w-full max-w-md rounded-2xl bg-overlay p-3 shadow-raised ring-1 ring-line">
          <PhaseChecklist label="Ece Doğan İşe Başlıyor" groups={ONBOARDING} autoplay />
        </div>
      </DemoFrame>
      <DemoFrame title="Şekliyle Durum." description="Renk ikinci işaret; ikon şekli durumu söyler." size="sm">
        <StatusLab />
      </DemoFrame>
      <DemoFrame title="Kararı İnsana Bırak." description="Ajan etkili eylemden önce durur; araç başına izin politikası." size="lg">
        <AgentLab />
      </DemoFrame>
      <DemoFrame title="Hemen Etki Eden Ayar." description="Kaydet butonu yok; anahtar değişince sonuç orada." size="sm">
        <SettingsScene />
      </DemoFrame>
    </div>
  );
}

const SECTIONS = [
  { id: "hos-geldin", label: "Hoş Geldin" },
  { id: "calismalar", label: "Çalışmalar" },
];

export function PortfolyoPage() {
  const [tab, setTab] = useState("akis");
  return (
    <div className="min-h-dvh bg-page text-body">
      <RulerToc sections={SECTIONS} label="Bu Sayfada" className="max-md:hidden" />
      <main
        onClickCapture={(event) => (event.target as Element).closest("a[href='#notlar']") && setTab("notlar")}
        className="mx-auto grid max-w-3xl grid-cols-1 gap-16 px-5 pt-14 pb-28 sm:pt-20"
      >
        <section id="hos-geldin" aria-label="Hoş Geldin" className="mx-auto w-full max-w-[34rem]">
          <ProfileIntro
            name="Deniz Aydın"
            updated="2026-10-30"
            cta={{ label: "Görüşme Planla", href: "mailto:deniz@ornek.example" }}
            links={LINKS}
            email="deniz@ornek.example"
            avatar={<span className="grid size-full place-items-center bg-primary-wash text-title font-medium text-primary-ink">DA</span>}
          >
            <p>
              İzmir&rsquo;de doğdum, büyüdüm; şu an <GlideLink href="#calismalar">Pusula</GlideLink>&rsquo;da tasarım liderliği yapıyorum.
            </p>
            <p>Ürünleri ve siteleri hem tasarlıyor hem kuruyorum: bazen sıfırdan, bazen ekip büyümeye hazır olduğunda.</p>
            <p>
              Birlikte çalıştıklarım: <GlideLink href="#calismalar">Kıyı Kahve</GlideLink>, <GlideLink href="#calismalar">Rota Lojistik</GlideLink>,{" "}
              <GlideLink href="#calismalar">Liman Fırın</GlideLink>.
            </p>
          </ProfileIntro>
        </section>
        <section id="calismalar" aria-label="Çalışmalar" className="grid grid-cols-1 gap-8">
          <span id="notlar" className="sr-only">Notlar Bölümü</span>
          <Tabs
            aria-label="Bölümler"
            value={tab}
            onValueChange={setTab}
            // Sekme listesi profil sütunuyla aynı sol kenardan başlar (34rem ölçü, 48rem akış).
            className="sm:[&>[role=tablist]]:ml-[max(0px,calc((100%-34rem)/2))]"
            items={[
              { value: "akis", label: "Akış", panel: <Feed /> },
              { value: "notlar", label: "Notlar", panel: <div className="mx-auto max-w-[34rem]"><Notes /></div> },
              { value: "vakalar", label: "Vakalar", panel: <div className="mx-auto max-w-[34rem]"><Cases /></div> },
              { value: "lab", label: "Lab", panel: <div className="mx-auto max-w-[36rem]"><Lab /></div> },
            ]}
          />
        </section>
      </main>
    </div>
  );
}
