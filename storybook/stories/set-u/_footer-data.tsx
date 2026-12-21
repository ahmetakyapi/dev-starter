import { AtSign, Mail, Music2, Rss } from "lucide-react";
import type { FooterColumn, FooterSocial } from "@/components/ui/site-footer";

/** Kıyı Kahve kurgusu: alt bilgi hikayelerinin ortak verisi. */
export const COLUMNS: FooterColumn[] = [
  {
    title: "Ürün",
    links: [
      { label: "Abonelik", href: "#abonelik" },
      { label: "Tek Köken", href: "#tek-koken" },
      { label: "Ekipman", href: "#ekipman" },
      { label: "Hediye Kartı", href: "#hediye" },
    ],
  },
  {
    title: "Şirket",
    links: [
      { label: "Hakkımızda", href: "#hakkimizda" },
      { label: "Kavurma Evi", href: "#kavurma" },
      { label: "Kariyer", href: "#kariyer" },
      { label: "Basın", href: "#basin" },
    ],
  },
  {
    title: "Kaynaklar",
    links: [
      { label: "Demleme Rehberi", href: "#rehber" },
      { label: "Toptan Satış", href: "#toptan" },
      { label: "Yardım Merkezi", href: "#yardim" },
      { label: "Durum Sayfası", href: "https://example.com/durum", external: true },
    ],
  },
];

export const SOCIAL: FooterSocial[] = [
  { label: "Bülten", href: "https://example.com/bulten", icon: <Mail /> },
  { label: "Topluluk", href: "https://example.com/topluluk", icon: <AtSign /> },
  { label: "Çalma Listesi", href: "https://example.com/liste", icon: <Music2 /> },
  { label: "Günlük", href: "https://example.com/gunluk", icon: <Rss /> },
];

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-lead font-semibold tracking-tight text-strong">
      <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-brand text-on-brand">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M3 14c3-4 6-4 9 0s6 4 9 0" />
          <path d="M3 9c3-4 6-4 9 0s6 4 9 0" opacity="0.6" />
        </svg>
      </span>
      Kıyı Kahve
    </span>
  );
}
