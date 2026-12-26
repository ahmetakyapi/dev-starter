// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { AtSign } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Metin içinde kişi anma: "@" yazınca imlecin altında öneri açılır. Yorum,
 * not, görev açıklaması; adı geçen kişiye bildirim gidecek yer.
 *
 * NE ZAMAN DEĞİL: çevresinde metin yoksa `assignee-picker.tsx` ya da
 * `combobox.tsx`; kalın, liste, bağlantı isteniyorsa gerçek bir editör.
 * Binlerce kişilik listede `people`ı sunucudan süzülmüş ver.
 *
 * DEĞER DÜZ METİNDİR: anılan kişi "@Ayşe Yılmaz" olarak durur, kopyalanır,
 * e-postada okunur. Kimlikler `onValueChange`in ikinci değerinde ayrıca
 * gelir (`mentionedIds`); metni gösterirken `MentionText` aynı işareti çizer.
 * Kimin bildirim alabileceğini yine sunucu denetler.
 *
 * İŞARET ARKADA: alanın altında aynı metni aynı ölçüyle taşıyan görünmez bir
 * katman var, yalnız anılan adların zemini boyanır. Yazı, seçim ve imleç
 * tarayıcının kendi `textarea`sında kalır; imleç hesabı bozulmaz.
 *
 * "@" BUTONU kutunun içinde: telefonda @ klavyenin ikinci sayfasındadır,
 * dokunuş aynı listeyi açar. `footer` sağ köşeye eylem koyar (gönder).
 *
 * KLAVYE: ↑ ↓ gezer, Enter ya da Tab seçer, Escape listeyi kapatıp metni
 * bırakır. Adın hemen arkasında Backspace adı bütün siler (yarım ad kalmaz).
 * ⌘/Ctrl + Enter `onSubmit`. Odak hep alanda; seçenek `aria-activedescendant`.
 *
 *   export function CommentBox() {
 *     const [text, setText] = useState("");
 *     return (
 *       <MentionTextarea
 *         label="Yorum"
 *         placeholder="Birini anmak için @ yaz"
 *         people={[{ id: "elif", name: "Elif Kaya" }, { id: "mert", name: "Mert Demir" }]}
 *         value={text}
 *         onValueChange={setText}
 *       />
 *     );
 *   }
 */

export type MentionPerson = {
  id: string;
  name: string;
  /** Adın yanında sönük ayrıntı: rol, ekip. Aynı adlı iki kişiyi ayırır. */
  hint?: string;
  /** Avatar gibi küçük görsel (en çok 28 px); verilmezse baş harfler. */
  leading?: ReactNode;
};

/** `at`: parçanın metindeki başlangıcı. */
type Piece = { text: string; at: number; person?: MentionPerson };

/** Metni düz parça ve anmalara böler. Uzun ad önce: "@Ali Can" varken "@Ali" sayılmaz. */
export function splitMentions(value: string, people: readonly MentionPerson[]): Piece[] {
  const byLength = [...people].sort((a, b) => b.name.length - a.name.length);
  const pieces: Piece[] = [];
  let plain = "";
  let at = 0;
  while (at < value.length) {
    const starts = value[at] === "@" && (at === 0 || !/[\p{L}\p{N}]/u.test(value[at - 1]));
    const rest = starts ? value.slice(at + 1) : "";
    const person = starts ? byLength.find((p) => rest.startsWith(p.name) && !/^[\p{L}\p{N}]/u.test(rest.slice(p.name.length))) : undefined;
    if (person) {
      if (plain) pieces.push({ text: plain, at: at - plain.length });
      plain = "";
      pieces.push({ text: `@${person.name}`, at, person });
      at += person.name.length + 1;
    } else {
      plain += value[at];
      at += 1;
    }
  }
  if (plain) pieces.push({ text: plain, at: at - plain.length });
  return pieces;
}

export function mentionedIds(value: string, people: readonly MentionPerson[]): string[] {
  return [...new Set(splitMentions(value, people).flatMap((piece) => (piece.person ? [piece.person.id] : [])))];
}

/** Kaydedilmiş metni anma işaretleriyle gösterir. */
export function MentionText({ children, people }: { children: string; people: readonly MentionPerson[] }) {
  return splitMentions(children, people).map((piece, i) =>
    piece.person ? (
      <span key={i} className="rounded-sm bg-primary-wash px-0.5 font-medium text-primary-ink">
        {piece.text}
      </span>
    ) : (
      piece.text
    ),
  );
}

const initials = (name: string) => name.split(" ").map((part) => part[0]).slice(0, 2).join("").toLocaleUpperCase("tr-TR");
const lower = (text: string) => text.toLocaleLowerCase("tr-TR");
const LINE = 22; // text-base satır yüksekliği, piksel (`textarea.tsx` ile aynı)
const PAD = 22;
const TYPE = "px-3 py-2.5 text-base whitespace-pre-wrap [overflow-wrap:anywhere]";

type Query = { start: number; text: string };

type MentionTextareaProps = {
  label: ReactNode;
  hideLabel?: boolean;
  people: readonly MentionPerson[];
  value: string;
  onValueChange: (value: string, mentionedIds: string[]) => void;
  /** ⌘/Ctrl + Enter. */
  onSubmit?: () => void;
  onEscape?: () => void;
  hint?: ReactNode;
  error?: string;
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
  maxSuggestions?: number;
  listLabel?: string;
  /** Kutunun sağ alt köşesi: gönder butonu. */
  footer?: ReactNode;
  disabled?: boolean;
  className?: string;
};

export function MentionTextarea({
  label,
  hideLabel = false,
  people,
  value,
  onValueChange,
  onSubmit,
  onEscape,
  hint,
  error,
  placeholder,
  minRows = 3,
  maxRows = 10,
  maxSuggestions = 5,
  listLabel = "Kişi Önerileri",
  footer,
  disabled,
  className,
}: MentionTextareaProps) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const mirror = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState<Query | null>(null);
  const [active, setActive] = useState(0);

  const wanted = query ? lower(query.text) : "";
  const matches = query
    ? people.filter((p) => lower(p.name).startsWith(wanted) || lower(p.name).split(" ").some((part) => part.startsWith(wanted))).slice(0, maxSuggestions)
    : [];
  const open = matches.length > 0;

  // Liste "@" işaretinin altına oturur; sağ kenardan taşacaksa içeri çekilir.
  useLayoutEffect(() => {
    const mark = anchor.current;
    const box = list.current;
    const area = field.current;
    if (!open || !mark || !box || !area) return;
    const room = area.clientWidth - box.offsetWidth;
    box.style.left = `${Math.max(0, Math.min(mark.offsetLeft, room))}px`;
    box.style.top = `${mark.offsetTop + LINE + 6 - area.scrollTop}px`;
  }, [open, query, value]);

  function update(next: string, caret?: number) {
    const node = field.current;
    if (node && caret !== undefined) {
      // Alan React'ten önce yazılır: değer aynı olunca React dokunmaz, imleç yerinde kalır.
      node.value = next;
      node.setSelectionRange(caret, caret);
    }
    onValueChange(next, mentionedIds(next, people));
  }

  function onChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const { value: next, selectionStart } = event.currentTarget;
    const found = /(?:^|[^\p{L}\p{N}])@([\p{L}\p{N}.'-]*(?: [\p{L}\p{N}.'-]*)?)$/u.exec(next.slice(0, selectionStart));
    setQuery(found ? { start: selectionStart - found[1].length - 1, text: found[1] } : null);
    setActive(0);
    update(next);
  }

  /** Butonla anma: imlecin yerine "@" koyar, liste açılır, odak alana döner. */
  function mention() {
    const node = field.current;
    if (!node) return;
    const { selectionStart, selectionEnd } = node;
    const head = value.slice(0, selectionStart);
    const gap = !head || /\s$/.test(head) ? "" : " ";
    const start = head.length + gap.length;
    node.focus();
    update(`${head}${gap}@${value.slice(selectionEnd)}`, start + 1);
    setQuery({ start, text: "" });
    setActive(0);
  }

  function pick(person: MentionPerson) {
    if (!query) return;
    const tail = value.slice(query.start + 1 + query.text.length);
    const head = `${value.slice(0, query.start)}@${person.name}`;
    const space = /^[\s.,;:!?)]/.test(tail) ? "" : " ";
    setQuery(null);
    update(head + space + tail, head.length + 1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      setQuery(null);
      onSubmit?.();
      return;
    }
    if (open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setActive((i) => (i + (event.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
        return;
      }
      if ((event.key === "Enter" || event.key === "Tab") && !event.shiftKey) {
        event.preventDefault();
        pick(matches[active] ?? matches[0]);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setQuery(null);
        return;
      }
      if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) setQuery(null);
    } else if (event.key === "Escape") {
      onEscape?.();
    }
    if (event.key === "Backspace") {
      const { selectionStart: caret, selectionEnd } = event.currentTarget;
      if (caret !== selectionEnd) return;
      const last = splitMentions(value.slice(0, caret), people).at(-1);
      if (!last?.person) return;
      event.preventDefault();
      const start = caret - last.text.length;
      update(value.slice(0, start) + value.slice(caret), start);
    }
  }

  const height = { minHeight: minRows * LINE + PAD, maxHeight: maxRows * LINE + PAD };
  const noteId = `${id}-note`;

  return (
    <div className={cn("grid min-w-0 content-start gap-1.5", className)}>
      <label htmlFor={id} className={cn("text-small font-semibold text-strong", hideLabel && "sr-only")}>
        {label}
      </label>
      <div
        className={cn(
          "rounded-lg border border-line-strong bg-surface-sunken shadow-well transition-colors hover:border-primary-soft has-[textarea:focus-visible]:border-line-focus has-[textarea:focus-visible]:shadow-focus has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-line-focus",
          error && "border-danger",
          disabled && "opacity-50",
        )}
      >
      <div className="relative">
        <div
          ref={mirror}
          aria-hidden
          // Dokunmatikte globals.css alanı 16 piksele çıkarır (iOS yakınlaştırmasın); katman aynı ölçüde kalmalı.
          className={cn(TYPE, "pointer-coarse:text-[16px] pointer-events-none absolute inset-0 overflow-hidden border border-transparent text-transparent")}
        >
          {splitMentions(value, people).map((piece, i) => {
            if (piece.person) {
              return (
                <span key={i} className="rounded-sm bg-primary-wash shadow-[0_0_0_2px_var(--primary-wash)]">
                  {piece.text}
                </span>
              );
            }
            const cut = query ? query.start - piece.at : -1;
            return cut < 0 || cut >= piece.text.length ? (
              <span key={i}>{piece.text}</span>
            ) : (
              <span key={i}>
                {piece.text.slice(0, cut)}
                <span ref={anchor}>@</span>
                {piece.text.slice(cut + 1)}
              </span>
            );
          })}
          {/* Son satır boşken textarea bir satır daha tutar; katman da tutsun. */}
          {"\u200b"}
        </div>
        <textarea
          ref={field}
          id={id}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-controls={open ? `${id}-list` : undefined}
          aria-activedescendant={open ? `${id}-${matches[active]?.id}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? noteId : undefined}
          onChange={onChange}
          onKeyDown={onKeyDown}
          onBlur={() => setQuery(null)}
          onPointerDown={() => setQuery(null)}
          onScroll={(event) => {
            if (mirror.current) mirror.current.scrollTop = event.currentTarget.scrollTop;
          }}
          style={height}
          className={cn(
            TYPE,
            "relative block w-full resize-none border border-transparent bg-transparent text-strong outline-none [field-sizing:content] [scrollbar-width:none]",
            "placeholder:text-muted",
          )}
        />
        {open ? (
          <ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-label={listLabel}
            className="absolute z-20 w-72 max-w-full rounded-xl border border-line bg-overlay p-1 shadow-modal"
          >
            {matches.map((person, i) => (
              <li
                key={person.id}
                id={`${id}-${person.id}`}
                role="option"
                aria-selected={i === active}
                onPointerMove={() => setActive(i)}
                // Odak alandan ayrılmaz; ayrılsa liste basış bitmeden kapanırdı.
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => pick(person)}
                className={cn(
                  "flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-base pointer-fine:min-h-10",
                  i === active ? "bg-surface-raised text-strong" : "text-body",
                )}
              >
                {person.leading ?? (
                  <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-wash text-micro font-semibold text-primary-ink">
                    {initials(person.name)}
                  </span>
                )}
                <span className="min-w-0 truncate font-medium text-strong">{person.name}</span>
                {person.hint ? <span className="ml-auto shrink-0 text-small text-body">{person.hint}</span> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
        <div className="flex items-center justify-between gap-2 p-1 pt-0">
          <button
            type="button"
            aria-label="Kişi An"
            disabled={disabled}
            // Basınca alan odağını (ve telefon klavyesini) bırakmaz.
            onMouseDown={(event) => event.preventDefault()}
            onClick={mention}
            className="grid size-11 place-items-center rounded-md text-body transition-colors enabled:hover:bg-overlay enabled:hover:text-strong pointer-fine:size-8"
          >
            <AtSign aria-hidden className="size-4.5" strokeWidth={2} />
          </button>
          {footer}
        </div>
      </div>
      {error || hint ? (
        <p id={noteId} className={cn("text-small", error ? "text-danger" : "text-muted")}>
          {error ?? hint}
        </p>
      ) : null}
      <span role="status" className="sr-only">
        {open ? `${matches.length} öneri, ok tuşlarıyla gez` : ""}
      </span>
    </div>
  );
}
