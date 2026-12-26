// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from "react";
import { Input } from "./input";
import { cn } from "../utils";

/**
 * Para tutarı girişi: fiyat, bütçe, havale, hedef. Yazarken binlik ayraç
 * girer ("1.250.000"), dışarı SAYI çıkar (`number | null`): 1250000 ile
 * 125000 arasındaki fark göze gruplar halinde görünür.
 *
 * NE ZAMAN DEĞİL: adet ve kişi sayısı `number-field.tsx`; tutarı yalnız
 * GÖSTERMEK `money.tsx`; birkaç sabit fiyattan seçmek `option-cards.tsx`.
 *
 * YAZILAN NE İSE O DURUR: her tuşta kuruş eklenmez, ortadan düzeltirken
 * imleç yanındaki rakamda kalır. Kuruş hanesi alandan çıkınca tamamlanır
 * ("1.250,5" → "1.250,50"). Nokta tuşu da ondalık sayılır: bazı sayısal
 * klavyelerde virgül yok. Yapıştırılan "1.234,56" ve "1234.56" ikisi de okunur.
 *
 * SINIR AŞIMI ENGELLENMEZ, SÖYLENİR: `max` üstünde rakam yutulmaz (kullanıcı
 * tuşun bozuk olduğunu sanır); alan geçersiz olur ve sınırı yazar. Sınırı
 * asıl denetleyen sunucudur.
 *
 * KLAVYE: ↑ ↓ bir `step`, Shift ile on `step`; sonuç sınır içinde kalır.
 * Hazır tutarlar (`presets`) `aria-pressed` taşıyan butonlardır; satırı eşit
 * paylaşırlar, telefonda başparmak boyunda. `size="lg"` tutarı büyütür: ekranın
 * tek işi o tutarı girmekse (havale, bütçe).
 *
 *   export function BudgetField() {
 *     const [budget, setBudget] = useState<number | null>(25000);
 *     return (
 *       <MoneyField label="Aylık Bütçe" value={budget} onValueChange={setBudget} max={500000} presets={[10000, 25000, 50000]} />
 *     );
 *   }
 */

const digitsAnd = (text: string) => text.replace(/[^\d,]/g, "").length;

/** Serbest metin → yalnız rakam ve en çok bir virgül. */
function clean(raw: string, decimals: number) {
  let text = raw.replace(/[^\d.,]/g, "");
  const comma = text.lastIndexOf(",");
  const dot = text.lastIndexOf(".");
  if (comma >= 0 && dot > comma) text = text.replace(/,/g, "").replace(".", ",");
  else if (comma < 0 && dot >= 0 && text.indexOf(".") === dot && text.length - dot - 1 < 3) text = text.replace(".", ",");
  text = text.replace(/\./g, "");
  const [whole = "", ...rest] = text.split(",");
  const head = whole.replace(/^0+(?=\d)/, "").slice(0, 13);
  if (!decimals || !rest.length) return head;
  return `${head || "0"},${rest.join("").slice(0, decimals)}`;
}

function grouped(text: string) {
  const [whole = "", part] = text.split(",");
  const head = whole.replace(/\B(?=(\d{3})+$)/g, ".");
  return part === undefined ? head : `${head},${part}`;
}

const toNumber = (text: string) => (text ? Number(text.replace(",", ".")) : null);

type MoneyFieldProps = {
  label: ReactNode;
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  /** ISO 4217. Simge ve ondalık hane sayısı buradan gelir. */
  currency?: string;
  min?: number;
  max?: number;
  step?: number;
  presets?: readonly number[];
  presetsLabel?: string;
  hint?: ReactNode;
  error?: string;
  size?: "sm" | "md" | "lg";
  placeholder?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

export function MoneyField({
  label,
  value,
  defaultValue = null,
  onValueChange,
  currency = "TRY",
  min = 0,
  max,
  step = 1,
  presets,
  presetsLabel = "Hazır Tutarlar",
  hint,
  error,
  size = "md",
  placeholder = "0",
  name,
  required,
  disabled,
  className,
}: MoneyFieldProps) {
  const exact = new Intl.NumberFormat("tr-TR", { style: "currency", currency, currencyDisplay: "narrowSymbol" });
  const rounded = new Intl.NumberFormat("tr-TR", { style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 });
  // Tam tutar kuruşsuz yazılır: "₺25.000", "₺12,50".
  const format = (n: number) => (Number.isInteger(n) ? rounded : exact).format(n);
  const decimals = exact.resolvedOptions().maximumFractionDigits ?? 2;
  const symbol = exact.formatToParts(0).find((part) => part.type === "currency")?.value ?? currency;
  const plain = (n: number | null) => (n === null ? "" : Number.isInteger(n) ? String(n) : n.toFixed(decimals).replace(".", ","));

  const [text, setText] = useState(() => plain(value === undefined ? defaultValue : value));
  // Dışarıdan başka bir değer geldiyse o gösterilir; "12," gibi yarım yazım korunur.
  const shown = value !== undefined && toNumber(text) !== value ? plain(value) : text;
  const amount = toNumber(shown);
  const over = amount !== null && max !== undefined && amount > max;

  function commit(next: string) {
    setText(next);
    onValueChange?.(toNumber(next));
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const native = event.nativeEvent as InputEvent;
    let raw = input.value;
    let caret = input.selectionStart ?? raw.length;
    const previous = grouped(shown);

    if (native.data === "." && native.inputType === "insertText") {
      raw = `${raw.slice(0, caret - 1)}${shown.includes(",") ? "" : ","}${raw.slice(caret)}`;
      if (shown.includes(",")) caret -= 1;
    } else if (native.inputType?.startsWith("delete") && raw.length === previous.length - 1 && digitsAnd(raw) === digitsAnd(previous)) {
      // Yalnız binlik nokta silindi: komşu rakamı sil, alan takılı kalmasın.
      const at = native.inputType === "deleteContentForward" ? caret : caret - 1;
      raw = raw.slice(0, at) + raw.slice(at + 1);
      caret = Math.max(0, at);
    }
    // Yazarken noktalar bizim ayracımız; yalnız yapıştırmada anlam taşıyabilir.
    const pasted = native.inputType === "insertFromPaste" && !previous;
    const source = pasted ? raw : raw.replace(/\./g, "");
    const next = clean(source, decimals);
    const after = pasted ? 0 : digitsAnd(raw.slice(caret));
    const formatted = grouped(next);
    let position = formatted.length;
    for (let seen = 0; position > 0 && seen < after; position -= 1) if (formatted[position - 1] !== ".") seen += 1;
    // Alan React'ten önce yazılır: değer aynı olunca React dokunmaz, imleç yerinde kalır.
    input.value = formatted;
    input.setSelectionRange(position, position);
    commit(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const by = step * (event.shiftKey ? 10 : 1) * (event.key === "ArrowUp" ? 1 : -1);
    const next = Math.min(max ?? Infinity, Math.max(min, (amount ?? 0) + by));
    commit(plain(Number(next.toFixed(decimals))));
  }

  return (
    <div className={cn("grid min-w-0 content-start gap-2", className)}>
      <Input
        label={label}
        inputMode="decimal"
        autoComplete="off"
        size={size}
        prefix={symbol}
        hint={hint}
        error={error ?? (over ? `En çok ${format(max)} girilebilir` : undefined)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        value={grouped(shown)}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onBlur={() => {
          if (shown.includes(",")) setText(plain(amount));
        }}
        suffix={<span aria-hidden className="text-small">{currency}</span>}
        inputClassName={cn("font-semibold tabular-nums", size === "lg" && "pointer-coarse:text-title! text-title tracking-[-0.02em]")}
      />
      {presets?.length ? (
        <div role="group" aria-label={presetsLabel} className="grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={disabled}
              aria-pressed={amount === preset}
              onClick={() => commit(plain(preset))}
              className={cn(
                "inline-flex min-h-11 items-center justify-center rounded-md px-2 text-small font-semibold tabular-nums ring-1 transition-[scale,background-color,color] duration-150 active:scale-[0.97] disabled:opacity-50 pointer-fine:min-h-9",
                amount === preset ? "bg-primary-wash text-primary-ink ring-primary" : "bg-overlay text-body ring-line hover:text-strong hover:ring-line-strong",
              )}
            >
              {format(preset)}
            </button>
          ))}
        </div>
      ) : null}
      {name ? <input type="hidden" name={name} value={amount ?? ""} /> : null}
    </div>
  );
}
