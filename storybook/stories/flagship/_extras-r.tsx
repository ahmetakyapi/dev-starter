"use client";

import { Archive, AtSign, Coffee, MailPlus, PackageCheck, PenLine, Search } from "lucide-react";
import { useState } from "react";
import { ApprovalCard, ApprovalStrip } from "@/components/ui/approval-card";
import { DemoFrame } from "@/components/ui/demo-frame";
import { PhaseChecklist } from "@/components/ui/phase-checklist";
import { StatusIcon, StatusPicker, STATUSES, STATUS_LABEL, type Status } from "@/components/ui/status-icon";
import { ToolPolicyList, defaultToolPolicies, type PolicyGroup, type ToolPolicy } from "@/components/ui/tool-policy-list";
import { GlideLink } from "@/components/ui/glide-link";
import { LikeButton } from "@/components/ui/like-button";
import { MediaLightbox, useLightbox } from "@/components/ui/media-lightbox";
import { NoteCard } from "@/components/ui/note-card";
import { ProfileIntro } from "@/components/ui/profile-intro";
import { RulerToc } from "@/components/ui/ruler-toc";
import { ScrollFocus } from "@/components/ui/scroll-focus";
import { ScrollHideBar } from "@/components/ui/scroll-hide-bar";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ShotCard } from "@/components/ui/shot-card";
import { ShotGrid, ShotGridToolbar, useShotGrid } from "@/components/ui/shot-grid";
import { BRAND, CAFES } from "./_data";
import { Cell } from "./_ui";

/**
 * Sakin Akış turunun kuyuları (27 Kasım 2026): kişisel/ekip sayfası dili.
 * Kıyı Kahve kurgusu; tasarımcısı Ece Doğan (kurgu kişi). Sahneler
 * katalog bileşenleriyle çizilmiş küçük ekranlar, ekran görüntüsü yok.
 */

function CafeScene({ index = 0 }: { index?: number }) {
  const cafe = CAFES[index % CAFES.length];
  return (
    <div className="grid w-full max-w-[15rem] gap-1.5 rounded-xl bg-overlay p-3 shadow-raised ring-1 ring-line">
      <span className="flex items-center gap-2 text-small text-muted">
        <Coffee aria-hidden className="size-3.5" /> {BRAND.name}
      </span>
      <span className="truncate text-body font-medium text-strong">{cafe.label}</span>
      <span className="h-1.5 w-2/3 rounded-full bg-surface" />
      <span className="h-1.5 w-1/2 rounded-full bg-surface" />
    </div>
  );
}

const SHOTS = [
  // Oranlar iki ve üç sütunda da sütun boylarını eşitler: duvarın altında delik kalmaz.
  { id: "s1", title: "Şube Kartı", ratio: 4 / 3, tags: { kind: "urun" } },
  { id: "s2", title: "Kavrum Notu", ratio: 16 / 10, tags: { kind: "icerik" } },
  { id: "s3", title: "Sipariş Özeti", ratio: 1, tags: { kind: "urun" } },
  { id: "s4", title: "Menü Kartı", ratio: 18 / 19, tags: { kind: "icerik" } },
  { id: "s5", title: "Kargo Etiketi", ratio: 14 / 13, tags: { kind: "urun" } },
  { id: "s6", title: "Tadım Kartı", ratio: 25 / 17, tags: { kind: "icerik" } },
];

function GridWell() {
  const grid = useShotGrid({
    items: SHOTS,
    filters: [{ key: "kind", label: "Tür", options: [{ value: "urun", label: "Ürün" }, { value: "icerik", label: "İçerik" }] }],
    defaultView: "masonry",
    storageKey: null,
  });
  return (
    <div className="grid w-full gap-3">
      <div className="flex justify-center">
        <div className="rounded-full bg-overlay p-1 ring-1 ring-line">
          <ShotGridToolbar grid={grid} viewLabels={{ feed: "Akış", masonry: "Duvar" }} />
        </div>
      </div>
      <ShotGrid
        grid={grid}
        columns={3}
        renderItem={(s, { view, index }) => (
          <ShotCard title={s.title} ratio={view === "masonry" ? s.ratio : 16 / 10} titleAs="h4">
            <CafeScene index={index} />
          </ShotCard>
        )}
      />
    </div>
  );
}

function LightboxWell() {
  const items = SHOTS.slice(0, 3).map((s, i) => ({ id: s.id, title: s.title, description: `${BRAND.name} · ${CAFES[i].label}`, node: <CafeScene index={i} /> }));
  const box = useLightbox(items.length);
  return (
    <>
      <div className="flex flex-wrap justify-center gap-2">
        {items.map((it, i) => (
          <button
            key={it.id}
            type="button"
            onClick={() => box.show(i)}
            className="min-h-11 rounded-xl bg-overlay px-4 text-base font-medium text-strong shadow-raised ring-1 ring-line"
          >
            {it.title}
          </button>
        ))}
      </div>
      <MediaLightbox items={items} {...box.props} />
    </>
  );
}

function HideBarWell() {
  const [view, setView] = useState<"akis" | "izgara">("akis");
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setBox} className="relative h-56 w-full overflow-y-auto rounded-xl bg-page ring-1 ring-line">
      <div className="grid gap-2 p-3 pb-16">
        {CAFES.map((cafe) => (
          <p key={cafe.value} className="rounded-md bg-surface px-3 py-2.5 text-base text-body">
            {cafe.label}
          </p>
        ))}
      </div>
      <ScrollHideBar position="absolute" scrollContainer={box} className="sticky left-0 mx-auto w-fit translate-x-0">
        <div>
          <SegmentedControl
            aria-label="Görünüm"
            size="sm"
            value={view}
            onValueChange={setView}
            options={[
              { value: "akis", label: "Akış" },
              { value: "izgara", label: "Izgara" },
            ]}
          />
        </div>
      </ScrollHideBar>
    </div>
  );
}

/* ── Tanıtım ──────────────────────────────────────────────────────────── */
export function ProfileIntroCell() {
  return (
    <Cell file="profile-intro" name="Profil Açılışı" note="Avatar, ad, tazelik satırı, hap eylem, anlamına göre oynayan ikonlar." span={3} align="stretch">
      <ProfileIntro
        name="Ece Doğan"
        titleAs="h2"
        updated="2026-10-30"
        cta={{ label: "Görüşme Planla", href: "#b-profile-intro" }}
        links={[
          { label: "Sosyal Ağ", href: "https://ornek.example/ece", icon: AtSign, motion: "bounce" },
          { label: "Yazılar", href: "#b-profile-intro", icon: PenLine, motion: "wiggle" },
        ]}
        email="ece@ornek.example"
      >
        <p>{BRAND.city}&rsquo;de {BRAND.name}&rsquo;nin ürün ve marka tasarımını yapıyorum.</p>
      </ProfileIntro>
    </Cell>
  );
}

export function GlideLinkCell() {
  return (
    <Cell file="glide-link" name="Kayan Alt Çizgi" note="Logo duvarı yerine düz metin müşteri listesi; çizgi soldan süpürülür." span={3} align="stretch" size="sm">
      <p className="max-w-sm text-body text-strong">
        Birlikte çalıştıklarım: <GlideLink href="#b-glide-link">{CAFES[0].label}</GlideLink>, <GlideLink href="#b-glide-link">{CAFES[1].label}</GlideLink>,{" "}
        <GlideLink href="#b-glide-link">{CAFES[2].label}</GlideLink>.
      </p>
    </Cell>
  );
}

export function ShotCardCell() {
  return (
    <Cell file="shot-card" name="Portfolyo Kartı" note="Gri kuyuda sahne ya da sessiz video; künye altta, eylem yuvası." align="stretch" span={2}>
      <ShotCard title="Şube Kartı" description="Şubenin günü tek kartta." meta={["2026", "Ürün"]} titleAs="h4" actions={<LikeButton count={24} />}>
        <CafeScene />
      </ShotCard>
    </Cell>
  );
}

export function ScrollFocusCell() {
  return (
    <Cell file="scroll-focus" name="Kaydırınca Netleşme" note="Kart görünüme yükselirken buğudan netleşir; desteksiz tarayıcıda düz." align="stretch" span={3}>
      <ScrollFocus>
        <ShotCard title="Kavrum Notu" titleAs="h4" ratio={2.4}>
          <CafeScene index={1} />
        </ShotCard>
      </ScrollFocus>
    </Cell>
  );
}

export function LikeButtonCell() {
  return (
    <Cell file="like-button" name="Beğeni" note="Kalp pop, yuvarlanan sayaç, iyimser güncelleme." span={2} align="hug" size="sm">
      <LikeButton count={219} />
    </Cell>
  );
}

export function ShotGridCell() {
  return (
    <Cell file="shot-grid" name="Portfolyo Izgarası" note="Akış ya da duvar düzeni, filtre, karıştır; sayfa yerinde kalır." align="stretch" span={6}>
      <GridWell />
    </Cell>
  );
}

export function MediaLightboxCell() {
  return (
    <Cell file="media-lightbox" name="Medya Büyütme" note="Yerel dialog; önceki/sonraki, ← →, Esc; kart yükselerek açılır." span={3} size="sm">
      <LightboxWell />
    </Cell>
  );
}

export function NoteCardCell() {
  return (
    <Cell file="note-card" name="Not Kartı" note="Kısa not: yazar, göreli zaman, metin, eylem satırı." align="stretch" span={3}>
      <NoteCard author={{ name: "Ece Doğan", handle: "ecedogan" }} time="2026-11-01T09:00:00+03:00" now={new Date("2026-11-02T09:00:00+03:00")} likes={12} replies={1}>
        <p>Menü kartında fiyatı en sona aldık; okuma sırası kahveden başlıyor.</p>
      </NoteCard>
    </Cell>
  );
}

export function DemoFrameCell() {
  return (
    <Cell file="demo-frame" name="Demo Çerçevesi" note="Noktalı sahnede canlı bileşen, altında kalın + soluk künye." align="stretch" span={2}>
      <DemoFrame title="Beğeni." description="Sayı yuvarlanarak değişir." size="sm">
        <div className="flex justify-center">
          <LikeButton count={8} />
        </div>
      </DemoFrame>
    </Cell>
  );
}

export function ScrollHideBarCell() {
  return (
    <Cell file="scroll-hide-bar" name="Saklanan Çubuk" note="Aşağı kaydırınca çekilir, yukarı kaydırınca döner; odaktayken kalır." align="stretch" span={3}>
      <HideBarWell />
    </Cell>
  );
}

export function RulerTocCell() {
  return (
    <Cell file="ruler-toc" name="Cetvelli İçindekiler" note="Çizgiler imleç altında çan eğrisiyle uzar; okunan bölüm uzun." span={3} align="hug" size="sm">
      <div className="flex items-center gap-6">
        <RulerToc
          placement="inline"
          label="Kuyudaki Bölümler"
          sections={[
            { id: "b-profile-intro", label: "Profil Açılışı" },
            { id: "b-shot-card", label: "Çalışma Kartı" },
            { id: "b-shot-grid", label: "Çalışma Izgarası" },
            { id: "b-note-card", label: "Not Kartı" },
          ]}
        />
        <p className="max-w-52 text-small text-muted">Çizginin üstüne gelince bölümün adı yanında açılır.</p>
      </div>
    </Cell>
  );
}

/* ── Veri: durum dili ve aşamalı işler ───────────────────────────────── */
function StatusWell() {
  const [status, setStatus] = useState<Status>("todo");
  return (
    <div className="grid justify-items-center gap-4">
      <ul className="flex flex-wrap justify-center gap-3 text-small text-muted">
        {STATUSES.map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <StatusIcon status={s} /> {STATUS_LABEL[s]}
          </li>
        ))}
      </ul>
      <StatusPicker value={status} onValueChange={setStatus} label="Sipariş durumu" />
    </div>
  );
}

export function StatusIconCell() {
  return (
    <Cell file="status-icon" name="Durum İkonu" note="Şekil durumu söyler, renk ikinci işaret; gri hap seçici." span={3} size="sm">
      <StatusWell />
    </Cell>
  );
}

export function PhaseChecklistCell() {
  return (
    <Cell file="phase-checklist" name="Aşamalı Kontrol Listesi" note="Biten iş sıradakini açar; aşama bitince katlanır." align="stretch" span={3}>
      <PhaseChecklist
        label={`${BRAND.name} yeni şube açılışı`}
        groups={[
          {
            id: "hazirlik",
            title: "Hazırlık",
            items: [
              { id: "makine", title: "Espresso Makinesi", kind: "manual", state: "ready" },
              { id: "stok", title: "İlk Stok Siparişi", kind: "form", state: "locked", waitingOn: { label: "Espresso makinesi" } },
            ],
          },
          {
            id: "acilis",
            title: "Açılış",
            items: [{ id: "tadim", title: "Açılış Tadımı", kind: "scheduled", state: "locked", unlocksAt: "2026-12-05" }],
          },
        ]}
      />
    </Cell>
  );
}

/* ── Ajan: insan onayı ve araç politikası ─────────────────────────────── */
const TOOLS: PolicyGroup[] = [
  { id: "read", label: "Okuyan Araçlar", kind: "read", tools: [{ id: "search", name: "Sipariş Ara", description: "Şube siparişlerinde arar.", icon: <Search /> }] },
  {
    id: "write",
    label: "Yazan ve Silen Araçlar",
    kind: "write",
    tools: [
      { id: "mail", name: "Şubeye Yaz", description: "E-posta gönderir.", icon: <MailPlus /> },
      { id: "archive", name: "Siparişi Kapat", description: "Kaydı arşivler.", icon: <Archive /> },
    ],
  },
];

function PolicyWell() {
  const [value, setValue] = useState<Record<string, ToolPolicy>>(() => defaultToolPolicies(TOOLS));
  return <ToolPolicyList groups={TOOLS} value={value} onValueChange={setValue} />;
}

export function ApprovalCardCell() {
  return (
    <Cell file="approval-card" name="Onay Kartı" note="Ajan etkili eylemden önce durur; karar insanda, denetim günlüğünde." align="stretch" span={3}>
      <div className="grid gap-3">
        <ApprovalCard
          icon={<PackageCheck />}
          title={`${CAFES[0].label} Şubesine 24 kg İade Onaylansın mı?`}
          description={<p>Tutar şubenin bakiyesine eklenecek; kargo firmasına iade kaydı açılacak.</p>}
          people={[{ name: "Selin Başaran" }]}
          note={false}
          approveLabel="İadeyi Onayla"
          rejectLabel="İadeyi Reddet"
        />
        <ApprovalStrip person={{ name: "Kerem Arıkan" }} text="Lot 46" approveLabel="Lotu Onayla" rejectLabel="Lotu Reddet" />
      </div>
    </Cell>
  );
}

export function ToolPolicyListCell() {
  return (
    <Cell file="tool-policy-list" name="Araç İzinleri" note="Araç başına İzin Ver, Sor, Otomatik; yazan araçta uyarı." align="stretch" span={3}>
      <PolicyWell />
    </Cell>
  );
}
