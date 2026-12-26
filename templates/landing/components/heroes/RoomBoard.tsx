"use client";

import { RotateCcw } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { SAMPLE_NOTE, type RoomsScene, type Stay } from "@/lib/content";
import { cn } from "@/lib/utils";
import { ROOMS_CSS } from "./RoomBoard.styles";
import { Targets, Window } from "./RoomParts";
import { blockerAt, dates, freeRoom, initials, insideWeek, type Booking, type Spot } from "./rooms";

/*
 * The signature of the product-frame hero: the calendar itself. Stays move between rooms and
 * days by dragging, by arrow keys or by tapping a stay and then a day; new requests are dropped
 * onto a room; a double booking is refused where you can see it. Occupancy follows.
 */

type Drag = { id: string; dx: number; dy: number; x: number; y: number; spot: Spot | null };
type Status = { text: string; refused?: boolean; blocker?: string; shake?: string; tick: number };

const STEPS: Record<string, readonly [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

export function RoomBoard({ scene }: { scene: RoomsScene }) {
  const [stays, setStays] = useState<readonly Stay[]>(scene.stays);
  const [requests, setRequests] = useState(scene.requests);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ text: scene.hint, tick: 0 });
  const body = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const all: readonly Booking[] = [...stays, ...requests];
  const byId = (id: string | null) => all.find((booking) => booking.id === id);
  const perDay = scene.days.map((_, day) => stays.filter((stay) => day >= stay.from && day < stay.from + stay.nights).length);
  const occupancy = Math.round((perDay.reduce((sum, count) => sum + count, 0) / (scene.rooms.length * scene.days.length)) * 100);
  const touched = stays !== scene.stays;

  function place(booking: Booking, spot: Spot) {
    if (booking.room === spot.room && booking.from === spot.from) return;
    const blocker = insideWeek(scene, booking, spot.from) ? blockerAt(stays, booking, spot) : undefined;
    if (!insideWeek(scene, booking, spot.from) || blocker) {
      const text = blocker ? `Oda ${spot.room} o gece dolu: ${blocker.guest}, ${dates(scene, blocker.from, blocker.nights)}` : "Bu hafta dışına taşınmaz";
      setStatus((last) => ({ text, refused: true, blocker: blocker?.id, shake: booking.id, tick: last.tick + 1 }));
      return;
    }
    const next: Stay = { ...booking, ...spot };
    setStays(booking.room ? stays.map((stay) => (stay.id === booking.id ? next : stay)) : [...stays, next]);
    if (!booking.room) setRequests(requests.filter((request) => request.id !== booking.id));
    setPicked(null);
    setStatus((last) => ({ text: `${booking.guest} → Oda ${spot.room}, ${dates(scene, spot.from, booking.nights)}`, tick: last.tick + 1 }));
    if (!booking.room) requestAnimationFrame(() => body.current?.querySelector<HTMLElement>(`[data-stay="${booking.id}"]`)?.focus());
  }

  /** The cell under the pointer; `null` outside the calendar. */
  function spotAt(booking: Booking, x: number, y: number, dx: number): Spot | null {
    const tracks = [...(body.current?.querySelectorAll<HTMLElement>("[data-track]") ?? [])];
    const boxes = tracks.map((track) => track.getBoundingClientRect());
    const row = boxes.findIndex((box) => y >= box.top - 2 && y <= box.bottom + 2);
    if (row < 0 || x < boxes[row].left - 56 || x > boxes[row].right + 8) return null;
    // A request has fixed dates: only its room is chosen.
    const from = booking.room ? booking.from + Math.round(dx / (boxes[row].width / scene.days.length)) : booking.from;
    return { room: scene.rooms[row].no, from };
  }

  const handlers = (booking: Booking) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      moved.current = false;
      setDrag({ id: booking.id, x: event.clientX, y: event.clientY, dx: 0, dy: 0, spot: null });
    },
    onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
      if (drag?.id !== booking.id) return;
      const [dx, dy] = [event.clientX - drag.x, event.clientY - drag.y];
      if (Math.hypot(dx, dy) > 6) moved.current = true;
      if (moved.current) setDrag({ ...drag, dx, dy, spot: spotAt(booking, event.clientX, event.clientY, dx) });
    },
    onPointerUp: () => {
      if (drag?.id === booking.id && moved.current && drag.spot) place(booking, drag.spot);
      setDrag(null);
    },
    onPointerCancel: () => setDrag(null),
    onKeyDown: (event: KeyboardEvent) => {
      const step = STEPS[event.key];
      if (!step) return;
      event.preventDefault();
      if (!booking.room) {
        const room = freeRoom(scene, stays, booking);
        if (room) place(booking, { room, from: booking.from });
        return;
      }
      const row = scene.rooms.findIndex((room) => room.no === booking.room) + step[0];
      if (scene.rooms[row]) place(booking, { room: scene.rooms[row].no, from: booking.from + step[1] });
    },
    onClick: (event: { detail: number }) => {
      if (moved.current) return;
      // Keyboard activation of a request places it in the first free room.
      const room = !booking.room && event.detail === 0 ? freeRoom(scene, stays, booking) : undefined;
      if (room) return place(booking, { room, from: booking.from });
      if (!booking.room && event.detail === 0) {
        setStatus((last) => ({ text: `${dates(scene, booking.from, booking.nights)} için boş oda yok, bir konaklamayı taşı`, refused: true, tick: last.tick + 1 }));
        return;
      }
      setPicked(picked === booking.id ? null : booking.id);
      setStatus((last) => ({ text: picked === booking.id ? scene.hint : `${booking.guest} seçildi, takvimde yerine dokun`, tick: last.tick + 1 }));
    },
  });

  const lifted = (id: string) => (drag?.id === id && (drag.dx || drag.dy) ? { transform: `translate(${drag.dx}px, ${drag.dy}px)`, zIndex: 30 } : undefined);
  const held = byId(drag?.id ?? picked);

  return (
    <div className="rooms rounded-2xl bg-surface p-2 sm:p-3">
      <div className="flex flex-col gap-3 px-2 pt-1 pb-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="flex items-baseline gap-3">
          <span className="text-title font-semibold text-strong">{scene.title}</span>
          <span className="text-small text-muted">{SAMPLE_NOTE}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={scene.requestsTitle}>
          <span className="text-small font-medium text-muted max-sm:w-full">{requests.length ? scene.requestsTitle : "Bütün Talepler Yerleşti"}</span>
          {requests.map((request) => (
            <button
              key={request.id}
              type="button"
              className={cn("room-request", picked === request.id && "room-picked")}
              aria-pressed={picked === request.id}
              aria-label={`${request.guest} ${dates(scene, request.from, request.nights)} · ${request.source}. Boş odaya yerleştir`}
              style={lifted(request.id)}
              {...handlers(request)}
            >
              <span className="font-semibold text-strong">{request.guest}</span>{" "}
              <span className="text-muted">
                {dates(scene, request.from, request.nights)} · {request.source}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-overlay p-2 shadow-raised sm:p-3">
        <div className="room-row text-center text-small text-muted" aria-hidden>
          <span className="text-left font-medium">Oda</span>
          <div className="room-track">
            {scene.days.map((day, i) => (
              <span key={day.date} className={cn("py-1", i === scene.today && "rounded-t-md bg-primary-wash font-semibold text-primary-ink")}>
                {day.name} <span className="tabular-nums max-sm:block">{day.date}</span>
              </span>
            ))}
          </div>
        </div>

        <div ref={body}>
          {scene.rooms.map((room) => (
            <div key={room.no} className="room-row border-t border-line-soft">
              <div className="flex items-center gap-2.5">
                <Window lit={stays.some((stay) => stay.room === room.no && scene.today >= stay.from && scene.today < stay.from + stay.nights)} />
                <p className="min-w-0 leading-tight">
                  <span className="block text-base font-semibold text-strong tabular-nums">{room.no}</span>
                  <span className="block truncate text-small text-muted max-sm:hidden">{room.type}</span>
                </p>
              </div>
              <div className="room-track relative" data-track>
                {scene.days.map((day, i) => (
                  <span key={day.date} aria-hidden className={cn("room-cell", i === scene.today && "bg-primary-wash", i >= 5 && i !== scene.today && "bg-surface")} style={{ gridColumn: i + 1 }} />
                ))}
                {drag?.spot?.room === room.no && held && insideWeek(scene, held, drag.spot.from) ? (
                  <span aria-hidden className={cn("room-ghost", blockerAt(stays, held, drag.spot) && "room-ghost-refused")} style={{ gridColumn: `${drag.spot.from + 1} / span ${held.nights}` }} />
                ) : null}
                {picked && held && !drag ? <Targets booking={held} room={room.no} count={scene.days.length} onPick={(spot) => place(held, spot)} /> : null}
                {stays
                  .filter((stay) => stay.room === room.no)
                  .map((stay) => (
                    <button
                      key={status.shake === stay.id || status.blocker === stay.id ? `${stay.id}-${status.tick}` : stay.id}
                      type="button"
                      data-stay={stay.id}
                      data-wide={stay.nights > 2 || undefined}
                      data-first={stay.nights === 2 || undefined}
                      aria-pressed={picked === stay.id}
                      aria-label={`${stay.guest}, Oda ${room.no}, ${dates(scene, stay.from, stay.nights)}. Ok tuşlarıyla taşı`}
                      className={cn(
                        "room-stay",
                        picked === stay.id && "room-picked",
                        drag?.id === stay.id && "room-lifted",
                        status.shake === stay.id && "room-shake",
                        status.blocker === stay.id && "room-blocker",
                      )}
                      style={{ gridColumn: `${stay.from + 1} / span ${stay.nights}`, ...lifted(stay.id) }}
                      autoFocus={status.shake === stay.id}
                      {...handlers(stay)}
                    >
                      <span className="room-name">{stay.guest}</span>
                      <span className="room-first" aria-hidden>
                        {stay.guest.split(" ")[0]}
                      </span>
                      <span className="room-initials" aria-hidden>
                        {initials(stay.guest)}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>

        <div className="room-row border-t border-line pt-2">
          <p className="leading-tight">
            <span className="block text-heading font-semibold text-strong tabular-nums">%{occupancy}</span>
            <span className="block text-small text-muted">Doluluk</span>
          </p>
          <div className="room-track items-end" aria-label={`Günlük doluluk, ${scene.rooms.length} oda üzerinden: ${perDay.join(", ")}`} role="img">
            {perDay.map((count, i) => (
              <span key={scene.days[i].date} className="grid justify-items-center gap-1">
                <span className="flex h-8 w-full items-end overflow-hidden rounded-sm bg-chart-track">
                  <span className="room-level block w-full bg-primary" style={{ height: `${(count / scene.rooms.length) * 100}%` }} />
                </span>
                <span className="text-micro text-muted tabular-nums">
                  {count}/{scene.rooms.length}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex min-h-11 items-center justify-between gap-3 px-2 pt-2">
        <p role="status" className={cn("text-base", status.refused ? "font-semibold text-danger" : "text-body")}>
          {status.text}
        </p>
        {touched ? (
          <button
            type="button"
            onClick={() => {
              setStays(scene.stays);
              setRequests(scene.requests);
              setPicked(null);
              setStatus({ text: scene.hint, tick: 0 });
            }}
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-3 text-small font-semibold text-primary-ink hover:bg-primary-wash"
          >
            <RotateCcw aria-hidden className="size-3.5" />
            Baştan Al
          </button>
        ) : null}
      </div>
      <style href="hero-rooms" precedence="default">
        {ROOMS_CSS}
      </style>
    </div>
  );
}
