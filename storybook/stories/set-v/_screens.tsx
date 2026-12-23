import type { ReactNode } from "react";
import { Check, Contact, Gem, ScanLine, Sparkles } from "lucide-react";

/**
 * Yeni-v hikayelerinin token'la çizilmiş uygulama ekranları ve simgeleri.
 * Uygulama adları uydurma (Kartlık, Antika Göz, Cilt Defteri), veri ÖRNEK;
 * dış görsel yok.
 */

export function AppIcon({ children }: { children: ReactNode }) {
  return <span className="grid size-full place-items-center bg-cta-deep text-on-brand [&_svg]:size-8">{children}</span>;
}

export const ICONS = {
  kartlik: <Contact strokeWidth={1.75} />,
  antika: <Gem strokeWidth={1.75} />,
  cilt: <Sparkles strokeWidth={1.75} />,
};

export function CardListScreen() {
  return (
    <div className="grid gap-2 px-4 pt-2">
      <p className="text-lead font-semibold">Kartlarım</p>
      {[
        ["Elif Sarı", "Mimar · Kordon Atölye"],
        ["Mert Ilgaz", "Satış · Liman Lojistik"],
        ["Defne Aktaş", "Tasarımcı · Çınar Stüdyo"],
        ["Kaan Öztürk", "Avukat · Öztürk Hukuk"],
      ].map(([name, role]) => (
        <div key={name} className="rounded-lg bg-surface p-3">
          <p className="text-base font-medium">{name}</p>
          <p className="text-small text-muted">{role}</p>
        </div>
      ))}
    </div>
  );
}

export function ScanScreen() {
  return (
    <div className="grid gap-3 px-4 pt-2">
      <p className="text-lead font-semibold">Tara</p>
      <div className="grid aspect-[4/3] place-items-center rounded-lg bg-surface-sunken text-muted ring-1 ring-line">
        <ScanLine className="size-10" strokeWidth={1.5} />
      </div>
      <div className="rounded-lg bg-primary-wash p-3 text-primary-ink">
        <p className="text-base font-medium">Kart Okundu</p>
        <p className="text-small">Rehbere eklemek için dokun</p>
      </div>
    </div>
  );
}

export function RoutineScreen() {
  return (
    <div className="grid gap-2 px-4 pt-2">
      <p className="text-lead font-semibold">Akşam Rutini</p>
      {["Temizleyici", "Tonik", "Serum", "Nemlendirici"].map((step, i) => (
        <div key={step} className="flex items-center gap-3 rounded-lg bg-page/10 p-3">
          <span className="grid size-6 place-items-center rounded-full ring-1 ring-current/40">{i < 2 ? <Check className="size-3.5" /> : null}</span>
          <span className="text-base">{step}</span>
        </div>
      ))}
    </div>
  );
}

export function AppraiseScreen() {
  return (
    <div className="grid gap-3 px-4 pt-2">
      <p className="text-lead font-semibold">Sonuç</p>
      <div className="aspect-square rounded-lg bg-surface-sunken ring-1 ring-line" />
      <div className="rounded-lg bg-surface p-3">
        <p className="text-base font-medium">Pirinç Şamdan</p>
        <p className="text-small text-muted">Tahmini Dönem · 1890-1910</p>
      </div>
    </div>
  );
}
