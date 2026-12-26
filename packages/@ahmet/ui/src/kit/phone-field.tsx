// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check, ChevronDown } from "lucide-react";
import { useState, type ChangeEvent, type ReactNode } from "react";
import { Input } from "./input";
import { cn } from "../utils";

/**
 * Telefon numarası alanı: teklif formu, randevu, iki adımlı giriş. Ülke kodu
 * solda, numara yazılırken gruplanır ("532 123 45 67"), dışarı E.164 çıkar
 * ("+905321234567"): veritabanına ve SMS servisine tek biçim gider.
 *
 * NE ZAMAN DEĞİL: dahili numara, kısa kod (112, 444'lü hat) ya da harfli
 * numara; orada `input.tsx`. Numaranın gerçekten var olduğunu da söylemez:
 * yalnız uzunluğa bakar, doğrulama kod göndererek yapılır (sunucuda).
 *
 * İNSANLARIN YAZDIĞI GİBİ: baştaki 0 atılır ("0532…"), yapıştırılan
 * "+90 (532) 123-45-67" ülkesiyle birlikte okunur, rakam dışı her şey düşer.
 * Gruplama imleci sona ATMAZ: ortadan rakam düzeltirken imleç, arkasında
 * bıraktığı rakamın yanında kalır. Boşluğun üstünde silmek rakamı siler.
 *
 * ÜLKE gerçek bir `select`: telefonda sistemin kendi seçicisi açılır. Bayrak
 * yok: emoji bayrak Windows'ta harfe düşer, ülke ile dil de aynı şey değil.
 * Tek ülkeye hizmet eden formda `countries={["TR"]}`: kod sabit metin olur.
 *
 * EKSİK NUMARA yazarken değil, alandan ÇIKINCA söylenir ("3 rakam eksik").
 * Hane tamamlanınca sağda onay işareti belirir: "bitti mi" diye saymak gerekmez.
 *
 *   <PhoneField label="Cep Telefonu" name="phone" hint="Doğrulama kodu bu numaraya gider." />
 */

type Country = { code: string; name: string; dial: string; groups: readonly number[]; min?: number; sample: string };

const COUNTRIES = [
  { code: "TR", name: "Türkiye", dial: "90", groups: [3, 3, 2, 2], sample: "532 000 00 00" },
  { code: "AZ", name: "Azerbaycan", dial: "994", groups: [2, 3, 2, 2], sample: "50 000 00 00" },
  { code: "DE", name: "Almanya", dial: "49", groups: [3, 4, 4], min: 10, sample: "151 0000 0000" },
  { code: "FR", name: "Fransa", dial: "33", groups: [1, 2, 2, 2, 2], sample: "6 00 00 00 00" },
  { code: "GB", name: "Birleşik Krallık", dial: "44", groups: [4, 3, 3], sample: "7400 000 000" },
  { code: "NL", name: "Hollanda", dial: "31", groups: [1, 2, 2, 2, 2], sample: "6 00 00 00 00" },
  { code: "US", name: "Amerika Birleşik Devletleri", dial: "1", groups: [3, 3, 4], sample: "201 555 0100" },
] as const satisfies readonly Country[];

export type PhoneCountry = (typeof COUNTRIES)[number]["code"];
export type PhoneValue = {
  /** "+905321234567"; alan boşken "". Eksik numarada da yazılan kadarı gelir. */
  e164: string;
  country: PhoneCountry;
  /** Hane sayısı o ülke için yeterli mi. */
  complete: boolean;
};

const maxOf = (c: Country) => c.groups.reduce((sum, n) => sum + n, 0);
const digitsOf = (text: string) => text.replace(/\D/g, "");

function group(digits: string, c: Country) {
  const parts: string[] = [];
  let at = 0;
  for (const size of c.groups) {
    if (at >= digits.length) break;
    parts.push(digits.slice(at, at + size));
    at += size;
  }
  return parts.join(" ");
}

/** Serbest metni (yazılan, yapıştırılan, kayıttan gelen) ülke + ulusal rakamlara ayırır. */
function read(text: string, current: Country, allowed: readonly Country[]): { country: Country; digits: string } {
  let digits = digitsOf(text);
  let country = current;
  const international = /^\s*(\+|00)/.test(text);
  if (international) {
    digits = digits.replace(/^00/, "");
    const match = digits.startsWith(current.dial) ? current : allowed.find((c) => digits.startsWith(c.dial));
    if (match) {
      country = match;
      digits = digits.slice(match.dial.length);
    }
  } else if (digits.length > maxOf(current) && digits.startsWith(current.dial)) {
    digits = digits.slice(current.dial.length);
  }
  return { country, digits: digits.replace(/^0+/, "").slice(0, maxOf(country)) };
}

type PhoneFieldProps = {
  label: ReactNode;
  /** E.164. Verilirse alan denetimlidir. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: PhoneValue) => void;
  /** Listelenecek ülkeler, sırasıyla. Tek ülke verilirse seçici çıkmaz. */
  countries?: readonly PhoneCountry[];
  hint?: ReactNode;
  error?: string;
  size?: "sm" | "md" | "lg";
  name?: string;
  required?: boolean;
  disabled?: boolean;
  countryLabel?: string;
  className?: string;
};

export function PhoneField({
  label,
  value,
  defaultValue = "",
  onValueChange,
  countries,
  hint,
  error,
  size = "md",
  name,
  required,
  disabled,
  countryLabel = "Ülke Kodu",
  className,
}: PhoneFieldProps) {
  const allowed: readonly Country[] = countries?.length ? countries.map((code) => COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0]) : COUNTRIES;
  const [inner, setInner] = useState(defaultValue);
  const [picked, setPicked] = useState<Country>(() => read(value ?? defaultValue, allowed[0], allowed).country);
  const [left, setLeft] = useState(false);

  const { country, digits } = read(value ?? inner, picked, allowed);
  const missing = digits ? Math.max(0, (country.min ?? maxOf(country)) - digits.length) : 0;

  function commit(nextDigits: string, next: Country) {
    const e164 = nextDigits ? `+${next.dial}${nextDigits}` : "";
    setPicked(next);
    setInner(e164);
    onValueChange?.({ e164, country: next.code as PhoneCountry, complete: nextDigits.length >= (next.min ?? maxOf(next)) });
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const kind = (event.nativeEvent as InputEvent).inputType;
    let before = digitsOf(raw.slice(0, caret)).length;
    let next = read(raw, country, allowed);

    // Yalnız ayraç silindiyse rakamlar aynı kalır ve alan "takılır": komşu rakamı sil.
    if (next.digits === digits && raw.length < group(digits, country).length) {
      const at = kind === "deleteContentForward" ? before : before - 1;
      next = { country, digits: digits.slice(0, at) + digits.slice(at + 1) };
      before = Math.max(0, at);
    } else {
      // Baştan atılan 0 ya da ülke kodu imlecin arkasındaydı.
      before = Math.max(0, before - (digitsOf(raw).length - next.digits.length));
    }

    const text = group(next.digits, next.country);
    let position = 0;
    for (let seen = 0; position < text.length && seen < before; position += 1) if (text[position] !== " ") seen += 1;
    // Alan React'ten önce yazılır: değer aynı olunca React dokunmaz, imleç yerinde kalır.
    input.value = text;
    input.setSelectionRange(position, position);
    commit(next.digits, next.country);
  }

  const code = (
    <>
      <span aria-hidden className="rounded-sm bg-overlay px-1.5 py-0.5 text-micro font-semibold text-strong ring-1 ring-line">{country.code}</span>
      <span aria-hidden className="tabular-nums text-body">+{country.dial}</span>
    </>
  );

  return (
    <>
      <style href="ui-phone-field" precedence="default">
        {"@keyframes ui-phone-done { from { opacity: 0; scale: .6; } }"}
      </style>
      <Input
        label={label}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        size={size}
        hint={hint}
        error={error ?? (left && missing ? `${missing} rakam eksik` : undefined)}
        required={required}
        disabled={disabled}
        value={group(digits, country)}
        placeholder={country.sample}
        onChange={onChange}
        onFocus={() => setLeft(false)}
        onBlur={() => setLeft(true)}
        className={className}
        inputClassName="font-medium tabular-nums"
        suffix={
          digits && !missing ? (
            <span aria-hidden className="grid size-5 place-items-center rounded-full bg-success-wash text-success motion-safe:animate-[ui-phone-done_240ms_var(--ease-brand)]">
              <Check className="size-3.5" strokeWidth={3} />
            </span>
          ) : undefined
        }
        prefix={
          allowed.length > 1 ? (
            // `Input` kutusu basışı alana çevirir; seçici kendi basışını kendine saklar.
            <span
              onPointerDown={(event) => event.stopPropagation()}
              className={cn(
                "relative -ml-1.5 flex items-center gap-1.5 rounded-sm py-1 pr-3 pl-1.5 transition-colors after:absolute after:-inset-y-1 after:right-0 after:w-px after:bg-line-strong",
                !disabled && "hover:bg-overlay has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-line-focus",
              )}
            >
              {code}
              <ChevronDown aria-hidden className="size-3.5" strokeWidth={2.25} />
              <select
                aria-label={countryLabel}
                value={country.code}
                disabled={disabled}
                onChange={(event) => {
                  const next = allowed.find((c) => c.code === event.target.value) ?? country;
                  commit(digits.slice(0, maxOf(next)), next);
                }}
                className="absolute -inset-y-2 inset-x-0 cursor-pointer text-base opacity-0 disabled:cursor-default"
              >
                {allowed.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} (+{c.dial})
                  </option>
                ))}
              </select>
            </span>
          ) : (
            <span className="relative flex items-center gap-1.5 pr-3 after:absolute after:-inset-y-1 after:right-0 after:w-px after:bg-line-strong">
              <span className="sr-only">{country.name}</span>
              {code}
            </span>
          )
        }
      />
      {name ? <input type="hidden" name={name} value={digits ? `+${country.dial}${digits}` : ""} /> : null}
    </>
  );
}
