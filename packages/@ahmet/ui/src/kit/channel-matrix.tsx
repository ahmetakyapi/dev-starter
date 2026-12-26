// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { ReactNode } from "react";
import { Checkbox } from "./checkbox";
import { cn } from "../utils";

/**
 * Kanal tablosu: satırlar olay ("Acil talep", "Bahsedilme"), sütunlar
 * teslimat kanalı ("Uygulama İçi", "E-posta", "SMS"); her kesişim bir onay
 * kutusu. Bildirim tercihleri, abonelik ve izin matrisleri için.
 *
 * NE ZAMAN: aynı olay listesi birden çok kanala ya da role dağılıyorsa ve
 * kullanıcı bütün tabloyu bir bakışta görmeliyse. NE ZAMAN DEĞİL: tek kanal
 * varsa `switch.tsx` satırları (her satır bir aç/kapa); iki-üç olayda
 * kanal başına ayrı grup daha sade.
 *
 * Sütun başlığındaki kutu o sütunun TAMAMINI açar/kapar ve üç durumlu
 * (hepsi / bir kısmı / hiçbiri; `indeterminate`). Kilitli satır (`locked`)
 * değiştirilemez: zorunlu güvenlik bildirimi gibi; nedeni `hint`te yazılır.
 *
 * Erişilebilirlik: gerçek `<table>` (`caption`, `th scope`); her kutunun
 * adı "Olay, Kanal" ("Acil Talep, E-posta") — ekran okuyucu tablo
 * gezintisinde başlığı da okur, ama kutu tek başına odaklanınca da anlamlı.
 * Dar ekranda tablo yatay kayar, olay sütunu yapışkan (opak `surface-solid`:
 * yarı saydam `surface` yapışkan hücrede iki kat binip koyulaşıyordu).
 *
 * Örnek:
 *   export function NotificationSettings() {
 *     const [value, setValue] = useState({ urgent: ["app", "mail"], weekly: ["mail"] } as Readonly<Record<string, readonly string[]>>);
 *     return (
 *       <ChannelMatrix
 *         caption="Bildirim Tercihleri"
 *         channels={[{ id: "app", label: "Uygulama İçi" }, { id: "mail", label: "E-posta" }]}
 *         rows={[
 *           { id: "urgent", label: "Acil Talep", hint: "Öncelik Acil" },
 *           { id: "weekly", label: "Haftalık Özet" },
 *         ]}
 *         value={value}
 *         onValueChange={setValue}
 *       />
 *     );
 *   }
 */

export type MatrixChannel = { id: string; label: string };
export type MatrixRow = { id: string; label: string; hint?: ReactNode; locked?: boolean };
export type MatrixValue = Readonly<Record<string, readonly string[]>>;

type ChannelMatrixProps = {
  caption: string;
  /** Başlığı görsel olarak gizle (çevreleyen başlık zaten adlandırıyorsa). */
  hideCaption?: boolean;
  channels: readonly MatrixChannel[];
  rows: readonly MatrixRow[];
  value: MatrixValue;
  onValueChange: (value: MatrixValue) => void;
  /** Olay sütununun başlığı. */
  rowHeader?: string;
  className?: string;
};

export function ChannelMatrix({ caption, hideCaption = true, channels, rows, value, onValueChange, rowHeader = "Olay", className }: ChannelMatrixProps) {
  /** Üç kanala kadar tablo telefona sığar; fazlasında sütunlar okunur kalsın diye kaydırılır. */
  const fits = channels.length <= 3;
  const has = (row: string, ch: string) => (value[row] ?? []).includes(ch);
  const toggle = (row: string, ch: string) => {
    const list = value[row] ?? [];
    onValueChange({ ...value, [row]: list.includes(ch) ? list.filter((c) => c !== ch) : [...list, ch] });
  };
  const editable = rows.filter((r) => !r.locked);
  const setColumn = (ch: string, on: boolean) => {
    const next: Record<string, readonly string[]> = { ...value };
    for (const r of editable) {
      const list = next[r.id] ?? [];
      next[r.id] = on ? (list.includes(ch) ? list : [...list, ch]) : list.filter((c) => c !== ch);
    }
    onValueChange(next);
  };

  return (
    <div className={cn("overflow-x-auto rounded-xl ring-1 ring-line", className)}>
      {/* `border-separate` + sıfır aralık: çökmüş kenarlık yapışkan hücreye ait
          değildir, kaydırınca arkada kalırdı; çizgi her hücrenin kendisinde. */}
      <table className={cn("w-full border-separate border-spacing-0 text-base", fits ? "sm:min-w-[30rem]" : "min-w-[34rem]")}>
        <caption className={cn(hideCaption ? "sr-only" : "px-4 pt-3 text-start text-small font-medium text-muted")}>{caption}</caption>
        <thead>
          <tr className="bg-surface-solid">
            <th scope="col" className="sticky left-0 z-10 bg-surface-solid px-4 py-2.5 text-start text-small font-medium text-soft max-sm:pr-1 max-sm:pl-3">
              {rowHeader}
            </th>
            {channels.map((ch) => {
              const on = editable.filter((r) => has(r.id, ch.id)).length;
              const all = editable.length > 0 && on === editable.length;
              return (
                <th key={ch.id} scope="col" className={cn("py-2.5 text-small font-medium whitespace-nowrap text-soft sm:w-28 sm:px-3", fits ? "w-14 px-1" : "w-20 px-2")}>
                  <span className="flex flex-col items-center gap-1.5">
                    {ch.label}
                    <Checkbox
                      aria-label={`${ch.label}: bütün olaylar`}
                      checked={all}
                      ref={(el) => {
                        if (el) el.indeterminate = on > 0 && !all;
                      }}
                      onChange={() => setColumn(ch.id, !all)}
                    />
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="group/row transition-colors hover:bg-surface-solid [&:not(:first-child)>*]:border-t [&:not(:first-child)>*]:border-line-soft">
              <th scope="row" className={cn("sticky left-0 z-10 bg-overlay px-4 py-2.5 text-start font-normal transition-colors max-sm:pr-1 max-sm:pl-3 group-hover/row:bg-surface-solid", !fits && "max-sm:max-w-36")}>
                <span className="block font-medium text-strong">{row.label}</span>
                {row.hint ? <span className="block text-small text-muted">{row.hint}</span> : null}
              </th>
              {channels.map((ch) => (
                <td key={ch.id} className="px-1 py-2.5 sm:px-3 text-center">
                  <span className="inline-grid place-items-center">
                    <Checkbox
                      aria-label={`${row.label}, ${ch.label}`}
                      checked={has(row.id, ch.id)}
                      disabled={row.locked}
                      onChange={() => toggle(row.id, ch.id)}
                    />
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
