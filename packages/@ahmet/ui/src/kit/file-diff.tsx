// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { ChevronRight, FileText } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Dosya değişikliği kartı: asistanın ya da bir sürümün bir dosyada ne
 * değiştirdiği. Başlıkta dosya yolu ve `+12 −3` sayaçları; gövdede satır
 * numaralı BİRLEŞİK görünüm (eski ve yeni tek sütunda). Kart katlanır;
 * değişmeyen uzun aralıklar "… 24 satır" diye iner ve basınca açılır.
 * Canlı Karo turu.
 *
 * NE ZAMAN: kod ajanının düzenlemesi, sürüm karşılaştırması, onay bekleyen
 * yapılandırma değişikliği. NE ZAMAN DEĞİL: tek bir değerin iki yazılışı
 * (vergi no, IBAN) için `value-diff.tsx` (o parça parça kıyaslar, satır
 * tanımaz); değişiklik yoksa düz kod için `code-block.tsx`; yan yana
 * (bölünmüş) görünüm bu dosyanın kapsamında değil.
 *
 * YALNIZ RENK DEĞİL: eklenen satır `success` yıkamalı VE başında `+`,
 * silinen `danger` yıkamalı VE başında `−`; işaret ekran okuyucuya
 * "eklendi" / "silindi" diye okunur. Sayaçlar da metinle okunur.
 *
 * SÖZDİZİMİ RENKLENDİRME YOK (bilerek, kapsam dışı): renk burada
 * ekleme/silme anlamını taşıyor; üstüne dil renkleri binerse iki kod
 * karışır ve iki temada AA tutturmak zorlaşır. Gerekirse sunucuda
 * renklendirip satırı `node` olarak ver; `text` yine kopya ve okuma içindir.
 *
 * SATIRLAR NEREDEN: `lines` ({ type, text }) ya da birleşik yama metni
 * `parsePatch(patch)` ile. Numaralar `@@ -a,b +c,d @@` başlıklarından ya da
 * `oldStart`/`newStart`tan sayılır; bileşen iki metni KIYASLAMAZ (fark
 * algoritması yok), farkı uygulama ya da araç üretir.
 *
 * AKARKEN (`streaming`): satırlar diziye eklendikçe çizilir, başlıkta
 * "Yazılıyor" durur, tablo `aria-busy`. Akış bitince `collapseOnDone` ile
 * kart kendiliğinden kapanır; kullanıcı kartı elle açıp kapattıysa onun
 * kararı kalır.
 *
 * Erişilebilirlik: başlık `aria-expanded` buton (44 px); gövde gerçek bir
 * TABLO (eski no, yeni no, değişiklik, satır), başlıkları `sr-only`.
 * Yatay kayan alan odaklanır ve adlıdır (uzun satır klavyeyle kaydırılır).
 * Katlanmış aralık bir buton: "24 değişmeyen satırı göster". Giriş
 * animasyonu yok; ok dönüşü hareket azaltmada anında.
 *
 *   <FileDiff
 *     path="lib/fiyat.ts"
 *     lines={[
 *       { type: "ctx", text: "export function total(price: number) {", oldStart: 1, newStart: 1 },
 *       { type: "del", text: "  return price * 1.18;" },
 *       { type: "add", text: "  return price * 1.2;" },
 *       { type: "ctx", text: "}" },
 *     ]}
 *   />
 */

export type DiffLine = {
  /** `add` eklenen, `del` silinen, `ctx` değişmeyen. */
  type: "add" | "del" | "ctx";
  text: string;
  /** Hazır (renklendirilmiş) düğüm; verilmezse `text`. */
  node?: ReactNode;
  /** Bu satırdan itibaren numaralar (yama başlığı `@@`); verilmezse sayım sürer. */
  oldStart?: number;
  newStart?: number;
};

/**
 * Birleşik yama metnini satırlara çevirir. `@@ -a,b +c,d @@` başlığı
 * sonraki satırın numaralarını kurar; `---`, `+++`, `diff`, `index` ve
 * "\ No newline" satırları atlanır. Saf; test edilebilir.
 */
export function parsePatch(patch: string): DiffLine[] {
  const out: DiffLine[] = [];
  let pending: { oldStart: number; newStart: number } | null = null;
  for (const raw of patch.split("\n")) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(raw);
    if (hunk) {
      pending = { oldStart: Number(hunk[1]), newStart: Number(hunk[2]) };
      continue;
    }
    if (/^(---|\+\+\+|diff |index |\\)/.test(raw)) continue;
    const type = raw[0] === "+" ? "add" : raw[0] === "-" ? "del" : raw[0] === " " || raw === "" ? "ctx" : null;
    if (!type) continue;
    out.push({ type, text: raw.slice(1), ...(pending ?? {}) });
    pending = null;
  }
  // Metnin sonundaki boş satır yamaya ait değil.
  if (out.length && out.at(-1)!.type === "ctx" && out.at(-1)!.text === "" && patch.endsWith("\n")) out.pop();
  return out;
}

type Row = { kind: "line"; line: DiffLine; old: number | null; new: number | null; index: number } | { kind: "fold"; start: number; count: number };

/**
 * Satırları numaralar ve `foldAbove`dan uzun değişmeyen aralıkları katlar:
 * aralığın iki ucunda `keep` satır kalır (dosyanın başında ve sonunda yalnız
 * değişikliğe bakan uç). `opened` içindeki aralıklar açık. Saf.
 */
export function diffRows(lines: readonly DiffLine[], { foldAbove, keep, opened }: { foldAbove: number; keep: number; opened: ReadonlySet<number> }): Row[] {
  let oldNo = 1;
  let newNo = 1;
  const numbered = lines.map((line, index) => {
    if (line.oldStart !== undefined) oldNo = line.oldStart;
    if (line.newStart !== undefined) newNo = line.newStart;
    const row = { kind: "line" as const, line, index, old: line.type === "add" ? null : oldNo, new: line.type === "del" ? null : newNo };
    if (line.type !== "add") oldNo++;
    if (line.type !== "del") newNo++;
    return row;
  });

  const rows: Row[] = [];
  for (let i = 0; i < numbered.length; ) {
    if (numbered[i].line.type !== "ctx") {
      rows.push(numbered[i++]);
      continue;
    }
    let end = i;
    // Yeni bir yama başlığı aralığı böler: numaralar orada sıçrar.
    while (end < numbered.length && numbered[end].line.type === "ctx" && (end === i || numbered[end].line.oldStart === undefined)) end++;
    const run = numbered.slice(i, end);
    const head = i === 0 ? 0 : keep;
    const tail = end === numbered.length ? 0 : keep;
    const hidden = run.length - head - tail;
    if (run.length > foldAbove && hidden > 0 && !opened.has(i)) {
      rows.push(...run.slice(0, head), { kind: "fold", start: i, count: hidden }, ...run.slice(run.length - tail || run.length));
    } else {
      rows.push(...run);
    }
    i = end;
  }
  return rows;
}

const number = new Intl.NumberFormat("tr-TR");

const ROW = { add: "bg-success-wash", del: "bg-danger-wash", ctx: "" } as const;
const SIGN = { add: "+", del: "−", ctx: "" } as const;
const SIGN_TEXT = { add: "eklendi", del: "silindi", ctx: "değişmedi" } as const;
const SIGN_INK = { add: "text-success", del: "text-danger", ctx: "text-muted" } as const;
const STATUS_LABEL = { added: "Yeni Dosya", deleted: "Silindi", renamed: "Yeniden Adlandırıldı", modified: null } as const;

export function FileDiff({
  path,
  lines,
  status = "modified",
  streaming = false,
  collapseOnDone = false,
  defaultOpen = true,
  foldAbove = 8,
  keep = 3,
  additions,
  deletions,
  streamingLabel = "Yazılıyor",
  action,
  className,
}: {
  /** Dosya yolu: "app/sepet/page.tsx". */
  path: string;
  lines: readonly DiffLine[];
  /** Dosyanın durumu; `modified` dışında başlıkta künye çıkar. */
  status?: "modified" | "added" | "deleted" | "renamed";
  /** Satırlar hâlâ geliyor. */
  streaming?: boolean;
  /** Akış bitince kart kendiliğinden kapansın (kullanıcı dokunmadıysa). */
  collapseOnDone?: boolean;
  defaultOpen?: boolean;
  /** Bundan uzun değişmeyen aralık katlanır; 0 katlamayı kapatır. */
  foldAbove?: number;
  /** Katlanan aralığın uçlarında kalan satır sayısı. */
  keep?: number;
  /** Sayaçlar; verilmezse satırlardan sayılır (kısaltılmış yamada gerçek sayıyı ver). */
  additions?: number;
  deletions?: number;
  streamingLabel?: string;
  /** Başlığın sağında: "Geri Al", "Dosyayı Aç". Katlama butonunun DIŞINDA. */
  action?: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [touched, setTouched] = useState(false);
  const [opened, setOpened] = useState<ReadonlySet<number>>(new Set());

  // Akış bitince kapan; kullanıcı elle açıp kapattıysa onun kararı kalır.
  const [wasStreaming, setWasStreaming] = useState(streaming);
  if (wasStreaming !== streaming) {
    setWasStreaming(streaming);
    if (!streaming && collapseOnDone && !touched) setOpen(false);
  }

  const added = additions ?? lines.filter((l) => l.type === "add").length;
  const removed = deletions ?? lines.filter((l) => l.type === "del").length;
  const rows = diffRows(lines, { foldAbove: foldAbove > 0 ? foldAbove : Number.POSITIVE_INFINITY, keep, opened });
  const slash = path.lastIndexOf("/");
  const dir = slash >= 0 ? path.slice(0, slash + 1) : "";
  const file = slash >= 0 ? path.slice(slash + 1) : path;
  const statusLabel = STATUS_LABEL[status];

  return (
    <div className={cn("edge-lit min-w-0 overflow-hidden rounded-lg bg-surface", className)}>
      <div className={cn("flex min-h-11 items-center gap-2 pr-2", open && "border-b border-line-soft")}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-body`}
          onClick={() => {
            setTouched(true);
            setOpen((v) => !v);
          }}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 pr-1 pl-3 text-left"
        >
          <ChevronRight aria-hidden className={cn("size-3.5 shrink-0 text-muted transition-[rotate] duration-200", open && "rotate-90")} />
          <FileText aria-hidden className="size-4 shrink-0 text-muted" />
          <span aria-hidden className="flex min-w-0 font-mono text-small">
            {dir ? <span className="min-w-0 shrink truncate text-muted">{dir}</span> : null}
            <span className="shrink-0 font-medium text-strong">{file}</span>
          </span>
          {statusLabel ? <span className="shrink-0 rounded-sm bg-surface-raised px-1.5 py-0.5 text-micro font-medium text-body">{statusLabel}</span> : null}
          <span aria-hidden className="ml-auto flex shrink-0 items-center gap-2 pl-2 font-mono text-small font-semibold tabular-nums">
            <span className="text-success">+{number.format(added)}</span>
            <span className="text-danger">−{number.format(removed)}</span>
          </span>
          <span className="sr-only">{`${path}: ${number.format(added)} satır eklendi, ${number.format(removed)} satır silindi`}</span>
        </button>
        {streaming ? (
          <span role="status" className="shrink-0 text-small text-muted">
            {streamingLabel}
          </span>
        ) : null}
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      <div
        id={`${id}-body`}
        hidden={!open}
        role="region"
        aria-label={`${path} değişiklikleri`}
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-offset-[-2px]"
      >
        <table aria-busy={streaming || undefined} className="w-full min-w-max border-collapse font-mono text-small leading-relaxed [font-variant-ligatures:none]">
          <caption className="sr-only">
            {path}: {number.format(added)} satır eklendi, {number.format(removed)} satır silindi
          </caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Eski Satır No</th>
              <th scope="col">Yeni Satır No</th>
              <th scope="col">Değişiklik</th>
              <th scope="col">Satır</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) =>
              row.kind === "fold" ? (
                <tr key={`fold-${row.start}`}>
                  <td colSpan={4} className="p-0">
                    <button
                      type="button"
                      data-fold={row.start}
                      onClick={() => setOpened((s) => new Set(s).add(row.start))}
                      className="flex min-h-11 w-full items-center gap-2 bg-surface-raised px-3 text-left font-sans text-small text-body transition-colors hover:text-strong focus-visible:outline-offset-[-2px] pointer-fine:min-h-8"
                    >
                      <span aria-hidden>… {number.format(row.count)} satır</span>
                      <span className="sr-only">{number.format(row.count)} değişmeyen satırı göster</span>
                    </button>
                  </td>
                </tr>
              ) : (
                <tr key={row.index} data-type={row.line.type} className={ROW[row.line.type]}>
                  <td className={cn("w-px py-0 pr-2 pl-3 text-right tabular-nums select-none", row.line.type === "ctx" ? "text-muted" : "text-body")}>{row.old ?? ""}</td>
                  <td className={cn("w-px py-0 pr-2 text-right tabular-nums select-none", row.line.type === "ctx" ? "text-muted" : "text-body")}>{row.new ?? ""}</td>
                  <td className={cn("w-px px-1 py-0 text-center font-semibold select-none", SIGN_INK[row.line.type])}>
                    <span aria-hidden>{SIGN[row.line.type]}</span>
                    <span className="sr-only">{SIGN_TEXT[row.line.type]}</span>
                  </td>
                  <td className="py-0 pr-4 whitespace-pre text-strong">{row.line.node ?? (row.line.text || " ")}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
