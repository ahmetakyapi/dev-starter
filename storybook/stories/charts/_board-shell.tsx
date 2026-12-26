"use client";

import { BarChart3, Boxes, Home, Package, Store, Users } from "lucide-react";
import type { ReactNode } from "react";
import { BrandMark, Page, Shell } from "../samples/_dashboards";
import type { SideRow, SideView } from "../samples/_live-shell";

/* The app shell of the two chart dashboards: a chart page belongs to a product. */

const row = (id: string, title: string, detail: string, value: string): SideRow => ({ id, title, detail, value, status: "Güncel", tone: "success", open: false, facts: [["Kayıt", detail]] });

const PLACES: Record<string, SideView> = {
  "#ozet": { title: "Genel Bakış", note: "Bu haftanın üç satırı.", rows: [row("o1", "Açık Sipariş", "Kargoya hazır", "42"), row("o2", "Stok Uyarısı", "Eşiğin altında", "3")] },
  "#siparisler": { title: "Siparişler", note: "Son gelenler.", rows: [row("s1", "SP-3512", "2 ürün", "₺1.240"), row("s2", "SP-3511", "1 ürün", "₺480"), row("s3", "SP-3510", "4 ürün", "₺2.910")] },
  "#urunler": { title: "Ürünler", note: "En çok satanlar.", rows: [row("u1", "Kablosuz Kulak İçi Kulaklık", "Elektronik", "538"), row("u2", "Paslanmaz Çelik Termos", "Mutfak", "399")] },
  "#musteriler": { title: "Müşteriler", note: "Yeni kayıtlar.", rows: [row("m1", "Atlas Konaklama", "Kurumsal", "26 sipariş"), row("m2", "Mavi Köşk Butik", "Perakende", "9 sipariş")] },
};

export function BoardShell({ brand, current, groupLabel, children }: { brand: string; current: "#analitik" | "#satis"; groupLabel: string; children: ReactNode }) {
  return (
    <Shell
      brand={{ name: brand, href: current, logo: <BrandMark><Store /></BrandMark> }}
      groups={[
        {
          label: groupLabel,
          items: [
            { href: "#ozet", label: "Genel Bakış", icon: <Home /> },
            { href: current, label: current === "#satis" ? "Satış Özeti" : "Analitik", icon: <BarChart3 /> },
            { href: "#siparisler", label: "Siparişler", icon: <Package /> },
            { href: "#urunler", label: "Ürünler", icon: <Boxes /> },
            { href: "#musteriler", label: "Müşteriler", icon: <Users /> },
          ],
        },
      ]}
      current={current}
      views={PLACES}
      user={{ name: "Ece Tunç", detail: "Büyüme" }}
    >
      <Page>{children}</Page>
    </Shell>
  );
}
