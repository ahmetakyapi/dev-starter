// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "../utils";

/**
 * Sinyal göbeği: ortada ürünün işareti, ondan aşağı dirsekli çizgilerle
 * bağlanan 2-3 çalışma kartı (ajan, proje, servis), çevresinde süzülen
 * "yapıldı" çipleri. Yapay zeka ürününün "arka planda ne yapıyor" sorusunu
 * tek bakışta yanıtlar: kim çalışıyor, ne kadar ilerledi, ne bitti.
 *
 * `nodes`: 2-3 kart. Her kartta ad, durum metni, ilerleme (0-1, parçalı
 * çubuk) ve alt satır. `done`: bitmiş işler (en çok dört), geniş ekranda
 * iki yanda süzülür, telefonda kartların altında liste olur.
 * Çizgiler görünüme girince bir kez göbekten aşağı uzar; hareketi
 * azaltan kullanıcıda baştan çizili, çipler durağan.
 *
 * ERİŞİLEBİLİRLİK: çizgiler ve göbek süs (`aria-hidden`); kartlar `ul`,
 * ilerleme metinle de söylenir ("4 adımdan 1 tamam"). Bitmiş işler ayrı liste
 * ("Tamamlananlar"). Veri ÖRNEK ise çağıran öyle etiketler.
 *
 * Kullanım:
 *
 *   <SignalHub
 *     label="Yayın Hattı Durumu"
 *     mark={<Rocket />}
 *     done={["Tasarım", "Metin"]}
 *     nodes={[
 *       { id: "test", name: "Testler", status: "Çalışıyor", progress: 0.6, detail: "48 testten 29 tanesi geçti." },
 *       { id: "derleme", name: "Derleme", status: "Hazır", progress: 1, detail: "Son derleme 3 dakika sürdü." },
 *       { id: "yayin", name: "Yayın", status: "Sırada", progress: 0, detail: "Testler bitince başlar." },
 *     ]}
 *   />
 */

export interface SignalNode {
  id: string;
  name: string;
  status: string;
  /** 0-1 arası. */
  progress: number;
  /** Parça sayısı (çubuk kaç dilim). */
  segments?: number;
  detail: string;
  icon?: ReactNode;
}

export interface SignalHubProps {
  mark: ReactNode;
  nodes: SignalNode[];
  done?: string[];
  label: string;
  className?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

function Bar({ value, segments = 4 }: { value: number; segments?: number }) {
  const filled = Math.round(Math.max(0, Math.min(1, value)) * segments);
  return (
    <span aria-hidden className="flex gap-1">
      {Array.from({ length: segments }, (_, i) => (
        <span key={i} className={cn("h-1 flex-1 rounded-full", i < filled ? "bg-strong" : "bg-line-strong")} />
      ))}
    </span>
  );
}

export function SignalHub({ mark, nodes, done = [], label, className }: SignalHubProps) {
  const reduce = useReducedMotion();
  const n = Math.min(3, nodes.length);
  const cx = (i: number) => ((i + 0.5) / n) * 100;
  // Çizgiler göbekten aşağı UZAR (dikey ölçek, kalınlık `non-scaling-stroke` ile sabit).
  // `pathLength` burada kullanılamaz: SVG yatayda esnediği (`preserveAspectRatio="none"`) için
  // kesik deseni ekran ölçüsünde hesaplanır ve çizgi parça parça kalırdı. Kırpma da olmaz:
  // tamamen kırpılmış öğe görünüme girmiş sayılmaz, hareket hiç başlamaz (ikisi de ölçüldü).
  const draw = reduce
    ? {}
    : { initial: { opacity: 0, scaleY: 0.05 }, whileInView: { opacity: 1, scaleY: 1 }, viewport: { once: true, amount: 0.6 }, transition: { duration: 0.7, ease: EASE, delay: 0.15 } };
  const sides = [done.slice(0, Math.ceil(done.length / 2)), done.slice(Math.ceil(done.length / 2))];
  const floats = done.length <= 4;
  const chip = (text: string, k: string, i: number) => (
    <m.li
      key={k}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: EASE, delay: 0.6 + i * 0.1 }}
      className="flex w-max max-w-full items-center gap-2 rounded-full bg-overlay py-1.5 pr-4 pl-1.5 text-read text-strong shadow-raised ring-1 ring-inset ring-line-soft"
    >
      <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-strong text-page">
        <Check className="size-3.5" strokeWidth={3} />
      </span>
      {text}
    </m.li>
  );
  return (
    <section aria-label={label} className={cn("@container relative mx-auto grid w-full max-w-5xl grid-cols-[minmax(0,1fr)] justify-items-center", className)}>
      <span aria-hidden className="grid size-20 place-items-center rounded-2xl bg-overlay text-strong shadow-floating ring-1 ring-inset ring-line-soft [&_svg]:size-9">
        {mark}
      </span>
      <span aria-hidden className="h-10 w-px bg-line-strong @3xl:hidden" />
      <m.svg aria-hidden className="hidden h-20 w-full max-w-3xl origin-top @3xl:block" viewBox="0 0 100 40" preserveAspectRatio="none" fill="none" {...draw}>
        {Array.from({ length: n }, (_, i) => {
          const x = cx(i);
          const dir = x < 50 ? -1 : x > 50 ? 1 : 0;
          const d = dir === 0 ? "M50 0 V40" : `M50 0 V18 Q50 20 ${50 + dir * 2} 20 H${x - dir * 2} Q${x} 20 ${x} 22 V40`;
          return <path key={i} d={d} className="stroke-line-strong" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />;
        })}
      </m.svg>
      <ul role="list" className="grid w-full max-w-3xl grid-cols-1 gap-4 @3xl:[grid-template-columns:var(--hub-cols)]" style={{ "--hub-cols": `repeat(${n}, minmax(0, 1fr))` } as CSSProperties}>
        {nodes.slice(0, n).map((node) => {
          const seg = node.segments ?? 4;
          const filled = Math.round(Math.max(0, Math.min(1, node.progress)) * seg);
          return (
            <li key={node.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 rounded-2xl bg-overlay p-4 shadow-raised ring-1 ring-inset ring-line-soft">
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2 text-title font-medium text-strong">
                  {node.icon ? <span aria-hidden className="shrink-0 [&_svg]:size-5">{node.icon}</span> : null}
                  <span className="truncate">{node.name}</span>
                </span>
                <span className="shrink-0 rounded-md bg-surface px-2 py-0.5 text-small text-body">{node.status}</span>
              </div>
              <Bar value={node.progress} segments={seg} />
              <p className="text-small text-muted">
                <span className="sr-only">{`${seg} adımdan ${filled} tamam. `}</span>
                {node.detail}
              </p>
            </li>
          );
        })}
      </ul>
      {done.length ? (
        <>
          {/* Geniş kap: göbeğin iki yanında, kartların ÜSTÜNDE kalan bantta süzülen en çok dört çip. Dar kap ya da çok çip: altta liste. */}
          <ul role="list" aria-label="Tamamlananlar" className={cn("mt-8 grid justify-items-center gap-3", floats && "@4xl:hidden")}>
            {done.map((d, i) => chip(d, `m-${i}`, i))}
          </ul>
          <div aria-hidden className={cn("pointer-events-none absolute inset-0 hidden", floats && "@4xl:block")}>
            {sides.map((list, s) => (
              <ul key={s} className={cn("absolute top-2 grid gap-5", s === 0 ? "left-0 justify-items-start" : "right-0 justify-items-end")}>
                {list.map((d, i) => (
                  <m.li
                    key={d}
                    animate={reduce ? undefined : { y: [0, -6, 0] }}
                    transition={{ duration: 6 + i, repeat: Infinity, ease: "easeInOut", delay: s * 1.4 + i }}
                    className={cn(i % 2 === 1 && (s === 0 ? "ml-14" : "mr-14"))}
                  >
                    <ul>{chip(d, `w-${s}-${i}`, i + s)}</ul>
                  </m.li>
                ))}
              </ul>
            ))}
          </div>
          <ul role="list" aria-label="Tamamlananlar" className={cn("sr-only", floats ? "@max-4xl:hidden" : "hidden")}>
            {done.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
