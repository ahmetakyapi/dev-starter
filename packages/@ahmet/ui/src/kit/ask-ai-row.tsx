// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { useId, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Asistana sor satırı: "Kıyı Kahve hakkında sor" etiketi + yapay zeka
 * asistanlarının küçük ikon bağlantıları. Her bağlantı asistanı, ürün
 * hakkında HAZIR bir soruyla yeni sekmede açar. Ziyaretçi "bu ne işe
 * yarar, rakiplerden farkı ne" sorusunu zaten bir asistana soracak; satır
 * o soruyu sitenin kendi adresini kaynak göstererek sordurur. Yeri alt
 * bilginin marka sütunu (sosyal bağlantıların altı) ya da SSS'nin sonu.
 *
 * NE ZAMAN DEĞİL: ürünün içi (orada kendi asistanın varsa o), sözleşme ve
 * ödeme sayfası. Kişisel veri ya da oturum bilgisi soruya GİRMEZ: soru
 * adres çubuğunda üçüncü tarafa gider.
 *
 * ADRESLER: `ASSISTANTS` her asistanın sorgu parametresini taşır
 * (`?q=`) ve adın bulunma eki (`at`: "Claude'da", "Grok'ta"; ünlü uyumu
 * okunuşa göre, elle). Bunlar belgelenmiş API değil, kullanıcı arayüzünün davranışı;
 * değişebilir. Yayından önce her bağlantıyı bir kez tıkla. Asistanın adı
 * yazıyla durur (tek harflik rozet dokunmatikte anlaşılmıyordu); logo
 * ekleyeceksen marka kurallarına bak ve `icons` ile ver.
 *
 * ERİŞİLEBİLİRLİK: liste `ul`, etiket listenin adı (`aria-labelledby`).
 * Her bağlantının adı tam cümle ("ChatGPT'de Kıyı Kahve hakkında sor, yeni
 * sekmede açılır"); dokunma hedefi 44 px. Sunucu bileşeni.
 *
 *   <AskAiRow subject="Kıyı Kahve" url="https://kiyikahve.example" assistants={["chatgpt", "claude", "perplexity"]} />
 */

export const ASSISTANTS = {
  chatgpt: { name: "ChatGPT", at: "ChatGPT'de", href: (q: string) => `https://chatgpt.com/?q=${encodeURIComponent(q)}` },
  claude: { name: "Claude", at: "Claude'da", href: (q: string) => `https://claude.ai/new?q=${encodeURIComponent(q)}` },
  perplexity: { name: "Perplexity", at: "Perplexity'de", href: (q: string) => `https://www.perplexity.ai/search?q=${encodeURIComponent(q)}` },
  grok: { name: "Grok", at: "Grok'ta", href: (q: string) => `https://grok.com/?q=${encodeURIComponent(q)}` },
} as const;

export type AssistantId = keyof typeof ASSISTANTS;

/** Varsayılan soru: ne olduğu, kime yaradığı, kaynak olarak sitenin adresi. */
export function askPrompt(subject: string, url?: string): string {
  const source = url ? ` Kaynak olarak ${url} adresini kullan.` : "";
  return `${subject} nedir, kimin işine yarar ve benzerlerinden farkı ne?${source}`;
}

export function AskAiRow({
  subject,
  url,
  prompt,
  assistants = ["chatgpt", "claude", "perplexity"],
  icons,
  label,
  className,
}: {
  /** Ürünün ya da markanın adı. */
  subject: string;
  /** Sorunun kaynak göstereceği adres (sitenin kendisi). */
  url?: string;
  /** Hazır soru; verilmezse `askPrompt(subject, url)`. */
  prompt?: string;
  assistants?: readonly AssistantId[];
  /** Adın önüne ikon (asistan adına göre). */
  icons?: Partial<Record<AssistantId, ReactNode>>;
  /** Görünen etiket; varsayılan "{subject} hakkında sor". */
  label?: ReactNode;
  className?: string;
}) {
  const question = prompt ?? askPrompt(subject, url);
  const labelId = useId();
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", className)}>
      <span id={labelId} className="text-base text-muted">
        {label ?? `${subject} hakkında sor`}
      </span>
      <ul aria-labelledby={labelId} role="list" className="-ml-2.5 flex flex-wrap items-center gap-0.5">
        {assistants.map((key) => {
          const a = ASSISTANTS[key];
          return (
            <li key={key}>
              <a
                href={a.href(question)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${a.at} ${subject} hakkında sor, yeni sekmede açılır`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-small font-medium text-body transition-colors hover:bg-surface-sunken hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
              >
                {icons?.[key] ? <span aria-hidden className="[&_svg]:size-4">{icons[key]}</span> : null}
                {a.name}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
