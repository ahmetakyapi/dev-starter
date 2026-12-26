// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { AlertCircle, File, FileCode, FileImage, FileSpreadsheet, FileText, X } from "lucide-react";
import { useState } from "react";
import { DUR, EASE } from "../variants";
import { cn } from "../utils";

/**
 * Ek şeridi: yazma kutusunun ÜSTÜNDE, gönderilecek mesaja eklenen dosyalar.
 * 56 px karolar: görselde küçük resim, öteki dosyada türünün ikonu ve uzantı;
 * altında kısaltılmış ad. Yüklenirken karonun çevresinde saat yönünde bir
 * halka çizilir ve köşede yüzde sayar; %100'de yüzde buğulanarak kaybolur,
 * aynı köşede kaldır butonu belirir. Karolar sırayla iner, kaldırılınca
 * küçülerek çıkar. Ajan Panosu turu.
 *
 * NE ZAMAN: sohbet ve ajan yazma alanı (`chat-composer` → `attachments`
 * yuvası), yorum kutusu, destek talebi; mesajla birlikte giden birkaç dosya.
 * NE ZAMAN DEĞİL: dosyanın kendisi işin konusuysa (belge yükleme sayfası,
 * toplu içe aktarma) `file-dropzone`; gönderilmiş mesajdaki ekler için
 * mesajın içindeki dosya kartı.
 *
 * YÜKLEMEYİ UYGULAMA YAPAR: `progress` (0-100) verilirse karo yükleniyor
 * sayılır, verilmezse hazırdır. `error` hata metnidir. Görsel önizlemesi
 * `previewUrl` (ör. `URL.createObjectURL`); onu bırakmak (`revokeObjectURL`)
 * uygulamanın işi.
 *
 * Erişilebilirlik: `ul` + ad ("Ekler, 3 dosya"); her karo `li`, ad ve
 * durum metinle ("rapor.pdf, %42 yüklendi"). Kaldır butonu her durumda
 * odaklanabilir ve adını söyler ("Kaldır: rapor.pdf"; yüklenirken
 * "Yüklemeyi İptal Et: …"); görsel 20 px, dokunma alanı 44 px. Yükleme
 * bitince ya da hata olunca `role="status"` bölgesi bir kez okur. Hareketi
 * azaltan kullanıcıda giriş ve çıkış yalnız solmadır, halka anında dolar.
 *
 *   export function MessageAttachments() {
 *     const [items, setItems] = useState([
 *       { id: "1", name: "kapak.png", kind: "image" as const, previewUrl: "/ekler/kapak.png" },
 *       { id: "2", name: "rapor.pdf", kind: "file" as const, progress: 42 },
 *     ]);
 *     return <AttachmentTray items={items} onRemove={(id) => setItems((list) => list.filter((item) => item.id !== id))} />;
 *   }
 */

export type AttachmentItem = {
  id: string;
  name: string;
  kind: "image" | "file";
  previewUrl?: string;
  /** 0-100; verilirse yükleniyor. */
  progress?: number;
  /** Hata metni: "20 MB'tan büyük". */
  error?: string;
};

const CSS = `
.ui-att-ring { stroke-dasharray: 100; transition: stroke-dashoffset 0.3s var(--ease-brand), opacity 0.4s var(--ease-brand); }
.ui-att-pct { transition: opacity 0.35s var(--ease-brand), filter 0.35s var(--ease-brand); }
.ui-att-pct[data-done="true"] { opacity: 0; filter: blur(4px); }
@media (prefers-reduced-motion: reduce) { .ui-att-ring, .ui-att-pct { transition: none; } }
`;

function fileGlyph(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const props = { strokeWidth: 1.75, className: "size-5" } as const;
  if (["csv", "xls", "xlsx", "numbers"].includes(ext)) return <FileSpreadsheet {...props} />;
  if (["ts", "tsx", "js", "json", "py", "md", "html", "css"].includes(ext)) return <FileCode {...props} />;
  if (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) return <FileImage {...props} />;
  if (["pdf", "doc", "docx", "txt", "rtf"].includes(ext)) return <FileText {...props} />;
  return <File {...props} />;
}

function stateOf(it: AttachmentItem) {
  return it.error ? "error" : it.progress !== undefined && it.progress < 100 ? "up" : "ready";
}

function extOf(name: string) {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(i + 1).toUpperCase().slice(0, 4) : "";
}

function Tile({ item, onRemove }: { item: AttachmentItem; onRemove?: (id: string) => void }) {
  const uploading = item.progress !== undefined && item.progress < 100 && !item.error;
  const pct = Math.floor(Math.min(100, Math.max(0, item.progress ?? 100)));
  const failed = Boolean(item.error);
  const ext = extOf(item.name);
  const state = failed ? item.error : uploading ? `%${pct} yüklendi` : "Hazır";

  return (
    <>
      <div
        className={cn(
          "relative size-14 overflow-hidden rounded-lg bg-surface ring-1 ring-inset",
          failed ? "ring-danger/50" : "ring-line",
        )}
      >
        {item.kind === "image" && item.previewUrl ? (
          // `picture` içinde sade <img> (`shot-card` ile aynı): kit next/image'e bağlanmaz, `blob:` adresi de çalışır.
          <picture className="contents">
            <img src={item.previewUrl} alt="" className={cn("size-full object-cover", uploading && "opacity-70")} />
          </picture>
        ) : (
          <span aria-hidden className="grid size-full place-items-center content-center gap-0.5 text-body">
            {fileGlyph(item.name)}
            {ext ? <span className="text-micro font-medium leading-none text-muted">{ext}</span> : null}
          </span>
        )}
        {failed ? (
          <span aria-hidden className="absolute inset-0 grid place-items-center bg-danger-wash/80 text-danger">
            <AlertCircle strokeWidth={2} className="size-5" />
          </span>
        ) : null}
        <svg aria-hidden viewBox="0 0 56 56" className="pointer-events-none absolute inset-0 size-full">
          <rect
            x="1"
            y="1"
            width="54"
            height="54"
            rx="7"
            pathLength={100}
            fill="none"
            strokeWidth={2}
            className="ui-att-ring stroke-primary"
            style={{ strokeDashoffset: 100 - pct, opacity: uploading ? 1 : 0 }}
          />
        </svg>
      </div>
      <span aria-hidden className="mt-1 block w-14 truncate text-center text-micro text-muted">
        {item.name}
      </span>
      <span className="sr-only">
        {item.name}, {state}
      </span>

      {/* Köşe: yüklenirken yüzde, bitince kaldır. Aynı yerde, biri buğulanıp giderken öteki gelir. */}
      <span
        aria-hidden
        data-done={!uploading}
        className="ui-att-pct pointer-events-none absolute -right-1.5 -top-1.5 rounded-full bg-overlay px-1 text-micro font-medium tabular-nums text-primary-ink shadow-raised"
      >
        %{pct}
      </span>
      {onRemove ? (
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`${uploading ? "Yüklemeyi İptal Et" : "Kaldır"}: ${item.name}`}
          title={uploading ? "Yüklemeyi İptal Et" : "Kaldır"}
          className={cn(
            "absolute -right-3 -top-3 grid size-11 place-items-center rounded-full transition-[opacity,filter] duration-300 pointer-fine:size-7",
            uploading ? "opacity-0 blur-[2px] focus-visible:opacity-100 focus-visible:blur-none" : "opacity-100",
          )}
        >
          <span className="grid size-5 place-items-center rounded-full bg-strong text-page shadow-raised">
            <X aria-hidden strokeWidth={2.5} className="size-3" />
          </span>
        </button>
      ) : null}
    </>
  );
}

export function AttachmentTray({
  items,
  onRemove,
  label = "Ekler",
  className,
}: {
  items: readonly AttachmentItem[];
  onRemove?: (id: string) => void;
  label?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [news, setNews] = useState("");
  // Önceki liste çizim sırasında karşılaştırılır (efektsiz): yükleme biten ya
  // da hataya düşen dosya bir kez söylenir.
  const [prev, setPrev] = useState(items);
  if (prev !== items) {
    const before = new Map(prev.map((it) => [it.id, stateOf(it)]));
    const msgs: string[] = [];
    for (const it of items) {
      const was = before.get(it.id);
      const st = stateOf(it);
      if (was === "up" && st === "ready") msgs.push(`${it.name} yüklendi`);
      if (was !== undefined && was !== "error" && st === "error") msgs.push(`${it.name} yüklenemedi: ${it.error}`);
    }
    setPrev(items);
    if (msgs.length) setNews(msgs.join(". "));
  }

  return (
    <div className={cn("w-full", className)}>
      <style href="ui-attachment-tray" precedence="default">
        {CSS}
      </style>
      {items.length > 0 ? (
        <ul aria-label={`${label}, ${items.length} dosya`} className="flex gap-3 overflow-x-auto px-1.5 pb-1 pt-3">
          <AnimatePresence initial={false} mode="popLayout">
            {items.map((item, i) => (
              <m.li
                key={item.id}
                layout={!reduce}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.88, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.88, filter: "blur(4px)" }}
                transition={{ duration: DUR.base, ease: EASE, delay: reduce ? 0 : Math.min(i, 4) * 0.04 }}
                className="relative shrink-0"
              >
                <Tile item={item} onRemove={onRemove} />
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : null}
      <span role="status" className="sr-only">
        {news}
      </span>
    </div>
  );
}
