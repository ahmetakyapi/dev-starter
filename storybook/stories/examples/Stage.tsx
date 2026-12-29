import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Monitor, Smartphone, Tablet } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { FavoriteButton, placeOf } from "../_lib/favorite-button";
import { KINDS, storiesOf, type Example } from "./catalog";
import { CodePanel, InstallPanel, installCommand } from "./Install";
import { paletteFor } from "./palettes";
import { DEVICES, DeviceFrame, useReveal, type Device } from "./Frame";
import { Thumb } from "./Gallery";
import { addressWindow, type Query } from "./query";

const TABS = [
  { value: "preview", label: "Önizleme" },
  { value: "code", label: "Kod" },
  { value: "install", label: "Projeye Ekle" },
] as const;
type Tab = (typeof TABS)[number]["value"];

const DEVICE_ICONS = { phone: Smartphone, tablet: Tablet, desktop: Monitor };
const ICON_BUTTON =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-md text-body transition-colors hover:bg-surface-raised hover:text-strong active:scale-[0.95] pointer-fine:size-9";

/** The device the visitor is on is the first one they want to see. */
const defaultDevice = (): Device => {
  const width = addressWindow().innerWidth;
  return width < 600 ? "phone" : width < 1024 ? "tablet" : "desktop";
};

/**
 * One example at a time, at the height of the window: preview, code and install
 * share the place, and the list the visitor filtered can be stepped through with
 * buttons, thumbnails, arrow keys or a swipe. Device, tab, theme and palette
 * stay as they are while stepping; that is what makes two examples comparable.
 */
export function Stage({ example, list, query, theme, palette, onTheme, onChange, onClose }: { example: Example; list: readonly Example[]; query: Query; theme: string; palette: string; onTheme?: (theme: string) => void; onChange: (patch: Query) => void; onClose: () => void }) {
  const device: Device = query.device && query.device in DEVICES ? (query.device as Device) : defaultDevice();
  const tab: Tab = TABS.some((t) => t.value === query.view) ? (query.view as Tab) : "preview";
  const stories = storiesOf(example);
  const storyId = stories.some((s) => s.storyId === query.state) ? query.state! : example.storyId;
  const index = list.findIndex((e) => e.id === example.id);
  const strip = useRef<HTMLUListElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useReveal(strip, example.id);

  const step = useMemo(
    () => (by: 1 | -1) => onChange({ example: list[(index + by + list.length) % list.length].id, state: undefined }),
    [index, list, onChange],
  );

  // Focus lands on the stage when it opens, so the arrow keys work right away.
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest?.("input, textarea, select, pre, [role=radiogroup], [role=tablist], [role=listbox], [role=tree], [role=dialog], [contenteditable]")) return;
      const devices = Object.keys(DEVICES) as Device[];
      if (event.key === "ArrowRight") step(1);
      else if (event.key === "ArrowLeft") step(-1);
      else if (["1", "2", "3"].includes(event.key)) onChange({ device: devices[Number(event.key) - 1] });
      else return;
      event.preventDefault();
    };
    const own = document;
    const shell = addressWindow().document;
    own.addEventListener("keydown", onKey);
    if (shell !== own) shell.addEventListener("keydown", onKey);
    return () => {
      own.removeEventListener("keydown", onKey);
      shell.removeEventListener("keydown", onKey);
    };
  }, [step, onChange]);

  const several = list.length > 1;

  return (
    // A phone held sideways has no room for the bars and the strip: the preview keeps a usable height and the page scrolls.
    <div className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_minmax(0,1fr)_auto] bg-page text-body [@media(max-height:32rem)]:h-auto [@media(max-height:32rem)]:min-h-dvh [@media(max-height:32rem)]:grid-rows-[auto_auto_minmax(18rem,1fr)]">
      <header className="flex min-w-0 items-center gap-1 px-2 pt-2 sm:gap-2 sm:px-4 sm:pt-3">
        <Tooltip label={`${KINDS[example.kind].title} Listesine Dön`} side="bottom">
          <button type="button" onClick={onClose} className={ICON_BUTTON} aria-label={`${KINDS[example.kind].title} Listesine Dön`}>
            <ArrowLeft aria-hidden className="size-4.5" />
          </button>
        </Tooltip>
        <div className="min-w-0 flex-1">
          <h1 ref={heading} tabIndex={-1} className="truncate text-read font-semibold text-strong outline-none max-sm:line-clamp-2 max-sm:leading-tight max-sm:whitespace-normal">
            {example.name}
          </h1>
          <p className="hidden line-clamp-2 text-base text-pretty text-muted sm:[@media(min-height:32rem)]:block">{example.summary}</p>
        </div>
        <FavoriteButton place={placeOf(example)} />
        {several ? (
          <nav aria-label="Örnekler Arasında Geç" className="flex shrink-0 items-center">
            <Tooltip label="Önceki Örnek (←)" side="bottom">
              <button type="button" onClick={() => step(-1)} className={ICON_BUTTON} aria-label="Önceki Örnek">
                <ChevronLeft aria-hidden className="size-5" />
              </button>
            </Tooltip>
            <span className="min-w-12 text-center text-base text-muted tabular-nums" aria-live="polite">
              <span className="sr-only">{example.name}, </span>
              {index + 1} / {list.length}
            </span>
            <Tooltip label="Sonraki Örnek (→)" side="bottom">
              <button type="button" onClick={() => step(1)} className={ICON_BUTTON} aria-label="Sonraki Örnek">
                <ChevronRight aria-hidden className="size-5" />
              </button>
            </Tooltip>
          </nav>
        ) : null}
      </header>

      <div className="flex min-w-0 flex-wrap items-center gap-2 px-3 py-2 sm:px-4 sm:py-3">
        <SegmentedControl aria-label="Görünüm" options={TABS} value={tab} onValueChange={(next) => onChange({ view: next === "preview" ? undefined : next })} className="max-sm:w-full max-sm:[&>button]:flex-1" />
        {tab === "preview" ? (
          <>
            <SegmentedControl
              aria-label="Cihaz"
              value={device}
              onValueChange={(next) => onChange({ device: next })}
              options={(Object.keys(DEVICES) as Device[]).map((key) => {
                const Icon = DEVICE_ICONS[key];
                return {
                  value: key,
                  label: (
                    <span className="flex items-center gap-1.5" title={`${DEVICES[key].name}, ${DEVICES[key].width} px`}>
                      <Icon aria-hidden className="size-4" />
                      <span className="max-lg:sr-only">{DEVICES[key].name}</span>
                    </span>
                  ),
                };
              })}
            />
            {stories.length > 1 ? (
              <Select
                hideLabel
                label={example.kind === "project" ? "Ekran" : "Durum"}
                value={storyId}
                onValueChange={(value) => onChange({ state: value && value !== example.storyId ? value : undefined })}
                items={stories.map((s) => ({ value: s.storyId, label: s.name }))}
                className="min-w-0 max-sm:flex-1 max-sm:[&_button]:min-w-0"
              />
            ) : null}
          </>
        ) : null}
        {tab === "preview" ? <CopyButton value={installCommand(example)} label="Komutu Kopyala" className="ml-auto bg-overlay shadow-raised max-[22rem]:hidden sm:hidden" /> : null}
        <div className="ml-auto flex items-center gap-1 max-sm:hidden">
          <Tooltip label="Yeni Sekmede Aç" side="bottom">
            <a href={`./iframe.html?id=${storyId}&viewMode=story&globals=theme:${theme};palette:${palette}`} target="_blank" rel="noreferrer" className={ICON_BUTTON} aria-label="Yeni Sekmede Aç">
              <ExternalLink aria-hidden className="size-4" />
            </a>
          </Tooltip>
          {/* Beside the menu of a tablet the words would push it to a row of its own. */}
          {tab === "preview" ? <CopyButton value={installCommand(example)} label="Komutu Kopyala" className="bg-overlay shadow-raised lg:hidden" /> : null}
          <CopyButton value={installCommand(example)} tone="primary" className={cn("pointer-fine:min-h-9", tab === "preview" && "max-lg:hidden")}>
            Komutu Kopyala
          </CopyButton>
        </div>
      </div>

      {/* The frame stays mounted behind the other tabs: coming back costs nothing. */}
      <main className="relative min-h-0 min-w-0 bg-surface sm:mx-4 sm:rounded-xl">
        {several && tab === "preview" ? (
          <button
            type="button"
            onClick={() => strip.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus()}
            className="sr-only [@media(max-height:32rem)]:hidden focus-visible:not-sr-only focus-visible:absolute focus-visible:top-3 focus-visible:left-3 focus-visible:z-10 focus-visible:min-h-11 focus-visible:rounded-md focus-visible:bg-overlay focus-visible:px-4 focus-visible:text-base focus-visible:font-medium focus-visible:text-strong focus-visible:shadow-floating"
          >
            Önizlemeyi Atla
          </button>
        ) : null}
        <div className={cn("absolute inset-0 sm:p-4", tab !== "preview" && "invisible")}>
          <DeviceFrame storyId={storyId} title={example.name} device={device} theme={theme} palette={palette} onSwipe={(by) => several && step(by)} onTheme={onTheme} address={example.name} />
        </div>
        {tab !== "preview" ? (
          <div className="absolute inset-0 overflow-y-auto overscroll-contain" key={`${tab}-${example.id}`}>
            {tab === "code" ? <CodePanel example={example} /> : <InstallPanel example={example} palette={paletteFor(palette, storyId)} />}
          </div>
        ) : null}
      </main>

      {several ? (
        <ul ref={strip} aria-label="Bu Listedeki Örnekler" className="relative flex gap-2 overflow-x-auto px-3 py-2 [scrollbar-width:none] sm:px-4 sm:py-3 [@media(max-height:44rem)]:max-sm:hidden [@media(max-height:32rem)]:hidden">
          {list.map((e) => (
            <li key={e.id} className="shrink-0">
              <button
                type="button"
                aria-current={e.id === example.id}
                onClick={() => onChange({ example: e.id, state: undefined })}
                className="group grid w-20 gap-1 rounded-md text-start sm:w-28"
                aria-label={e.name}
              >
                <span className={cn("block overflow-hidden rounded-md ring-1 transition-shadow", e.id === example.id ? "ring-2 ring-primary" : "ring-line group-hover:ring-line-strong")}>
                  <Thumb example={e} theme={theme} />
                </span>
                <span aria-hidden className={cn("truncate text-small max-sm:hidden", e.id === example.id ? "font-medium text-strong" : "text-muted")}>
                  {e.name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
