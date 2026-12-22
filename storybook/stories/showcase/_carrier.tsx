"use client";

import { Compass, Plug, Truck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { ConnectionHero } from "@/components/ui/connection-hero";
import { Dialog } from "@/components/ui/dialog";
import { DELAYED, num } from "./_data";
import { useApp } from "./_ui";

/**
 * Kargo bağlantısını yenileme penceresi: önce ne bağlandığını ve hangi
 * izinleri aldığını gösterir, sonra bağlar. Bildirimler ve Ayarlar AYNI
 * pencereyi açar; biri yenileyince ötekinde de durum döner.
 */
export function CarrierDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { notify, setFeed, setCarrier } = useApp();
  const [status, setStatus] = useState<"idle" | "connecting" | "connected">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const run = () => {
    setStatus("connecting");
    timer.current = window.setTimeout(() => {
      setStatus("connected");
      timer.current = window.setTimeout(() => {
        onOpenChange(false);
        setStatus("idle");
        setCarrier("connected");
        setFeed((list) => list.map((i) => (i.id === "b3" ? { ...i, done: "Bağlandı", read: true } : i)));
        notify({ tone: "success", title: "Kargo Bağlantısı Yenilendi", body: `${num.format(DELAYED.length)} siparişin takibi yeniden başladı.` });
      }, 700);
    }, 1200);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && status === "idle" && onOpenChange(false)}
      title="Kargo Bağlantısı"
      description="Pusula Kargo Entegrasyonu · anahtarın süresi bugün 10.00’da doldu."
      footer={
        <>
          <Button variant="secondary" disabled={status !== "idle"} onClick={() => onOpenChange(false)}>
            Vazgeç
          </Button>
          <Button disabled={status !== "idle"} onClick={run}>
            <Plug aria-hidden />
            {status === "connecting" ? "Bağlanıyor…" : status === "connected" ? "Bağlandı" : "Yeniden Bağla"}
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <ConnectionHero from={{ label: "Pusula", icon: <Compass /> }} to={{ label: "Kargo", icon: <Truck /> }} status={status} />
        <p aria-live="polite" className="sr-only">
          {status === "connecting" ? "Bağlanıyor" : status === "connected" ? "Bağlandı" : ""}
        </p>
        <div className="grid gap-4 rounded-xl p-4 ring-1 ring-line">
          <div>
            <h3 className="text-base font-semibold text-strong">Hakkında</h3>
            <p className="mt-1 text-base text-body">
              Yoldaki ve geciken siparişlerin kargo durumunu 15 dakikada bir çeker; söz verilen tarih geçince talebi gecikme etiketiyle açar. Şu an {num.format(DELAYED.length)} siparişin takibi bekliyor.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-strong">İzinler</h3>
            <ul aria-label="İzinler" className="mt-2 flex flex-wrap gap-1.5">
              {["Teslimat Adresi", "Müşteri İletişimi", "Kargo Durumu", "Talep Açma"].map((p) => (
                <li key={p}>
                  <Badge shape="rounded" variant="outline">
                    {p}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
