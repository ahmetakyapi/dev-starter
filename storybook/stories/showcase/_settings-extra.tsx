"use client";

import { CalendarDays, Calculator, Compass, CreditCard, Headphones, ListChecks, Truck } from "lucide-react";
import { useState, type ReactNode } from "react";
import { CategoryCard, CategoryGrid } from "@/components/ui/category-card";
import { IntegrationCard, IntegrationGrid } from "@/components/ui/integration-card";
import { PermissionList } from "@/components/ui/permission-list";
import { RequirementList } from "@/components/ui/requirement-list";
import { StatusList } from "@/components/ui/status-list";
import { PRODUCT } from "./_data";
import { CarrierDialog } from "./_carrier";
import { Well, WellTitle, href, useApp } from "./_ui";

/**
 * Ayarlar eki (MailPulse turu): entegrasyon kartları, "Gerekenler" listesi
 * ve bağlantı izinleri; altta yardım kategorileri ve sistem durumu. Uygulama
 * adları kurgusaldır (kargo takibi, muhasebe, takvim eşitleme).
 */

type AppId = "kargo" | "muhasebe" | "takvim";
const APPS: readonly { id: AppId; name: string; category: string; description: string; icon: ReactNode; setup: string }[] = [
  { id: "kargo", name: "Kargo Takip", category: "Lojistik", description: "Gönderi durumunu siparişe işler; geciken kargo için talep açar.", icon: <Truck />, setup: "Ücretsiz · 2 dk kurulum" },
  { id: "muhasebe", name: "Muhasebe", category: "Finans", description: "Teklif onaylanınca proforma ve faturayı oluşturur.", icon: <Calculator />, setup: "Ücretsiz · 5 dk kurulum" },
  { id: "takvim", name: "Takvim Eşitleme", category: "Zaman", description: "Teslimat ve görüşmeleri kişisel takvimlerle eşitler.", icon: <CalendarDays />, setup: "Ücretsiz · 1 dk kurulum" },
];

export function IntegrationsWell() {
  const { notify, carrier } = useApp();
  const [added, setAdded] = useState<ReadonlySet<AppId>>(new Set<AppId>(["takvim"]));
  const [renewing, setRenewing] = useState(false);
  // Kargonun durumu Bildirimler ile ortak: anahtarın süresi dolduysa "Bağlı" yazmaz, yenileme ister.
  const expired = carrier === "expired";
  const connected: ReadonlySet<AppId> = expired ? added : new Set<AppId>([...added, "kargo"]);
  const [syncing, setSyncing] = useState<Record<AppId, boolean>>({ kargo: true, muhasebe: true, takvim: true });
  const connect = (id: AppId) => {
    setAdded((prev) => new Set(prev).add(id));
    notify({ title: `${APPS.find((a) => a.id === id)?.name} Bağlandı`, tone: "success" });
  };
  return (
    <Well labelledBy="ayar-entegrasyon" className="lg:col-span-2">
      <WellTitle id="ayar-entegrasyon" hint="Bağlanan uygulamalar siparişle ve takvimle aynı kayıttan çalışır.">
        Entegrasyonlar
      </WellTitle>
      <IntegrationGrid>
        {APPS.map((a) => (
          <IntegrationCard
            key={a.id}
            name={a.name}
            category={a.category}
            description={a.description}
            icon={a.icon}
            setup={a.id === "kargo" ? "Anahtarın süresi 10.00'da doldu" : a.setup}
            connectLabel={a.id === "kargo" ? "Yeniden Bağla" : undefined}
            connected={connected.has(a.id)}
            lastSync={a.id === "takvim" ? "2 dk önce eşitlendi" : "Şimdi eşitlendi"}
            syncing={syncing[a.id]}
            onToggle={(next) => setSyncing((p) => ({ ...p, [a.id]: next }))}
            onConnect={() => (a.id === "kargo" ? setRenewing(true) : connect(a.id))}
          />
        ))}
      </IntegrationGrid>
      <CarrierDialog open={renewing} onOpenChange={setRenewing} />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <RequirementList
          title="Teklif Akışını Açmak İçin"
          items={[
            { id: "muhasebe", name: "Muhasebe", icon: <Calculator />, status: connected.has("muhasebe") ? "connected" : "missing" },
            { id: "takvim", name: "Takvim Eşitleme", icon: <CalendarDays />, status: connected.has("takvim") ? "connected" : "missing" },
          ]}
          onConnect={(id) => connect(id as AppId)}
        />
        <PermissionList
          title="Kargo Takip'e Verilen İzinler"
          items={[
            { id: "r1", text: "Siparişlerin teslimat adresini okur", access: "read" },
            { id: "r2", text: "Müşteri adı ve telefonunu okur", access: "read" },
            { id: "w1", text: "Siparişe kargo durumunu yazar", access: "write" },
            { id: "w2", text: "Gecikme için yeni talep açar", access: "write" },
          ]}
          footnote={`İzinleri ${PRODUCT.name} ayarlarından her an geri alabilirsin.`}
        />
      </div>
    </Well>
  );
}

export function HelpWell() {
  return (
    <Well labelledBy="ayar-yardim" className="lg:col-span-2">
      <WellTitle id="ayar-yardim" hint="Konuya bas, ilgili ekran açılır.">
        Nereden Başlamalı
      </WellTitle>
      <CategoryGrid className="lg:grid-cols-2">
        <CategoryCard href={href("settings", { tab: "workspace" })} tone="primary" icon={<Compass />} title="Başlangıç" description="Çalışma alanını kur, kanalları bağla, alanları seç." meta="Çalışma Alanı Ayarları" />
        <CategoryCard href={href("inbox")} tone="primary" icon={<Headphones />} title="Destek ve Gelen Kutusu" description="Öncelik, etiket, devretme ve yanıt şablonları." meta="Gelen Kutusu" />
        <CategoryCard href={href("tasks")} tone="primary" icon={<ListChecks />} title="Görevler ve Takvim" description="Pano, son tarih, teslimat ve görüşme planı." meta="Görevler" />
        <CategoryCard href={href("settings", { tab: "usage" })} tone="primary" icon={<CreditCard />} title="Plan ve Kullanım" description="Asistan sınırı, dosya alanı ve etkinlik." meta="Kullanım Ayarları" />
      </CategoryGrid>
    </Well>
  );
}

export function SystemStatusWell() {
  return (
    <Well labelledBy="ayar-durum">
      <WellTitle id="ayar-durum" hint="Pusula hizmetlerinin şu anki durumu.">
        Sistem Durumu
      </WellTitle>
      <StatusList
        title="Hizmetler"
        items={[
          { id: "gelen", label: "Gelen Kutusu", status: "operational" },
          { id: "api", label: "API ve Webhook", status: "operational" },
          { id: "bildirim", label: "Bildirim Gönderimi", status: "degraded" },
          { id: "asistan", label: "Asistan", status: "operational" },
        ]}
        incident="Son olay 28 Ekim · 18 dakikada çözüldü"
      />
    </Well>
  );
}
