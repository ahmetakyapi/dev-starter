// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { animate, m, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../utils";

/**
 * Rakam yuvarlanması: değer DEĞİŞİNCE her rakam kendi penceresinde dikey
 * kayarak yeni rakamına oturur (sayaç, toplam, seçilen saat). Yalnız değişen
 * basamak döner; "175,6 B" → "175,8 B"de yalnız son rakam hareket eder.
 *
 * ÜÇ SAYI, ÜÇ İŞ (tek kaynak, karışmasın):
 *   - `snippets/rolling-number.tsx`: İLK YÜKLEMEDE bir kez dönen display
 *     sayısı; JS'siz, sunucuda çizilir. Kahraman, landing.
 *   - `snippets/animated-number.tsx`: değeri ara sayılardan geçirerek SAYAR
 *     (1.000 → 1.250 arası 1.137'yi de gösterir).
 *   - bu dosya: ara sayı yok; değişen rakam doğrudan yeni rakamına yuvarlanır.
 *     Etkileşimde (cetvel, vurgulanan bölüm) değer saniyede onlarca kez
 *     değişebilir; sayan sayaç orada hiç oturmaz, rakam yuvarlanması oturur.
 *
 * İLK ÇİZİM DURAĞAN: sayfa açılırken dönmez; o iş `rolling-number`ın.
 *
 * YÖN DEĞİŞİMİ SÖYLER: değer artınca rakamlar YUKARI (yeni rakam alttan
 * gelir), azalınca AŞAĞI döner. 8 → 0 artışta 9'dan geçerek kısa yoldan
 * yukarı gider, geri sarmaz; şerit 0-9'u üç kez taşır, iş bitince sessizce
 * ortadaki kopyaya döner. Süre 600 ms, ortada hızlanan taşıma eğrisi
 * (ease-in-out), sağdan sola basamak başına 30 ms kademe (en çok 240 ms).
 * Yay yok: aşan rakam bir an başka rakam gibi okunur. Değer metinse
 * ("09:45") yön içindeki rakamların sırasından çıkar.
 *
 * GENİŞLİK SIÇRAMAZ: penceredeki görünmez kopya genişliği ve taban çizgisini
 * verir (`tabular-nums` ile her rakam aynı en); şerit onun üstünde mutlak.
 * Basamaklar SAĞDAN anahtarlanır: 99 → 100'de birler basamağı aynı öğe kalır,
 * soldan yeni basamak eklenir.
 *
 * Ekran okuyucu biçimlenmiş değerin tamamını tek metin olarak okur
 * (`sr-only`), şeritler `aria-hidden`. Değişimi duyurmak istenirse kap
 * `aria-live` taşır; bileşen kendiliğinden konuşmaz (sürüklerken her adımı
 * okumak gürültüdür). Hareketi azaltan kullanıcıda rakam yerinde, anında değişir.
 *
 * Punto, ağırlık ve renk çağırandan: sakin büyük sayı için
 * `text-display font-medium tracking-tight`; birim yanında `text-muted`.
 *
 *   export function SeatCounter() {
 *     const [seats, setSeats] = useState(12);
 *     return (
 *       <div className="flex items-center gap-3 text-2xl font-semibold text-strong">
 *         <DigitRoll value={seats} />
 *         <Button variant="secondary" size="sm" onClick={() => setSeats((n) => n + 1)}>Koltuk Ekle</Button>
 *       </div>
 *     );
 *   }
 */

/** Satır yüksekliği em cinsinden: şeridin adımı ile pencerenin boyu aynı sayı olmalı. */
const LINE = 1.2;
/** 0-9 üç kez: yukarı ya da aşağı dönüş her zaman bir kopyada yer bulur. */
const STRIP = Array.from({ length: 30 }, (_, i) => String(i % 10));
const isDigit = (char: string) => char >= "0" && char <= "9";
/** Taşıma eğrisi: A'dan B'ye giden rakam iki uçta yumuşar, ortada hızlanır. */
const MOVE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const DURATION = 0.6;
const STAGGER = 0.03;
const MAX_STAGGER = 0.24;

type Direction = 1 | -1 | 0;

/** Sayının yönü için karşılaştırılabilir değer: sayı kendisi, metin içindeki rakamlar. */
function magnitude(value: number | string): number | null {
  if (typeof value === "number") return value;
  const digits = value.replace(/[^0-9]/g, "");
  return digits ? Number(digits) : null;
}

type DigitRollProps = {
  /** Sayı `format` ile `tr-TR` biçimlenir; metin olduğu gibi kullanılır. */
  value: number | string;
  format?: Intl.NumberFormatOptions;
  locale?: string;
  className?: string;
};

export function DigitRoll({ value, format, locale = "tr-TR", className }: DigitRollProps) {
  const reduce = useReducedMotion() ?? false;
  const text = typeof value === "number" ? new Intl.NumberFormat(locale, format).format(value) : value;
  const chars = [...text];

  // Yön, değerin ya da metnin değiştiği çizimde hesaplanır: çocuk effect'leri
  // yeni rakamla yeni yönü birlikte görür. Yalnız biçim değiştiyse yön 0'dır.
  const now = magnitude(value);
  const [seen, setSeen] = useState<{ now: number | null; text: string; direction: Direction }>({ now, text, direction: 0 });
  if (!Object.is(seen.now, now) || seen.text !== text) {
    const before = seen.now;
    setSeen({ now, text, direction: now === null || before === null || now === before ? 0 : now > before ? 1 : -1 });
  }

  return (
    <span className={cn("inline-flex whitespace-nowrap tabular-nums", className)} style={{ lineHeight: LINE }}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {chars.map((char, index) => {
          const fromRight = chars.length - 1 - index;
          if (!isDigit(char)) {
            return (
              <span key={`s${fromRight}${char}`} className="inline-block whitespace-pre">
                {char}
              </span>
            );
          }
          return (
            <Digit
              key={`d${fromRight}`}
              digit={Number(char)}
              direction={seen.direction}
              delay={Math.min(fromRight * STAGGER, MAX_STAGGER)}
              reduce={reduce}
            />
          );
        })}
      </span>
    </span>
  );
}

function Digit({ digit, direction, delay, reduce }: { digit: number; direction: Direction; delay: number; reduce: boolean }) {
  // Şeritteki konum; ortadaki kopya 10-19.
  const position = useMotionValue(10 + digit);
  const y = useTransform(position, (p) => `${-p * LINE}em`);
  const shown = useRef(digit);
  const running = useRef<ReturnType<typeof animate> | null>(null);
  // Yalnız ayrılırken durur: yönü değişen kardeş çizimi süren dönüşü kesmesin.
  useEffect(() => () => running.current?.stop(), []);

  useEffect(() => {
    if (shown.current === digit) return;
    shown.current = digit;
    running.current?.stop();
    if (reduce || direction === 0) {
      position.jump(10 + digit);
      return;
    }
    // Yarıda kesilen dönüş o anki yerden devam eder: hedef, gidilen yönde
    // bu rakamı taşıyan ilk satır (8 → 0 artışta 9'dan geçer).
    const at = position.get();
    let target = direction > 0 ? Math.ceil(at) : Math.floor(at);
    while (((target % 10) + 10) % 10 !== digit) target += direction;
    // Hedefi ortadaki kopyaya taşı; konum da aynı kadar kayar (aynı rakamlar,
    // görünmez sıçrama).
    const shift = 10 + digit - target;
    position.jump(at + shift);
    running.current = animate(position, target + shift, {
      duration: DURATION,
      ease: MOVE,
      delay,
      onComplete: () => position.jump(10 + digit),
    });
  }, [digit, direction, delay, reduce, position]);

  return (
    <span className="relative inline-block">
      <span className="invisible">{digit}</span>
      <span className="absolute inset-0 overflow-hidden">
        <m.span className="absolute inset-x-0 top-0 flex flex-col items-center" style={{ y }}>
          {STRIP.map((d, i) => (
            <span key={i} className="block" style={{ height: `${LINE}em` }}>
              {d}
            </span>
          ))}
        </m.span>
      </span>
    </span>
  );
}
