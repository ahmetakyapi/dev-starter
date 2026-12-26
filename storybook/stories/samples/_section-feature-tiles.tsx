"use client";

import { Check, Download, RotateCcw, Send } from "lucide-react";
import { AnimatePresence, LazyMotion, domMax, m, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { BentoGrid, FeatureTile, GlassFrame } from "@/components/ui/feature-tile";
import { ToneText } from "@/components/ui/tone-text";
import { DUR, EASE } from "@/lib/motion";
import { Artwork, PIECES, type PieceId } from "./_studio-art";
import { Section } from "./_sections-shared";

/*
 * One campaign, four pieces, four tiles reading the same state: send the brief,
 * watch it move across the board, approve the draft, collect the files.
 */

type Stage = "brief" | "draft" | "review" | "done";
const START: Record<PieceId, Stage> = { label: "brief", banner: "draft", poster: "review", story: "done" };
const IDS = Object.keys(START) as PieceId[];
const WAITING = { brief: "Brifing bekliyor", draft: "Ekip çiziyor", review: "Onayını bekliyor" };
const BOARD = [
  { stage: "draft", title: "Çiziliyor" },
  { stage: "review", title: "Onayda" },
  { stage: "done", title: "Teslim" },
] as const;

/* Every panel fills its stage and bleeds off the bottom, so paired tiles share both lines. */
const PANEL = "h-full rounded-b-none pb-0 [&>div]:flex [&>div]:flex-col [&>div]:rounded-b-none";

export function FeatureTiles() {
  const [stages, setStages] = useState(START);
  const reduced = useReducedMotion();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const move = (id: PieceId, stage: Stage) => setStages((all) => ({ ...all, [id]: stage }));
  /* The studio draws it, then it comes back for approval. */
  const draw = (id: PieceId) => {
    move(id, "draft");
    timers.current.push(setTimeout(() => move(id, "review"), 2200));
  };
  const waiting = IDS.filter((id) => stages[id] === "review");
  const current = waiting[0];
  const files = IDS.filter((id) => stages[id] === "done");
  const briefSent = stages.label !== "brief";
  const reset = () => {
    timers.current.forEach(clearTimeout);
    setStages(START);
  };

  return (
    <LazyMotion features={domMax}>
      <Section title={<>Her İş <ToneText.Soft>Brifingden Teslime</ToneText.Soft> Tek Yerde</>} lead="Kuyu Limonata'nın yaz kampanyası: ekip ne istediğini yazar, taslağı onaylar, dosyayı alır.">
        <BentoGrid>
          <FeatureTile
            tone="light"
            title="Brifing Gönder"
            description="Ne istediğini yaz, referans ekle, teslim gününü seç."
            mediaHidden={false}
            mediaHeight="h-80"
            media={
              <GlassFrame className={PANEL}>
                <div className="flex gap-4">
                  <Artwork id="label" className="h-28 w-auto shrink-0" />
                  <div className="min-w-0">
                    <p className="text-base font-medium">Kavanoz Etiketi</p>
                    <p className="text-small text-muted">{PIECES.label.size} · Cuma 17.00</p>
                    <span aria-label="Renkler" role="img" className="mt-2 flex gap-1.5">
                      {["var(--chart-1)", "var(--chart-5)", "var(--primary)"].map((c) => (
                        <span key={c} className="size-5 rounded-full ring-1 ring-line" style={{ background: c }} />
                      ))}
                    </span>
                  </div>
                </div>
                <p className="mt-3 rounded-lg bg-surface px-3 py-2 text-base text-body">Limon büyük dursun, yazı kavanozdan uzaktan okunsun.</p>
                <Button className="mt-3 self-start" disabled={briefSent} onClick={() => draw("label")}>
                  {briefSent ? <Check aria-hidden /> : <Send aria-hidden />}
                  {briefSent ? "Gönderildi" : "Brifingi Gönder"}
                </Button>
              </GlassFrame>
            }
          />
          <FeatureTile
            tone="dark"
            title="İlerlemeyi İzle"
            description="Her parçanın hangi aşamada olduğu tek bakışta."
            mediaHidden={false}
            mediaHeight="h-80"
            media={
              <GlassFrame className={`${PANEL} [&>div]:px-2 sm:[&>div]:px-4`}>
                <div className="grid flex-1 grid-cols-3 gap-1 sm:gap-2">
                  {BOARD.map((column) => {
                    const inside = IDS.filter((id) => stages[id] === column.stage);
                    return (
                      <div key={column.stage} className="min-w-0 rounded-t-lg bg-surface p-1 sm:p-2">
                        <p className="flex flex-wrap items-baseline justify-between gap-x-1 text-micro font-medium sm:text-small">
                          <span>{column.title}</span>
                          <span className="text-muted tabular-nums">{inside.length}</span>
                        </p>
                        <ul aria-label={column.title} className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2">
                          {inside.map((id) => (
                            <m.li key={id} layoutId={`piece-${id}`} transition={{ duration: reduced ? 0 : DUR.slow, ease: EASE }} className="min-w-0 rounded-lg bg-overlay p-1 shadow-raised sm:p-1.5">
                              <Artwork id={id} className="mx-auto h-24 w-auto max-w-full" />
                              <p className="sr-only mt-1 truncate text-center text-small sm:not-sr-only sm:mt-1">{PIECES[id].name}</p>
                            </m.li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </GlassFrame>
            }
          />
          <FeatureTile
            tone="dark"
            title="Taslakları Onayla"
            description="Gelen taslağı onayla ya da geri yolla; pano kendiliğinden güncellenir."
            mediaHidden={false}
            mediaHeight="h-[27rem]"
            media={
              <GlassFrame className={PANEL}>
                <AnimatePresence mode="wait" initial={false}>
                  <m.div key={current ?? "empty"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: reduced ? 0 : DUR.fast, ease: EASE }} className="flex flex-1 flex-col">
                    <div className="grid min-h-0 flex-1 place-items-center rounded-lg bg-surface p-4">
                      {current ? (
                        <Artwork id={current} className={current === "banner" ? "h-auto w-full max-w-md" : "h-52 w-auto"} />
                      ) : (
                        <p className="text-center text-base text-muted">Onay bekleyen taslak yok.</p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <p role="status" className="text-base">
                        <span className="font-medium">{current ? PIECES[current].name : "Hepsi Tamam"}</span>
                        <span className="text-muted">{current ? ` · ${waiting.length} onay bekliyor` : ""}</span>
                      </p>
                      <div className="flex gap-2">
                        {current ? (
                          <>
                            <Button variant="secondary" onClick={() => draw(current)}>Revizyon İste</Button>
                            <Button onClick={() => move(current, "done")}>Onayla</Button>
                          </>
                        ) : (
                          <Button variant="secondary" onClick={reset}><RotateCcw aria-hidden />Baştan Al</Button>
                        )}
                      </div>
                    </div>
                  </m.div>
                </AnimatePresence>
              </GlassFrame>
            }
          />
          <FeatureTile
            tone="light"
            title="Dosyaları Teslim Al"
            description="Onaylanan iş baskıya hazır olarak klasöre düşer."
            mediaHidden={false}
            mediaHeight="h-[27rem]"
            media={
              <GlassFrame className={PANEL}>
                <p className="flex items-baseline justify-between gap-2 text-small text-muted">
                  <span>Yaz Kampanyası</span>
                  <span role="status" className="tabular-nums">{files.length} / {IDS.length} dosya</span>
                </p>
                <ul className="mt-2 grid gap-2">
                  {[...IDS].sort((x, y) => Number(stages[y] === "done") - Number(stages[x] === "done")).map((id) => {
                    const ready = stages[id] === "done";
                    return (
                      <li key={id} className={`flex items-center gap-3 rounded-lg p-2 ${ready ? "bg-surface" : "border border-dashed border-line-strong"}`}>
                        <span className={`grid h-12 w-14 shrink-0 place-items-center ${ready ? "" : "opacity-40 grayscale"}`}>
                          <Artwork id={id} className={id === "banner" ? "h-auto w-14" : "h-12 w-auto"} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-base font-medium">{PIECES[id].name}</span>
                          <span className="block truncate text-small text-muted">{ready ? PIECES[id].size : WAITING[stages[id] as Exclude<Stage, "done">]}</span>
                        </span>
                        {ready ? <Download aria-hidden className="size-4 shrink-0 text-muted" /> : null}
                      </li>
                    );
                  })}
                </ul>
              </GlassFrame>
            }
          />
        </BentoGrid>
      </Section>
    </LazyMotion>
  );
}
