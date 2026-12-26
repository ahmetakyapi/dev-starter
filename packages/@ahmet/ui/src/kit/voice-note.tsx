// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { ArrowUp, Mic, Pause, Play, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "../utils";

/**
 * Sesli not çubuğu: mikrofon butonu, basınca kayıt çubuğuna açılır (süre
 * sayacı, canlı dalga formu, vazgeç, gönder). Yanında `VoiceNotePlayer`:
 * kaydedilmiş notun dalga formu, oynat/duraklat ve süre.
 * Canlı Karo turu.
 *
 * NE ZAMAN: sohbet yazma alanında, destek formunda, saha notunda "yazmak
 * yerine söyle". NE ZAMAN DEĞİL: sesi anında yazıya çeviren dikte (orada
 * metin alanı ve `thinking-orb.tsx` yeter); uzun kayıtların düzenlenmesi
 * (kırpma, bölme) bu dosyanın kapsamında değil.
 *
 * KAYDI UYGULAMA YÖNETİR: bileşen mikrofona ERİŞMEZ, izin istemez, ses
 * saklamaz. `recording` denetimlidir; `onStart` / `onCancel` / `onSend`
 * yalnız niyeti bildirir, `levels` (0-1, eskiden yeniye) dalgayı çizer.
 * İzin reddedilirse `recording` hiç `true` olmaz ve çubuk açılmaz; hatayı
 * uygulama gösterir. Bağlama (kısaca):
 *
 *   const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
 *   const recorder = new MediaRecorder(stream);            // kayıt: recorder.start() / stop()
 *   const ctx = new AudioContext();
 *   const analyser = ctx.createAnalyser();                 // düzey: analyser
 *   ctx.createMediaStreamSource(stream).connect(analyser);
 *   const buf = new Uint8Array(analyser.fftSize);
 *   // ~80 ms'de bir: analyser.getByteTimeDomainData(buf) → tepe = max(|b − 128|) / 128
 *   //                setLevels((l) => [...l.slice(-63), tepe])
 *   // bitince: stream.getTracks().forEach((t) => t.stop()); ctx.close()
 *
 * SÜRE: çubuk açıldığı andan sayar; uygulama kendi saatini tutuyorsa
 * `elapsedSec` verir. `onSend(saniye)` süreyi geri iletir.
 *
 * DALGA: sabit sayıda çubuk (`bars`), en yeni düzey sağda; çubuk boyu
 * `scaleY` ile değişir (yükseklik canlandırılmaz). Hareketi azaltan
 * kullanıcıda geçiş anında; dalga yine düzeyi gösterir (bilgi, süs değil).
 *
 * Erişilebilirlik: bütün butonlar 44 px ve adlı ("Sesli Not Kaydet",
 * "Kaydı İptal Et", "Sesli Notu Gönder"). Kayıt başlayınca odak Gönder'e,
 * bitince mikrofona döner (odak çubuğun içindeyse). Durum `aria-live`
 * bölgede bir kez duyurulur ("Kayıt başladı", "Sesli not gönderildi",
 * "Kayıt iptal edildi"); sayaç `role="timer"` (her saniye okunmaz).
 * Esc kaydı iptal eder. Kayıt göstergesi nokta + "Kayıt" yazısı (yalnız
 * renk değil). Oynatıcıda dalga bir `slider` (← → 5 sn, Home End).
 *
 *   export function VoiceComposer() {
 *     const [recording, setRecording] = useState(false);
 *     const [playing, setPlaying] = useState(false);
 *     return (
 *       <div className="grid max-w-sm gap-3">
 *         <VoiceNotePlayer
 *           peaks={[0.2, 0.6, 0.9, 0.5, 0.7, 0.3, 0.6, 0.2]}
 *           durationSec={42}
 *           playing={playing}
 *           onToggle={() => setPlaying((v) => !v)}
 *         />
 *         <VoiceNote
 *           recording={recording}
 *           levels={[0.2, 0.5, 0.8, 0.4, 0.6, 0.3]}
 *           onStart={() => setRecording(true)}
 *           onCancel={() => setRecording(false)}
 *           onSend={() => setRecording(false)}
 *         />
 *       </div>
 *     );
 *   }
 */

/** 75 → "1:15". */
export function formatVoiceClock(sec: number): string {
  const total = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** "1 dakika 15 saniye": ekran okuyucu için. */
function spokenClock(sec: number): string {
  const total = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const mi = Math.floor(total / 60);
  const s = total % 60;
  return mi ? `${mi} dakika ${s} saniye` : `${s} saniye`;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));

const ROUND =
  "grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,color,scale] duration-150 enabled:active:scale-[0.92] motion-reduce:active:scale-100 disabled:cursor-default disabled:opacity-40";

export function VoiceNote({
  recording,
  levels = [],
  elapsedSec,
  onStart,
  onCancel,
  onSend,
  bars = 28,
  disabled = false,
  startLabel = "Sesli Not Kaydet",
  cancelLabel = "Kaydı İptal Et",
  sendLabel = "Sesli Notu Gönder",
  recordingLabel = "Kayıt",
  className,
}: {
  /** Kayıt sürüyor mu (denetimli). */
  recording: boolean;
  /** Ses düzeyleri, 0-1, eskiden yeniye; son `bars` tanesi çizilir. */
  levels?: readonly number[];
  /** Geçen süre (saniye); verilmezse bileşen kayıt açılınca sayar. */
  elapsedSec?: number;
  onStart: () => void;
  onCancel: () => void;
  /** Geçen süreyle (saniye) çağrılır. */
  onSend: (durationSec: number) => void;
  /** Dalgadaki çubuk sayısı. */
  bars?: number;
  disabled?: boolean;
  startLabel?: string;
  cancelLabel?: string;
  sendLabel?: string;
  recordingLabel?: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const start = useRef(0);
  const hadFocus = useRef(false);
  const [counted, setCounted] = useState(0);
  const [last, setLast] = useState<"send" | "cancel" | null>(null);

  useEffect(() => {
    if (!recording) return;
    start.current = Date.now();
    const tick = () => setCounted(Math.round((Date.now() - start.current) / 1000));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 500);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [recording]);

  // Buton değişince odak kaybolmasın: odak çubuktaysa yeni birincil butona taşınır.
  useEffect(() => {
    if (!hadFocus.current) return;
    hadFocus.current = false;
    root.current?.querySelector<HTMLElement>("[data-primary]")?.focus();
  }, [recording]);

  const seconds = elapsedSec ?? counted;
  const shown = Array.from({ length: bars }, (_, i) => clamp01(levels[levels.length - bars + i] ?? 0));
  const message = recording ? "Kayıt başladı" : last === "send" ? "Sesli not gönderildi" : last === "cancel" ? "Kayıt iptal edildi" : "";

  const remember = () => {
    hadFocus.current = Boolean(root.current?.contains(document.activeElement));
  };

  function cancel() {
    remember();
    setLast("cancel");
    onCancel();
  }

  function send() {
    remember();
    setLast("send");
    onSend(seconds);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !recording) return;
    event.stopPropagation();
    cancel();
  }

  return (
    <div ref={root} onKeyDown={onKeyDown} data-recording={recording || undefined} className={cn("inline-flex max-w-full items-center", recording && "w-full", className)}>
      {recording ? (
        <div role="group" aria-label="Sesli Not Kaydı" className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-surface p-1 ring-1 ring-line">
          <button type="button" aria-label={cancelLabel} onClick={cancel} className={cn(ROUND, "text-muted hover:bg-surface-raised hover:text-strong")}>
            <X aria-hidden className="size-4" />
          </button>
          <span className="flex shrink-0 items-center gap-1.5 text-small font-medium text-strong">
            <span aria-hidden className="size-2 rounded-full bg-danger" />
            <span className="max-sm:sr-only">{recordingLabel}</span>
            <span role="timer" aria-label={`Süre: ${spokenClock(seconds)}`} className="tabular-nums">
              {formatVoiceClock(seconds)}
            </span>
          </span>
          <span aria-hidden data-wave className="flex h-8 min-w-0 flex-1 items-center justify-end gap-0.5 overflow-hidden">
            {shown.map((level, i) => (
              <span
                key={i}
                className="h-full w-0.5 shrink-0 rounded-full bg-strong transition-transform duration-100 ease-out motion-reduce:transition-none"
                style={{ transform: `scaleY(${Math.max(0.08, level).toFixed(3)})` }}
              />
            ))}
          </span>
          <button type="button" data-primary aria-label={sendLabel} onClick={send} className={cn(ROUND, "bg-cta text-on-brand shadow-cta")}>
            <ArrowUp aria-hidden className="size-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          data-primary
          aria-label={startLabel}
          disabled={disabled}
          onClick={() => {
            remember();
            setLast(null);
            onStart();
          }}
          className={cn(ROUND, "text-body hover:bg-surface-raised hover:text-strong")}
        >
          <Mic aria-hidden className="size-5" />
        </button>
      )}
      <span aria-live="polite" className="sr-only">
        {message}
      </span>
    </div>
  );
}

/** Ses öğesi React'in dışında yaşar; konumu yalnız olay anında buradan yazılır. */
function seekAudio(audio: HTMLAudioElement, sec: number) {
  audio.currentTime = sec;
}

type PlayerState = { playing: boolean; current: number; duration: number };

export function VoiceNotePlayer({
  peaks,
  durationSec,
  audio,
  playing: playingProp = false,
  progress,
  onToggle,
  onSeek,
  label = "Sesli Not",
  playLabel = "Oynat",
  pauseLabel = "Duraklat",
  className,
}: {
  /** Dalga tepeleri, 0-1; kayıt sırasında toplanan düzeylerin seyreltilmişi. */
  peaks: readonly number[];
  /** Notun süresi (saniye). Tarayıcının kaydettiği dosyada süre okunamayabilir; bunu ver. */
  durationSec: number;
  /** Verilirse bileşen bu ses öğesini çalar ve dinler. Verilmezse yalnız görsel. */
  audio?: HTMLAudioElement | null;
  /** Ses öğesi yokken: çalıyor mu. */
  playing?: boolean;
  /** Ses öğesi yokken: ilerleme, 0-1. */
  progress?: number;
  /** Ses öğesi yokken oynat/duraklat niyeti. */
  onToggle?: () => void;
  /** Ses öğesi yokken sarma niyeti (saniye). */
  onSeek?: (sec: number) => void;
  /** Notun adı: "Sesli Not, Ayşe". */
  label?: string;
  playLabel?: string;
  pauseLabel?: string;
  className?: string;
}) {
  const [state, setState] = useState<PlayerState>({ playing: false, current: 0, duration: 0 });

  useEffect(() => {
    if (!audio) return;
    const sync = () => setState({ playing: !audio.paused && !audio.ended, current: audio.currentTime, duration: audio.duration });
    const events = ["play", "pause", "ended", "timeupdate", "loadedmetadata", "durationchange", "seeked"] as const;
    for (const name of events) audio.addEventListener(name, sync);
    const first = window.setTimeout(sync, 0);
    return () => {
      window.clearTimeout(first);
      for (const name of events) audio.removeEventListener(name, sync);
    };
  }, [audio]);

  // Kaydedilen dosyada süre `Infinity` gelebilir: verilen süreye düş.
  const duration = audio && Number.isFinite(state.duration) && state.duration > 0 ? state.duration : durationSec;
  const playing = audio ? state.playing : playingProp;
  const current = audio ? Math.min(state.current, duration) : clamp01(progress ?? 0) * duration;
  const ratio = duration > 0 ? clamp01(current / duration) : 0;
  const interactive = Boolean(audio || onSeek);
  const played = Math.round(ratio * peaks.length);

  function toggle() {
    if (!audio) return onToggle?.();
    if (audio.paused || audio.ended) void audio.play().catch(() => undefined);
    else audio.pause();
  }

  function seek(sec: number) {
    const next = Math.min(duration, Math.max(0, sec));
    if (audio) seekAudio(audio, next);
    else onSeek?.(next);
  }

  function onPointer(event: PointerEvent<HTMLDivElement>) {
    if (!interactive) return;
    const box = event.currentTarget.getBoundingClientRect();
    seek(clamp01((event.clientX - box.left) / box.width) * duration);
  }

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const next =
      event.key === "ArrowRight" || event.key === "ArrowUp" ? current + 5
      : event.key === "ArrowLeft" || event.key === "ArrowDown" ? current - 5
      : event.key === "Home" ? 0
      : event.key === "End" ? duration
      : null;
    if (next === null) return;
    event.preventDefault();
    seek(next);
  }

  const wave = peaks.map((peak, i) => (
    <span
      key={i}
      className={cn("h-full min-w-px flex-1 rounded-full", i < played ? "bg-primary" : "bg-line-strong")}
      style={{ transform: `scaleY(${Math.max(0.1, clamp01(peak)).toFixed(3)})` }}
    />
  ));

  return (
    <div role="group" aria-label={label} className={cn("flex w-full max-w-sm items-center gap-2 rounded-full bg-surface py-1 pr-4 pl-1 ring-1 ring-line", className)}>
      <button
        type="button"
        aria-label={playing ? pauseLabel : playLabel}
        disabled={!audio && !onToggle}
        onClick={toggle}
        className={cn(ROUND, "bg-overlay text-strong shadow-raised hover:bg-surface-raised")}
      >
        {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4 translate-x-px" />}
      </button>
      {interactive ? (
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${label}: Konum`}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(current)}
          aria-valuetext={`${spokenClock(current)} / ${spokenClock(duration)}`}
          onKeyDown={onKey}
          onPointerDown={onPointer}
          className="flex h-11 min-w-0 flex-1 cursor-pointer touch-none items-center gap-0.5 rounded-sm py-1.5"
        >
          {wave}
        </div>
      ) : (
        <div aria-hidden className="flex h-11 min-w-0 flex-1 items-center gap-0.5 py-1.5">
          {wave}
        </div>
      )}
      <span className="shrink-0 text-small text-muted tabular-nums">
        <span className="sr-only">Süre: </span>
        {playing || current > 0 ? `${formatVoiceClock(current)} / ` : ""}
        {formatVoiceClock(duration)}
      </span>
    </div>
  );
}
