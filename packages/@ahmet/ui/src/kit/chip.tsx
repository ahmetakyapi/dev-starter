// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check, X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../utils";

/**
 * Çip: iki ayrı iş, iki ayrı bileşen.
 *
 * `FilterChip`: FİLTRE. Aç/kapa bir butondur (`aria-pressed`), seçim
 * kutusu değil; ekran okuyucu "Bu Hafta, açma/kapama butonu, basılı" der.
 * Seçiliyken zemin `bg-primary-wash`, metin `text-primary-ink` VE solda ✓
 * belirir: renk tek işaret değil. ✓ yer açarak değil, çipin iç boşluğunu
 * kullanarak gelir (genişlik zıplamaz): boşken sol iç boşluk 12, seçiliyken
 * ikon 14 + 6 boşluk + 8 kenar.
 * Tek seçimli filtre (yalnızca biri) gerekiyorsa çip değil
 * `segmented-control.tsx`.
 *
 * `RemovableChip`: KALDIRILABİLİR değer (seçilmiş etiket, alıcı, şehir).
 * Çipin gövdesi buton DEĞİL; yalnızca × buton ve adı "Kaldır: İstanbul".
 * Gövdeye tıklayınca silmek, okumaya çalışırken değer kaybettirir.
 * Kaldırıldıktan sonra odak yok olan butonla birlikte kaybolur: üst
 * bileşen odağı bir sonraki çipin × butonuna ya da girişe taşımalı.
 *
 * `ChipGroup`: `role="group"` + ad ("Durum Filtresi"). Çipler doğal Tab
 * sırasında; 10'dan fazla çip varsa filtre değil arama kutusu gerekir.
 *
 * Dokunmatikte çip satırı 44 piksel yükseklik, farede 32. Sunucu bileşeni:
 * `onClick` istemci bir üstten gelir.
 *
 *   export function OrderFilters() {
 *     const [week, setWeek] = useState(false);
 *     const [city, setCity] = useState(true);
 *     return (
 *       <ChipGroup aria-label="Sipariş Filtresi">
 *         <FilterChip selected={week} count={24} onClick={() => setWeek((on) => !on)}>Bu Hafta</FilterChip>
 *         {city ? <RemovableChip label="İstanbul" onRemove={() => setCity(false)}>İstanbul</RemovableChip> : null}
 *       </ChipGroup>
 *     );
 *   }
 */

type FilterChipProps = Omit<ComponentProps<"button">, "aria-pressed"> & {
  selected: boolean;
  icon?: ReactNode;
  /** Sağda küçük sayı: "12". */
  count?: number;
};

const count = new Intl.NumberFormat("tr-TR");

export function FilterChip({ selected, icon, count: n, className, children, type = "button", ...props }: FilterChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        "group inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-base font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 select-none enabled:active:scale-[0.92] disabled:cursor-default disabled:opacity-50 pointer-fine:min-h-8",
        selected
          ? "border-transparent bg-primary-wash text-primary-ink"
          : "border-line bg-overlay text-body shadow-raised enabled:hover:border-line-strong enabled:hover:text-strong",
        className,
      )}
      {...props}
    >
      {selected ? (
        <Check aria-hidden className="-ml-0.5 size-3.5 shrink-0" strokeWidth={2.5} />
      ) : icon ? (
        <span aria-hidden className="-ml-0.5 text-muted [&_svg]:size-3.5">
          {icon}
        </span>
      ) : null}
      {children}
      {typeof n === "number" ? (
        <span className={cn("text-small tabular-nums", selected ? "text-primary-ink" : "text-muted")}>
          {count.format(n)}
        </span>
      ) : null}
    </button>
  );
}

type RemovableChipProps = {
  children: ReactNode;
  /** Kaldırma butonunun adı için düz metin: "İstanbul". */
  label: string;
  onRemove?: () => void;
  /** Çipin başında avatar ya da renk noktası. */
  leading?: ReactNode;
  disabled?: boolean;
  className?: string;
};

export function RemovableChip({ children, label, onRemove, leading, disabled, className }: RemovableChipProps) {
  return (
    <span
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line bg-overlay pl-3 text-base font-medium whitespace-nowrap text-strong shadow-raised",
        leading ? "pl-1" : "pl-3",
        className,
      )}
    >
      {leading ? <span aria-hidden className="grid place-items-center">{leading}</span> : null}
      {children}
      <button
        type="button"
        aria-label={`Kaldır: ${label}`}
        onClick={onRemove}
        disabled={disabled}
        className="group -my-1.5 -mr-0.5 grid size-11 cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-none disabled:cursor-default disabled:opacity-40 pointer-fine:size-8"
      >
        <span
          aria-hidden
          className="grid size-5 place-items-center rounded-full text-muted transition-[background-color,color,transform] duration-150 group-enabled:group-hover:bg-surface-raised group-enabled:group-hover:text-strong group-enabled:group-active:scale-[0.92] group-focus-visible:outline-2 group-focus-visible:outline-offset-1 group-focus-visible:outline-line-focus"
        >
          <X className="size-3" strokeWidth={2.5} />
        </span>
      </button>
    </span>
  );
}

type ChipGroupProps = ComponentProps<"div"> & {
  /** Zorunlu: grubun adı, "Durum Filtresi". */
  "aria-label": string;
};

export function ChipGroup({ className, ...props }: ChipGroupProps) {
  return <div role="group" className={cn("flex flex-wrap items-center gap-2", className)} {...props} />;
}
