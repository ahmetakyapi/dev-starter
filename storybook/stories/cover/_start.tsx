import { Blocks, Bot, Package, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Terminal, type TerminalLine } from "@/components/ui/terminal";
import { cn } from "@/lib/utils";
import uiPackage from "../../../packages/@ahmet/ui/package.json";
import registry from "../../../snippets/ui/registry.json";

/** Three ways into a project; the terminal beside them types the one that is chosen. */
const WAYS: { id: string; icon: LucideIcon; name: string; note: string; title: string; lines: TerminalLine[] }[] = [
  {
    id: "parca",
    icon: Blocks,
    name: "Tek Parça Ekle",
    note: "Kaynak kod projene kopyalanır, kullandığı parçalar birlikte gelir. Renkler ilk seferde bir kez eklenir.",
    title: "~/projem",
    lines: [
      { kind: "command", text: `npx shadcn@latest add ${registry.shadcnBase}/like-button.json` },
      { kind: "output", text: "+ like-button.tsx, digit-roll.tsx", tone: "success" },
      { kind: "comment", text: "projede bir kez: renk ve ölçü token'ları" },
      { kind: "command", text: `npx shadcn@latest add ${registry.shadcnBase}/tokens.json` },
      { kind: "comment", text: "her bileşenin ve örneğin sayfasında hazır durur" },
    ],
  },
  {
    id: "proje",
    icon: Bot,
    name: "Projeyi Ajanla Başlat",
    note: "Araştırır, soruları sorar, uygun ekranları seçip kurar. Komutlar için depo bir kez kurulur.",
    title: "Claude Code",
    lines: [
      { kind: "comment", text: "önce Başlangıç sayfasındaki tek seferlik kurulum" },
      { kind: "command", text: "/kickoff randevu alan küçük bir klinik" },
      { kind: "output", text: "Pazar, yön, palet ve ilk ekranlar: docs/KICKOFF.md", tone: "success" },
      { kind: "command", text: "/new-project klinik-randevu" },
    ],
  },
  {
    id: "paket",
    icon: Package,
    name: "Paketi Kur",
    note: "Kodu taşımadan kullanmak istersen: tema ve bileşenler npm'den.",
    title: "~/projem",
    lines: [
      { kind: "command", text: "npm i @ahmetakyapi/ui @ahmetakyapi/theme motion" },
      { kind: "output", text: `+ @ahmetakyapi/ui@${uiPackage.version}`, tone: "success" },
    ],
  },
];

export function StartWays() {
  const [chosen, setChosen] = useState(0);
  const way = WAYS[chosen];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-xl bg-surface p-3 sm:rounded-2xl sm:p-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-4">
      <div role="group" aria-label="Başlama Yolu" className="grid content-start gap-1.5">
        {WAYS.map((w, i) => {
          const Icon = w.icon;
          const on = i === chosen;
          return (
            <button key={w.id} type="button" aria-pressed={on} onClick={() => setChosen(i)} className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 gap-y-1 rounded-lg p-4 text-start transition-[background-color,box-shadow]", on ? "bg-overlay shadow-raised" : "hover:bg-surface-raised")}>
              <Icon aria-hidden className={cn("mt-0.5 size-5", on ? "text-primary" : "text-muted")} />
              <span className="text-read font-semibold text-strong">{w.name}</span>
              <span className="col-start-2 text-base text-pretty text-muted">{w.note}</span>
            </button>
          );
        })}
      </div>
      <div className="grid min-h-72 min-w-0 *:h-full">
        <Terminal key={way.id} title={way.title} lines={way.lines} prompt={way.id === "proje" ? ">" : "$"} typingSpeed={18} />
      </div>
    </div>
  );
}
