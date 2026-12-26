"use client";

import { BarChart3, ChevronLeft, ChevronRight, Check, Flag, Home, Inbox, ListTodo, Plus, Settings, Target, Users } from "lucide-react";
import { useState } from "react";
import { AttentionList } from "@/components/ui/attention-list";
import { Avatar, AvatarGroup } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatusText } from "@/components/ui/status-icon";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { IconButton } from "@/components/ui/icon-button";
import { PathGraph, type PathColumn } from "@/components/ui/path-graph";
import { RecordList } from "@/components/ui/record-list";
import { Tabs } from "@/components/ui/tabs";
import { CopyButton } from "@/components/ui/copy-button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toaster, toast } from "@/components/ui/toast";
import { TickMeter } from "@/components/ui/tick-meter";
import { cn } from "@/lib/utils";
import { BrandMark, CARD, Dot, Page, PageHead, Panel, SampleStamp, Shell, usePending } from "./_dashboards";
import type { SideRow, SideView } from "./_live-shell";

/**
 * Proje görünümü (kişi, proje ve tarih kurgusal):
 * teslim tarihini belirleyen zincir, dört çentikli ölçü, yoldaki açık işler.
 * "Yolu kır" kartı önerileri sırayla gösterir; her öneri tarihi kaç gün
 * öne çektiğini söyler. Telefonda tablo kayıt listesine döner.
 */

const person = (name: string, size: "sm" | "md" = "sm") => <Avatar name={name} size={size} className="!size-6" />;

const COLUMNS: readonly PathColumn[] = [
  {
    id: "yap",
    label: "Yap",
    nodes: [
      { id: "ios", title: "İOS Ödeme", meta: "2g · 26 Kas", leading: person("Ayşe Ural"), after: [] },
      { id: "api", title: "Ödeme API v2", meta: "1g · 2 Ara", leading: person("Serkan Okur"), critical: true, blocked: true, after: [] },
      { id: "android", title: "Android Ödeme", meta: "1g · 25 Kas", leading: person("Levent Bal"), after: [] },
      { id: "offline", title: "Çevrimdışı Eşitleme", meta: "3g · 27 Kas", leading: person("Devrim Malkoç"), after: [] },
    ],
  },
  {
    id: "test",
    label: "Test",
    nodes: [
      { id: "qa", title: "Ödeme Ekranı Testi", meta: "5g · 8 Ara", leading: person("Mine Tan"), critical: true, after: ["api", "ios"] },
      { id: "reg", title: "Regresyon Turu", meta: "3g · 7 Ara", leading: person("Mine Tan"), after: ["android", "offline"] },
    ],
  },
  {
    id: "yayin",
    label: "Yayın",
    nodes: [{ id: "store", title: "Mağaza İncelemesi", meta: "3g · 15 Ara", leading: person("Cem Yıldız"), critical: true, after: ["qa", "reg"] }],
  },
];

type Task = { id: string; key: string; area: string; name: string; owner: string; est: number; spent: number; finish: string; why: string; tone: "primary" | "warning" | "neutral" | "danger"; status: string; critical?: boolean };
const TASKS: readonly Task[] = [
  { id: "t1", key: "PRJ-230", area: "Yayın", name: "Mağaza İncelemesi", owner: "Cem Yıldız", est: 3, spent: 0, finish: "15 Ara", why: "Çıkış tarihini belirler", tone: "primary", status: "Yolda", critical: true },
  { id: "t2", key: "PRJ-221", area: "Test", name: "Ödeme Ekranı Testi", owner: "Mine Tan", est: 4, spent: 0, finish: "8 Ara", why: "Mine iki test turuna da atanmış", tone: "primary", status: "Yolda", critical: true },
  { id: "t3", key: "PRJ-208", area: "Arka Uç", name: "Ödeme API v2", owner: "Serkan Okur", est: 5, spent: 4, finish: "2 Ara", why: "Sağlayıcının test anahtarları bekleniyor", tone: "warning", status: "Engel Var 3g", critical: true },
  { id: "t4", key: "PRJ-224", area: "Test", name: "Regresyon Turu", owner: "Mine Tan", est: 3, spent: 0, finish: "7 Ara", why: "Çıkıştan önce boşluğu var", tone: "neutral", status: "5g boşluk" },
  { id: "t5", key: "PRJ-197", area: "Arka Uç", name: "Çevrimdışı Taslak Eşitleme", owner: "Devrim Malkoç", est: 8, spent: 6, finish: "27 Kas", why: "Çıkıştan önce boşluğu var", tone: "neutral", status: "8g boşluk" },
  { id: "t6", key: "PRJ-212", area: "iOS", name: "İOS Ödeme", owner: "Ayşe Ural", est: 6, spent: 9, finish: "26 Kas", why: "Ödeme sayfası tasarımdan sonra yeniden yazıldı", tone: "danger", status: "3g aştı" },
  { id: "t7", key: "PRJ-214", area: "Android", name: "Android Ödeme", owner: "Levent Bal", est: 6, spent: 6, finish: "25 Kas", why: "iOS ile aynı anahtarları kullanır", tone: "neutral", status: "10g boşluk" },
];

const BREAKS = [
  { id: "b1", title: "Sağlayıcıdan Test Anahtarlarını İste", detail: "15 Ara → 11 Ara", gain: "2 işi açar", action: "Sağlayıcıya Hatırlat" },
  { id: "b2", title: "Mine'nin İki Test Turunu İkiye Böl", detail: "15 Ara → 12 Ara", gain: "1 işi açar", action: "Görevi Böl" },
] as const;

const PEOPLE = [{ name: "Ayşe Ural" }, { name: "Serkan Okur" }, { name: "Levent Bal" }, { name: "Mine Tan" }, { name: "Cem Yıldız" }, { name: "Devrim Malkoç" }, { name: "Duru Er" }];

const NAV = [
  {
    items: [
      { href: "#ana", label: "Ana Sayfa", icon: <Home /> },
      { href: "#gorevlerim", label: "Görevlerim", icon: <ListTodo /> },
      { href: "#gelen", label: "Gelen Kutusu", icon: <Inbox /> },
      { href: "#hedefler", label: "Hedefler", icon: <Target /> },
      { href: "#raporlar", label: "Raporlar", icon: <BarChart3 /> },
    ],
  },
  {
    label: "Projeler",
    items: [
      { href: "#mobil", label: "Mobil Uygulama 3.0", icon: <Dot className="bg-chart-2" />, badge: "Risk" },
      { href: "#web", label: "Web Ödeme", icon: <Dot className="bg-chart-6" /> },
      { href: "#karsilama", label: "Karşılama v2", icon: <Dot className="bg-chart-5" /> },
      { href: "#veri", label: "Veri Ambarı", icon: <Dot className="bg-chart-3" /> },
      { href: "#makrolar", label: "Destek Makroları", icon: <Dot className="bg-chart-4" /> },
    ],
  },
  {
    items: [
      { href: "#ekip", label: "Ekip", icon: <Users /> },
      { href: "#ayarlar", label: "Ayarlar", icon: <Settings /> },
    ],
  },
] as const;

const row = (id: string, title: string, detail: string, value: string, status: string, facts: SideRow["facts"], tone: SideRow["tone"] = "primary", open = false): SideRow => ({ id, title, detail, value, status, tone, open, facts });

const project = (title: string, note: string, rows: SideRow[]): SideView => ({ title, note, rows });

const PLACES: Record<string, SideView> = {
  "#ana": project("Ana Sayfa", "Bugün bakman gereken üç şey.", [
    row("h1", "Mobil Uygulama 3.0 Risk Altında", "Ödeme API v2 engelli", "15 Ara", "Risk", [["Söz Verilen", "11 Ara"]], "danger"),
    row("h2", "Kod Dondurma Yaklaşıyor", "Mobil Uygulama 3.0", "27 Kas", "4 Gün", [["Açık İş", "7"]], "warning"),
    row("h3", "Web Ödeme Yayında", "Geçen hafta", "18 Kas", "Tamam", [["Sorumlu", "Serkan Okur"]], "success"),
  ]),
  "#gorevlerim": {
    title: "Görevlerim",
    note: "Sana atanmış işler. Bitirince kapanır.",
    action: { label: "Tamamlandı Olarak İşaretle", done: "Tamamlandı" },
    rows: [
      row("g1", "Sağlayıcıya Anahtar Talebini Yaz", "Mobil Uygulama 3.0", "Bugün", "Açık", [["Engellediği İş", "PRJ-208"]], "warning", true),
      row("g2", "Kod Dondurma Duyurusu", "Mobil Uygulama 3.0", "25 Kas", "Açık", [["Alıcı", "Proje ekibi"]], "warning", true),
      row("g3", "Mağaza Metinlerini Onayla", "Mobil Uygulama 3.0", "30 Kas", "Açık", [["Sorumlu", "Seda Çelik"]], "warning", true),
      row("g4", "Destek Makrolarını Gözden Geçir", "Destek Makroları", "2 Ara", "Açık", [["Makro", "11"]], "warning", true),
      row("g5", "Veri Ambarı Bütçesini Sun", "Veri Ambarı", "4 Ara", "Açık", [["Toplantı", "Perşembe"]], "warning", true),
    ],
  },
  "#gelen": {
    title: "Gelen Kutusu",
    note: "Sana yazılanlar. Okuyunca kapanır.",
    action: { label: "Okundu Olarak İşaretle", done: "Okundu" },
    rows: [
      row("i1", "Serkan Test Anahtarlarını Sordu", "PRJ-208", "1 sa", "Yeni", [["Yazan", "Serkan Okur"]], "primary", true),
      row("i2", "Mine İki Turu Aynı Haftaya Koydu", "PRJ-221", "3 sa", "Yeni", [["Yazan", "Mine Tan"]], "primary", true),
      row("i3", "Tasarım Teslim Edildi", "Karşılama v2", "Dün", "Okundu", [["Yazan", "Duru Er"]], "neutral"),
    ],
  },
  "#hedefler": project("Hedefler", "Bu çeyreğin hedefleri.", [
    row("o1", "Ödemeyi Mobilde Aç", "Mobil Uygulama 3.0", "15 Ara", "Risk", [["Söz Verilen", "11 Ara"]], "danger"),
    row("o2", "Destek Yanıtını 2 Saate İndir", "Destek Makroları", "31 Ara", "Yolda", [["Şu An", "2 sa 40 dk"]]),
    row("o3", "Tek Veri Kaynağı", "Veri Ambarı", "31 Ara", "Yolda", [["Taşınan Tablo", "18 / 24"]]),
  ]),
  "#raporlar": project("Raporlar", "Düzenli gönderilen proje raporları.", [
    row("rp1", "Teslim Durumu", "Her pazartesi", "16 Kas", "Gönderildi", [["Alıcı", "6 kişi"]], "success"),
    row("rp2", "Ekip Yükü", "Her cuma", "20 Kas", "Gönderildi", [["Alıcı", "2 kişi"]], "success"),
    row("rp3", "Kapsam Değişimi", "Ayda bir", "1 Kas", "Gönderildi", [["Alıcı", "4 kişi"]], "success"),
  ]),
  "#web": project("Web Ödeme", "Yayında. Geriye kalan izleme işleri.", [
    row("w1", "Hata İzleme Panosu", "Serkan Okur", "25 Kas", "Yolda", [["Tahmin", "2 gün"]]),
    row("w2", "3D Doğrulama Metinleri", "Duru Er", "27 Kas", "Yolda", [["Tahmin", "1 gün"]]),
    row("w3", "İade Akışı", "Levent Bal", "18 Kas", "Bitti", [["Tahmin", "4 gün"]], "success"),
  ]),
  "#karsilama": project("Karşılama v2", "Yeni kullanıcının ilk günü.", [
    row("k1", "Adım Sayacı", "Duru Er", "2 Ara", "Yolda", [["Tahmin", "3 gün"]]),
    row("k2", "Boş Ekran Metinleri", "Ayşe Ural", "4 Ara", "Yolda", [["Tahmin", "2 gün"]]),
    row("k3", "Tasarım Onayı", "Seda Çelik", "20 Kas", "Bitti", [["Tahmin", "1 gün"]], "success"),
  ]),
  "#veri": project("Veri Ambarı", "Raporların tek kaynağı.", [
    row("v1", "Sipariş Tabloları", "Devrim Malkoç", "8 Ara", "Yolda", [["Taşınan", "6 / 8"]]),
    row("v2", "Eski Raporları Kapat", "Cem Yıldız", "18 Ara", "Bekliyor", [["Ön Koşul", "Sipariş tabloları"]], "neutral"),
    row("v3", "Erişim İzinleri", "Seda Çelik", "12 Kas", "Bitti", [["Rol", "3"]], "success"),
  ]),
  "#makrolar": project("Destek Makroları", "Sık sorulara hazır yanıtlar.", [
    row("m1", "Ödeme Hatası Makrosu", "Mine Tan", "26 Kas", "Yolda", [["Kullanım", "haftada 40"]]),
    row("m2", "İade Süresi Makrosu", "Duru Er", "28 Kas", "Yolda", [["Kullanım", "haftada 22"]]),
    row("m3", "Şifre Sıfırlama Makrosu", "Duru Er", "14 Kas", "Bitti", [["Kullanım", "haftada 65"]], "success"),
  ]),
  "#ekip": project("Ekip", "Projede çalışanlar ve bu haftaki yükleri.", [
    row("e1", "Mine Tan", "Test", "%130", "Aşırı Yük", [["Saat", "52 / 40"]], "danger"),
    row("e2", "Serkan Okur", "Arka Uç", "%100", "Dolu", [["Saat", "40 / 40"]], "warning"),
    row("e3", "Ayşe Ural", "iOS", "%90", "Dolu", [["Saat", "36 / 40"]], "warning"),
    row("e4", "Duru Er", "Tasarım", "%55", "Boşu Var", [["Saat", "22 / 40"]], "success"),
  ]),
  "#ayarlar": {
    kind: "settings",
    title: "Ayarlar",
    note: "Proje uyarıları ve takvim.",
    groups: [
      { title: "Uyarılar", items: [{ label: "Teslim Tarihi Kayınca Haber Ver", on: true }, { label: "Engellenen İş Uyarısı", on: true }] },
      { title: "Takvim", items: [{ label: "Hafta Sonlarını Say" }, { label: "Resmi Tatilleri Atla", on: true }] },
    ],
  },
};

const OWNERS = PEOPLE.map((p) => p.name);

function NewTask({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (name: string, owner: string, est: number) => void }) {
  const [name, setName] = useState("");
  const [owner, setOwner] = useState(OWNERS[0]);
  const [est, setEst] = useState("2");
  const [error, setError] = useState<string>();

  function submit() {
    if (name.trim().length < 3) return setError("En az 3 harflik bir ad yaz.");
    onCreate(name.trim(), owner, Math.max(1, Number(est) || 1));
    setName("");
    setError(undefined);
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Yeni Görev"
      description="Görev yoldaki açık işlere eklenir; çıkış tarihini henüz etkilemez."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            İptal
          </Button>
          <Button onClick={submit}>Görevi Ekle</Button>
        </>
      }
    >
      <div className="grid gap-4">
        <Input label="Görev Adı" value={name} onChange={(e) => setName(e.target.value)} error={error} placeholder="Örnek: İade Ekranı" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Sorumlu" value={owner} onValueChange={(v) => v && setOwner(v)} items={OWNERS.map((o) => ({ value: o, label: o }))} />
          <Input label="Tahmin (İş Günü)" inputMode="numeric" value={est} onChange={(e) => setEst(e.target.value.replace(/\D/g, ""))} />
        </div>
      </div>
    </Dialog>
  );
}

/** Other views of the same tasks: one question each. */
function Board({ tasks }: { tasks: readonly Task[] }) {
  const columns = [
    { title: "Engelli ya da Aşan", items: tasks.filter((t) => t.tone === "warning" || t.tone === "danger") },
    { title: "Yolda", items: tasks.filter((t) => t.tone === "primary") },
    { title: "Boşluğu Olan ve Yeni", items: tasks.filter((t) => t.tone === "neutral") },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {columns.map((c) => (
        <section key={c.title} aria-label={c.title} className="grid content-start gap-2 rounded-xl bg-surface p-3">
          <h2 className="text-base font-semibold text-strong">
            {c.title} <span className="font-normal text-muted tabular-nums">{c.items.length}</span>
          </h2>
          {c.items.length ? null : <p className="text-small text-muted">Bu sütunda iş yok.</p>}
          {c.items.map((t) => (
            <article key={t.id} className={cn(CARD, "grid gap-1 p-3")}>
              <p className="font-medium text-strong">{t.name}</p>
              <p className="text-small text-muted">
                {t.key} · {t.owner} · {t.finish}
              </p>
              <StatusText tone={t.tone}>{t.status}</StatusText>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}

/** Working days from 23 Kas; 17 days end at 15 Ara. */
function workDay(finish: string) {
  const [d, month] = finish.split(" ");
  const offset = month === "Kas" ? Number(d) - 23 : Number(d) + 7;
  return Math.max(1, Math.min(17, Math.round((offset * 5) / 7) + 1));
}

function Timeline({ tasks }: { tasks: readonly Task[] }) {
  return (
    <section aria-label="Zaman Çizelgesi" className={cn(CARD, "grid gap-3 p-4 sm:p-5")}>
      <p className="flex justify-between text-small text-muted">
        <span>23 Kas</span>
        <span>15 Ara</span>
      </p>
      <ul className="grid gap-3">
        {tasks.map((t) => {
          const end = workDay(t.finish);
          const width = Math.min(end, Math.max(1, t.est));
          return (
            <li key={t.id} className="grid gap-1">
              <span className="flex justify-between gap-3 text-base">
                <span className="truncate text-strong">{t.name}</span>
                <span className="shrink-0 font-mono text-small text-muted">{t.finish}</span>
              </span>
              <span aria-hidden className="block h-2 rounded-full bg-chart-track">
                <span className={cn("block h-full rounded-full", t.critical ? "bg-danger" : "bg-primary")} style={{ marginInlineStart: `${((end - width) / 17) * 100}%`, width: `${(width / 17) * 100}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Load({ tasks }: { tasks: readonly Task[] }) {
  return (
    <section aria-label="İş Yükü" className={cn(CARD, "grid gap-4 p-4 sm:grid-cols-2 sm:p-5")}>
      {OWNERS.map((o) => {
        const mine = tasks.filter((t) => t.owner === o);
        const left = mine.reduce((n, t) => n + Math.max(0, t.est - t.spent), 0);
        return (
          <div key={o} className="grid gap-1">
            <p className="flex justify-between gap-3 text-base">
              <span className="font-medium text-strong">{o}</span>
              <span className="text-small text-muted">
                {mine.length} iş · {left} gün kaldı
              </span>
            </p>
            <TickMeter label={`${o}, kalan iş günü`} value={left} max={10} ticks={10} text={`${left}/10g`} valueText={`${left} iş günü kaldı`} size="sm" />
          </div>
        );
      })}
    </section>
  );
}

function Kpi({ label, value, note, children }: { label: string; value: React.ReactNode; note: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className={cn(CARD, "flex min-w-0 flex-col gap-1.5 p-3 sm:p-4")}>
      <p className="text-small text-muted">{label}</p>
      <p className="text-title sm:text-heading font-semibold tracking-tight text-strong tabular-nums">{value}</p>
      <p className="text-small text-muted">{note}</p>
      <div className="mt-1">{children}</div>
    </div>
  );
}

export function ProjeGorunumuPage() {
  const [step, setStep] = useState(0);
  const brk = BREAKS[step];
  const [busy, run] = usePending();
  const [done, setDone] = useState<readonly string[]>([]);
  const [added, setAdded] = useState<readonly Task[]>([]);
  const [creating, setCreating] = useState(false);
  const [view, setView] = useState("gorunum");
  const reminded = done.includes("b1");
  const split = done.includes("b2");
  const tasks: readonly Task[] = [
    ...TASKS.map((t) => {
      if (t.id === "t3" && reminded) return { ...t, status: "Hatırlatıldı", tone: "primary" as const, why: "Sağlayıcıya hatırlatma gitti, yanıt bekleniyor" };
      if (t.id === "t4" && split) return { ...t, owner: "Duru Er", finish: "3 Ara", why: "Mine'nin ikinci turu Duru'ya geçti" };
      return t;
    }),
    ...added,
  ];
  const ship = split ? "12 Ara" : "15 Ara";
  const late = split ? 1 : 2;
  const total = 50 + added.length;
  const create = (name: string, owner: string, est: number) => {
    setAdded((a) => [...a, { id: `n${a.length}`, key: `PRJ-${231 + a.length}`, area: "Yeni", name, owner, est, spent: 0, finish: "11 Ara", why: "Yeni eklendi", tone: "neutral", status: "Yeni" }]);
    toast.success("Görev Eklendi", { description: `${name}, ${owner}.` });
  };

  const columns: Column<Task>[] = [
    {
      key: "name",
      header: "İş",
      render: (t) => (
        <div className="flex items-stretch gap-3">
          <span aria-hidden className={cn("w-0.5 shrink-0 rounded-full", t.critical ? "bg-danger" : "bg-line-strong")} />
          <div className="min-w-0">
            <p className="font-medium text-strong">{t.name}</p>
            <p className="font-mono text-micro text-muted">
              {t.key} · {t.area}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "owner",
      header: "Sorumlu",
      render: (t) => (
        <span className="flex items-center gap-2">
          <Avatar name={t.owner} size="sm" className="!size-6" />
          {t.owner}
        </span>
      ),
    },
    {
      key: "est",
      header: "Tahmin ve Harcanan",
      width: "11rem",
      render: (t) => <TickMeter label={`${t.name}, tahmin ve harcanan`} value={t.spent} max={t.est} size="sm" ticks={Math.min(t.est, 10)} text={`${t.spent}/${t.est}g`} valueText={`${t.spent} gün harcandı, tahmin ${t.est} gün${t.spent > t.est ? `, ${t.spent - t.est} gün aştı` : ""}`} />,
    },
    { key: "finish", header: "Biter", render: (t) => <span className={cn("font-mono", t.critical ? "text-danger" : "text-body")}>{t.finish}</span> },
    { key: "why", header: "Neden Önemli", render: (t) => <span className="text-body">{t.why}</span> },
    { key: "status", header: "Durum", render: (t) => <StatusText tone={t.tone}>{t.status}</StatusText> },
  ];

  const table = (
        <Panel id="isler" title="Yoldaki Açık İşler" note="Önce kritik olanlar. Tahmine karşı harcanan, her çentik bir iş günü." bodyClassName="px-0 sm:px-0 pt-2 pb-0">
          <DataTable caption="Yoldaki Açık İşler" columns={columns} rows={tasks} rowKey={(t) => t.id} on="page" stickyFirst={false} minWidth="60rem" className="max-xl:hidden" />
          <RecordList
            className="xl:hidden"
            label="Yoldaki Açık İşler"
            items={tasks.map((t) => ({
              id: t.id,
              title: t.name,
              subtitle: `${t.key} · ${t.area}`,
              value: t.finish,
              meta: `${t.owner} · ${t.spent}/${t.est}g`,
              status: <StatusText tone={t.tone}>{t.status}</StatusText>,
            }))}
          />
          <p className="border-t border-line-soft px-4 py-3 text-small text-muted sm:px-5">{18 + added.reduce((n, t) => n + t.est, 0)} iş günlük iş kaldı · 1 iş tahmini aştı · Mağaza incelemesi ortalama 3 gün sürer</p>
        </Panel>
  );

  return (
    <>
    <Shell
      brand={{ name: "Yolhane", href: "#ana", logo: <BrandMark><Flag /></BrandMark> }}
      groups={NAV}
      current="#mobil"
      views={PLACES}
      commands={[{ id: "yeni", label: "Yeni Görev", group: "İşlemler", icon: <Plus />, onSelect: () => setCreating(true) }]}
      user={{ name: "Seda Çelik", detail: "Ürün müdürü" }}
    >
      <Page>
        <PageHead
          title="Mobil Uygulama 3.0"
          badge={
            <>
              <Badge tone="danger" dot>
                Risk Altında
              </Badge>
              <SampleStamp />
            </>
          }
          description={
            <>
              Bu yolla <strong className="font-semibold text-strong">{split ? "Cmt 12 Ara" : "Sal 15 Ara"}</strong>'da çıkıyor, söz verilen Cum 11 Ara'dan{" "}
              <span className="text-danger">{late} iş günü geç</span>. <strong className="font-semibold text-strong">{late} iş</strong> tarihi ileri itiyor.
            </>
          }
          actions={
            <>
              <AvatarGroup people={PEOPLE} max={5} size="sm" label="Proje Ekibi" />
              <CopyButton value="https://yolhane.example/mobil-3" copiedLabel="Bağlantı Kopyalandı" failedLabel="Kopyalanamadı">
                Bağlantıyı Kopyala
              </CopyButton>
            </>
          }
          primary={
            <Button variant="brand" size="sm" onClick={() => setCreating(true)}>
              <Plus aria-hidden /> Yeni Görev
            </Button>
          }
        />

        <Tabs
          aria-label="Proje Görünümleri"
          className="min-w-0"
          value={view}
          onValueChange={setView}
          items={[
            { value: "gorunum", label: "Görünüm", panel: <div className="flex min-w-0 flex-col gap-5 pt-5">
        <section aria-label="Proje Ölçüleri" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <Kpi label="Biten Görevler" value={<>31<span className="text-muted">/{total}</span></>} note={`+7 bu hafta · ${total - 31} açık`}>
            <TickMeter label="Biten Görevler" value={31} max={total} ticks={40} text={`%${Math.round((31 / total) * 100)}`} valueText={`31 / ${total} görev`} />
          </Kpi>
          <Kpi label="Bu Yolla Çıkış" value={ship} note={<span className="text-danger">Söze göre +{late} gün</span>}>
            <TickMeter label="Çıkışa Kalan Süre" value={10 + late} max={10} ticks={10} text={`${10 + late} / 10g`} valueText={`${10 + late} iş günü, söz verilen 10, ${late} gün fazla`} />
          </Kpi>
          <Kpi label="Başlangıçtan Beri Kapsam" value={<>+{6 + added.length} <span className="text-base font-normal text-muted">görev</span></>} note="Cüzdan, tablet ve 4 iş daha">
            <TickMeter label="Kapsam Artışı" value={total} max={44} ticks={44} text={`44 → ${total}`} valueText={`Görev sayısı 44 iken ${total} oldu`} />
          </Kpi>
          <Kpi label="Bu Hafta Ekip Yükü" value={<>%95 <span className="text-base font-normal text-muted">ortalama</span></>} note={<><span className="text-danger">Mine %130</span> (52 s / 40 s), Duru'nun 18 s boşu var</>}>
            <TickMeter label="Ekip Yükü" value={95} max={100} ticks={25} marker={0.8} text="ort. 95 / 100" valueText="Ekip ortalama yükü %95, sağlıklı sınır %80'in üstünde; Mine %130'da" />
          </Kpi>
        </section>

        <Panel id="yol" title="Çıkışa Giden Yol" note="Her iş, öncekiler bitince başlar. Kırmızı çizgi çıkış tarihini belirleyen zincirdir." bodyClassName="px-2 sm:px-3">
          <PathGraph
            label="Çıkışa Giden Yol"
            columns={COLUMNS}
            start={{ title: "Bugün", meta: "23 Kas", note: "+2g geç" }}
            goal={{ title: "Çıkış", meta: ship, note: "Söz verilen 11 Ara", after: ["store"] }}
          />
          <p aria-hidden className="mt-2 flex items-center justify-end gap-1 px-2 text-micro text-muted lg:hidden">
            Yolun devamı için yana kaydır <ChevronRight className="size-3" />
          </p>
          <div className="mt-4 grid gap-4 px-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:px-2">
            <div className="rounded-lg bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-micro font-medium tracking-wide text-muted">YOLU KIR · {step + 1} / {BREAKS.length}</p>
                <span className="flex gap-1">
                  <IconButton icon={ChevronLeft} aria-label="Önceki Öneri" size="sm" variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)} />
                  <IconButton icon={ChevronRight} aria-label="Sonraki Öneri" size="sm" variant="ghost" disabled={step === BREAKS.length - 1} onClick={() => setStep(step + 1)} />
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0" aria-live="polite">
                  <p className="font-medium text-strong">{brk.title}</p>
                  <p className="text-small text-muted">
                    <span className="font-mono">{brk.detail}</span> · <span className="font-medium text-success">{brk.gain}</span>
                  </p>
                </div>
                {done.includes(brk.id) ? (
                  <span className="flex flex-wrap items-center gap-2">
                    <span role="status" className="inline-flex items-center gap-1.5 text-small font-medium text-success">
                      <Check aria-hidden className="size-4" /> {brk.id === "b1" ? "Hatırlatıldı" : "Görev Bölündü"}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => setDone((d) => d.filter((x) => x !== brk.id))}>
                      Geri Al
                    </Button>
                  </span>
                ) : (
                  <Button variant="secondary" size="sm" aria-disabled={busy === brk.id} onClick={() => run(brk.id, () => setDone((d) => [...d, brk.id]))}>
                    {busy === brk.id ? (brk.id === "b1" ? "Gönderiliyor" : "Bölünüyor") : brk.action}
                  </Button>
                )}
              </div>
            </div>
            <div className="rounded-lg bg-surface p-4">
              <p className="text-micro font-medium tracking-wide text-muted">SIRADAKİ DÖNÜM NOKTASI</p>
              <p className="mt-2 font-medium text-strong">Kod Dondurma</p>
              <p className="text-small text-muted">Cum 27 Kas · 4 gün sonra</p>
              <TickMeter className="mt-3" label="Dönüm Noktasına Kalan Süre" value={4} max={17} ticks={17} text="bugün → çıkış" valueText="Çıkışa 17 günün 4'ü geçti" size="sm" />
            </div>
          </div>
        </Panel>

        <section aria-label="Dikkat Gerekenler" className={cn(CARD, "px-4 py-4 sm:px-5")}>
          <AttentionList
            title="Dikkat Gerekenler"
            headingLevel={2}
            emptyText="Tahmini aşan ya da engelli iş yok."
            items={tasks.filter((t) => t.spent > t.est || t.status.startsWith("Engel Var")).map((t) => ({
              id: t.id,
              title: t.name,
              subject: t.key,
              leading: person(t.owner),
              tone: t.tone === "danger" ? ("danger" as const) : ("warning" as const),
              detail: `${t.status} · ${t.why}`,
            }))}
          />
        </section>

        {table}
            </div> },
            { value: "pano", label: "Pano", panel: <div className="pt-5"><Board tasks={tasks} /></div> },
            { value: "zaman", label: "Zaman Çizelgesi", panel: <div className="pt-5"><Timeline tasks={tasks} /></div> },
            { value: "liste", label: "Liste", panel: <div className="pt-5">{table}</div> },
            { value: "yuk", label: "İş Yükü", panel: <div className="pt-5"><Load tasks={tasks} /></div> },
          ]}
        />
      </Page>
    </Shell>
    <NewTask open={creating} onOpenChange={setCreating} onCreate={create} />
    <Toaster />
    </>
  );
}
